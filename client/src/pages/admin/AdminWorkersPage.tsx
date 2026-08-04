import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { BadgeCheck, Download, ShieldOff, Users } from 'lucide-react'
import { PageHeader } from '@/components/layout/AppShell'
import { Button } from '@/components/ui/Button'
import { Select } from '@/components/ui/Field'
import { EmptyState, SkeletonGrid } from '@/components/ui/Feedback'
import { Avatar, Chip, FilterPills, RatingStars, SearchBar } from '@/components/ui/Primitives'
import { useAppData } from '@/context/AppDataContext'
import { useToast } from '@/context/ToastContext'
import { adminUpdateWorker } from '@/services/workerService'
import { toApiFailure } from '@/lib/api'
import { PROFESSIONS } from '@/lib/constants'
import { formatDate, inr } from '@/lib/utils'
import type { Profession } from '@/types'

type StatusFilter = 'all' | 'verified' | 'unverified' | 'available' | 'busy'

export function AdminWorkersPage() {
  const { workers, jobs, loading, refresh } = useAppData()
  const toast = useToast()

  const [query, setQuery] = useState('')
  const [profession, setProfession] = useState<Profession | 'all'>('all')
  const [status, setStatus] = useState<StatusFilter>('all')
  const [busyId, setBusyId] = useState<string | null>(null)

  const rows = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return workers.filter((worker) => {
      if (profession !== 'all' && worker.profession !== profession) return false
      if (status === 'verified' && !worker.verified) return false
      if (status === 'unverified' && worker.verified) return false
      if (status === 'available' && !worker.available) return false
      if (status === 'busy' && worker.available) return false
      if (needle && ![worker.name, worker.mobile, worker.location, worker.profession].join(' ').toLowerCase().includes(needle)) return false
      return true
    })
  }, [workers, query, profession, status])

  const jobCount = (workerId: string) => jobs.filter((job) => job.workerId === workerId).length

  const toggleVerification = async (workerId: string, verified: boolean) => {
    setBusyId(workerId)
    try {
      await adminUpdateWorker(workerId, { verified })
      toast.success(verified ? 'Worker verified' : 'Verification removed')
      void refresh({ silent: true })
    } catch (caught) {
      toast.error('Could not update the worker', toApiFailure(caught).message)
    } finally {
      setBusyId(null)
    }
  }

  const exportCsv = () => {
    const header = ['Name', 'Mobile', 'Profession', 'Experience', 'Location', 'Rating', 'Completed jobs', 'Verified']
    const lines = rows.map((worker) =>
      [worker.name, worker.mobile, worker.profession, worker.experience, worker.location, worker.rating, worker.completedJobs, worker.verified ? 'yes' : 'no']
        .map((value) => `"${String(value).replace(/"/g, '""')}"`)
        .join(','),
    )
    const blob = new Blob([[header.join(','), ...lines].join('\n')], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `skillconnect-workers-${new Date().toISOString().slice(0, 10)}.csv`
    anchor.click()
    URL.revokeObjectURL(url)
    toast.success('Export ready', `${rows.length} workers exported to CSV.`)
  }

  return (
    <div>
      <PageHeader
        title="Workers"
        subtitle={`${rows.length} of ${workers.length} registered workers`}
        actions={
          <Button variant="outline" onClick={exportCsv} leftIcon={<Download className="h-4 w-4" />}>
            Export CSV
          </Button>
        }
      />

      <div className="mb-5 space-y-3">
        <div className="flex flex-col gap-2 sm:flex-row">
          <SearchBar className="flex-1" value={query} onChange={setQuery} placeholder="Search by name, mobile, area…" />
          <Select
            containerClassName="sm:w-52"
            options={[
              { value: 'all', label: 'All statuses' },
              { value: 'verified', label: 'Verified' },
              { value: 'unverified', label: 'Not verified' },
              { value: 'available', label: 'Available' },
              { value: 'busy', label: 'Busy' },
            ]}
            value={status}
            onChange={(event) => setStatus(event.target.value as StatusFilter)}
          />
        </div>

        <FilterPills
          value={profession}
          onChange={setProfession}
          options={[{ value: 'all' as const, label: 'All trades' }, ...PROFESSIONS.map((item) => ({ value: item, label: item }))]}
          counts={{
            all: workers.length,
            ...Object.fromEntries(PROFESSIONS.map((item) => [item, workers.filter((worker) => worker.profession === item).length])),
          }}
        />
      </div>

      {loading ? (
        <SkeletonGrid count={6} />
      ) : rows.length ? (
        <div className="overflow-hidden rounded-3xl border border-white/[0.08] bg-white/[0.035] shadow-glass">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[840px] text-left">
              <thead className="bg-white/[0.03] text-[11.5px] font-bold uppercase tracking-wide text-haze-400">
                <tr>
                  <th className="px-5 py-3">Worker</th>
                  <th className="px-5 py-3">Trade</th>
                  <th className="px-5 py-3">Area</th>
                  <th className="px-5 py-3">Rating</th>
                  <th className="px-5 py-3">Jobs</th>
                  <th className="px-5 py-3">Rate</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((worker, index) => (
                  <motion.tr
                    key={worker._id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(index * 0.03, 0.4) }}
                    className="border-t border-white/[0.06] transition-colors hover:bg-brand-500/08"
                  >
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar name={worker.name} src={worker.photo} size="sm" online={worker.available} />
                        <div className="min-w-0">
                          <p className="truncate text-[13.5px] font-bold text-white">{worker.name}</p>
                          <p className="text-[11.5px] text-haze-500">
                            +91 {worker.mobile} · joined {formatDate(worker.createdAt)}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <p className="text-[13px] font-semibold text-haze-100">{worker.profession}</p>
                      <p className="text-[11.5px] text-haze-500">{worker.experience}</p>
                    </td>
                    <td className="px-5 py-3 text-[13px] text-haze-300">{worker.location}</td>
                    <td className="px-5 py-3">
                      <RatingStars value={worker.rating} count={worker.ratingCount} size="sm" />
                    </td>
                    <td className="px-5 py-3 text-[13px] text-haze-300">
                      {worker.completedJobs}
                      <span className="text-haze-500"> · {jobCount(worker._id)} on platform</span>
                    </td>
                    <td className="px-5 py-3 text-[13px] font-semibold text-haze-100">{inr(worker.hourlyRate)}</td>
                    <td className="px-5 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        <Chip tone={worker.verified ? 'brand' : 'neutral'}>{worker.verified ? 'Verified' : 'Unverified'}</Chip>
                        <Chip tone={worker.available ? 'success' : 'neutral'}>{worker.available ? 'Available' : 'Busy'}</Chip>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <Button
                        size="sm"
                        variant={worker.verified ? 'ghost' : 'soft'}
                        loading={busyId === worker._id}
                        onClick={() => void toggleVerification(worker._id, !worker.verified)}
                        leftIcon={worker.verified ? <ShieldOff className="h-3.5 w-3.5" /> : <BadgeCheck className="h-3.5 w-3.5" />}
                      >
                        {worker.verified ? 'Unverify' : 'Verify'}
                      </Button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <EmptyState
          icon={<Users className="h-7 w-7" />}
          title="No workers match those filters"
          message="Try a different trade or clear the search."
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

export default AdminWorkersPage
