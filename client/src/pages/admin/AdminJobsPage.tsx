import { useMemo, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { motion } from 'framer-motion'
import { Briefcase, Download } from 'lucide-react'
import { PageHeader } from '@/components/layout/AppShell'
import { Button, LinkButton } from '@/components/ui/Button'
import { Select } from '@/components/ui/Field'
import { EmptyState, SkeletonGrid } from '@/components/ui/Feedback'
import { FilterPills, SearchBar, StatusBadge } from '@/components/ui/Primitives'
import { useAppData } from '@/context/AppDataContext'
import { useToast } from '@/context/ToastContext'
import { PROFESSIONS } from '@/lib/constants'
import { formatDate, formatDayLabel, inr } from '@/lib/utils'
import type { JobStatus, Profession } from '@/types'

const STATUSES: Array<{ value: JobStatus | 'all'; label: string }> = [
  { value: 'all', label: 'All statuses' },
  { value: 'open', label: 'Open' },
  { value: 'requested', label: 'Awaiting worker' },
  { value: 'accepted', label: 'Accepted' },
  { value: 'in_progress', label: 'In progress' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
]

export function AdminJobsPage() {
  const { jobs, loading } = useAppData()
  const toast = useToast()

  const [query, setQuery] = useState('')
  const [profession, setProfession] = useState<Profession | 'all'>('all')
  const [status, setStatus] = useState<JobStatus | 'all'>('all')

  const rows = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return jobs.filter((job) => {
      if (profession !== 'all' && job.profession !== profession) return false
      if (status !== 'all' && job.status !== status) return false
      if (needle && ![job.title, job.customerName, job.workerName ?? '', job.location].join(' ').toLowerCase().includes(needle)) return false
      return true
    })
  }, [jobs, query, profession, status])

  const exportCsv = () => {
    const header = ['Title', 'Profession', 'Customer', 'Worker', 'Status', 'Location', 'Date', 'Budget']
    const lines = rows.map((job) =>
      [job.title, job.profession, job.customerName, job.workerName ?? '', job.status, job.location, job.preferredDate, job.budget]
        .map((value) => `"${String(value).replace(/"/g, '""')}"`)
        .join(','),
    )
    const blob = new Blob([[header.join(','), ...lines].join('\n')], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `skillconnect-jobs-${new Date().toISOString().slice(0, 10)}.csv`
    anchor.click()
    URL.revokeObjectURL(url)
    toast.success('Export ready', `${rows.length} jobs exported.`)
  }

  return (
    <div>
      <PageHeader
        title="Jobs"
        subtitle={`${rows.length} of ${jobs.length} jobs on the platform`}
        actions={
          <Button variant="outline" onClick={exportCsv} leftIcon={<Download className="h-4 w-4" />}>
            Export CSV
          </Button>
        }
      />

      <div className="mb-5 space-y-3">
        <div className="flex flex-col gap-2 sm:flex-row">
          <SearchBar className="flex-1" value={query} onChange={setQuery} placeholder="Search by job, customer, worker or area…" />
          <Select
            containerClassName="sm:w-56"
            options={STATUSES.map((item) => ({ value: item.value, label: item.label }))}
            value={status}
            onChange={(event) => setStatus(event.target.value as JobStatus | 'all')}
          />
        </div>

        <FilterPills
          value={profession}
          onChange={setProfession}
          options={[{ value: 'all' as const, label: 'All trades' }, ...PROFESSIONS.map((item) => ({ value: item, label: item }))]}
          counts={{
            all: jobs.length,
            ...Object.fromEntries(PROFESSIONS.map((item) => [item, jobs.filter((job) => job.profession === item).length])),
          }}
        />
      </div>

      {loading ? (
        <SkeletonGrid count={6} variant="job" />
      ) : rows.length ? (
        <div className="overflow-hidden rounded-3xl border border-white/[0.08] bg-white/[0.035] shadow-glass">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left">
              <thead className="bg-white/[0.03] text-[11.5px] font-bold uppercase tracking-wide text-haze-400">
                <tr>
                  <th className="px-5 py-3">Job title</th>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Worker</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Location</th>
                  <th className="px-5 py-3 text-right">Budget</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody>
                {rows.map((job, index) => (
                  <motion.tr
                    key={job._id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(index * 0.03, 0.4) }}
                    className="border-t border-white/[0.06] transition-colors hover:bg-brand-500/08"
                  >
                    <td className="px-5 py-3">
                      <Link to="/jobs/$jobId" params={{ jobId: job._id }} className="block max-w-[240px] truncate text-[13.5px] font-bold text-white hover:text-brand-300">
                        {job.title}
                      </Link>
                      <span className="text-[11.5px] text-haze-500">
                        {job.profession} · posted {formatDate(job.createdAt)}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-[13px] text-haze-300">{job.customerName}</td>
                    <td className="px-5 py-3 text-[13px] text-haze-300">{job.workerName || '—'}</td>
                    <td className="px-5 py-3">
                      <StatusBadge status={job.status} animated={false} />
                    </td>
                    <td className="px-5 py-3 text-[13px] text-haze-300">{formatDayLabel(job.preferredDate)}</td>
                    <td className="px-5 py-3 text-[13px] text-haze-300">{job.location}</td>
                    <td className="px-5 py-3 text-right text-[13px] font-bold text-white">{inr(job.budget)}</td>
                    <td className="px-5 py-3 text-right">
                      <LinkButton to="/jobs/$jobId" params={{ jobId: job._id }} size="sm" variant="outline">
                        Open
                      </LinkButton>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <EmptyState
          icon={<Briefcase className="h-7 w-7" />}
          title="No jobs match those filters"
          message="Try a different trade or status."
          action={
            <Button
              variant="outline"
              onClick={() => {
                setQuery('')
                setProfession('all')
                setStatus('all')
              }}
            >
              Reset filters
            </Button>
          }
        />
      )}
    </div>
  )
}

export default AdminJobsPage
