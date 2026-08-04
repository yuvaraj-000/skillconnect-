import { useEffect, useMemo, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { motion } from 'framer-motion'
import {
  Activity,
  ArrowRight,
  BadgeCheck,
  Briefcase,
  CheckCircle2,
  Clock,
  IndianRupee,
  Star,
  Users,
  UsersRound,
} from 'lucide-react'
import { PageHeader } from '@/components/layout/AppShell'
import { StatsCard } from '@/components/cards/StatsCard'
import { BarChart, ChartCard, DonutChart, LineChart } from '@/components/charts/Charts'
import { LinkButton } from '@/components/ui/Button'
import { StatCardSkeleton } from '@/components/ui/Feedback'
import { Avatar, StatusBadge } from '@/components/ui/Primitives'
import { getAdminAnalytics, getAdminStats, type AdminAnalytics, type AdminStats } from '@/services/adminService'
import { useAppData } from '@/context/AppDataContext'
import { formatDate, inr, timeAgo } from '@/lib/utils'

export function AdminDashboardPage() {
  const { jobs, workers, connection } = useAppData()
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null)
  const [loading, setLoading] = useState(true)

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
    // Re-pull whenever the connection flips so offline numbers stay honest.
  }, [connection, jobs.length, workers.length])

  const recentJobs = useMemo(() => [...jobs].slice(0, 6), [jobs])
  const newWorkers = useMemo(() => [...workers].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)).slice(0, 5), [workers])

  const statusData = stats
    ? [
        { label: 'Completed', value: stats.completedJobs, color: '#10b981' },
        { label: 'Active', value: stats.activeJobs, color: '#4a68f5' },
        { label: 'Pending', value: stats.pendingJobs, color: '#f59e0b' },
        { label: 'Cancelled', value: stats.cancelledJobs, color: '#f43f5e' },
      ]
    : []

  return (
    <div>
      <PageHeader
        title="Admin dashboard"
        subtitle="Platform health across workers, customers, jobs and ratings."
        actions={
          <>
            <LinkButton to="/admin/analytics" variant="outline" leftIcon={<Activity className="h-4 w-4" />}>
              Full analytics
            </LinkButton>
            <LinkButton to="/admin/workers" rightIcon={<ArrowRight className="h-4 w-4" />}>
              Manage workers
            </LinkButton>
          </>
        }
      />

      {loading || !stats ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <StatCardSkeleton key={index} />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <StatsCard label="Total workers" value={stats.totalWorkers} icon={UsersRound} tone="brand" delay={0} trend={{ value: 12, label: 'vs last month' }} />
          <StatsCard label="Total customers" value={stats.totalCustomers} icon={Users} tone="violet" delay={0.06} trend={{ value: 8, label: 'vs last month' }} />
          <StatsCard label="Total jobs" value={stats.totalJobs} icon={Briefcase} tone="sky" delay={0.12} trend={{ value: 21, label: 'vs last month' }} />
          <StatsCard label="Completed jobs" value={stats.completedJobs} icon={CheckCircle2} tone="emerald" delay={0.18} />
          <StatsCard label="Pending jobs" value={stats.pendingJobs} icon={Clock} tone="amber" delay={0.24} />
          <StatsCard label="Average rating" value={stats.averageRating} decimals={1} icon={Star} tone="rose" delay={0.3} />
        </div>
      )}

      {/* secondary metrics */}
      {stats && (
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {[
            { label: 'Gross job value', value: inr(stats.grossValue), icon: IndianRupee, tone: 'text-signal-live bg-signal-live/12' },
            { label: 'Verified workers', value: `${stats.verifiedWorkers}/${stats.totalWorkers}`, icon: BadgeCheck, tone: 'text-brand-300 bg-brand-500/14' },
            { label: 'Available right now', value: `${stats.availableWorkers}`, icon: Activity, tone: 'text-iris-400 bg-iris-500/14' },
          ].map((row, index) => {
            const Icon = row.icon
            return (
              <motion.div
                key={row.label}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35 + index * 0.07 }}
                className="flex items-center gap-3 rounded-3xl border border-white/[0.08] bg-white/[0.035] p-4 shadow-glass"
              >
                <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-2xl ${row.tone}`}>
                  <Icon className="h-4 w-4" aria-hidden />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[17px] font-extrabold text-white">{row.value}</p>
                  <p className="text-[12px] text-haze-400">{row.label}</p>
                </div>
              </motion.div>
            )
          })}
        </div>
      )}

      {/* charts */}
      {analytics && (
        <div className="mt-6 grid gap-5 lg:grid-cols-3">
          <ChartCard
            className="lg:col-span-2"
            title="Platform growth"
            subtitle="Jobs posted, workers and customers registered over six months"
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
                { name: 'Jobs', points: analytics.months.map((month) => month.jobs), color: '#4a68f5' },
                { name: 'Workers', points: analytics.months.map((month) => month.workers), color: '#8b5cf6' },
                { name: 'Customers', points: analytics.months.map((month) => month.customers), color: '#0ea5e9' },
              ]}
            />
            <div className="mt-1 flex">
              {analytics.months.map((month) => (
                <span key={month.key} className="flex-1 text-center text-[11px] font-semibold text-haze-500">
                  {month.label}
                </span>
              ))}
            </div>
          </ChartCard>

          <ChartCard title="Job status split" subtitle="Where every job currently sits" delay={0.18}>
            <DonutChart data={statusData} size={168} centerValue={String(stats?.totalJobs ?? 0)} centerLabel="total jobs" />
          </ChartCard>

          <ChartCard className="lg:col-span-3" title="Jobs by profession" subtitle="Total posted vs completed per trade" delay={0.24}>
            <BarChart
              data={analytics.jobsByProfession.map((row) => ({ label: row.label, value: row.total, secondary: row.completed }))}
            />
            <div className="mt-3 flex gap-4">
              <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-haze-400">
                <span className="h-2 w-2 rounded-full bg-brand-500" /> Posted
              </span>
              <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-haze-400">
                <span className="h-2 w-2 rounded-full bg-signal-live" /> Completed
              </span>
            </div>
          </ChartCard>
        </div>
      )}

      {/* tables */}
      <div className="mt-6 grid gap-5 lg:grid-cols-3">
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="overflow-hidden rounded-3xl border border-white/[0.08] bg-white/[0.035] shadow-glass lg:col-span-2"
        >
          <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
            <h2 className="text-[15.5px] font-bold text-white">Recent jobs</h2>
            <Link to="/admin/jobs" className="inline-flex items-center gap-1 text-[13px] font-bold text-brand-300 hover:text-brand-300">
              View all
              <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left">
              <thead className="bg-white/[0.03] text-[11.5px] font-bold uppercase tracking-wide text-haze-400">
                <tr>
                  <th className="px-5 py-2.5">Job</th>
                  <th className="px-5 py-2.5">Customer</th>
                  <th className="px-5 py-2.5">Worker</th>
                  <th className="px-5 py-2.5">Status</th>
                  <th className="px-5 py-2.5 text-right">Value</th>
                </tr>
              </thead>
              <tbody>
                {recentJobs.map((job, index) => (
                  <motion.tr
                    key={job._id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.35 + index * 0.05 }}
                    className="border-t border-white/[0.06] transition-colors hover:bg-brand-500/08"
                  >
                    <td className="px-5 py-3">
                      <Link to="/jobs/$jobId" params={{ jobId: job._id }} className="block max-w-[220px] truncate text-[13.5px] font-bold text-white hover:text-brand-300">
                        {job.title}
                      </Link>
                      <span className="text-[11.5px] text-haze-500">
                        {job.profession} · {formatDate(job.createdAt)}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-[13px] text-haze-300">{job.customerName}</td>
                    <td className="px-5 py-3 text-[13px] text-haze-300">{job.workerName || '—'}</td>
                    <td className="px-5 py-3">
                      <StatusBadge status={job.status} animated={false} />
                    </td>
                    <td className="px-5 py-3 text-right text-[13px] font-bold text-white">{inr(job.budget)}</td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.36 }}
          className="rounded-3xl border border-white/[0.08] bg-white/[0.035] p-5 shadow-glass"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-[15.5px] font-bold text-white">Newest workers</h2>
            <Link to="/admin/workers" className="text-[13px] font-bold text-brand-300 hover:text-brand-300">
              All
            </Link>
          </div>

          <ul className="mt-4 space-y-3">
            {newWorkers.map((worker, index) => (
              <motion.li
                key={worker._id}
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + index * 0.06 }}
                className="flex items-center gap-3"
              >
                <Avatar name={worker.name} size="sm" online={worker.available} verified={worker.verified} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13.5px] font-bold text-white">{worker.name}</p>
                  <p className="truncate text-[11.5px] text-haze-400">
                    {worker.profession} · joined {timeAgo(worker.createdAt)}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-[12px] font-bold text-signal-warn">
                  <Star className="h-3 w-3 fill-signal-warn text-signal-warn" aria-hidden />
                  {worker.rating.toFixed(1)}
                </span>
              </motion.li>
            ))}
          </ul>
        </motion.section>
      </div>
    </div>
  )
}

export default AdminDashboardPage
