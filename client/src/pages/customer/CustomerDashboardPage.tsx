import { useMemo, useState, type ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowRight,
  BellRing,
  BriefcaseBusiness,
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  Heart,
  IndianRupee,
  PlusCircle,
  Search,
  Sparkles,
  Star,
  Users,
} from 'lucide-react'
import { PageHeader } from '@/components/layout/AppShell'
import { StatsCard } from '@/components/cards/StatsCard'
import { WorkerCard } from '@/components/cards/WorkerCard'
import { JobCard } from '@/components/cards/JobCard'
import { NotificationCard } from '@/components/cards/NotificationCard'
import { ContactModal } from '@/components/feature/ContactModal'
import { HireWorkerModal } from '@/components/feature/HireWorkerModal'
import { ReviewModal } from '@/components/feature/ReviewModal'
import { Button, LinkButton } from '@/components/ui/Button'
import { EmptyState, ErrorState, SkeletonGrid, StatCardSkeleton } from '@/components/ui/Feedback'
import { Reveal, Stagger, StaggerItem } from '@/components/ui/Motion'
import { StatusBadge } from '@/components/ui/Primitives'
import { useAppData } from '@/context/AppDataContext'
import { useAuth } from '@/context/AuthContext'
import { areaOf, distanceFor, formatDayLabel, inr } from '@/lib/utils'
import type { Job, Worker } from '@/types'

