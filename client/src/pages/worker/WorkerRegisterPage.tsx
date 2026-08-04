import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate, useSearch } from '@tanstack/react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, BriefcaseBusiness, Check, IndianRupee, Signal, Smartphone, UserRound } from 'lucide-react'
import { Logo } from '@/components/layout/Logo'
import { Button } from '@/components/ui/Button'
import { ChipGroup, Input, Select, Textarea } from '@/components/ui/Field'
import { GradientBlobs, SuccessCheck } from '@/components/ui/Motion'
import { OtpInput } from '@/components/feature/OtpInput'
import { Emblem } from '@/components/ui/Emblem'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { useAppData } from '@/context/AppDataContext'
import { registerWorker } from '@/services/workerService'
import { requestOtp, verifyOtp } from '@/services/authService'
import { toApiFailure } from '@/lib/api'
import { EXPERIENCE_BANDS, LANGUAGES, LOCATIONS, SERVICES } from '@/lib/constants'
import { cn, isValidMobile, normaliseMobile, sleep } from '@/lib/utils'
import type { ExperienceBand, PhoneType, Profession } from '@/types'

type Step = 0 | 1 | 2 | 3

const STEP_LABELS = ['About you', 'Your trade', 'How you work', 'Verify number']

interface FormState {
  name: string
  mobile: string
  gender: 'male' | 'female' | 'other'
  profession: string
  experience: string
  languages: string[]
  phoneType: PhoneType
  location: string
  about: string
  hourlyRate: string
}

