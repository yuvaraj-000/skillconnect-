import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Calendar, Download, FileText, Filter, TrendingUp } from 'lucide-react'
import { PageHeader } from '@/components/layout/AppShell'
import { Button } from '@/components/ui/Button'
import { Select } from '@/components/ui/Field'
import { ChartCard, Sparkline } from '@/components/charts/Charts'
import { EmptyState } from '@/components/ui/Feedback'
import { StatusBadge } from '@/components/ui/Primitives'
import { useAppData } from '@/context/AppDataContext'
import { useToast } from '@/context/ToastContext'
import { PROFESSIONS } from '@/lib/constants'
import { formatDate, inr } from '@/lib/utils'
import type { JobStatus, Profession } from '@/types'

type Period = '7d' | '30d' | '90d' | 'all'

const PERIODS: Array<{ value: Period; label: string; days: number }> = [
  { value: '7d', label: 'Last 7 days', days: 7 },
  { value: '30d', label: 'Last 30 days', days: 30 },
  { value: '90d', label: 'Last 90 days', days: 90 },
  { value: 'all', label: 'All time', days: 9999 },
]

export function AdminReportsPage() {
  const { jobs, workers, reviews } = useAppData()
  const toast = useToast()

  const [period, setPeriod] = useState<Period>('30d')
  const [profession, setProfession] = useState<Profession | 'all'>('all')
  const [status, setStatus] = useState<JobStatus | 'all'>('all')

  const days = PERIODS.find((item) => item.value === period)?.days ?? 30
  const since = Date.now() - days * 86400000

  const rows = useMemo(
    () =>
      jobs.filter((job) => {
        if (new Date(job.createdAt).getTime() < since) return false
        if (profession !== 'all' && job.profession !== profession) return false
        if (status !== 'all' && job.status !== status) return false
        return true
      }),
    [jobs, since, profession, status],
  )

  const summary = useMemo(() => {
    const completed = rows.filter((job) => job.status === 'completed')
    const cancelled = rows.filter((job) => job.status === 'cancelled')
    return {
      total: rows.length,
      completed: completed.length,
      cancelled: cancelled.length,
      value: completed.reduce((sum, job) => sum + (job.budget || 0), 0),
      averageValue: completed.length ? Math.round(completed.reduce((sum, job) => sum + (job.budget || 0), 0) / completed.length) : 0,
      newWorkers: workers.filter((worker) => new Date(worker.createdAt).getTime() >= since).length,
      newReviews: reviews.filter((review) => new Date(review.createdAt).getTime() >= since).length,
    }
  }, [rows, workers, reviews, since])

  /** Daily job counts across the selected window, for the sparkline. */
  const trend = useMemo(() => {
    const buckets = Math.min(days, 30)
    return Array.from({ length: buckets }).map((_, index) => {
      const start = Date.now() - (buckets - index) * 86400000
      const end = start + 86400000
      return rows.filter((job) => {
        const created = new Date(job.createdAt).getTime()
        return created >= start && created < end
      }).length
    })
  }, [rows, days])

  const download = (format: 'csv' | 'json') => {
    if (!rows.length) {
      toast.error('Nothing to export', 'No jobs match the current report filters.')
      return
    }

    let blob: Blob
    if (format === 'json') {
      blob = new Blob([JSON.stringify({ generatedAt: new Date().toISOString(), filters: { period, profession, status }, summary, jobs: rows }, null, 2)], {
        type: 'application/json',
      })
    } else {
      const header = ['Job ID', 'Title', 'Profession', 'Customer', 'Worker', 'Status', 'Location', 'Posted', 'Budget']
      const lines = rows.map((job) =>
        [job._id, job.title, job.profession, job.customerName, job.workerName ?? '', job.status, job.location, job.createdAt, job.budget]
          .map((value) => `"${String(value).replace(/"/g, '""')}"`)
          .join(','),
      )
      blob = new Blob([[header.join(','), ...lines].join('\n')], { type: 'text/csv;charset=utf-8' })
    }

    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `skillconnect-report-${period}-${new Date().toISOString().slice(0, 10)}.${format}`
    anchor.click()
    URL.revokeObjectURL(url)
    toast.success('Report downloaded', `${rows.length} jobs exported as ${format.toUpperCase()}.`)
  }

  return (
    <div>
      <PageHeader
        title="Reports"
        subtitle="Build a filtered view of platform activity and export it."
        actions={
          <>
            <Button variant="outline" onClick={() => download('json')} leftIcon={<FileText className="h-4 w-4" />}>
              JSON
            </Button>
            <Button onClick={() => download('csv')} leftIcon={<Download className="h-4 w-4" />}>
              Export CSV
            </Button>
          </>
        }
      />

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6 rounded-3xl border border-white/[0.08] bg-white/[0.035] p-5 shadow-glass"
      >
        <p className="flex items-center gap-1.5 text-[13px] font-bold text-haze-200">
          <Filter className="h-4 w-4 text-brand-300" aria-hidden />
          Report filters
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <Select
            label="Period"
            options={PERIODS.map((item) => ({ value: item.value, label: item.label }))}
            value={period}
            onChange={(event) => setPeriod(event.target.value as Period)}
          />
          <Select
            label="Profession"
            options={[{ value: 'all', label: 'All trades' }, ...PROFESSIONS.map((item) => ({ value: item, label: item }))]}
            value={profession}
            onChange={(event) => setProfession(event.target.value as Profession | 'all')}
          />
          <Select
            label="Status"
            options={[
              { value: 'all', label: 'All statuses' },
              { value: 'open', label: 'Open' },
              { value: 'accepted', label: 'Accepted' },
              { value: 'in_progress', label: 'In progress' },
              { value: 'completed', label: 'Completed' },
              { value: 'cancelled', label: 'Cancelled' },
            ]}
            value={status}
            onChange={(event) => setStatus(event.target.value as JobStatus | 'all')}
          />
        </div>
      </motion.div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Jobs in period', value: String(summary.total) },
          { label: 'Completed', value: String(summary.completed) },
          { label: 'Completed value', value: inr(summary.value) },
          { label: 'Average job value', value: inr(summary.averageValue) },
        ].map((row, index) => (
          <motion.div
            key={row.label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.07 }}
            className="rounded-3xl border border-white/[0.08] bg-white/[0.035] p-5 shadow-glass"
          >
            <p className="text-[11.5px] font-bold uppercase tracking-wide text-haze-500">{row.label}</p>
            <p className="mt-1.5 text-2xl font-extrabold text-white">{row.value}</p>
          </motion.div>
        ))}
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-3">
        <ChartCard className="lg:col-span-2" title="Jobs posted per day" subtitle={`Daily volume across the ${PERIODS.find((item) => item.value === period)?.label.toLowerCase()}`} delay={0.1}>
          <Sparkline points={trend.length ? trend : [0, 0]} className="h-24" />
          <div className="mt-2 flex items-center justify-between text-[11.5px] text-haze-500">
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3 w-3" aria-hidden />
              {trend.length} day window
            </span>
            <span className="inline-flex items-center gap-1 font-semibold text-signal-live">
              <TrendingUp className="h-3 w-3" aria-hidden />
              peak {Math.max(...trend, 0)} jobs in a day
            </span>
          </div>
        </ChartCard>

        <ChartCard title="Period activity" subtitle="Beyond jobs" delay={0.16}>
          <ul className="space-y-3 text-[13.5px]">
            <li className="flex items-center justify-between">
              <span className="text-haze-300">New worker registrations</span>
              <span className="font-bold text-white">{summary.newWorkers}</span>
            </li>
            <li className="flex items-center justify-between">
              <span className="text-haze-300">Reviews submitted</span>
              <span className="font-bold text-white">{summary.newReviews}</span>
            </li>
            <li className="flex items-center justify-between">
              <span className="text-haze-300">Jobs cancelled</span>
              <span className="font-bold text-signal-alert">{summary.cancelled}</span>
            </li>
            <li className="flex items-center justify-between border-t border-white/[0.08] pt-3">
              <span className="text-haze-300">Completion rate</span>
              <span className="font-bold text-signal-live">
                {summary.total ? Math.round((summary.completed / summary.total) * 100) : 0}%
              </span>
            </li>
          </ul>
        </ChartCard>
      </div>

      <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.24 }} className="mt-6">
        {rows.length ? (
          <div className="overflow-hidden rounded-3xl border border-white/[0.08] bg-white/[0.035] shadow-glass">
            <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
              <h2 className="text-[15.5px] font-bold text-white">Report preview ({rows.length} jobs)</h2>
              <span className="text-[12px] text-haze-500">Generated {formatDate(new Date().toISOString())}</span>
            </div>
            <div className="max-h-[480px] overflow-auto">
              <table className="w-full min-w-[760px] text-left">
                <thead className="sticky top-0 bg-white/[0.04]/90 text-[11.5px] font-bold uppercase tracking-wide text-haze-400 backdrop-blur">
                  <tr>
                    <th className="px-5 py-3">Job</th>
                    <th className="px-5 py-3">Customer</th>
                    <th className="px-5 py-3">Worker</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3">Posted</th>
                    <th className="px-5 py-3 text-right">Budget</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((job) => (
                    <tr key={job._id} className="border-t border-white/[0.06] hover:bg-brand-500/08">
                      <td className="px-5 py-2.5">
                        <p className="max-w-[240px] truncate text-[13px] font-semibold text-white">{job.title}</p>
                        <p className="text-[11px] text-haze-500">{job.profession}</p>
                      </td>
                      <td className="px-5 py-2.5 text-[12.5px] text-haze-300">{job.customerName}</td>
                      <td className="px-5 py-2.5 text-[12.5px] text-haze-300">{job.workerName || '—'}</td>
                      <td className="px-5 py-2.5">
                        <StatusBadge status={job.status} animated={false} />
                      </td>
                      <td className="px-5 py-2.5 text-[12.5px] text-haze-300">{formatDate(job.createdAt)}</td>
                      <td className="px-5 py-2.5 text-right text-[12.5px] font-bold text-white">{inr(job.budget)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <EmptyState
            icon={<FileText className="h-7 w-7" />}
            title="No jobs in this report"
            message="Widen the period or clear a filter to see results."
            action={
              <Button
                variant="outline"
                onClick={() => {
                  setPeriod('all')
                  setProfession('all')
                  setStatus('all')
                }}
              >
                Reset report
              </Button>
            }
          />
        )}
      </motion.div>
    </div>
  )
}

export default AdminReportsPage