export function CustomerDashboardPage() {
  const { user } = useAuth()
  const { jobs, workers, notifications, favourites, loading, error, refresh, refreshing, isFavourite, toggleFavourite } =
    useAppData()

  const [contactWorker, setContactWorker] = useState<Worker | null>(null)
  const [hireTarget, setHireTarget] = useState<Worker | null>(null)
  const [reviewJob, setReviewJob] = useState<Job | null>(null)

  const myJobs = useMemo(() => jobs.filter((job) => job.customerId === user?.id), [jobs, user?.id])

  const stats = useMemo(() => {
    const active = myJobs.filter((job) => ['open', 'requested', 'accepted', 'in_progress'].includes(job.status))
    const completed = myJobs.filter((job) => job.status === 'completed')
    const hired = new Set(myJobs.filter((job) => job.workerId).map((job) => job.workerId))
    const spend = completed.reduce((sum, job) => sum + (job.budget || 0), 0)
    return { active: active.length, completed: completed.length, hired: hired.size, spend }
  }, [myJobs])

  /** Workers in the customer's area, best rated first. */
  const recommended = useMemo(() => {
    const area = areaOf(user?.location ?? '').toLowerCase()
    return [...workers]
      .filter((worker) => worker.available)
      .sort((a, b) => {
        const aLocal = areaOf(a.location).toLowerCase() === area ? 1 : 0
        const bLocal = areaOf(b.location).toLowerCase() === area ? 1 : 0
        if (aLocal !== bLocal) return bLocal - aLocal
        return b.rating - a.rating
      })
      .slice(0, 6)
  }, [workers, user?.location])

  const recentJobs = useMemo(() => myJobs.slice(0, 4), [myJobs])
  const awaitingReview = useMemo(() => myJobs.find((job) => job.status === 'completed' && !job.reviewId), [myJobs])
  const recentNotifications = useMemo(() => notifications.slice(0, 4), [notifications])

  if (error && !jobs.length && !workers.length) {
    return <ErrorState onRetry={() => void refresh()} retrying={refreshing} />
  }

  return (
    <div>
      <PageHeader
        title={
          <span>
            Welcome, {user?.name?.split(' ')[0] ?? 'there'}{' '}
            <motion.span
              className="inline-block origin-bottom"
              animate={{ rotate: [0, 16, -8, 14, 0] }}
              transition={{ duration: 2.2, repeat: Infinity, repeatDelay: 3.5 }}
            >
              👋
            </motion.span>
          </span>
        }
        subtitle={
          stats.active > 0
            ? `You have ${stats.active} job${stats.active === 1 ? '' : 's'} in progress right now.`
            : 'Post a job and we will match you with verified workers nearby.'
        }
        actions={
          <>
            <LinkButton to="/customer/find-workers" variant="outline" leftIcon={<Search className="h-4 w-4" />}>
              Find workers
            </LinkButton>
            <LinkButton to="/customer/post-job" leftIcon={<PlusCircle className="h-4 w-4" />}>
              Post a job
            </LinkButton>
          </>
        }
      />

      {/* ---------------------------- review prompt ---------------------------- */}
      <AnimatePresence>
        {awaitingReview && (
          <motion.div
            initial={{ opacity: 0, y: -12, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: -12, height: 0 }}
            className="mb-5 overflow-hidden"
          >
            <div className="flex flex-col items-start gap-3 rounded-3xl border border-signal-warn/30 bg-gradient-to-r from-amber-50 to-white p-5 sm:flex-row sm:items-center">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-signal-warn/20 text-signal-warn">
                <Star className="h-5 w-5" aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[15px] font-bold text-white">How did {awaitingReview.workerName} do?</p>
                <p className="mt-0.5 truncate text-[13.5px] text-haze-400">
                  “{awaitingReview.title}” was completed {formatDayLabel(awaitingReview.completedAt)}.
                </p>
              </div>
              <Button size="sm" onClick={() => setReviewJob(awaitingReview)}>
                Rate worker
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* -------------------------------- stats -------------------------------- */}
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <StatCardSkeleton key={index} />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatsCard label="Active jobs" value={stats.active} icon={ClipboardList} tone="brand" delay={0} />
          <StatsCard label="Completed jobs" value={stats.completed} icon={CheckCircle2} tone="emerald" delay={0.08} />
          <StatsCard label="Workers hired" value={stats.hired} icon={Users} tone="violet" delay={0.16} />
          <StatsCard label="Total spending" value={stats.spend} icon={IndianRupee} tone="amber" prefix="₹" delay={0.24} />
        </div>
      )}

      {/* ---------------------------- quick actions ---------------------------- */}
      <Reveal delay={0.1} className="mt-6">
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { to: '/customer/post-job', icon: PlusCircle, title: 'Post a Job', text: 'Describe the work in a minute', tone: 'from-brand-500 to-violetish-600' },
            { to: '/customer/find-workers', icon: Search, title: 'Find Workers', text: 'Browse verified trades nearby', tone: 'from-sky-500 to-blue-600' },
            { to: '/customer/bookings', icon: CalendarCheck, title: 'My Bookings', text: 'Track every job you booked', tone: 'from-signal-live to-teal-500' },
          ].map((action, index) => {
            const Icon = action.icon
            return (
              <motion.div
                key={action.to}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + index * 0.08, duration: 0.45 }}
              >
                <Link to={action.to} className="block">
                  <motion.div
                    whileHover={{ y: -5 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                    className="group flex items-center gap-3.5 rounded-3xl border border-white/[0.08] bg-white/[0.035] p-4 shadow-glass transition-shadow hover:shadow-lift"
                  >
                    <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br ${action.tone} text-white shadow-glass transition-transform duration-300 group-hover:scale-110`}>
                      <Icon className="h-5 w-5" aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[14.5px] font-bold text-white">{action.title}</span>
                      <span className="block truncate text-[12.5px] text-haze-400">{action.text}</span>
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-haze-600 transition-transform group-hover:translate-x-1 group-hover:text-brand-300" aria-hidden />
                  </motion.div>
                </Link>
              </motion.div>
            )
          })}
        </div>
      </Reveal>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        {/* ------------------------ recommended workers ------------------------ */}
        <section className="lg:col-span-2">
          <SectionHeading
            icon={Sparkles}
            title="Recommended workers"
            subtitle={user?.location ? `Available around ${areaOf(user.location)}` : 'Top rated and available now'}
            action={
              <Link to="/customer/find-workers" className="inline-flex items-center gap-1 text-[13px] font-bold text-brand-300 hover:text-brand-300">
                View all
                <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
            }
          />

          {loading ? (
            <SkeletonGrid count={4} className="mt-4 sm:grid-cols-2 lg:grid-cols-2" />
          ) : recommended.length ? (
            <Stagger className="mt-4 grid gap-4 sm:grid-cols-2" stagger={0.09} viewport={false}>
              {recommended.slice(0, 4).map((worker) => (
                <StaggerItem key={worker._id}>
                  <WorkerCard
                    worker={worker}
                    distanceKm={distanceFor(worker._id, areaOf(worker.location) === areaOf(user?.location ?? ''))}
                    isFavourite={isFavourite(worker._id)}
                    onFavourite={(id) => void toggleFavourite(id)}
                    onContact={setContactWorker}
                    onHire={setHireTarget}
                  />
                </StaggerItem>
              ))}
            </Stagger>
          ) : (
            <EmptyState
              className="mt-4"
              icon={<Users className="h-7 w-7" />}
              title="No workers available yet"
              message="As workers register in your area they will show up here automatically."
              action={
                <LinkButton to="/customer/find-workers" size="sm">
                  Browse all workers
                </LinkButton>
              }
            />
          )}
        </section>

        {/* ----------------------------- side rail ----------------------------- */}
        <aside className="space-y-6">
          <section>
            <SectionHeading
              icon={BellRing}
              title="Notifications"
              action={
                <Link to="/notifications" className="text-[13px] font-bold text-brand-300 hover:text-brand-300">
                  See all
                </Link>
              }
            />
            <div className="mt-4 space-y-2.5">
              {loading ? (
                Array.from({ length: 3 }).map((_, index) => <div key={index} className="sc-skeleton h-20" />)
              ) : recentNotifications.length ? (
                <AnimatePresence initial={false}>
                  {recentNotifications.map((notification, index) => (
                    <NotificationCard key={notification._id} notification={notification} index={index} />
                  ))}
                </AnimatePresence>
              ) : (
                <div className="rounded-2xl border border-dashed border-white/[0.12] bg-white/[0.03] p-6 text-center">
                  <BellRing className="mx-auto h-6 w-6 text-haze-600" aria-hidden />
                  <p className="mt-2 text-[13.5px] font-semibold text-haze-200">You are all caught up</p>
                  <p className="mt-0.5 text-[12.5px] text-haze-500">Job updates will appear here.</p>
                </div>
              )}
            </div>
          </section>

          <section>
            <SectionHeading icon={Heart} title="Saved workers" />
            <div className="mt-4 rounded-3xl border border-white/[0.08] bg-white/[0.035] p-5 shadow-glass">
              <p className="text-3xl font-extrabold text-white">{favourites.length}</p>
              <p className="mt-1 text-[13px] text-haze-400">workers saved to your favourites</p>
              <LinkButton to="/customer/favourites" variant="soft" size="sm" fullWidth className="mt-4">
                Open favourites
              </LinkButton>
            </div>
          </section>
        </aside>
      </div>

      {/* ----------------------------- recent jobs ----------------------------- */}
      <section className="mt-8">
        <SectionHeading
          icon={BriefcaseBusiness}
          title="Recent jobs"
          action={
            <Link to="/customer/bookings" className="inline-flex items-center gap-1 text-[13px] font-bold text-brand-300 hover:text-brand-300">
              All bookings
              <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          }
        />

        {loading ? (
          <SkeletonGrid count={3} variant="job" className="mt-4" />
        ) : recentJobs.length ? (
          <>
            {/* table on desktop, cards on mobile */}
            <div className="mt-4 hidden overflow-hidden rounded-3xl border border-white/[0.08] bg-white/[0.035] shadow-glass lg:block">
              <table className="w-full text-left">
                <thead className="border-b border-white/[0.08] bg-white/[0.03]">
                  <tr className="text-[12px] font-bold uppercase tracking-wide text-haze-400">
                    <th className="px-5 py-3">Job</th>
                    <th className="px-5 py-3">Worker</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3">Date</th>
                    <th className="px-5 py-3 text-right">Payment</th>
                  </tr>
                </thead>
                <tbody>
                  {recentJobs.map((job, index) => (
                    <motion.tr
                      key={job._id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.07 }}
                      className="border-b border-white/[0.06] transition-colors last:border-0 hover:bg-brand-500/08"
                    >
                      <td className="px-5 py-3.5">
                        <Link to="/jobs/$jobId" params={{ jobId: job._id }} className="block max-w-[280px] truncate text-[14px] font-bold text-white hover:text-brand-300">
                          {job.title}
                        </Link>
                        <span className="text-[12px] text-haze-500">{job.profession}</span>
                      </td>
                      <td className="px-5 py-3.5 text-[13.5px] text-haze-300">{job.workerName || '—'}</td>
                      <td className="px-5 py-3.5">
                        <StatusBadge status={job.status} animated={false} />
                      </td>
                      <td className="px-5 py-3.5 text-[13.5px] text-haze-300">{formatDayLabel(job.preferredDate)}</td>
                      <td className="px-5 py-3.5 text-right text-[13.5px] font-bold text-white">{inr(job.budget)}</td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:hidden">
              {recentJobs.map((job) => (
                <JobCard key={job._id} job={job} showCustomer={false} showWorker />
              ))}
            </div>
          </>
        ) : (
          <EmptyState
            className="mt-4"
            icon={<ClipboardList className="h-7 w-7" />}
            title="You haven’t posted a job yet"
            message="Tell us what needs doing and matching workers nearby are alerted within seconds."
            action={
              <LinkButton to="/customer/post-job" leftIcon={<PlusCircle className="h-4 w-4" />}>
                Post your first job
              </LinkButton>
            }
            secondaryAction={
              <LinkButton to="/customer/find-workers" variant="outline">
                Browse workers
              </LinkButton>
            }
          />
        )}
      </section>

      <ContactModal
        worker={contactWorker}
        open={Boolean(contactWorker)}
        onClose={() => setContactWorker(null)}
        unlocked={myJobs.some((job) => job.workerId === contactWorker?._id && ['accepted', 'in_progress', 'completed'].includes(job.status))}
        onHire={setHireTarget}
      />
      <HireWorkerModal worker={hireTarget} open={Boolean(hireTarget)} onClose={() => setHireTarget(null)} />
      <ReviewModal job={reviewJob} open={Boolean(reviewJob)} onClose={() => setReviewJob(null)} />
    </div>
  )
}

export function SectionHeading({
  icon: Icon,
  title,
  subtitle,
  action,
}: {
  icon: typeof Sparkles
  title: string
  subtitle?: string
  action?: ReactNode
}) {
  return (
    <div className="flex items-end justify-between gap-3">
      <div className="flex items-center gap-2.5">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-500/14 text-brand-300">
          <Icon className="h-4 w-4" aria-hidden />
        </span>
        <div>
          <h2 className="text-[17px] font-bold tracking-tight text-white">{title}</h2>
          {subtitle && <p className="text-[12.5px] text-haze-400">{subtitle}</p>}
        </div>
      </div>
      {action}
    </div>
  )
}

export default CustomerDashboardPage
