import { useMemo, useState } from 'react'
import { useSearch } from '@tanstack/react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2, Eye, Inbox, PhoneCall, PlayCircle, X } from 'lucide-react'
import { PageHeader } from '@/components/layout/AppShell'
import { JobCard } from '@/components/cards/JobCard'
import { Button, LinkButton } from '@/components/ui/Button'
import { ConfirmDialog, Modal } from '@/components/ui/Modal'
import { EmptyState, ErrorState, SkeletonGrid } from '@/components/ui/Feedback'
import { Tabs } from '@/components/ui/Primitives'
import { SuccessCheck } from '@/components/ui/Motion'
import { useAppData } from '@/context/AppDataContext'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { toApiFailure } from '@/lib/api'
import { maskMobile } from '@/lib/utils'
import type { Job } from '@/types'

type TabKey = 'new' | 'accepted' | 'in_progress' | 'completed' | 'rejected'

export function WorkerJobsPage() {
  const { user } = useAuth()
  const { jobs, workers, loading, error, refresh, refreshing, setJobStatus, declineJob } = useAppData()
  const toast = useToast()
  const search = useSearch({ strict: false }) as { tab?: string }

  const [tab, setTab] = useState<TabKey>((search.tab as TabKey) ?? 'new')
  const [busyJob, setBusyJob] = useState<string | null>(null)
  const [completedJob, setCompletedJob] = useState<Job | null>(null)
  const [confirmComplete, setConfirmComplete] = useState<Job | null>(null)

  const me = workers.find((worker) => worker._id === user?.id)
  const profession = me?.profession ?? user?.profession

  const buckets = useMemo(() => {
    const mine = jobs.filter((job) => job.workerId === user?.id)
    return {
      new: jobs.filter(
        (job) =>
          (job.status === 'open' && job.profession === profession && !(job.rejectedBy ?? []).includes(user?.id ?? '')) ||
          (job.status === 'requested' && job.workerId === user?.id),
      ),
      accepted: mine.filter((job) => job.status === 'accepted'),
      in_progress: mine.filter((job) => job.status === 'in_progress'),
      completed: mine.filter((job) => job.status === 'completed'),
      rejected: jobs.filter((job) => (job.rejectedBy ?? []).includes(user?.id ?? '')),
    } satisfies Record<TabKey, Job[]>
  }, [jobs, user?.id, profession])

  const visible = buckets[tab]

  const move = async (job: Job, to: 'accepted' | 'in_progress' | 'completed') => {
    setBusyJob(job._id)
    try {
      const worker = to === 'accepted' ? { workerId: user?.id ?? '', workerName: user?.name ?? '' } : undefined
      await setJobStatus(job._id, to, worker)

      if (to === 'accepted') toast.success('Job accepted successfully', `${job.customerName}’s contact details are now unlocked.`)
      if (to === 'in_progress') toast.success('Job started', 'The customer has been notified you are on the way.')
      if (to === 'completed') {
        setCompletedJob(job)
        toast.success('Job completed 🎉', 'The customer can now rate your work.')
      }
    } catch (caught) {
      toast.error('Could not update the job', toApiFailure(caught).message)
    } finally {
      setBusyJob(null)
      setConfirmComplete(null)
    }
  }

  const reject = async (job: Job) => {
    setBusyJob(job._id)
    try {
      await declineJob(job._id)
      toast.info('Job rejected', 'It has been moved out of your new requests.')
    } catch (caught) {
      toast.error('Could not reject the job', toApiFailure(caught).message)
    } finally {
      setBusyJob(null)
    }
  }

  if (error && !jobs.length) return <ErrorState onRetry={() => void refresh()} retrying={refreshing} />

  const emptyCopy: Record<TabKey, { title: string; message: string }> = {
    new: { title: 'No new job alerts yet.', message: 'New matching jobs will appear here as soon as customers nearby post them.' },
    accepted: { title: 'No accepted jobs', message: 'Jobs you accept move here until you start them.' },
    in_progress: { title: 'Nothing in progress', message: 'Start an accepted job and it will show up here.' },
    completed: { title: 'No completed jobs yet', message: 'Finished jobs are listed here with their payment and rating.' },
    rejected: { title: 'No rejected jobs', message: 'Jobs you decline are kept here for your reference.' },
  }

  return (
    <div>
      <PageHeader
        title="My jobs"
        subtitle="Every job alert and booking, from new request through to completed."
        actions={
          <LinkButton to="/worker/dashboard" variant="outline">
            Back to dashboard
          </LinkButton>
        }
      />

      <Tabs
        className="mb-5"
        value={tab}
        onChange={setTab}
        tabs={[
          { value: 'new', label: 'New requests', count: buckets.new.length },
          { value: 'accepted', label: 'Accepted', count: buckets.accepted.length },
          { value: 'in_progress', label: 'In progress', count: buckets.in_progress.length },
          { value: 'completed', label: 'Completed', count: buckets.completed.length },
          { value: 'rejected', label: 'Rejected', count: buckets.rejected.length },
        ]}
      />

      {loading ? (
        <SkeletonGrid count={4} variant="job" className="lg:grid-cols-2" />
      ) : visible.length ? (
        <motion.div layout className="grid gap-4 sm:grid-cols-2">
          <AnimatePresence mode="popLayout">
            {visible.map((job) => (
              <JobCard
                key={job._id}
                job={job}
                showDistance={tab === 'new'}
                highlight={job.status === 'in_progress'}
                actions={
                  <>
                    {tab === 'new' && (
                      <>
                        <Button size="sm" variant="success" loading={busyJob === job._id} onClick={() => void move(job, 'accepted')} leftIcon={<CheckCircle2 className="h-3.5 w-3.5" />}>
                          Accept
                        </Button>
                        <Button size="sm" variant="outline" disabled={busyJob === job._id} onClick={() => void reject(job)} leftIcon={<X className="h-3.5 w-3.5" />}>
                          Reject
                        </Button>
                      </>
                    )}

                    {tab === 'accepted' && (
                      <>
                        <Button size="sm" loading={busyJob === job._id} onClick={() => void move(job, 'in_progress')} leftIcon={<PlayCircle className="h-3.5 w-3.5" />}>
                          Start job
                        </Button>
                        <a href={`tel:+91${job.customerMobile}`} className="contents">
                          <Button size="sm" variant="outline" leftIcon={<PhoneCall className="h-3.5 w-3.5" />}>
                            Call customer
                          </Button>
                        </a>
                      </>
                    )}

                    {tab === 'in_progress' && (
                      <>
                        <Button size="sm" variant="success" loading={busyJob === job._id} onClick={() => setConfirmComplete(job)} leftIcon={<CheckCircle2 className="h-3.5 w-3.5" />}>
                          Mark completed
                        </Button>
                        <a href={`tel:+91${job.customerMobile}`} className="contents">
                          <Button size="sm" variant="outline" leftIcon={<PhoneCall className="h-3.5 w-3.5" />}>
                            Call customer
                          </Button>
                        </a>
                      </>
                    )}

                    <LinkButton to="/jobs/$jobId" params={{ jobId: job._id }} size="sm" variant={tab === 'completed' || tab === 'rejected' ? 'outline' : 'ghost'} leftIcon={<Eye className="h-3.5 w-3.5" />}>
                      View details
                    </LinkButton>

                    {['accepted', 'in_progress'].includes(job.status) && job.customerMobile && (
                      <span className="inline-flex items-center rounded-xl bg-signal-live/12 px-2.5 py-2 text-[12px] font-bold text-signal-live">
                        +91 {job.customerMobile}
                      </span>
                    )}
                    {tab === 'new' && job.customerMobile && (
                      <span className="inline-flex items-center rounded-xl bg-white/[0.07] px-2.5 py-2 text-[12px] font-semibold text-haze-400">
                        {maskMobile(job.customerMobile)} · unlocks on accept
                      </span>
                    )}
                  </>
                }
              />
            ))}
          </AnimatePresence>
        </motion.div>
      ) : (
        <EmptyState
          icon={<Inbox className="h-7 w-7" />}
          title={emptyCopy[tab].title}
          message={emptyCopy[tab].message}
          action={
            tab === 'new' ? (
              <LinkButton to="/worker/profile">Improve my profile</LinkButton>
            ) : (
              <Button variant="outline" onClick={() => setTab('new')}>
                See new requests
              </Button>
            )
          }
        />
      )}

      {/* completion celebration */}
      <Modal open={Boolean(completedJob)} onClose={() => setCompletedJob(null)} size="sm" hideClose>
        <div className="py-5 text-center">
          <div className="mx-auto w-fit">
            <SuccessCheck size={88} />
          </div>
          <motion.h3 initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} className="mt-5 text-xl font-extrabold text-white">
            Job completed 🎉
          </motion.h3>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.55 }} className="mt-2 text-[14.5px] leading-relaxed text-haze-400">
            “{completedJob?.title}” is done. {completedJob?.customerName} has been asked to rate your work — good ratings
            get you matched first.
          </motion.p>
          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
            <Button variant="outline" onClick={() => setCompletedJob(null)}>
              Close
            </Button>
            <Button
              onClick={() => {
                setCompletedJob(null)
                setTab('completed')
              }}
            >
              View completed jobs
            </Button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(confirmComplete)}
        onClose={() => setConfirmComplete(null)}
        onConfirm={() => confirmComplete && void move(confirmComplete, 'completed')}
        loading={Boolean(busyJob)}
        tone="primary"
        title="Mark this job as completed?"
        confirmLabel="Yes, it’s done"
        message={
          <>
            Confirm that “{confirmComplete?.title}” is finished and payment has been settled with {confirmComplete?.customerName}. They
            will be asked to rate your work.
          </>
        }
      />
    </div>
  )
}

export default WorkerJobsPage