export function WorkerRegisterPage() {
  const navigate = useNavigate()
  const toast = useToast()
  const { signInAsWorker } = useAuth()
  const { refresh } = useAppData()
  const search = useSearch({ strict: false }) as { mobile?: string }

  const [step, setStep] = useState<Step>(0)
  const [form, setForm] = useState<FormState>({
    name: '',
    mobile: search.mobile ?? '',
    gender: 'male',
    profession: '',
    experience: '',
    languages: ['Tamil'],
    phoneType: 'android',
    location: '',
    about: '',
    hourlyRate: '',
  })
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({})

  const [otp, setOtp] = useState('')
  const [otpSent, setOtpSent] = useState(false)
  const [devOtp, setDevOtp] = useState<string | null>(null)
  const [otpError, setOtpError] = useState('')
  const [resendIn, setResendIn] = useState(0)
  const [busy, setBusy] = useState(false)
  const [registered, setRegistered] = useState(false)

  useEffect(() => {
    if (resendIn <= 0) return undefined
    const timer = window.setTimeout(() => setResendIn((current) => current - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [resendIn])

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((current) => ({ ...current, [key]: value }))
    setErrors((current) => ({ ...current, [key]: undefined }))
  }

  const validateStep = (target: Step) => {
    const next: Partial<Record<keyof FormState, string>> = {}
    if (target >= 0) {
      if (form.name.trim().length < 2) next.name = 'Please enter your full name.'
      if (!isValidMobile(form.mobile)) next.mobile = 'Enter a valid 10 digit mobile number.'
    }
    if (target >= 1) {
      if (!form.profession) next.profession = 'Choose the trade you work in.'
      if (!form.experience) next.experience = 'Select how long you have been working.'
    }
    if (target >= 2) {
      if (!form.languages.length) next.languages = 'Pick at least one language you speak.'
      if (!form.location) next.location = 'Choose the area you work in.'
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const goNext = async () => {
    const current = step
    if (!validateStep(current)) {
      toast.error('Please check the highlighted fields')
      return
    }
    if (current === 2) {
      await sendOtp()
      return
    }
    setStep((value) => Math.min(value + 1, 3) as Step)
  }

  const sendOtp = async (isResend = false) => {
    setBusy(true)
    try {
      const result = await requestOtp(form.mobile)
      if (result.existing.worker) {
        setErrors({ mobile: 'This mobile number is already registered on SkillConnect.' })
        setStep(0)
        toast.error('Already registered', 'Sign in with this number instead.')
        return
      }
      setDevOtp(result.devOtp ?? null)
      setOtpSent(true)
      setResendIn(30)
      setStep(3)
      toast.success(isResend ? 'OTP sent again' : 'OTP sent 📲', `Code sent to +91 ${normaliseMobile(form.mobile)}`)
    } catch (caught) {
      toast.error('Could not send OTP', toApiFailure(caught).message)
    } finally {
      setBusy(false)
    }
  }

  const submit = async (code = otp) => {
    if (code.length !== 6) {
      setOtpError('Enter all six digits.')
      return
    }

    setBusy(true)
    setOtpError('')

    try {
      await verifyOtp(form.mobile, code)
    } catch (caught) {
      const failure = toApiFailure(caught)
      setOtpError(caught instanceof Error && !failure.status ? caught.message : failure.message)
      setBusy(false)
      return
    }

    try {
      const worker = await registerWorker({
        name: form.name.trim(),
        mobile: normaliseMobile(form.mobile),
        gender: form.gender,
        profession: form.profession as Profession,
        experience: form.experience as ExperienceBand,
        languages: form.languages,
        phoneType: form.phoneType,
        location: form.location,
        about: form.about.trim(),
        hourlyRate: Number(form.hourlyRate) || 300,
      })

      setRegistered(true)
      toast.success('Worker registered successfully 🎉', 'Your profile is live on SkillConnect.')

      signInAsWorker(worker, btoa(JSON.stringify({ id: worker._id, iat: Date.now() })))
      void refresh({ silent: true })

      await sleep(2000)
      void navigate({ to: '/worker/dashboard' })
    } catch (caught) {
      const failure = toApiFailure(caught)
      if (failure.status === 409 || /already/i.test(failure.message)) {
        setErrors({ mobile: failure.message })
        setStep(0)
        setOtpSent(false)
      }
      toast.error('Registration failed', failure.message)
      setBusy(false)
    }
  }

  if (registered) return <SuccessScreen name={form.name} profession={form.profession} />

  return (
    <div className="relative min-h-screen overflow-hidden bg-void-950">
      <GradientBlobs />

      <div className="sc-container relative flex h-[var(--sc-nav-h)] items-center justify-between">
        <Logo />
        <Link to="/signin" className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-haze-400 transition hover:text-white">
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Already registered? Sign in
        </Link>
      </div>

      <div className="sc-container relative grid gap-10 pb-16 pt-4 lg:grid-cols-5 lg:gap-14">
        {/* --------------------------- left rail --------------------------- */}
        <motion.aside
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="hidden lg:col-span-2 lg:block"
        >
          <span className="sc-chip border-brand-400/25 bg-brand-500/14 text-brand-300">
            <BriefcaseBusiness className="h-3 w-3" aria-hidden />
            Free to join
          </span>
          <h1 className="mt-4 text-[2.3rem] font-extrabold leading-tight tracking-tight text-white">
            Get paying work <br />
            <span className="sc-gradient-text">from your area</span>
          </h1>
          <p className="mt-4 text-[15.5px] leading-relaxed text-haze-300">
            Customers nearby post jobs every day. Register once and matching jobs reach you automatically — in the app
            or by SMS if you use a feature phone.
          </p>

          <ol className="mt-8 space-y-3">
            {STEP_LABELS.map((label, index) => {
              const done = index < step
              const active = index === step
              return (
                <li key={label} className="flex items-center gap-3">
                  <motion.span
                    animate={{ scale: active ? 1.08 : 1 }}
                    className={cn(
                      'grid h-8 w-8 shrink-0 place-items-center rounded-xl text-[13px] font-bold transition-colors',
                      done ? 'bg-signal-live text-white' : active ? 'bg-brand-gradient text-white shadow-halo' : 'bg-white/[0.035] text-haze-500 shadow-glass',
                    )}
                  >
                    {done ? <Check className="h-4 w-4" aria-hidden /> : index + 1}
                  </motion.span>
                  <span className={cn('text-[14.5px] font-semibold', active ? 'text-white' : 'text-haze-400')}>{label}</span>
                </li>
              )
            })}
          </ol>

          <div className="mt-10 max-w-[210px]">
            <Emblem size={210} tone="iris" />
          </div>
        </motion.aside>

        {/* ----------------------------- form ------------------------------ */}
        <div className="lg:col-span-3">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto w-full max-w-xl rounded-[2rem] border border-white/[0.08] bg-void-900/80 p-6 shadow-glass backdrop-blur-xl sm:p-8"
          >
            {/* progress */}
            <div className="mb-6">
              <div className="flex items-center justify-between text-[12.5px] font-semibold text-haze-400">
                <span>
                  Step {step + 1} of 4 · {STEP_LABELS[step]}
                </span>
                <span>{Math.round(((step + 1) / 4) * 100)}%</span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/[0.07]">
                <motion.div
                  className="h-full rounded-full bg-brand-gradient"
                  animate={{ width: `${((step + 1) / 4) * 100}%` }}
                  transition={{ type: 'spring', stiffness: 220, damping: 30 }}
                />
              </div>
            </div>

            <form
              onSubmit={(event: FormEvent) => {
                event.preventDefault()
                if (step === 3) void submit()
                else void goNext()
              }}
              noValidate
            >
              <AnimatePresence mode="wait" initial={false}>
                {step === 0 && (
                  <StepPanel key="step-0" title="Tell us about you" subtitle="This is what customers see on your profile.">
                    <Input
                      label="Full name"
                      required
                      autoFocus
                      icon={<UserRound className="h-4 w-4" />}
                      placeholder="e.g. Ramesh Kumar"
                      value={form.name}
                      error={errors.name}
                      onChange={(event) => update('name', event.target.value)}
                    />
                    <Input
                      label="Mobile number"
                      required
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      prefix="+91"
                      placeholder="98400 12345"
                      hint="Job alerts and customer calls come to this number."
                      value={form.mobile}
                      error={errors.mobile}
                      onChange={(event) => update('mobile', event.target.value.replace(/\D/g, ''))}
                    />
                    <ChipGroup
                      label="Gender"
                      options={[
                        { value: 'male', label: 'Male' },
                        { value: 'female', label: 'Female' },
                        { value: 'other', label: 'Other' },
                      ]}
                      value={[form.gender]}
                      onChange={(next) => update('gender', (next[0] ?? 'male') as FormState['gender'])}
                    />
                  </StepPanel>
                )}

                {step === 1 && (
                  <StepPanel key="step-1" title="What work do you do?" subtitle="We only send you jobs that match your trade.">
                    <ChipGroup
                      label="Profession *"
                      error={errors.profession}
                      columns
                      options={SERVICES.map((service) => ({ value: service.profession, label: service.profession }))}
                      value={form.profession ? [form.profession] : []}
                      onChange={(next) => update('profession', next[0] ?? '')}
                    />
                    <ChipGroup
                      label="Experience *"
                      error={errors.experience}
                      options={EXPERIENCE_BANDS.map((band) => ({ value: band, label: band }))}
                      value={form.experience ? [form.experience] : []}
                      onChange={(next) => update('experience', next[0] ?? '')}
                    />
                    <Input
                      label="Your starting rate"
                      type="number"
                      min={0}
                      step={50}
                      icon={<IndianRupee className="h-4 w-4" />}
                      placeholder="350"
                      hint="Optional — shown as “from ₹…” on your profile."
                      value={form.hourlyRate}
                      onChange={(event) => update('hourlyRate', event.target.value)}
                    />
                  </StepPanel>
                )}

                {step === 2 && (
                  <StepPanel key="step-2" title="How you work" subtitle="This helps us match you with the right customers.">
                    <ChipGroup
                      label="Languages you speak *"
                      error={errors.languages}
                      multiple
                      options={LANGUAGES.map((language) => ({ value: language, label: language }))}
                      value={form.languages}
                      onChange={(next) => update('languages', next)}
                    />

                    <Select
                      label="Area you work in"
                      required
                      placeholder="Choose your main area"
                      options={LOCATIONS.map((location) => ({ value: location, label: location }))}
                      value={form.location}
                      error={errors.location}
                      onChange={(event) => update('location', event.target.value)}
                    />

                    <div>
                      <span className="sc-label">Phone type *</span>
                      <div className="grid gap-2.5 sm:grid-cols-2">
                        {[
                          { value: 'android' as const, icon: Smartphone, title: 'Android phone', text: 'Get alerts in the app with full job details' },
                          { value: 'feature' as const, icon: Signal, title: 'Feature phone', text: 'Get job alerts by SMS and accept by call' },
                        ].map((option) => {
                          const Icon = option.icon
                          const active = form.phoneType === option.value
                          return (
                            <motion.button
                              key={option.value}
                              type="button"
                              whileTap={{ scale: 0.98 }}
                              onClick={() => update('phoneType', option.value)}
                              className={cn(
                                'rounded-2xl border p-4 text-left transition-all duration-200',
                                active ? 'border-brand-500 bg-brand-500/10 ring-2 ring-brand-500/12' : 'border-white/[0.12] bg-white/[0.035] hover:border-brand-400/35',
                              )}
                              aria-pressed={active}
                            >
                              <span className={cn('grid h-10 w-10 place-items-center rounded-xl', active ? 'bg-brand-gradient text-white' : 'bg-white/[0.07] text-haze-400')}>
                                <Icon className="h-4 w-4" aria-hidden />
                              </span>
                              <span className="mt-2.5 block text-[14px] font-bold text-white">{option.title}</span>
                              <span className="mt-0.5 block text-[12px] leading-snug text-haze-400">{option.text}</span>
                            </motion.button>
                          )
                        })}
                      </div>
                      <p className="mt-2 text-[12.5px] text-haze-500">
                        SkillConnect supports feature phones because many skilled workers do not use smartphones.
                      </p>
                    </div>

                    <Textarea
                      label="About your work"
                      placeholder="What kind of jobs do you take? Do you carry your own tools?"
                      maxLength={400}
                      hint={`${form.about.length}/400 · optional but customers read this`}
                      value={form.about}
                      onChange={(event) => update('about', event.target.value)}
                    />
                  </StepPanel>
                )}

                {step === 3 && (
                  <StepPanel key="step-3" title="Verify your number" subtitle={`We sent a 6 digit code to +91 ${normaliseMobile(form.mobile)}`}>
                    <div className="pt-1">
                      <OtpInput
                        value={otp}
                        onChange={(next) => {
                          setOtp(next)
                          setOtpError('')
                        }}
                        onComplete={(code) => void submit(code)}
                        disabled={busy}
                        error={Boolean(otpError)}
                      />
                    </div>

                    {otpError && (
                      <motion.p initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="text-center text-[13px] font-medium text-signal-alert" role="alert">
                        {otpError}
                      </motion.p>
                    )}

                    {devOtp && (
                      <div className="rounded-2xl border border-signal-warn/25 bg-signal-warn/12 px-4 py-3 text-center">
                        <p className="text-[12px] font-bold uppercase tracking-wide text-signal-warn">No SMS gateway connected yet</p>
                        <p className="mt-1 text-[13.5px] text-signal-warn">
                          Use code <span className="font-mono text-base font-extrabold tracking-[0.2em]">{devOtp}</span>
                        </p>
                      </div>
                    )}

                    <div className="text-center">
                      {resendIn > 0 ? (
                        <p className="text-[13px] text-haze-500">
                          Resend available in <span className="font-bold text-haze-300">{resendIn}s</span>
                        </p>
                      ) : (
                        <button type="button" onClick={() => void sendOtp(true)} className="text-[13.5px] font-bold text-brand-300 hover:text-brand-300">
                          Resend OTP
                        </button>
                      )}
                    </div>
                  </StepPanel>
                )}
              </AnimatePresence>

              <div className="mt-7 flex gap-3">
                {step > 0 && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setStep((value) => Math.max(0, value - 1) as Step)
                      setOtpError('')
                    }}
                    leftIcon={<ArrowLeft className="h-4 w-4" />}
                  >
                    Back
                  </Button>
                )}
                <Button
                  type="submit"
                  size="lg"
                  fullWidth
                  loading={busy}
                  loadingText={step === 3 ? 'Creating your profile…' : 'Sending OTP…'}
                  rightIcon={step < 3 ? <ArrowRight className="h-4 w-4" /> : undefined}
                >
                  {step === 2 ? 'Send OTP' : step === 3 ? 'Verify & create profile' : 'Continue'}
                </Button>
              </div>
            </form>
          </motion.div>

          <p className="mt-5 text-center text-[13px] text-haze-400">
            Looking to hire instead?{' '}
            <Link to="/customer/register" className="font-bold text-brand-300 hover:text-brand-300">
              Create a customer account
            </Link>
          </p>
          {otpSent && step !== 3 && (
            <p className="mt-2 text-center text-[12px] text-haze-500">Your OTP is still valid — continue to the last step to verify.</p>
          )}
        </div>
      </div>
    </div>
  )
}

function StepPanel({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 28, filter: 'blur(6px)' }}
      animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
      exit={{ opacity: 0, x: -28, filter: 'blur(6px)' }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-5"
    >
      <div>
        <h2 className="text-xl font-extrabold tracking-tight text-white">{title}</h2>
        <p className="mt-1 text-[14px] text-haze-400">{subtitle}</p>
      </div>
      {children}
    </motion.div>
  )
}

