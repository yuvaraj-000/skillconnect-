import { useEffect, useMemo, useState } from 'react'
import { useParams } from '@tanstack/react-router'
import { motion } from 'framer-motion'
import {
  ArrowLeft,
  BadgeCheck,
  Briefcase,
  CalendarDays,
  Clock3,
  Heart,
  Languages,
  MapPin,
  MessageSquare,
  PhoneCall,
  Signal,
  Smartphone,
  Sparkles,
  Star,
  Wallet,
} from 'lucide-react'
import { ReviewCard } from '@/components/cards/ReviewCard'
import { ContactModal } from '@/components/feature/ContactModal'
import { HireWorkerModal } from '@/components/feature/HireWorkerModal'
import { Button, LinkButton } from '@/components/ui/Button'
import { EmptyState, Spinner } from '@/components/ui/Feedback'
import { Avatar, Chip, ProgressBar, Tabs } from '@/components/ui/Primitives'
import { CountUp, Reveal } from '@/components/ui/Motion'
import { useAppData } from '@/context/AppDataContext'
import { useAuth } from '@/context/AuthContext'
import { getWorkerById } from '@/services/workerService'
import { REVIEW_CATEGORIES, serviceFor } from '@/lib/constants'
import { areaOf, cn, distanceFor, experienceYears, formatDate, inr } from '@/lib/utils'
import type { Review, Worker } from '@/types'

type TabKey = 'about' | 'reviews' | 'history'

