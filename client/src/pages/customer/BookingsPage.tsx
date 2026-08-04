import { useMemo, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { CalendarCheck, Eye, PhoneCall, PlusCircle, Star, XCircle } from 'lucide-react'
import { PageHeader } from '@/components/layout/AppShell'
import { JobCard } from '@/components/cards/JobCard'
import { ContactModal } from '@/components/feature/ContactModal'
import { ReviewModal } from '@/components/feature/ReviewModal'
import { Button, LinkButton } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/Modal'
import { EmptyState, ErrorState, SkeletonGrid } from '@/components/ui/Feedback'
import { Tabs } from '@/components/ui/Primitives'
import { useAppData } from '@/context/AppDataContext'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { toApiFailure } from '@/lib/api'
import type { Job, JobStatus, Worker } from '@/types'

type TabKey = 'all' | 'pending' | 'accepted' | 'in_progress' | 'completed' | 'cancelled'

const TAB_FILTER: Record<TabKey, (job: Job) => boolean> = {
  all: () => true,
  pending: (job) => job.status === 'open' || job.status === 'requested',
  accepted: (job) => job.status === 'accepted',
  in_progress: (job) => job.status === 'in_progress',
  completed: (job) => job.status === 'completed',
  cancelled: (job) => job.status === 'cancelled',
}

export function BookingsPage() {
  const { user } = useAuth()
  const { jobs, workers, loading, error, refresh, refreshing, setJobStatus } = useAppData()
  const toast = useToast()

  const [tab, setTab] = useState<TabKey>('all')
  const [contactWorker, setContactWorker] = useState<Worker | null>(null)
  const [reviewJob, setReviewJob] = useState<Job | null>(null)
  const [cancelJob, setCancelJob] = useState<Job | null>(null)
  const [cancelling, setCancelling] = useState(false)

  const myJobs = useMemo(
    () => jobs.filter((job) => job.customerId === user?.id).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)),
    [jobs, user?.id],
  )

  const counts = useMemo(() => {
    const entries = (Object.keys(TAB_FILTER) as TabKey[]).map((key) => [key, myJobs.filter(TAB_FILTER[key]).length])
    return Object.fromEntries(entries) as Record<TabKey, number>
  }, [myJobs])

  const visible = useMemo(() => myJobs.filter(TAB_FILTER[tab]), [myJobs, tab])

  const confirmCancel = async () => {
    if (!cancelJob) return
    setCancelling(true)
    try {
      await setJobStatus(cancelJob._id, 'cancelled' as JobStatus)
      toast.success('Booking cancelled', `“${cancelJob.title}” has been cancelled.`)
      setCancelJob(null)
    } catch (caught) {
      toast.error('Could not cancel', toApiFailure(caught).message)
    } finally {
      setCancelling(false)
    }
  }

  if (error && !jobs.length) return <ErrorState onRetry={() => void refresh()} retrying={refreshing} />

  return (
    <div>
      <PageHeader
        title="My bookings"
        subtitle="Every job you have posted, from open request through to completed and rated."
        actions={
          <LinkButton to="/customer/post-job" leftIcon={<PlusCircle className="h-4 w-4" />}>
            Post a job
          </LinkButton>
        }
      />

      <Tabs
        className="mb-5"
        value={tab}
        onChange={setTab}
        tabs={[
          { value: 'all', label: 'All', count: counts.all },
          { value: 'pending', label: 'Pending', count: counts.pending },
          { value: 'accepted', label: 'Accepted', count: counts.accepted },
          { value: 'in_progress', label: 'In progress', count: counts.in_progress },
          { value: 'completed', label: 'Completed', count: counts.completed },
          { value: 'cancelled', label: 'Cancelled', count: counts.cancelled },
        ]}
      />

      {loading ? (
        <SkeletonGrid count={4} variant="job" className="lg:grid-cols-2" />
      ) : visible.length ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <AnimatePresence mode="popLayout">
            {visible.map((job) => {
              const worker = workers.find((row) => row._id === job.workerId) ?? null
              return (
                <JobCard
                  key={job._id}
                  job={job}
                  showCustomer={false}
                  showWorker={Boolean(job.workerName)}
                  highlight={job.status === 'in_progress'}
                  actions={
                    <>
                      <LinkButton to="/jobs/$jobId" params={{ jobId: job._id }} size="sm" variant="outline" leftIcon={<Eye className="h-3.5 w-3.5" />}>
                        View job
                      </LinkButton>

                      {worker && ['accepted', 'in_progress', 'completed'].includes(job.status) && (
                        <Button size="sm" variant="outline" onClick={() => setContactWorker(worker)} leftIcon={<PhoneCall className="h-3.5 w-3.5" />}>
                          Contact
                        </Button>
                      )}

                      {job.status === 'completed' && !job.reviewId && (
                        <Button size="sm" onClick={() => setReviewJob(job)} leftIcon={<Star className="h-3.5 w-3.5" />}>
                          Rate worker
                        </Button>
                      )}

                      {job.status === 'completed' && job.reviewId && (
                        <span className="inline-flex items-center gap-1.5 rounded-xl bg-signal-live/12 px-3 py-2 text-[12.5px] font-bold text-signal-live">
                          <Star className="h-3.5 w-3.5 fill-signal-live" aria-hidden />
                          Reviewed
                        </span>
                      )}

                      {['open', 'requested', 'accepted'].includes(job.status) && (
                        <Button size="sm" variant="ghost" className="text-signal-alert hover:bg-signal-alert/12" onClick={() => setCancelJob(job)} leftIcon={<XCircle className="h-3.5 w-3.5" />}>
                          Cancel
                        </Button>
                      )}
                    </>
                  }
                />
              )
            })}
          </AnimatePresence>
        </div>
      ) : (
        <EmptyState
          icon={<CalendarCheck className="h-7 w-7" />}
          title={tab === 'all' ? 'You haven’t booked any workers yet' : `No ${tab.replace('_', ' ')} bookings`}
          message={
            tab === 'all'
              ? 'Post your first job and matching workers nearby will be alerted straight away.'
              : 'Bookings will move into this tab as their status changes.'
          }
          action={
            tab === 'all' ? (
              <LinkButton to="/customer/post-job" leftIcon={<PlusCircle className="h-4 w-4" />}>
                Post a job
              </LinkButton>
            ) : (
              <Button variant="outline" onClick={() => setTab('all')}>
                View all bookings
              </Button>
            )
          }
        />
      )}

      <ContactModal worker={contactWorker} open={Boolean(contactWorker)} onClose={() => setContactWorker(null)} unlocked />
      <ReviewModal job={reviewJob} open={Boolean(reviewJob)} onClose={() => setReviewJob(null)} />
      <ConfirmDialog
        open={Boolean(cancelJob)}
        onClose={() => setCancelJob(null)}
        onConfirm={() => void confirmCancel()}
        loading={cancelling}
        title="Cancel this booking?"
        confirmLabel="Yes, cancel it"
        cancelLabel="Keep booking"
        message={
          <>
            “{cancelJob?.title}” will be cancelled{cancelJob?.workerName ? ` and ${cancelJob.workerName} will be notified` : ''}. You
            can always post the job again later.
          </>
        }
      />
    </div>
  )
}

export default BookingsPage
