import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearch } from '@tanstack/react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, CheckCircle2, Radar, Search, SlidersHorizontal, Sparkles, Users } from 'lucide-react'
import { PageHeader } from '@/components/layout/AppShell'
import { WorkerCard } from '@/components/cards/WorkerCard'
import { ContactModal } from '@/components/feature/ContactModal'
import { Button, LinkButton } from '@/components/ui/Button'
import { EmptyState, SkeletonGrid } from '@/components/ui/Feedback'
import { Stagger, StaggerItem } from '@/components/ui/Motion'
import { StatusBadge } from '@/components/ui/Primitives'
import { useAppData } from '@/context/AppDataContext'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { toApiFailure } from '@/lib/api'
import { serviceFor } from '@/lib/constants'
import { cn, formatDayLabel, inr, matchWorkers } from '@/lib/utils'
import type { Worker } from '@/types'

const SEARCH_STEPS = [
  'Scanning workers in your area…',
  'Checking availability for your date…',
  'Comparing ratings and completed jobs…',
  'Ranking your best matches…',
]

export function MatchingPage() {
  const navigate = useNavigate()
  const toast = useToast()
  const { user } = useAuth()
  const { jobs, workers, loading, hire } = useAppData()
  const search = useSearch({ strict: false }) as { jobId?: string }

  const [searching, setSearching] = useState(true)
  const [stepIndex, setStepIndex] = useState(0)
  const [contactWorker, setContactWorker] = useState<Worker | null>(null)
  const [requestedId, setRequestedId] = useState<string | null>(null)
  const [sending, setSending] = useState<string | null>(null)

  const job = useMemo(() => {
    if (search.jobId) return jobs.find((row) => row._id === search.jobId)
    return jobs.filter((row) => row.customerId === user?.id && row.status === 'open')[0]
  }, [jobs, search.jobId, user?.id])

  const matches = useMemo(() => {
    if (!job) return []
    return matchWorkers({ ...job, preferredLanguages: ['Tamil', 'English'] }, workers, 9)
  }, [job, workers])

  // Run the "searching" theatre once per job, then reveal the ranked results.
  useEffect(() => {
    if (!job) return undefined
    setSearching(true)
    setStepIndex(0)

    const stepTimer = window.setInterval(() => {
      setStepIndex((current) => Math.min(current + 1, SEARCH_STEPS.length - 1))
    }, 620)
    const doneTimer = window.setTimeout(() => {
      setSearching(false)
      window.clearInterval(stepTimer)
    }, 2600)

    return () => {
      window.clearInterval(stepTimer)
      window.clearTimeout(doneTimer)
    }
  }, [job?._id])

  const sendRequest = async (worker: Worker) => {
    if (!job) return
    setSending(worker._id)
    try {
      await hire(job._id, worker)
      setRequestedId(worker._id)
      toast.success('Job request sent 🎉', `${worker.name} has been notified.`)
      window.setTimeout(() => void navigate({ to: '/customer/bookings' }), 1500)
    } catch (caught) {
      toast.error('Could not send the request', toApiFailure(caught).message)
    } finally {
      setSending(null)
    }
  }

  if (!job && !loading) {
    return (
      <div>
        <PageHeader title="Job matching" subtitle="We match every job you post with the best workers nearby." />
        <EmptyState
          icon={<Search className="h-7 w-7" />}
          title="No job to match yet"
          message="Post a job and this screen will rank the workers who fit it best."
          action={<LinkButton to="/customer/post-job">Post a job</LinkButton>}
          secondaryAction={
            <LinkButton to="/customer/find-workers" variant="outline">
              Browse all workers
            </LinkButton>
          }
        />
      </div>
    )
  }

  const service = job ? serviceFor(job.profession) : null

  return (
    <div>
      <PageHeader
        title={searching ? 'Finding the best workers for you…' : 'Workers found'}
        subtitle={
          job
            ? `${job.title} · ${job.location} · ${formatDayLabel(job.preferredDate)}`
            : 'Matching against your most recent open job.'
        }
        actions={
          !searching && (
            <LinkButton to="/customer/bookings" variant="outline" rightIcon={<ArrowRight className="h-4 w-4" />}>
              My bookings
            </LinkButton>
          )
        }
      />

      {/* --------------------------- the job being matched --------------------- */}
      {job && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 flex flex-wrap items-center gap-3 rounded-3xl border border-white/[0.08] bg-white/[0.035] p-4 shadow-glass"
        >
          {service && (
            <span className={cn('grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br text-white', service.gradient)}>
              <service.icon className="h-5 w-5" aria-hidden />
            </span>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-[15px] font-bold text-white">{job.title}</p>
            <p className="text-[12.5px] text-haze-400">
              {job.profession} · {inr(job.budget)} · {job.preferredTime || 'Any time'}
            </p>
          </div>
          <StatusBadge status={job.status} />
        </motion.div>
      )}

      <AnimatePresence mode="wait">
        {searching || loading ? (
          <motion.div key="searching" exit={{ opacity: 0, scale: 0.98 }} transition={{ duration: 0.3 }}>
            <SearchingAnimation step={SEARCH_STEPS[stepIndex]} candidateCount={matches.length} />
            <SkeletonGrid count={3} className="mt-8" />
          </motion.div>
        ) : (
          <motion.div key="results" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
            {matches.length ? (
              <>
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <p className="inline-flex items-center gap-2 text-[14px] font-bold text-haze-100">
                    <span className="grid h-8 w-8 place-items-center rounded-xl bg-signal-live/12 text-signal-live">
                      <CheckCircle2 className="h-4 w-4" aria-hidden />
                    </span>
                    {matches.length} matching worker{matches.length === 1 ? '' : 's'} found
                  </p>
                  <p className="inline-flex items-center gap-1.5 text-[12.5px] text-haze-400">
                    <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden />
                    Ranked by trade, distance, availability, rating and language
                  </p>
                </div>

                <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" stagger={0.1} viewport={false}>
                  {matches.map((match) => (
                    <StaggerItem key={match.worker._id}>
                      <div className="relative h-full">
                        <WorkerCard
                          worker={match.worker}
                          distanceKm={match.distanceKm}
                          matchScore={match.score}
                          reasons={match.reasons}
                          onContact={setContactWorker}
                          onHire={(worker) => void sendRequest(worker)}
                          hireLabel="Send request"
                        />

                        <AnimatePresence>
                          {(sending === match.worker._id || requestedId === match.worker._id) && (
                            <motion.div
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                              className="absolute inset-0 grid place-items-center rounded-3xl bg-void-900/75 backdrop-blur-sm"
                            >
                              {requestedId === match.worker._id ? (
                                <motion.div
                                  initial={{ scale: 0.7, opacity: 0 }}
                                  animate={{ scale: 1, opacity: 1 }}
                                  transition={{ type: 'spring', stiffness: 320, damping: 18 }}
                                  className="text-center"
                                >
                                  <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-signal-live text-white">
                                    <CheckCircle2 className="h-7 w-7" aria-hidden />
                                  </span>
                                  <p className="mt-3 text-[14px] font-bold text-white">Request sent</p>
                                  <p className="text-[12.5px] text-haze-400">Taking you to bookings…</p>
                                </motion.div>
                              ) : (
                                <Radar className="h-8 w-8 animate-spin-slow text-brand-500" aria-hidden />
                              )}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </StaggerItem>
                  ))}
                </Stagger>

                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.6 }}
                  className="mt-8 rounded-3xl border border-white/[0.08] bg-white/[0.03] p-6 text-center"
                >
                  <p className="text-[15px] font-bold text-white">Prefer to wait?</p>
                  <p className="mx-auto mt-1.5 max-w-md text-[13.5px] leading-relaxed text-haze-400">
                    Every worker above already received an alert for this job. You can leave it open and accept whoever
                    responds first.
                  </p>
                  <div className="mt-4 flex flex-col justify-center gap-2 sm:flex-row">
                    <Button variant="outline" onClick={() => void navigate({ to: '/customer/bookings' })}>
                      Track this job
                    </Button>
                    <Button variant="ghost" onClick={() => void navigate({ to: '/customer/dashboard' })}>
                      Back to dashboard
                    </Button>
                  </div>
                </motion.div>
              </>
            ) : (
              <EmptyState
                icon={<Users className="h-7 w-7" />}
                title={`No ${job?.profession.toLowerCase() ?? ''} workers available right now`}
                message="Your job stays open — as soon as a matching worker registers or becomes free, they are alerted automatically."
                action={
                  <LinkButton to="/customer/bookings">Track this job</LinkButton>
                }
                secondaryAction={
                  <LinkButton to="/customer/find-workers" variant="outline">
                    Browse other trades
                  </LinkButton>
                }
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <ContactModal worker={contactWorker} open={Boolean(contactWorker)} onClose={() => setContactWorker(null)} unlocked={false} onHire={(worker) => void sendRequest(worker)} />
    </div>
  )
}

/* ---------------------------- searching animation --------------------------- */

function SearchingAnimation({ step, candidateCount }: { step: string; candidateCount: number }) {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-white/[0.035] px-6 py-12 text-center shadow-glass">
      <div className="pointer-events-none absolute inset-0 bg-void-950 opacity-60" aria-hidden />

      <div className="relative mx-auto grid h-40 w-40 place-items-center">
        {[0, 1, 2].map((ring) => (
          <motion.span
            key={ring}
            className="absolute rounded-full border-2 border-brand-400/50"
            style={{ width: `${40 + ring * 30}%`, height: `${40 + ring * 30}%` }}
            animate={{ scale: [1, 1.7], opacity: [0.6, 0] }}
            transition={{ duration: 2.4, repeat: Infinity, delay: ring * 0.7, ease: 'easeOut' }}
          />
        ))}

        <motion.span
          className="relative grid h-16 w-16 place-items-center rounded-3xl bg-brand-gradient text-white shadow-halo"
          animate={{ scale: [1, 1.08, 1] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        >
          <Radar className="h-7 w-7 animate-spin-slow" aria-hidden />
        </motion.span>

        {/* candidate blips orbiting the radar */}
        {Array.from({ length: Math.min(candidateCount || 4, 6) }).map((_, index, list) => {
          const angle = (index / list.length) * Math.PI * 2
          return (
            <motion.span
              key={index}
              className="absolute h-2.5 w-2.5 rounded-full bg-signal-live shadow-[0_0_0_4px_rgba(16,185,129,0.15)]"
              style={{ left: `${50 + Math.cos(angle) * 38}%`, top: `${50 + Math.sin(angle) * 38}%` }}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: [0, 1.2, 1], opacity: [0, 1, 0.8] }}
              transition={{ duration: 0.6, delay: 0.35 + index * 0.28, repeat: Infinity, repeatDelay: 1.8 }}
            />
          )
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.p
          key={step}
          initial={{ opacity: 0, y: 10, filter: 'blur(4px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          exit={{ opacity: 0, y: -10, filter: 'blur(4px)' }}
          transition={{ duration: 0.3 }}
          className="relative mt-8 text-[16px] font-bold text-white"
        >
          {step}
        </motion.p>
      </AnimatePresence>

      <p className="relative mt-2 inline-flex items-center gap-1.5 text-[13px] text-haze-400">
        <Sparkles className="h-3.5 w-3.5 text-brand-500" aria-hidden />
        Matching on profession, location, experience, language, availability and rating
      </p>
    </div>
  )
}

export default MatchingPage
