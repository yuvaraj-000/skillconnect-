import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import {
  BadgeCheck,
  Briefcase,
  Clock3,
  Languages,
  MapPin,
  Pencil,
  Plus,
  Save,
  Signal,
  Smartphone,
  Star,
  Wallet,
  X,
} from 'lucide-react'
import { PageHeader } from '@/components/layout/AppShell'
import { ReviewCard } from '@/components/cards/ReviewCard'
import { Button, LinkButton } from '@/components/ui/Button'
import { ChipGroup, Input, Select, Textarea } from '@/components/ui/Field'
import { EmptyState, Spinner } from '@/components/ui/Feedback'
import { Avatar, Chip, ProgressBar, RatingStars, Tabs } from '@/components/ui/Primitives'
import { CountUp, Reveal } from '@/components/ui/Motion'
import { useAppData } from '@/context/AppDataContext'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { updateWorker } from '@/services/workerService'
import { toApiFailure } from '@/lib/api'
import { LANGUAGES, LOCATIONS, REVIEW_CATEGORIES, serviceFor } from '@/lib/constants'
import { areaOf, cn, experienceYears, formatDate } from '@/lib/utils'

type TabKey = 'about' | 'reviews' | 'history'

export function WorkerProfilePage() {
  const { user, updateUser } = useAuth()
  const { workers, reviews, jobs, loading, refresh } = useAppData()
  const toast = useToast()

  const me = workers.find((worker) => worker._id === user?.id)

  const [tab, setTab] = useState<TabKey>('about')
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [skillDraft, setSkillDraft] = useState('')
  const [draft, setDraft] = useState({
    about: me?.about ?? '',
    location: me?.location ?? '',
    languages: me?.languages ?? ['Tamil'],
    hourlyRate: String(me?.hourlyRate ?? ''),
    skills: me?.skills ?? [],
  })

  const myReviews = useMemo(() => reviews.filter((review) => review.workerId === user?.id), [reviews, user?.id])
  const myJobs = useMemo(() => jobs.filter((job) => job.workerId === user?.id && job.status === 'completed'), [jobs, user?.id])

  const categoryAverages = useMemo(() => {
    if (!myReviews.length) return null
    return REVIEW_CATEGORIES.map((category) => ({
      label: category.label,
      value: myReviews.reduce((sum, review) => sum + (review.categories?.[category.key] ?? 0), 0) / myReviews.length,
    }))
  }, [myReviews])

  if (loading && !me) return <Spinner label="Loading your profile…" />

  if (!me) {
    return (
      <EmptyState
        icon={<Briefcase className="h-7 w-7" />}
        title="Profile not found"
        message="We could not load your worker profile. Try refreshing, or register again if this is a new device."
        action={<Button onClick={() => void refresh()}>Refresh</Button>}
        secondaryAction={<LinkButton to="/worker/register" variant="outline">Register</LinkButton>}
      />
    )
  }

  const service = serviceFor(me.profession)

  const startEditing = () => {
    setDraft({
      about: me.about ?? '',
      location: me.location,
      languages: me.languages,
      hourlyRate: String(me.hourlyRate ?? ''),
      skills: me.skills,
    })
    setEditing(true)
  }

  const addSkill = () => {
    const value = skillDraft.trim()
    if (!value || draft.skills.includes(value)) return
    setDraft((current) => ({ ...current, skills: [...current.skills, value] }))
    setSkillDraft('')
  }

  const save = async () => {
    setSaving(true)
    try {
      await updateWorker(me._id, {
        about: draft.about.trim(),
        location: draft.location,
        languages: draft.languages,
        skills: draft.skills,
        hourlyRate: Number(draft.hourlyRate) || me.hourlyRate,
      })
      updateUser({ location: draft.location })
      toast.success('Profile updated', 'Customers will see your new details right away.')
      setEditing(false)
      void refresh({ silent: true })
    } catch (caught) {
      toast.error('Could not save your profile', toApiFailure(caught).message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <PageHeader
        title="My profile"
        subtitle="This is exactly what customers see before they hire you."
        actions={
          editing ? (
            <>
              <Button variant="outline" onClick={() => setEditing(false)}>
                Cancel
              </Button>
              <Button onClick={() => void save()} loading={saving} loadingText="Saving…" leftIcon={<Save className="h-4 w-4" />}>
                Save profile
              </Button>
            </>
          ) : (
            <Button onClick={startEditing} leftIcon={<Pencil className="h-4 w-4" />}>
              Edit profile
            </Button>
          )
        }
      />

      {/* ---------------------------------- hero --------------------------------- */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="overflow-hidden rounded-[2rem] border border-white/[0.08] bg-white/[0.035] shadow-glass"
      >
        <div className={cn('relative h-28 bg-gradient-to-r sm:h-36', service.gradient)}>
          <div className="sc-noise absolute inset-0 opacity-15" aria-hidden />
          <motion.div
            className="absolute -left-8 top-4 h-28 w-28 rounded-full bg-white/20 blur-2xl"
            animate={{ x: [0, 30, 0], opacity: [0.3, 0.6, 0.3] }}
            transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
            aria-hidden
          />
        </div>

        <div className="px-5 pb-6 sm:px-8">
          <div className="-mt-14 flex flex-col gap-4 sm:-mt-16 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-end gap-4">
              <Avatar name={me.name} src={me.photo} size="2xl" ring online={me.available} />
              <div className="pb-1">
                <h1 className="flex items-center gap-2 text-[22px] font-extrabold tracking-tight text-white sm:text-[26px]">
                  {me.name}
                  {me.verified && <BadgeCheck className="h-5 w-5 text-brand-300" aria-label="Verified worker" />}
                </h1>
                <p className="mt-0.5 flex items-center gap-1.5 text-[14px] font-semibold" style={{ color: service.accent }}>
                  <service.icon className="h-4 w-4" aria-hidden />
                  {me.profession} · {me.experience}
                </p>
              </div>
            </div>

            <div className="pb-1">
              <RatingStars value={me.rating} count={me.ratingCount} size="md" />
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/[0.08] pt-4 text-[13px] text-haze-300">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-haze-500" aria-hidden />
              {me.location}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Languages className="h-3.5 w-3.5 text-haze-500" aria-hidden />
              {me.languages.join(', ')}
            </span>
            <span className="inline-flex items-center gap-1.5">
              {me.phoneType === 'feature' ? <Signal className="h-3.5 w-3.5 text-haze-500" aria-hidden /> : <Smartphone className="h-3.5 w-3.5 text-haze-500" aria-hidden />}
              {me.phoneType === 'feature' ? 'Feature phone' : 'Android'}
            </span>
            <span
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px] font-bold',
                me.available ? 'bg-signal-live/12 text-signal-live' : 'bg-white/[0.07] text-haze-400',
              )}
            >
              <span className={cn('h-1.5 w-1.5 rounded-full', me.available ? 'bg-signal-live' : 'bg-haze-500')} />
              {me.available ? 'Available now' : 'Currently busy'}
            </span>
          </div>
        </div>
      </motion.div>

      {/* --------------------------------- stats --------------------------------- */}
      <div className="mt-5 grid gap-4 sm:grid-cols-4">
        {[
          { label: 'Completed jobs', value: me.completedJobs, icon: Briefcase, tone: 'text-brand-300 bg-brand-500/14' },
          { label: 'Rating', value: me.rating, decimals: 1, icon: Star, tone: 'text-signal-warn bg-signal-warn/12' },
          { label: 'Years experience', value: experienceYears(me.experience), suffix: '+', icon: Clock3, tone: 'text-iris-400 bg-iris-500/14' },
          { label: 'Starting rate', value: me.hourlyRate ?? 0, prefix: '₹', icon: Wallet, tone: 'text-signal-live bg-signal-live/12' },
        ].map((stat, index) => {
          const Icon = stat.icon
          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08 * index }}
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
            { value: 'reviews', label: 'Reviews', count: myReviews.length },
            { value: 'history', label: 'Work history', count: myJobs.length },
          ]}
        />

        <div className="mt-5">
          {tab === 'about' && (
            <Reveal>
              <div className="grid gap-5 lg:grid-cols-3">
                <div className="rounded-3xl border border-white/[0.08] bg-white/[0.035] p-6 shadow-glass lg:col-span-2">
                  {editing ? (
                    <div className="space-y-5">
                      <Textarea
                        label="About your work"
                        value={draft.about}
                        maxLength={400}
                        hint={`${draft.about.length}/400`}
                        placeholder="What kind of jobs do you take? Do you carry your own tools?"
                        onChange={(event) => setDraft((current) => ({ ...current, about: event.target.value }))}
                      />

                      <div className="grid gap-4 sm:grid-cols-2">
                        <Select
                          label="Area you work in"
                          options={LOCATIONS.map((item) => ({ value: item, label: item }))}
                          value={draft.location}
                          onChange={(event) => setDraft((current) => ({ ...current, location: event.target.value }))}
                        />
                        <Input
                          label="Starting rate (₹)"
                          type="number"
                          min={0}
                          step={50}
                          value={draft.hourlyRate}
                          onChange={(event) => setDraft((current) => ({ ...current, hourlyRate: event.target.value }))}
                        />
                      </div>

                      <ChipGroup
                        label="Languages you speak"
                        multiple
                        options={LANGUAGES.map((item) => ({ value: item, label: item }))}
                        value={draft.languages}
                        onChange={(next) => setDraft((current) => ({ ...current, languages: next }))}
                      />

                      <div>
                        <span className="sc-label">Skills</span>
                        <div className="flex flex-wrap gap-2">
                          {draft.skills.map((skill) => (
                            <span key={skill} className="inline-flex items-center gap-1 rounded-full border border-brand-400/25 bg-brand-500/14 px-3 py-1.5 text-[12.5px] font-semibold text-brand-300">
                              {skill}
                              <button
                                type="button"
                                onClick={() => setDraft((current) => ({ ...current, skills: current.skills.filter((item) => item !== skill) }))}
                                className="rounded-full p-0.5 transition hover:bg-brand-200"
                                aria-label={`Remove ${skill}`}
                              >
                                <X className="h-3 w-3" aria-hidden />
                              </button>
                            </span>
                          ))}
                        </div>
                        <div className="mt-2 flex gap-2">
                          <Input
                            containerClassName="flex-1"
                            placeholder="Add a skill, e.g. Leak detection"
                            value={skillDraft}
                            onChange={(event) => setSkillDraft(event.target.value)}
                            onKeyDown={(event) => {
                              if (event.key === 'Enter') {
                                event.preventDefault()
                                addSkill()
                              }
                            }}
                          />
                          <Button type="button" variant="outline" onClick={addSkill} leftIcon={<Plus className="h-4 w-4" />}>
                            Add
                          </Button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <>
                      <h2 className="text-[16px] font-bold text-white">About</h2>
                      <p className="mt-2.5 text-[14.5px] leading-relaxed text-haze-300">
                        {me.about || `Add a short description so customers know what work you take on. Tap “Edit profile” to write one.`}
                      </p>

                      <h3 className="mt-6 text-[14px] font-bold text-white">Skills</h3>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {(me.skills.length ? me.skills : service.examples).map((skill) => (
                          <Chip key={skill} tone="brand">
                            {skill}
                          </Chip>
                        ))}
                      </div>

                      <h3 className="mt-6 text-[14px] font-bold text-white">Verification</h3>
                      <ul className="mt-2.5 space-y-2">
                        {[
                          { label: 'Mobile number verified by OTP', done: true },
                          { label: 'Identity verified by SkillConnect', done: me.verified },
                          { label: `${me.completedJobs} jobs completed`, done: me.completedJobs > 0 },
                          { label: 'Profile description added', done: Boolean(me.about) },
                        ].map((item) => (
                          <li key={item.label} className="flex items-center gap-2 text-[13.5px] text-haze-300">
                            <span className={cn('grid h-5 w-5 place-items-center rounded-full', item.done ? 'bg-signal-live/20 text-signal-live' : 'bg-white/[0.07] text-haze-500')}>
                              <BadgeCheck className="h-3.5 w-3.5" aria-hidden />
                            </span>
                            {item.label}
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                </div>

                <div className="space-y-4">
                  <div className="rounded-3xl border border-white/[0.08] bg-white/[0.035] p-6 shadow-glass">
                    <h3 className="text-[14px] font-bold text-white">How customers rate you</h3>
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
                      <p className="mt-3 text-[13px] text-haze-400">Complete your first job to start collecting ratings.</p>
                    )}
                  </div>

                  <div className="rounded-3xl border border-brand-400/25 bg-brand-500/10 p-5">
                    <p className="text-[13px] font-bold text-brand-100">Get hired more often</p>
                    <ul className="mt-2 space-y-1.5 text-[12.5px] leading-snug text-brand-100/75">
                      <li>· Keep availability switched on</li>
                      <li>· Respond to alerts within 30 minutes</li>
                      <li>· Add photos of finished work in your description</li>
                      <li>· Ask happy customers to leave a rating</li>
                    </ul>
                  </div>
                </div>
              </div>
            </Reveal>
          )}

          {tab === 'reviews' && (
            <div>
              {myReviews.length ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  {myReviews.map((review, index) => (
                    <ReviewCard key={review._id} review={review} index={index} />
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={<Star className="h-7 w-7" />}
                  title="No reviews yet"
                  message="Complete your first job and the customer will be prompted to rate you."
                  action={<LinkButton to="/worker/dashboard">See job alerts</LinkButton>}
                />
              )}
            </div>
          )}

          {tab === 'history' && (
            <div>
              {myJobs.length ? (
                <ul className="space-y-3">
                  {myJobs.map((job, index) => (
                    <motion.li
                      key={job._id}
                      initial={{ opacity: 0, x: -14 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.06 }}
                      className="flex flex-wrap items-center gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.035] p-4 shadow-glass"
                    >
                      <span className={cn('grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-gradient-to-br text-white', service.gradient)}>
                        <service.icon className="h-4 w-4" aria-hidden />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[14px] font-bold text-white">{job.title}</p>
                        <p className="text-[12.5px] text-haze-400">
                          {job.customerName} · {areaOf(job.location)} · {formatDate(job.completedAt ?? job.createdAt)}
                        </p>
                      </div>
                      <span className="text-[13.5px] font-bold text-signal-live">₹{(job.budget || 0).toLocaleString('en-IN')}</span>
                      <LinkButton to="/jobs/$jobId" params={{ jobId: job._id }} size="sm" variant="outline">
                        View
                      </LinkButton>
                    </motion.li>
                  ))}
                </ul>
              ) : (
                <EmptyState
                  icon={<Briefcase className="h-7 w-7" />}
                  title="No completed jobs yet"
                  message="Your finished work will be listed here as a portfolio customers can see."
                  action={<LinkButton to="/worker/dashboard">See job alerts</LinkButton>}
                />
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default WorkerProfilePage
