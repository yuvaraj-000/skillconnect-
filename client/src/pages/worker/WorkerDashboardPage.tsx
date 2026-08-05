import { useMemo, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowRight,
  BellRing,
  Briefcase,
  CheckCircle2,
  IndianRupee,
  Inbox,
  MapPin,
  Radar,
  Star,
  TrendingUp,
  Wallet,
  X,
} from 'lucide-react'
import { PageHeader } from '@/components/layout/AppShell'
import { StatsCard } from '@/components/cards/StatsCard'
import { JobCard } from '@/components/cards/JobCard'
import { JobAlertPreview } from '@/components/feature/JobAlert'
import { SectionHeading } from '@/pages/customer/CustomerDashboardPage'
import { Button, LinkButton } from '@/components/ui/Button'
import { EmptyState, ErrorState, SkeletonGrid, StatCardSkeleton } from '@/components/ui/Feedback'
import { Reveal } from '@/components/ui/Motion'
import { Avatar, ProgressBar, Switch } from '@/components/ui/Primitives'
import { useAppData } from '@/context/AppDataContext'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { updateWorker } from '@/services/workerService'
import { toApiFailure } from '@/lib/api'
import { areaOf, cn, distanceFor, experienceYears } from '@/lib/utils'
import type { Job } from '@/types'

