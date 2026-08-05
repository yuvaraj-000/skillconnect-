import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Activity, Briefcase, CheckCircle2, Star, TrendingUp, Users } from 'lucide-react'
import { PageHeader } from '@/components/layout/AppShell'
import { StatsCard } from '@/components/cards/StatsCard'
import { BarChart, ChartCard, DonutChart, LineChart, Sparkline } from '@/components/charts/Charts'
import { Spinner } from '@/components/ui/Feedback'
import { FilterPills, ProgressBar } from '@/components/ui/Primitives'
import { getAdminAnalytics, getAdminStats, type AdminAnalytics, type AdminStats } from '@/services/adminService'
import { useAppData } from '@/context/AppDataContext'
import { compactInr } from '@/lib/utils'

type Range = '6m' | '3m'

export function AdminAnalyticsPage() {
  const { connection, jobs } = useAppData()
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null)
  const [loading, setLoading] = useState(true)
  const [range, setRange] = useState<Range>('6m')

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    Promise.all([getAdminStats(), getAdminAnalytics()])
      .then(([statsResult, analyticsResult]) => {
        if (cancelled) return
        setStats(statsResult)
        setAnalytics(analyticsResult)
      })
      .finally(() => !cancelled && setLoading(false))
    return () => {
      cancelled = true
    }
  }, [connection, jobs.length])

  const months = useMemo(() => {
    if (!analytics) return []
    return range === '3m' ? analytics.months.slice(-3) : analytics.months
  }, [analytics, range])

  if (loading || !analytics || !stats) return <Spinner label="Crunching platform analytics…" />

  const completionRate = stats.totalJobs ? Math.round((stats.completedJobs / stats.totalJobs) * 100) : 0
  const verificationRate = stats.totalWorkers ? Math.round((stats.verifiedWorkers / stats.totalWorkers) * 100) : 0
  const utilisation = stats.totalWorkers ? Math.round((stats.availableWorkers / stats.totalWorkers) * 100) : 0

  return (
    <div>
      <PageHeader
        title="Analytics"
        subtitle="Growth, demand by trade and quality signals across SkillConnect."
        actions={
          <FilterPills
            value={range}
            onChange={setRange}
            options={[
              { value: '6m', label: '6 months' },
              { value: '3m', label: '3 months' },
            ]}
          />
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard label="Jobs completed" value={stats.completedJobs} icon={CheckCircle2} tone="emerald" />
        <StatsCard label="Completion rate" value={completionRate} suffix="%" icon={TrendingUp} tone="brand" delay={0.08} />
        <StatsCard label="Worker registrations" value={stats.totalWorkers} icon={Users} tone="violet" delay={0.16} />
        <StatsCard label="Average rating" value={stats.averageRating} decimals={1} icon={Star} tone="amber" delay={0.24} />
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-3">
        <ChartCard
          className="lg:col-span-2"
          title="Registrations & demand"
          subtitle={`Jobs, workers and customers over the last ${range === '3m' ? 'three' : 'six'} months`}
          delay={0.1}
          action={
            <div className="hidden gap-3 sm:flex">
              {[
                { label: 'Jobs', color: '#4a68f5' },
                { label: 'Workers', color: '#8b5cf6' },
                { label: 'Customers', color: '#0ea5e9' },
              ].map((legend) => (
                <span key={legend.label} className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-haze-400">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: legend.color }} />
                  {legend.label}
                </span>
              ))}
            </div>
          }
        >
          <LineChart
            series={[
              { name: 'Jobs', points: months.map((month) => month.jobs), color: '#4a68f5' },
              { name: 'Workers', points: months.map((month) => month.workers), color: '#8b5cf6' },
              { name: 'Customers', points: months.map((month) => month.customers), color: '#0ea5e9' },
            ]}
          />
          <div className="mt-1 flex">
            {months.map((month) => (
              <span key={month.key} className="flex-1 text-center text-[11px] font-semibold text-haze-500">
                {month.label}
              </span>
            ))}
          </div>
        </ChartCard>

        <ChartCard title="Health indicators" subtitle="Quality and coverage at a glance" delay={0.16}>
          <div className="space-y-5">
            {[
              { label: 'Job completion rate', value: completionRate, tone: 'success' as const },
              { label: 'Workers verified', value: verificationRate, tone: 'brand' as const },
              { label: 'Workers available now', value: utilisation, tone: 'amber' as const },
            ].map((row) => (
              <div key={row.label}>
                <div className="flex items-center justify-between text-[12.5px]">
                  <span className="text-haze-300">{row.label}</span>
                  <span className="font-bold text-white">{row.value}%</span>
                </div>
                <ProgressBar className="mt-1.5" value={row.value} tone={row.tone} />
              </div>
            ))}

            <div className="rounded-2xl bg-white/[0.04] p-4">
              <p className="text-[11.5px] font-bold uppercase tracking-wide text-haze-500">Gross job value</p>
              <p className="mt-1 text-2xl font-extrabold text-white">{compactInr(stats.grossValue)}</p>
              <Sparkline points={months.map((month) => month.completed + 1)} />
              <p className="text-[11.5px] text-haze-400">Completed job value across the period</p>
            </div>
          </div>
        </ChartCard>

        <ChartCard className="lg:col-span-2" title="Demand by profession" subtitle="Jobs posted vs completed per trade" delay={0.22}>
          <BarChart data={analytics.jobsByProfession.map((row) => ({ label: row.label, value: row.total, secondary: row.completed }))} />
          <div className="mt-3 flex gap-4">
            <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-haze-400">
              <span className="h-2 w-2 rounded-full bg-brand-500" /> Posted
            </span>
            <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-haze-400">
              <span className="h-2 w-2 rounded-full bg-signal-live" /> Completed
            </span>
          </div>
        </ChartCard>

        <ChartCard title="Rating breakdown" subtitle="How customers rate completed work" delay={0.28}>
          <DonutChart data={analytics.ratingBuckets} size={168} centerValue={stats.averageRating.toFixed(1)} centerLabel="average" />
        </ChartCard>

        <ChartCard className="lg:col-span-3" title="Supply vs demand by trade" subtitle="Registered workers against jobs posted" delay={0.34}>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {analytics.jobsByProfession.map((row, index) => {
              const ratio = row.workers ? row.total / row.workers : 0
              const pressure = ratio > 1.5 ? 'High demand' : ratio > 0.6 ? 'Balanced' : 'Spare capacity'
              const tone = ratio > 1.5 ? 'text-signal-warn bg-signal-warn/12' : ratio > 0.6 ? 'text-signal-live bg-signal-live/12' : 'text-haze-300 bg-white/[0.07]'
              return (
                <motion.div
                  key={row.label}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.36 + index * 0.06 }}
                  className="rounded-2xl border border-white/[0.08] p-4"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-[14px] font-bold text-white">{row.label}</p>
                    <span className={`rounded-full px-2 py-0.5 text-[10.5px] font-bold ${tone}`}>{pressure}</span>
                  </div>
                  <div className="mt-3 flex items-end gap-4 text-[12.5px]">
                    <span className="inline-flex items-center gap-1.5 text-haze-300">
                      <Briefcase className="h-3.5 w-3.5 text-brand-500" aria-hidden />
                      {row.total} jobs
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-haze-300">
                      <Users className="h-3.5 w-3.5 text-iris-400" aria-hidden />
                      {row.workers} workers
                    </span>
                  </div>
                  <ProgressBar className="mt-3 h-1.5" value={Math.min(ratio * 60, 100)} tone={ratio > 1.5 ? 'amber' : 'brand'} />
                </motion.div>
              )
            })}
          </div>
        </ChartCard>
      </div>

      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }} className="mt-6 inline-flex items-center gap-1.5 text-[12.5px] text-haze-500">
        <Activity className="h-3.5 w-3.5" aria-hidden />
        Figures come from GET /api/admin/stats and /api/admin/analytics, computed locally when the server is unreachable.
      </motion.p>
    </div>
  )
}

export default AdminAnalyticsPage