function SuccessScreen({ name, profession }: { name: string; profession: string }) {
  return (
    <div className="grid min-h-screen place-items-center overflow-hidden bg-void-950 px-4">
      <GradientBlobs />
      <motion.div initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} className="relative text-center">
        <div className="mx-auto w-fit">
          <SuccessCheck size={104} />
        </div>

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="mt-6 text-[30px] font-extrabold tracking-tight text-white"
        >
          Registration Successful 🎉
        </motion.h1>

        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.55 }} className="mt-2 text-[15.5px] text-haze-300">
          Welcome to SkillConnect, {name.split(' ')[0]}. Your {profession.toLowerCase()} profile is live.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="mx-auto mt-6 max-w-sm rounded-2xl border border-brand-400/25 bg-void-900/70 p-4 text-left shadow-glass backdrop-blur"
        >
          <p className="text-[12.5px] font-bold uppercase tracking-wide text-brand-300">What happens next</p>
          <ul className="mt-2 space-y-1.5 text-[13.5px] leading-snug text-haze-300">
            <li>· Matching jobs near you appear in your dashboard</li>
            <li>· Accept with one tap to unlock the customer’s number</li>
            <li>· Complete jobs to build your rating and get re-hired</li>
          </ul>
        </motion.div>

        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1 }} className="mt-5 text-[14px] text-haze-400">
          Taking you to your dashboard…
        </motion.p>
        <div className="mx-auto mt-3 h-1 w-40 overflow-hidden rounded-full bg-white/[0.10]">
          <motion.div className="h-full rounded-full bg-brand-gradient" initial={{ width: '0%' }} animate={{ width: '100%' }} transition={{ duration: 1.6, delay: 0.4 }} />
        </div>
      </motion.div>
    </div>
  )
}

export default WorkerRegisterPage
