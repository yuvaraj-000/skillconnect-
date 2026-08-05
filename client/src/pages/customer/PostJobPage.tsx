import { useMemo, useRef, useState, type FormEvent } from 'react'
import { useNavigate, useSearch } from '@tanstack/react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { CalendarDays, Camera, ImageOff, IndianRupee, MapPin, Radar, Send, Sparkles, X } from 'lucide-react'
import { PageHeader } from '@/components/layout/AppShell'
import { Button } from '@/components/ui/Button'
import { ChipGroup, Input, Select, Textarea } from '@/components/ui/Field'
import { Modal } from '@/components/ui/Modal'
import { Reveal, SuccessCheck } from '@/components/ui/Motion'
import { useAppData } from '@/context/AppDataContext'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { toApiFailure } from '@/lib/api'
import { LOCATIONS, SERVICES, TIME_SLOTS, serviceFor } from '@/lib/constants'
import { cn, readFileAsDataUrl, sleep, todayISO } from '@/lib/utils'
import type { Profession } from '@/types'

interface FormState {
  title: string
  profession: string
  budget: string
  description: string
  location: string
  preferredDate: string
  preferredTime: string
  imageUrl: string
}

export function PostJobPage() {
  const navigate = useNavigate()
  const toast = useToast()
  const { user } = useAuth()
  const { postJob, workers } = useAppData()
  const search = useSearch({ strict: false }) as { profession?: string; workerId?: string }
  const fileRef = useRef<HTMLInputElement>(null)

  const [form, setForm] = useState<FormState>({
    title: '',
    profession: search.profession ?? '',
    budget: '',
    description: '',
    location: user?.location ?? '',
    preferredDate: '',
    preferredTime: '',
    imageUrl: '',
  })
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({})
  const [submitting, setSubmitting] = useState(false)
  const [posted, setPosted] = useState<{ jobId: string; alerted: number } | null>(null)

  const targetWorker = workers.find((worker) => worker._id === search.workerId)

  const matchingCount = useMemo(
    () => workers.filter((worker) => worker.profession === form.profession && worker.available).length,
    [workers, form.profession],
  )

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((current) => ({ ...current, [key]: value }))
    setErrors((current) => ({ ...current, [key]: undefined }))
  }

  const pickImage = async (file?: File | null) => {
    if (!file) return
    if (file.size > 3 * 1024 * 1024) {
      toast.error('Image too large', 'Please choose a photo under 3 MB.')
      return
    }
    try {
      update('imageUrl', await readFileAsDataUrl(file))
      toast.success('Photo attached')
    } catch {
      toast.error('Could not read that image')
    }
  }

  const validate = () => {
    const next: Partial<Record<keyof FormState, string>> = {}
    if (form.title.trim().length < 5) next.title = 'Give the job a clear title (at least 5 characters).'
    if (!form.profession) next.profession = 'Choose which trade you need.'
    if (form.description.trim().length < 15) next.description = 'Describe the work in a little more detail.'
    if (!form.location) next.location = 'Where should the worker come?'
    if (!form.preferredDate) next.preferredDate = 'Pick a preferred date.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (!validate()) {
      toast.error('Please fill in all required job details.')
      return
    }

    setSubmitting(true)
    try {
      const { job, alertedWorkers } = await postJob({
        title: form.title.trim(),
        profession: form.profession as Profession,
        description: form.description.trim(),
        location: form.location,
        budget: Number(form.budget) || 0,
        preferredDate: form.preferredDate,
        preferredTime: form.preferredTime,
        imageUrl: form.imageUrl,
        customerId: user?.id ?? '',
        customerName: user?.name ?? 'SkillConnect customer',
        customerMobile: user?.mobile ?? '',
      })

      setPosted({ jobId: job._id, alerted: alertedWorkers })
      toast.success('Job posted successfully 🎉', `${alertedWorkers} matching worker${alertedWorkers === 1 ? '' : 's'} alerted.`)

      await sleep(2200)
      void navigate({ to: '/customer/matching', search: { jobId: job._id } })
    } catch (caught) {
      const failure = toApiFailure(caught)
      toast.error('Could not post the job', failure.message)
      setSubmitting(false)
    }
  }

  const service = form.profession ? serviceFor(form.profession) : null

  return (
    <div>
      <PageHeader
        title="Post a job"
        subtitle="Tell us what needs doing. Matching workers nearby are alerted the moment you post."
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <form onSubmit={onSubmit} noValidate className="lg:col-span-2">
          <div className="sc-glass p-5 sm:p-7">
            {targetWorker && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6 flex items-center gap-3 rounded-2xl border border-brand-400/25 bg-brand-500/10 p-3.5"
              >
                <Sparkles className="h-4 w-4 shrink-0 text-brand-300" aria-hidden />
                <p className="text-[13.5px] leading-snug text-brand-100">
                  After posting, we will send this job straight to <span className="font-bold">{targetWorker.name}</span> along
                  with other matching workers.
                </p>
              </motion.div>
            )}

            <Input
              label="Job title"
              required
              autoFocus
              placeholder="e.g. Kitchen sink leaking under the cabinet"
              value={form.title}
              error={errors.title}
              maxLength={90}
              onChange={(event) => update('title', event.target.value)}
            />

            <div className="mt-5">
              <ChipGroup
                label="Profession required *"
                error={errors.profession}
                options={SERVICES.map((item) => ({ value: item.profession, label: item.profession }))}
                value={form.profession ? [form.profession] : []}
                onChange={(next) => update('profession', next[0] ?? '')}
              />
              <AnimatePresence>
                {form.profession && (
                  <motion.p
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-signal-live/12 px-3 py-1 text-[12.5px] font-semibold text-signal-live"
                  >
                    <Radar className="h-3.5 w-3.5" aria-hidden />
                    {matchingCount} {form.profession.toLowerCase()}
                    {matchingCount === 1 ? '' : 's'} available to be alerted
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            <Textarea
              containerClassName="mt-5"
              label="Describe the work"
              required
              placeholder="What is the problem, what have you already tried, and anything the worker should bring?"
              value={form.description}
              error={errors.description}
              maxLength={800}
              hint={`${form.description.length}/800`}
              onChange={(event) => update('description', event.target.value)}
            />

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Select
                label="Location"
                required
                placeholder="Choose the area"
                options={LOCATIONS.map((location) => ({ value: location, label: location }))}
                value={form.location}
                error={errors.location}
                onChange={(event) => update('location', event.target.value)}
              />
              <Input
                label="Budget"
                type="number"
                min={0}
                step={50}
                icon={<IndianRupee className="h-4 w-4" />}
                placeholder="700"
                hint="Optional — leave blank to ask for a quote."
                value={form.budget}
                onChange={(event) => update('budget', event.target.value)}
              />
              <Input
                label="Preferred date"
                required
                type="date"
                min={todayISO()}
                icon={<CalendarDays className="h-4 w-4" />}
                value={form.preferredDate}
                error={errors.preferredDate}
                onChange={(event) => update('preferredDate', event.target.value)}
              />
              <Select
                label="Preferred time"
                placeholder="Any time"
                options={TIME_SLOTS.map((slot) => ({ value: slot, label: slot }))}
                value={form.preferredTime}
                onChange={(event) => update('preferredTime', event.target.value)}
              />
            </div>

            {/* image upload */}
            <div className="mt-5">
              <span className="sc-label">Photo of the problem (optional)</span>
              {form.imageUrl ? (
                <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="relative overflow-hidden rounded-2xl border border-white/[0.12]">
                  <img src={form.imageUrl} alt="Attached to the job" className="h-44 w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => update('imageUrl', '')}
                    className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-xl bg-void-900/70 text-white backdrop-blur transition hover:bg-void-900"
                    aria-label="Remove photo"
                  >
                    <X className="h-4 w-4" aria-hidden />
                  </button>
                </motion.div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="flex w-full flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-white/[0.12] bg-white/[0.025] px-4 py-8 text-center transition hover:border-brand-400/50 hover:bg-brand-500/08"
                >
                  <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white/[0.035] text-brand-300 shadow-glass">
                    <Camera className="h-5 w-5" aria-hidden />
                  </span>
                  <span className="text-[13.5px] font-bold text-haze-200">Add a photo</span>
                  <span className="text-[12px] text-haze-500">A picture helps workers quote accurately (max 3 MB)</span>
                </button>
              )}
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(event) => void pickImage(event.target.files?.[0])} />
            </div>

            <Button type="submit" size="lg" fullWidth className="mt-7" loading={submitting} loadingText="Posting job…" rightIcon={<Send className="h-4 w-4" />}>
              Post Job
            </Button>
            <p className="mt-3 text-center text-[12.5px] text-haze-500">
              Your number stays hidden until a worker accepts the job.
            </p>
          </div>
        </form>

        {/* ----------------------------- live preview ---------------------------- */}
        <Reveal direction="left" className="hidden lg:block">
          <div className="sticky top-24">
            <p className="mb-3 text-[12px] font-bold uppercase tracking-wide text-haze-500">Worker preview</p>
            <div className="overflow-hidden rounded-3xl border border-white/[0.08] bg-white/[0.035] shadow-glass">
              <div className={cn('h-1.5 bg-gradient-to-r', service?.gradient ?? 'from-white/20 to-white/5')} />
              <div className="p-5">
                <div className="flex items-start gap-3">
                  {service ? (
                    <span className={cn('grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br text-white', service.gradient)}>
                      <service.icon className="h-5 w-5" aria-hidden />
                    </span>
                  ) : (
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white/[0.07] text-haze-500">
                      <ImageOff className="h-5 w-5" aria-hidden />
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="line-clamp-2 text-[14.5px] font-bold text-white">{form.title || 'Your job title appears here'}</p>
                    <p className="mt-0.5 text-[12.5px] font-semibold text-brand-300">{form.profession || 'Choose a trade'}</p>
                  </div>
                </div>

                <p className="mt-3 line-clamp-3 text-[13px] leading-relaxed text-haze-400">
                  {form.description || 'Your description helps workers decide whether they can take the job.'}
                </p>

                <dl className="mt-4 space-y-2 border-t border-white/[0.08] pt-3.5 text-[12.5px]">
                  <div className="flex items-center gap-2 text-haze-300">
                    <MapPin className="h-3.5 w-3.5 text-haze-500" aria-hidden />
                    <dd>{form.location || 'Location'}</dd>
                  </div>
                  <div className="flex items-center gap-2 text-haze-300">
                    <CalendarDays className="h-3.5 w-3.5 text-haze-500" aria-hidden />
                    <dd>
                      {form.preferredDate || 'Date'} {form.preferredTime && `· ${form.preferredTime}`}
                    </dd>
                  </div>
                  <div className="flex items-center gap-2 font-bold text-white">
                    <IndianRupee className="h-3.5 w-3.5 text-signal-live" aria-hidden />
                    <dd>{form.budget ? Number(form.budget).toLocaleString('en-IN') : 'Quote on visit'}</dd>
                  </div>
                </dl>
              </div>
            </div>

            <div className="mt-4 rounded-3xl border border-brand-400/25 bg-brand-500/10 p-4">
              <p className="text-[12.5px] font-bold text-brand-200">What happens next</p>
              <ol className="mt-2 space-y-1.5 text-[12.5px] leading-snug text-brand-100/75">
                <li>1. Matching workers get an alert instantly.</li>
                <li>2. You see ranked matches on the next screen.</li>
                <li>3. Send a request, or wait for someone to accept.</li>
              </ol>
            </div>
          </div>
        </Reveal>
      </div>

      {/* --------------------------- success sequence -------------------------- */}
      <Modal open={Boolean(posted)} onClose={() => {}} hideClose disableBackdropClose size="sm">
        <div className="py-6 text-center">
          <div className="mx-auto w-fit">
            <SuccessCheck size={92} />
          </div>
          <motion.h3 initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} className="mt-5 text-xl font-extrabold text-white">
            Job Posted Successfully 🎉
          </motion.h3>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }} className="mt-2 text-[14.5px] text-haze-400">
            {posted?.alerted ? `${posted.alerted} matching workers were alerted.` : 'Your job is live on SkillConnect.'}
          </motion.p>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.15 }} className="mt-6">
            <p className="flex items-center justify-center gap-2 text-[14px] font-bold text-brand-300">
              <Radar className="h-4 w-4 animate-spin-slow" aria-hidden />
              Finding the best workers near you…
            </p>
            <div className="mx-auto mt-3 h-1 w-44 overflow-hidden rounded-full bg-white/[0.07]">
              <motion.div className="h-full rounded-full bg-brand-gradient" initial={{ width: '0%' }} animate={{ width: '100%' }} transition={{ duration: 1.4, delay: 1.15 }} />
            </div>
          </motion.div>
        </div>
      </Modal>
    </div>
  )
}

export default PostJobPage
