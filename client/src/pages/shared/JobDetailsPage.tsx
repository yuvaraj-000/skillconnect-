import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from '@tanstack/react-router'
import { motion } from 'framer-motion'
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock,
  IndianRupee,
  MapPin,
  Pencil,
  PhoneCall,
  PlayCircle,
  Star,
  User,
  Users,
  X,
  XCircle,
} from 'lucide-react'
import { ContactModal } from '@/components/feature/ContactModal'
import { ReviewModal } from '@/components/feature/ReviewModal'
import { Button, LinkButton } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/Modal'
import { EmptyState, Spinner } from '@/components/ui/Feedback'
import { Avatar, Chip, RatingStars, StatusBadge } from '@/components/ui/Primitives'
import { Reveal } from '@/components/ui/Motion'
import { useAppData } from '@/context/AppDataContext'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { getJobById } from '@/services/jobService'
import { toApiFailure } from '@/lib/api'
import { serviceFor } from '@/lib/constants'
import { areaOf, cn, distanceFor, formatDate, formatDayLabel, inr, matchWorkers, maskMobile } from '@/lib/utils'
import type { Job, Worker } from '@/types'

const TIMELINE: Array<{ key: keyof Job; label: string }> = [
  { key: 'createdAt', label: 'Job posted' },
  { key: 'acceptedAt', label: 'Worker accepted' },
  { key: 'startedAt', label: 'Work started' },
  { key: 'completedAt', label: 'Job completed' },
]