export function WorkerProfileViewPage() {
  const { workerId } = useParams({ strict: false }) as { workerId: string }
  const { user } = useAuth()
  const { workers, reviews, jobs, isFavourite, toggleFavourite } = useAppData()

  const [tab, setTab] = useState<TabKey>('about')
  const [contactOpen, setContactOpen] = useState(false)
  const [hireOpen, setHireOpen] = useState(false)
  const [fetched, setFetched] = useState<{ worker: Worker; reviews: Review[] } | null>(null)
  const [loading, setLoading] = useState(false)

  const cached = workers.find((row) => row._id === workerId)
  const worker = cached ?? fetched?.worker

  // Deep links can land here before the store has loaded — fetch on demand.
  useEffect(() => {
    if (cached || !workerId) return
    setLoading(true)
    getWorkerById(workerId)
      .then((result) => setFetched(result))
      .finally(() => setLoading(false))
  }, [cached, workerId])

  const workerReviews = useMemo(() => {
    const fromStore = reviews.filter((review) => review.workerId === workerId)
    return fromStore.length ? fromStore : (fetched?.reviews ?? [])
  }, [reviews, workerId, fetched])

  const sharedJobs = useMemo(
    () => jobs.filter((job) => job.workerId === workerId && job.customerId === user?.id),
    [jobs, workerId, user?.id],
  )
  const unlocked = sharedJobs.some((job) => ['accepted', 'in_progress', 'completed'].includes(job.status))

  const categoryAverages = useMemo(() => {
    if (!workerReviews.length) return null
    return REVIEW_CATEGORIES.map((category) => ({
      label: category.label,
      value: workerReviews.reduce((sum, review) => sum + (review.categories?.[category.key] ?? 0), 0) / workerReviews.length,
    }))
  }, [workerReviews])

  if (loading) return <Spinner label="Loading worker profile…" />

  if (!worker) {
    return (
      <EmptyState
        icon={<Briefcase className="h-7 w-7" />}
        title="Worker not found"
        message="This profile may have been removed, or the link is out of date."
        action={<LinkButton to="/customer/find-workers">Browse workers</LinkButton>}
      />
    )
  }

  const service = serviceFor(worker.profession)
  const saved = isFavourite(worker._id)
  const distance = distanceFor(worker._id, areaOf(worker.location) === areaOf(user?.location ?? ''))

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

      {/* ---------------------------------- hero --------------------------------- */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="relative overflow-hidden rounded-[2rem] border border-white/[0.08] bg-white/[0.035] shadow-glass"
      >
        <div className={cn('relative h-28 bg-gradient-to-r sm:h-36', service.gradient)}>
          <div className="sc-noise absolute inset-0 opacity-15" aria-hidden />
          <motion.div
            className="absolute -right-6 -top-6 h-32 w-32 rounded-full bg-white/20 blur-2xl"
            animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.55, 0.3] }}
            transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
            aria-hidden
          />
        </div>

        <div className="px-5 pb-6 sm:px-8">
          <div className="-mt-14 flex flex-col gap-4 sm:-mt-16 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-end gap-4">
              <Avatar name={worker.name} src={worker.photo} size="2xl" ring online={worker.available} />
              <div className="pb-1">
                <h1 className="flex items-center gap-2 text-[22px] font-extrabold tracking-tight text-white sm:text-[26px]">
                  {worker.name}
                  {worker.verified && <BadgeCheck className="h-5 w-5 text-brand-300" aria-label="Verified worker" />}
                </h1>
                <p className="mt-0.5 flex items-center gap-1.5 text-[14px] font-semibold" style={{ color: service.accent }}>
                  <service.icon className="h-4 w-4" aria-hidden />
                  {worker.profession}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pb-1">
              <Button
                variant="outline"
                size="md"
                onClick={() => void toggleFavourite(worker._id)}
                leftIcon={<Heart className={cn('h-4 w-4', saved && 'fill-red-500 text-signal-alert')} />}
                aria-pressed={saved}
              >
                {saved ? 'Saved' : 'Save'}
              </Button>
              <Button variant="outline" size="md" onClick={() => setContactOpen(true)} leftIcon={<PhoneCall className="h-4 w-4" />}>
                Contact
              </Button>
              <Button size="md" onClick={() => setHireOpen(true)} leftIcon={<Sparkles className="h-4 w-4" />}>
                Hire worker
              </Button>
            </div>
          </div>

          {/* trust row */}
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/[0.08] pt-4 text-[13px] text-haze-300">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-haze-500" aria-hidden />
              {worker.location} · <span className="font-bold text-haze-100">{distance} km away</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Languages className="h-3.5 w-3.5 text-haze-500" aria-hidden />
              {worker.languages.join(', ')}
            </span>
            <span className="inline-flex items-center gap-1.5">
              {worker.phoneType === 'feature' ? <Signal className="h-3.5 w-3.5 text-haze-500" aria-hidden /> : <Smartphone className="h-3.5 w-3.5 text-haze-500" aria-hidden />}
              {worker.phoneType === 'feature' ? 'Feature phone (SMS + calls)' : 'Android'}
            </span>
            <span
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px] font-bold',
                worker.available ? 'bg-signal-live/12 text-signal-live' : 'bg-white/[0.07] text-haze-400',
              )}
            >
              <span className={cn('h-1.5 w-1.5 rounded-full', worker.available ? 'bg-signal-live' : 'bg-haze-500')} />
              {worker.available ? 'Available now' : 'Currently busy'}
            </span>
          </div>
        </div>
      </motion.div>

      {/* --------------------------------- stats --------------------------------- */}
      <div className="mt-5 grid gap-4 sm:grid-cols-4">
        {[
          { label: 'Completed jobs', value: worker.completedJobs, icon: Briefcase, tone: 'text-brand-300 bg-brand-500/14' },
          { label: 'Rating', value: worker.rating, decimals: 1, icon: Star, tone: 'text-signal-warn bg-signal-warn/12' },
          { label: 'Years experience', value: experienceYears(worker.experience), suffix: '+', icon: Clock3, tone: 'text-iris-400 bg-iris-500/14' },
          { label: 'Starting rate', value: worker.hourlyRate ?? 0, prefix: '₹', icon: Wallet, tone: 'text-signal-live bg-signal-live/12' },
        ].map((stat, index) => {
          const Icon = stat.icon
          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + index * 0.07 }}
              className="rounded-3xl border border-white/[0.08] bg-white/[0.035] p-5 shadow-glass"
            >
              <span className={cn('grid h-10 w-10 place-items-center rounded-2xl', stat.tone)}>
                <Icon className="h-4 w-4" aria-hidden />
              </span>
              <p className="mt-3 text-2xl font-extrabold text-white">
                <CountUp value={stat.value} decimals={stat.decimals} prefix={stat.prefix} suffix={stat.suffix} />
              </p>
              <p className="mt-0.5 text-[12.5px] text-haze-400">{stat.label}</p>
            </motion.div>
          )
        })}
      </div>

      {/* --------------------------------- tabs ---------------------------------- */}
      <div className="mt-7">
        <Tabs
          value={tab}
          onChange={setTab}
          tabs={[
            { value: 'about', label: 'About & skills' },
            { value: 'reviews', label: 'Reviews', count: workerReviews.length },
            { value: 'history', label: 'Your history', count: sharedJobs.length },
          ]}
        />

        <div className="mt-5">
          {tab === 'about' && (
            <Reveal>
              <div className="grid gap-5 lg:grid-cols-3">
                <div className="rounded-3xl border border-white/[0.08] bg-white/[0.035] p-6 shadow-glass lg:col-span-2">
                  <h2 className="text-[16px] font-bold text-white">About {worker.name.split(' ')[0]}</h2>
                  <p className="mt-2.5 text-[14.5px] leading-relaxed text-haze-300">
                    {worker.about || `${worker.profession} with ${worker.experience.toLowerCase()} of experience working around ${areaOf(worker.location)}.`}
                  </p>

                  <h3 className="mt-6 text-[14px] font-bold text-white">Skills</h3>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {(worker.skills.length ? worker.skills : service.examples).map((skill, index) => (
                      <motion.span
                        key={skill}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.05 }}
                      >
                        <Chip tone="brand">{skill}</Chip>
                      </motion.span>
                    ))}
                  </div>

                  <h3 className="mt-6 text-[14px] font-bold text-white">Verification</h3>
                  <ul className="mt-2.5 space-y-2">
                    {[
                      { label: 'Mobile number verified', done: true },
                      { label: 'Identity checked by SkillConnect', done: worker.verified },
                      { label: `${worker.completedJobs} jobs completed on platform`, done: worker.completedJobs > 0 },
                      { label: 'Reviews from real bookings only', done: workerReviews.length > 0 },
                    ].map((item) => (
                      <li key={item.label} className="flex items-center gap-2 text-[13.5px] text-haze-300">
                        <span className={cn('grid h-5 w-5 place-items-center rounded-full', item.done ? 'bg-signal-live/20 text-signal-live' : 'bg-white/[0.07] text-haze-500')}>
                          <BadgeCheck className="h-3.5 w-3.5" aria-hidden />
                        </span>
                        {item.label}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-4">
                  <div className="rounded-3xl border border-white/[0.08] bg-white/[0.035] p-6 shadow-glass">
                    <h3 className="text-[14px] font-bold text-white">Rating breakdown</h3>
                    {categoryAverages ? (
                      <div className="mt-4 space-y-3.5">
                        {categoryAverages.map((category) => (
                          <div key={category.label}>
                            <div className="flex items-center justify-between text-[12.5px]">
                              <span className="text-haze-300">{category.label}</span>
                              <span className="font-bold text-white">{category.value.toFixed(1)}</span>
                            </div>
                            <ProgressBar className="mt-1.5 h-1.5" value={(category.value / 5) * 100} tone="amber" />
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-3 text-[13px] text-haze-400">No reviews yet — be the first to book and rate.</p>
                    )}
                  </div>

                  <div className="rounded-3xl border border-brand-400/25 bg-brand-500/10 p-5">
                    <p className="text-[13px] font-bold text-brand-100">Typical response</p>
                    <p className="mt-1 text-[13px] leading-relaxed text-brand-100/70">
                      {worker.available
                        ? `${worker.name.split(' ')[0]} is available now and usually replies within 20 minutes.`
                        : `${worker.name.split(' ')[0]} is on another job. Send a request and they will confirm when free.`}
                    </p>
                  </div>
                </div>
              </div>
            </Reveal>
          )}

          {tab === 'reviews' && (
            <div>
              {workerReviews.length ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  {workerReviews.map((review, index) => (
                    <ReviewCard key={review._id} review={review} index={index} />
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={<MessageSquare className="h-7 w-7" />}
                  title="No reviews yet"
                  message={`${worker.name} has not been rated on SkillConnect yet. Reviews can only be left after a completed job.`}
                  action={<Button onClick={() => setHireOpen(true)}>Hire and be the first</Button>}
                />
              )}
            </div>
          )}

          {tab === 'history' && (
            <div>
              {sharedJobs.length ? (
                <ul className="space-y-3">
                  {sharedJobs.map((job, index) => (
                    <motion.li
                      key={job._id}
                      initial={{ opacity: 0, x: -14 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.07 }}
                      className="flex flex-wrap items-center gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.035] p-4 shadow-glass"
                    >
                      <CalendarDays className="h-4 w-4 shrink-0 text-haze-500" aria-hidden />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[14px] font-bold text-white">{job.title}</p>
                        <p className="text-[12.5px] text-haze-400">
                          {formatDate(job.createdAt)} · {inr(job.budget)}
                        </p>
                      </div>
                      <LinkButton to="/jobs/$jobId" params={{ jobId: job._id }} size="sm" variant="outline">
                        View
                      </LinkButton>
                    </motion.li>
                  ))}
                </ul>
              ) : (
                <EmptyState
                  icon={<Briefcase className="h-7 w-7" />}
                  title="You haven’t worked with this worker yet"
                  message="Once you hire them, every job you share will be listed here."
                  action={<Button onClick={() => setHireOpen(true)}>Hire worker</Button>}
                />
              )}
            </div>
          )}
        </div>
      </div>

      {/* sticky mobile action bar */}
      <div className="sc-safe-bottom fixed inset-x-0 bottom-[68px] z-20 flex gap-2 border-t border-white/[0.08] bg-void-900/85 p-3 backdrop-blur-xl lg:hidden">
        <Button variant="outline" fullWidth onClick={() => setContactOpen(true)} leftIcon={<PhoneCall className="h-4 w-4" />}>
          Contact
        </Button>
        <Button fullWidth onClick={() => setHireOpen(true)}>
          Hire worker
        </Button>
      </div>

      <ContactModal
        worker={worker}
        open={contactOpen}
        onClose={() => setContactOpen(false)}
        unlocked={unlocked}
        onHire={() => setHireOpen(true)}
      />
      <HireWorkerModal worker={worker} open={hireOpen} onClose={() => setHireOpen(false)} />
    </div>
  )
}

export default WorkerProfileViewPage