export function WorkerDashboardPage() {
  const { user } = useAuth()
  const { jobs, workers, reviews, loading, error, refresh, refreshing, setJobStatus, declineJob } = useAppData()
  const toast = useToast()

  const [busyJob, setBusyJob] = useState<string | null>(null)
  const [accepted, setAccepted] = useState<string | null>(null)
  const [available, setAvailable] = useState(true)

  const me = workers.find((worker) => worker._id === user?.id)
  const profession = me?.profession ?? user?.profession
  const myArea = areaOf(me?.location ?? user?.location ?? '').toLowerCase()

  const myJobs = useMemo(() => jobs.filter((job) => job.workerId === user?.id), [jobs, user?.id])

  const stats = useMemo(() => {
    const active = myJobs.filter((job) => ['requested', 'accepted', 'in_progress'].includes(job.status))
    const completed = myJobs.filter((job) => job.status === 'completed')
    const earnings = completed.reduce((sum, job) => sum + (job.budget || 0), 0)
    return {
      active: active.length,
      completed: completed.length || me?.completedJobs || 0,
      rating: me?.rating ?? 0,
      earnings,
    }
  }, [myJobs, me])

  /**
   * Latest job alerts: open jobs from GET /api/jobs, filtered to this worker's
   * trade, with jobs in their own area ranked first.
   */
  const alerts = useMemo(() => {
    return jobs
      .filter(
        (job) =>
          job.status === 'open' &&
          job.profession === profession &&
          !(job.rejectedBy ?? []).includes(user?.id ?? '') &&
          job._id !== accepted,
      )
      .sort((a, b) => {
        const aLocal = areaOf(a.location).toLowerCase() === myArea ? 1 : 0
        const bLocal = areaOf(b.location).toLowerCase() === myArea ? 1 : 0
        if (aLocal !== bLocal) return bLocal - aLocal
        return a.createdAt < b.createdAt ? 1 : -1
      })
  }, [jobs, profession, user?.id, myArea, accepted])

  /** Hire requests addressed to this worker specifically. */
  const requests = useMemo(() => myJobs.filter((job) => job.status === 'requested'), [myJobs])
  const activeJobs = useMemo(() => myJobs.filter((job) => ['accepted', 'in_progress'].includes(job.status)), [myJobs])
  const myReviews = useMemo(() => reviews.filter((review) => review.workerId === user?.id).slice(0, 2), [reviews, user?.id])

  const acceptJob = async (job: Job) => {
    setBusyJob(job._id)
    try {
      await setJobStatus(job._id, 'accepted', { workerId: user?.id ?? '', workerName: user?.name ?? '' })
      setAccepted(job._id)
      toast.success('Job accepted successfully ✓', `${job.customerName}’s number is now unlocked.`)
      window.setTimeout(() => setAccepted(null), 1800)
    } catch (caught) {
      toast.error('Could not accept the job', toApiFailure(caught).message)
    } finally {
      setBusyJob(null)
    }
  }

  const rejectJob = async (job: Job) => {
    setBusyJob(job._id)
    try {
      await declineJob(job._id)
      toast.info('Job rejected', 'It has been removed from your alerts.')
    } catch (caught) {
      toast.error('Could not reject the job', toApiFailure(caught).message)
    } finally {
      setBusyJob(null)
    }
  }

  const toggleAvailability = async (next: boolean) => {
    setAvailable(next)
    if (!user?.id) return
    try {
      await updateWorker(user.id, { available: next })
      toast.success(next ? 'You are available again' : 'Marked as busy', next ? 'New job alerts will reach you.' : 'You will not receive new alerts until you switch back.')
    } catch (caught) {
      setAvailable(!next)
      toast.error('Could not update availability', toApiFailure(caught).message)
    }
  }

  if (error && !jobs.length) return <ErrorState onRetry={() => void refresh()} retrying={refreshing} />

  const profileCompletion = me
    ? Math.round(
        ([me.name, me.profession, me.experience, me.location, me.about, me.skills.length > 0, me.languages.length > 0, me.hourlyRate].filter(
          Boolean,
        ).length /
          8) *
          100,
      )
    : 60

  return (
    <div>
      <PageHeader
        title={
          <span>
            Welcome, {user?.name?.split(' ')[0] ?? 'there'}{' '}
            <motion.span className="inline-block origin-bottom" animate={{ rotate: [0, 16, -8, 14, 0] }} transition={{ duration: 2.2, repeat: Infinity, repeatDelay: 3.5 }}>
              👋
            </motion.span>
          </span>
        }
        subtitle={
          alerts.length
            ? `${alerts.length} new ${profession?.toLowerCase() ?? ''} job${alerts.length === 1 ? '' : 's'} waiting for you.`
            : 'No new alerts right now — we will notify you the moment a matching job is posted.'
        }
        actions={
          <LinkButton to="/worker/jobs" variant="outline" rightIcon={<ArrowRight className="h-4 w-4" />}>
            My jobs
          </LinkButton>
        }
      />

      {/* --------------------------- availability card -------------------------- */}
      <Reveal className="mb-5">
        <div className="flex flex-wrap items-center gap-4 rounded-3xl border border-white/[0.08] bg-white/[0.035] p-4 shadow-glass sm:p-5">
          <Avatar name={user?.name ?? 'Worker'} src={user?.photo} size="lg" online={available} verified={me?.verified} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[15.5px] font-bold text-white">{user?.name}</p>
            <p className="text-[13px] text-haze-400">
              {profession} · {me?.experience ?? '—'} · {me?.location ?? user?.location}
            </p>
            <div className="mt-2 flex items-center gap-2">
              <ProgressBar value={profileCompletion} className="h-1.5 max-w-[160px]" />
              <span className="text-[11.5px] font-bold text-haze-300">{profileCompletion}% complete</span>
              {profileCompletion < 100 && (
                <Link to="/worker/profile" className="text-[11.5px] font-bold text-brand-300 hover:text-brand-300">
                  Improve
                </Link>
              )}
            </div>
          </div>
          <div className="w-full border-t border-white/[0.08] pt-2 sm:w-auto sm:border-0 sm:pt-0">
            <Switch
              checked={available}
              onChange={(value) => void toggleAvailability(value)}
              label={available ? 'Available for work' : 'Not available'}
              description={available ? 'Receiving job alerts' : 'Alerts paused'}
            />
          </div>
        </div>
      </Reveal>

      {/* -------------------------------- stats -------------------------------- */}
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <StatCardSkeleton key={index} />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatsCard label="Active jobs" value={stats.active} icon={Briefcase} tone="brand" delay={0} />
          <StatsCard label="Completed jobs" value={stats.completed} icon={CheckCircle2} tone="emerald" delay={0.08} />
          <StatsCard label="Average rating" value={stats.rating} decimals={1} icon={Star} tone="amber" delay={0.16} />
          <StatsCard label="Total earnings" value={stats.earnings} prefix="₹" icon={Wallet} tone="violet" delay={0.24} />
        </div>
      )}

      {/* ---------------------------- hire requests ---------------------------- */}
      <AnimatePresence>
        {requests.length > 0 && (
          <motion.section initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="mt-8 overflow-hidden">
            <SectionHeading icon={BellRing} title="Direct hire requests" subtitle="A customer asked for you specifically" />
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {requests.map((job) => (
                <JobCard
                  key={job._id}
                  job={job}
                  highlight
                  showDistance
                  actions={
                    <>
                      <Button size="sm" variant="success" loading={busyJob === job._id} onClick={() => void acceptJob(job)} leftIcon={<CheckCircle2 className="h-3.5 w-3.5" />}>
                        Accept
                      </Button>
                      <Button size="sm" variant="outline" disabled={busyJob === job._id} onClick={() => void rejectJob(job)} leftIcon={<X className="h-3.5 w-3.5" />}>
                        Reject
                      </Button>
                      <LinkButton to="/jobs/$jobId" params={{ jobId: job._id }} size="sm" variant="ghost">
                        Details
                      </LinkButton>
                    </>
                  }
                />
              ))}
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* ---------------------------- latest alerts ---------------------------- */}
      <section className="mt-8">
        <SectionHeading
          icon={Radar}
          title="Latest job alerts"
          subtitle={profession ? `Open ${profession.toLowerCase()} jobs near ${areaOf(me?.location ?? user?.location ?? '') || 'you'}` : 'Live from the SkillConnect job board'}
          action={
            <Link to="/worker/jobs" className="inline-flex items-center gap-1 text-[13px] font-bold text-brand-300 hover:text-brand-300">
              View all
              <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          }
        />

        {loading ? (
          <SkeletonGrid count={3} variant="job" className="mt-4" />
        ) : alerts.length ? (
          <div className="mt-4 grid gap-4 lg:grid-cols-3">
            {/* the first alert is shown exactly as it reaches the worker's phone */}
            <div className="lg:col-span-1">
              <JobAlertPreview
                job={alerts[0]}
                phoneType={me?.phoneType ?? user?.phoneType ?? 'android'}
                busy={busyJob === alerts[0]._id}
                onAccept={() => void acceptJob(alerts[0])}
                onReject={() => void rejectJob(alerts[0])}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-2">
              <AnimatePresence mode="popLayout">
                {alerts.slice(0, 4).map((job) => (
                  <JobCard
                    key={job._id}
                    job={job}
                    showDistance
                    highlight={areaOf(job.location).toLowerCase() === myArea}
                    actions={
                      <>
                        <Button
                          size="sm"
                          variant="success"
                          loading={busyJob === job._id}
                          onClick={() => void acceptJob(job)}
                          leftIcon={<CheckCircle2 className="h-3.5 w-3.5" />}
                        >
                          Accept
                        </Button>
                        <Button size="sm" variant="outline" disabled={busyJob === job._id} onClick={() => void rejectJob(job)} leftIcon={<X className="h-3.5 w-3.5" />}>
                          Reject
                        </Button>
                        <LinkButton to="/jobs/$jobId" params={{ jobId: job._id }} size="sm" variant="ghost">
                          Details
                        </LinkButton>
                      </>
                    }
                  />
                ))}
              </AnimatePresence>
            </div>
          </div>
        ) : (
          <EmptyState
            className="mt-4"
            icon={<Inbox className="h-7 w-7" />}
            title="No new job alerts yet."
            message="New matching jobs will appear here the moment a customer nearby posts one. Keep your availability on so you do not miss them."
            action={
              <LinkButton to="/worker/jobs">See my jobs</LinkButton>
            }
            secondaryAction={
              <LinkButton to="/worker/profile" variant="outline">
                Improve my profile
              </LinkButton>
            }
          />
        )}
      </section>

      {/* --------------------------- active + reviews -------------------------- */}
      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <section className="lg:col-span-2">
          <SectionHeading icon={Briefcase} title="Jobs in progress" subtitle="Accepted work you need to finish" />
          {activeJobs.length ? (
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {activeJobs.map((job) => (
                <JobCard
                  key={job._id}
                  job={job}
                  actions={
                    <>
                      {job.status === 'accepted' && (
                        <Button size="sm" onClick={() => void setJobStatus(job._id, 'in_progress')} leftIcon={<TrendingUp className="h-3.5 w-3.5" />}>
                          Start job
                        </Button>
                      )}
                      {job.status === 'in_progress' && (
                        <Button size="sm" variant="success" onClick={() => void setJobStatus(job._id, 'completed')} leftIcon={<CheckCircle2 className="h-3.5 w-3.5" />}>
                          Mark completed
                        </Button>
                      )}
                      <LinkButton to="/jobs/$jobId" params={{ jobId: job._id }} size="sm" variant="outline">
                        Open job
                      </LinkButton>
                    </>
                  }
                />
              ))}
            </div>
          ) : (
            <EmptyState
              className="mt-4"
              icon={<Briefcase className="h-7 w-7" />}
              title="Nothing in progress"
              message="Accept a job alert above and it will show up here until you mark it completed."
            />
          )}
        </section>

        <aside className="space-y-6">
          <section>
            <SectionHeading
              icon={Star}
              title="Latest reviews"
              action={
                <Link to="/worker/reviews" className="text-[13px] font-bold text-brand-300 hover:text-brand-300">
                  All
                </Link>
              }
            />
            <div className="mt-4 space-y-3">
              {myReviews.length ? (
                myReviews.map((review, index) => (
                  <motion.div
                    key={review._id}
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="rounded-2xl border border-white/[0.08] bg-white/[0.035] p-4 shadow-glass"
                  >
                    <div className="flex items-center gap-2">
                      <Avatar name={review.customerName} size="xs" />
                      <p className="truncate text-[13px] font-bold text-white">{review.customerName}</p>
                      <span className="ml-auto inline-flex items-center gap-1 text-[12px] font-bold text-signal-warn">
                        <Star className="h-3 w-3 fill-signal-warn text-signal-warn" aria-hidden />
                        {review.rating}
                      </span>
                    </div>
                    <p className="mt-2 line-clamp-3 text-[12.5px] leading-relaxed text-haze-400">{review.comment}</p>
                  </motion.div>
                ))
              ) : (
                <div className="rounded-2xl border border-dashed border-white/[0.12] bg-white/[0.03] p-6 text-center">
                  <Star className="mx-auto h-6 w-6 text-haze-600" aria-hidden />
                  <p className="mt-2 text-[13.5px] font-semibold text-haze-200">No reviews yet</p>
                  <p className="mt-0.5 text-[12.5px] text-haze-500">Complete a job to receive your first rating.</p>
                </div>
              )}
            </div>
          </section>

          <section className="rounded-3xl border border-brand-400/25 bg-brand-500/10 p-5">
            <p className="flex items-center gap-2 text-[13px] font-bold text-brand-100">
              <IndianRupee className="h-4 w-4" aria-hidden />
              Earnings this period
            </p>
            <p className="mt-2 text-3xl font-extrabold text-brand-100">₹{stats.earnings.toLocaleString('en-IN')}</p>
            <p className="mt-1 text-[12.5px] text-brand-100/70">
              From {stats.completed} completed job{stats.completed === 1 ? '' : 's'}. SkillConnect takes no commission.
            </p>
            <LinkButton to="/worker/completed" variant="soft" size="sm" fullWidth className="mt-4">
              View completed jobs
            </LinkButton>
          </section>

          <section className={cn('rounded-3xl border border-white/[0.08] bg-white/[0.035] p-5 shadow-glass')}>
            <p className="flex items-center gap-2 text-[13px] font-bold text-white">
              <MapPin className="h-4 w-4 text-haze-500" aria-hidden />
              Your coverage
            </p>
            <p className="mt-2 text-[13px] leading-relaxed text-haze-400">
              You are matched first for jobs in <span className="font-bold text-haze-100">{areaOf(me?.location ?? user?.location ?? '') || 'your area'}</span>, then
              within roughly {distanceFor(user?.id ?? 'w', true) + 5} km.
            </p>
            <p className="mt-2 text-[12.5px] text-haze-500">{experienceYears(me?.experience)}+ years of experience is shown on your profile.</p>
          </section>
        </aside>
      </div>
    </div>
  )
}

export default WorkerDashboardPage