export function JobDetailsPage() {
  const { jobId } = useParams({ strict: false }) as { jobId: string }
  const navigate = useNavigate()
  const toast = useToast()
  const { user, role } = useAuth()
  const { jobs, workers, reviews, setJobStatus, declineJob } = useAppData()

  const [fetched, setFetched] = useState<{ job: Job; worker: Worker | null } | null>(null)
  const [loading, setLoading] = useState(false)
  const [busy, setBusy] = useState(false)
  const [contactWorker, setContactWorker] = useState<Worker | null>(null)
  const [reviewOpen, setReviewOpen] = useState(false)
  const [cancelOpen, setCancelOpen] = useState(false)

  const cached = jobs.find((row) => row._id === jobId)
  const job = cached ?? fetched?.job

  useEffect(() => {
    if (cached || !jobId) return
    setLoading(true)
    getJobById(jobId)
      .then((result) => setFetched(result))
      .finally(() => setLoading(false))
  }, [cached, jobId])

  const assignedWorker = useMemo(
    () => workers.find((worker) => worker._id === job?.workerId) ?? fetched?.worker ?? null,
    [workers, job?.workerId, fetched],
  )

  const applicants = useMemo(() => {
    if (!job || job.status !== 'open') return []
    return matchWorkers(job, workers, 4)
  }, [job, workers])

  const review = useMemo(() => reviews.find((row) => row.jobId === job?._id), [reviews, job?._id])

  if (loading) return <Spinner label="Loading job…" />

  if (!job) {
    return (
      <EmptyState
        icon={<XCircle className="h-7 w-7" />}
        title="Job not found"
        message="This job may have been cancelled or removed."
        action={<LinkButton to={role === 'worker' ? '/worker/jobs' : '/customer/bookings'}>Back to my jobs</LinkButton>}
      />
    )
  }

  const service = serviceFor(job.profession)
  const isOwner = job.customerId === user?.id
  const isAssigned = job.workerId === user?.id
  const canWork = role === 'worker' && (job.status === 'open' || isAssigned)
  const contactUnlocked = ['accepted', 'in_progress', 'completed'].includes(job.status) && (isOwner || isAssigned)

  const run = async (action: () => Promise<unknown>, message: string) => {
    setBusy(true)
    try {
      await action()
      toast.success(message)
    } catch (caught) {
      toast.error('Could not update the job', toApiFailure(caught).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => window.history.back()}
        className="mb-4 inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-haze-400 transition hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Back
      </button>

      <div className="grid gap-5 lg:grid-cols-3">
        {/* ------------------------------ main column ----------------------------- */}
        <div className="space-y-5 lg:col-span-2">
          <motion.article
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden rounded-[2rem] border border-white/[0.08] bg-white/[0.035] shadow-glass"
          >
            <div className={cn('h-1.5 bg-gradient-to-r', service.gradient)} />

            <div className="p-6 sm:p-7">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-3.5">
                  <span className={cn('grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br text-white shadow-glass', service.gradient)}>
                    <service.icon className="h-5 w-5" aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <h1 className="text-[20px] font-extrabold leading-snug tracking-tight text-white sm:text-[24px]">{job.title}</h1>
                    <p className="mt-1 text-[13.5px] font-semibold" style={{ color: service.accent }}>
                      {job.profession}
                      <span className="ml-2 font-normal text-haze-500">posted {formatDate(job.createdAt)}</span>
                    </p>
                  </div>
                </div>
                <StatusBadge status={job.status} />
              </div>

              {job.imageUrl && (
                <motion.img
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  src={job.imageUrl}
                  alt="Attached to this job"
                  className="mt-5 h-52 w-full rounded-2xl object-cover"
                />
              )}

              <p className="mt-5 whitespace-pre-line text-[15px] leading-relaxed text-haze-300">{job.description}</p>

              <dl className="mt-6 grid gap-4 border-t border-white/[0.08] pt-5 sm:grid-cols-2">
                {[
                  { icon: MapPin, label: 'Location', value: job.location },
                  { icon: CalendarDays, label: 'Preferred date', value: formatDayLabel(job.preferredDate) },
                  { icon: Clock, label: 'Preferred time', value: job.preferredTime || 'Any time' },
                  { icon: IndianRupee, label: 'Budget', value: inr(job.budget) },
                ].map((item) => {
                  const Icon = item.icon
                  return (
                    <div key={item.label} className="flex items-start gap-2.5">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/[0.04] text-haze-400">
                        <Icon className="h-4 w-4" aria-hidden />
                      </span>
                      <div className="min-w-0">
                        <dt className="text-[11.5px] font-bold uppercase tracking-wide text-haze-500">{item.label}</dt>
                        <dd className="mt-0.5 truncate text-[14px] font-semibold text-white">{item.value}</dd>
                      </div>
                    </div>
                  )
                })}
              </dl>

              {/* --------------------------- role actions --------------------------- */}
              <div className="mt-6 flex flex-wrap gap-2 border-t border-white/[0.08] pt-5">
                {canWork && job.status === 'open' && (
                  <>
                    <Button
                      variant="success"
                      loading={busy}
                      onClick={() =>
                        void run(
                          () => setJobStatus(job._id, 'accepted', { workerId: user?.id ?? '', workerName: user?.name ?? '' }),
                          'Job accepted successfully',
                        )
                      }
                      leftIcon={<CheckCircle2 className="h-4 w-4" />}
                    >
                      Accept job
                    </Button>
                    <Button
                      variant="outline"
                      disabled={busy}
                      onClick={() => void run(async () => { await declineJob(job._id); void navigate({ to: '/worker/jobs' }) }, 'Job rejected')}
                      leftIcon={<X className="h-4 w-4" />}
                    >
                      Reject
                    </Button>
                  </>
                )}

                {isAssigned && job.status === 'requested' && (
                  <>
                    <Button
                      variant="success"
                      loading={busy}
                      onClick={() => void run(() => setJobStatus(job._id, 'accepted', { workerId: user?.id ?? '', workerName: user?.name ?? '' }), 'Job accepted successfully')}
                      leftIcon={<CheckCircle2 className="h-4 w-4" />}
                    >
                      Accept request
                    </Button>
                    <Button variant="outline" disabled={busy} onClick={() => void run(() => declineJob(job._id), 'Job rejected')} leftIcon={<X className="h-4 w-4" />}>
                      Reject
                    </Button>
                  </>
                )}

                {isAssigned && job.status === 'accepted' && (
                  <Button loading={busy} onClick={() => void run(() => setJobStatus(job._id, 'in_progress'), 'Job started')} leftIcon={<PlayCircle className="h-4 w-4" />}>
                    Start job
                  </Button>
                )}

                {isAssigned && job.status === 'in_progress' && (
                  <Button variant="success" loading={busy} onClick={() => void run(() => setJobStatus(job._id, 'completed'), 'Job completed 🎉')} leftIcon={<CheckCircle2 className="h-4 w-4" />}>
                    Mark completed
                  </Button>
                )}

                {isOwner && ['open', 'requested'].includes(job.status) && (
                  <LinkButton to="/customer/post-job" variant="outline" leftIcon={<Pencil className="h-4 w-4" />}>
                    Post a similar job
                  </LinkButton>
                )}

                {isOwner && job.status === 'completed' && !review && (
                  <Button onClick={() => setReviewOpen(true)} leftIcon={<Star className="h-4 w-4" />}>
                    Rate worker
                  </Button>
                )}

                {(isOwner || isAssigned) && ['open', 'requested', 'accepted'].includes(job.status) && (
                  <Button variant="ghost" className="text-signal-alert hover:bg-signal-alert/12" onClick={() => setCancelOpen(true)} leftIcon={<XCircle className="h-4 w-4" />}>
                    Cancel job
                  </Button>
                )}

                {contactUnlocked && (
                  <a href={`tel:+91${isOwner ? assignedWorker?.mobile : job.customerMobile}`} className="contents">
                    <Button variant="outline" leftIcon={<PhoneCall className="h-4 w-4" />}>
                      Call {isOwner ? 'worker' : 'customer'}
                    </Button>
                  </a>
                )}
              </div>
            </div>
          </motion.article>

          {/* ------------------------------ applicants ------------------------------ */}
          {isOwner && job.status === 'open' && (
            <Reveal>
              <section className="rounded-3xl border border-white/[0.08] bg-white/[0.035] p-6 shadow-glass">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="flex items-center gap-2 text-[16px] font-bold text-white">
                    <Users className="h-4 w-4 text-brand-300" aria-hidden />
                    Matching workers ({applicants.length})
                  </h2>
                  <LinkButton to="/customer/matching" search={{ jobId: job._id }} size="sm" variant="outline">
                    View all matches
                  </LinkButton>
                </div>

                <ul className="mt-4 space-y-2.5">
                  {applicants.map((match, index) => (
                    <motion.li
                      key={match.worker._id}
                      initial={{ opacity: 0, x: -14 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.08 }}
                      className="flex flex-wrap items-center gap-3 rounded-2xl border border-white/[0.08] p-3.5 transition hover:border-brand-400/35 hover:bg-brand-500/08"
                    >
                      <Avatar name={match.worker.name} size="sm" online={match.worker.available} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[14px] font-bold text-white">{match.worker.name}</p>
                        <p className="truncate text-[12px] text-haze-400">
                          {match.distanceKm} km · {match.worker.experience}
                        </p>
                      </div>
                      <RatingStars value={match.worker.rating} size="sm" />
                      <Chip tone="brand">{match.score}% match</Chip>
                      <LinkButton to="/customer/worker/$workerId" params={{ workerId: match.worker._id }} size="sm" variant="outline">
                        View
                      </LinkButton>
                    </motion.li>
                  ))}
                  {!applicants.length && (
                    <li className="rounded-2xl bg-white/[0.04] p-4 text-center text-[13.5px] text-haze-400">
                      No matching workers are free right now — your job stays open and they are alerted as soon as they are.
                    </li>
                  )}
                </ul>
              </section>
            </Reveal>
          )}

          {/* -------------------------------- review -------------------------------- */}
          {review && (
            <Reveal>
              <section className="rounded-3xl border border-signal-warn/25 bg-signal-warn/12/50 p-6">
                <h2 className="flex items-center gap-2 text-[16px] font-bold text-white">
                  <Star className="h-4 w-4 fill-signal-warn text-signal-warn" aria-hidden />
                  Customer review
                </h2>
                <div className="mt-3">
                  <RatingStars value={review.rating} size="md" />
                </div>
                <p className="mt-3 text-[14.5px] leading-relaxed text-haze-200">“{review.comment}”</p>
                <p className="mt-2 text-[12.5px] text-haze-400">
                  {review.customerName} · {formatDate(review.createdAt)}
                </p>
              </section>
            </Reveal>
          )}
        </div>

        {/* -------------------------------- side rail ------------------------------ */}
        <aside className="space-y-5">
          {/* people */}
          <Reveal direction="left">
            <section className="rounded-3xl border border-white/[0.08] bg-white/[0.035] p-5 shadow-glass">
              <h2 className="text-[13px] font-bold uppercase tracking-wide text-haze-500">
                {role === 'worker' ? 'Customer' : 'Worker'}
              </h2>

              {role === 'worker' ? (
                <div className="mt-3 flex items-center gap-3">
                  <Avatar name={job.customerName} size="md" />
                  <div className="min-w-0">
                    <p className="truncate text-[14.5px] font-bold text-white">{job.customerName}</p>
                    <p className="text-[12.5px] text-haze-400">
                      {contactUnlocked ? `+91 ${job.customerMobile}` : maskMobile(job.customerMobile)}
                    </p>
                  </div>
                </div>
              ) : assignedWorker ? (
                <div className="mt-3">
                  <div className="flex items-center gap-3">
                    <Avatar name={assignedWorker.name} src={assignedWorker.photo} size="md" online={assignedWorker.available} verified={assignedWorker.verified} />
                    <div className="min-w-0">
                      <p className="truncate text-[14.5px] font-bold text-white">{assignedWorker.name}</p>
                      <p className="text-[12.5px] text-haze-400">
                        {assignedWorker.profession} · {distanceFor(assignedWorker._id, areaOf(assignedWorker.location) === areaOf(job.location))} km
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 grid gap-2">
                    <Button size="sm" variant="outline" fullWidth onClick={() => setContactWorker(assignedWorker)} leftIcon={<PhoneCall className="h-3.5 w-3.5" />}>
                      Contact worker
                    </Button>
                    <LinkButton to="/customer/worker/$workerId" params={{ workerId: assignedWorker._id }} size="sm" variant="ghost" fullWidth>
                      View profile
                    </LinkButton>
                  </div>
                </div>
              ) : (
                <div className="mt-3 rounded-2xl bg-white/[0.04] p-4 text-center">
                  <User className="mx-auto h-5 w-5 text-haze-600" aria-hidden />
                  <p className="mt-2 text-[13px] font-semibold text-haze-200">No worker assigned yet</p>
                  <p className="mt-0.5 text-[12px] text-haze-500">Matching workers have been alerted.</p>
                </div>
              )}
            </section>
          </Reveal>

          {/* timeline */}
          <Reveal direction="left" delay={0.1}>
            <section className="rounded-3xl border border-white/[0.08] bg-white/[0.035] p-5 shadow-glass">
              <h2 className="text-[13px] font-bold uppercase tracking-wide text-haze-500">Job timeline</h2>
              <ol className="mt-4 space-y-4 border-l-2 border-white/[0.08] pl-5">
                {TIMELINE.map((entry, index) => {
                  const stamp = job[entry.key] as string | undefined
                  const done = Boolean(stamp)
                  return (
                    <motion.li
                      key={entry.label}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1 + index * 0.09 }}
                      className="relative"
                    >
                      <span
                        className={cn(
                          'absolute -left-[27px] grid h-4 w-4 place-items-center rounded-full border-2 border-void-900',
                          done ? 'bg-signal-live' : 'bg-white/[0.10]',
                        )}
                      >
                        {done && <span className="h-1 w-1 rounded-full bg-white/[0.035]" />}
                      </span>
                      <p className={cn('text-[13.5px] font-semibold', done ? 'text-white' : 'text-haze-500')}>{entry.label}</p>
                      <p className="text-[11.5px] text-haze-500">{stamp ? formatDate(stamp) : 'Pending'}</p>
                    </motion.li>
                  )
                })}

                {job.status === 'cancelled' && (
                  <li className="relative">
                    <span className="absolute -left-[27px] grid h-4 w-4 place-items-center rounded-full border-2 border-void-900 bg-signal-alert" />
                    <p className="text-[13.5px] font-semibold text-signal-alert">Job cancelled</p>
                    <p className="text-[11.5px] text-haze-500">{formatDate(job.cancelledAt)}</p>
                  </li>
                )}
              </ol>
            </section>
          </Reveal>
        </aside>
      </div>

      <ContactModal worker={contactWorker} open={Boolean(contactWorker)} onClose={() => setContactWorker(null)} unlocked={contactUnlocked} />
      <ReviewModal job={job} open={reviewOpen} onClose={() => setReviewOpen(false)} />
      <ConfirmDialog
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        onConfirm={() => {
          setCancelOpen(false)
          void run(() => setJobStatus(job._id, 'cancelled'), 'Job cancelled')
        }}
        title="Cancel this job?"
        message={`“${job.title}” will be cancelled and everyone involved will be notified.`}
        confirmLabel="Yes, cancel it"
        cancelLabel="Keep it"
      />
    </div>
  )
}

export default JobDetailsPage
