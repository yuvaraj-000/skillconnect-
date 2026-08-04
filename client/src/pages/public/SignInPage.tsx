import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearch } from '@tanstack/react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, BriefcaseBusiness, KeyRound, ShieldCheck, Smartphone, UserRound } from 'lucide-react'
import { Logo } from '@/components/layout/Logo'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Field'
import { GradientBlobs, SuccessCheck } from '@/components/ui/Motion'
import { OtpInput } from '@/components/feature/OtpInput'
import { Emblem } from '@/components/ui/Emblem'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { useAppData } from '@/context/AppDataContext'
import { requestOtp, verifyOtp } from '@/services/authService'
import { toApiFailure } from '@/lib/api'
import { homeFor, takeRedirect } from '@/lib/authStore'
import { isValidMobile, normaliseMobile } from '@/lib/utils'
import type { Customer, Worker } from '@/types'

type Step = 'mobile' | 'otp' | 'role'

export function SignInPage() {
  const navigate = useNavigate()
  const toast = useToast()
  const { signInAsWorker, signInAsCustomer, signInAsAdmin, isAuthenticated, user } = useAuth()
  const { refresh } = useAppData()
  const search = useSearch({ from: '/signin' })

  const [step, setStep] = useState<Step>('mobile')
  const [mobile, setMobile] = useState('')
  const [otp, setOtp] = useState('')
  const [devOtp, setDevOtp] = useState<string | null>(null)
  const [simulated, setSimulated] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [otpError, setOtpError] = useState(false)
  const [resendIn, setResendIn] = useState(0)
  const [accounts, setAccounts] = useState<{ worker: Worker | null; customer: Customer | null }>({ worker: null, customer: null })
  const [token, setToken] = useState('')

  // Already signed in? Send them straight to their home.
  useEffect(() => {
    if (isAuthenticated && user) void navigate({ to: homeFor(user.role) })
  }, [isAuthenticated, user, navigate])

  useEffect(() => {
    if (resendIn <= 0) return undefined
    const timer = window.setTimeout(() => setResendIn((current) => current - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [resendIn])

  const sendOtp = async (isResend = false) => {
    if (!isValidMobile(mobile)) {
      setError('Enter a valid 10 digit mobile number.')
      return
    }
    setError('')
    setBusy(true)

    try {
      const result = await requestOtp(mobile)
      setDevOtp(result.devOtp ?? null)
      setSimulated(result.simulated)
      setStep('otp')
      setOtp('')
      setResendIn(30)
      toast.success(isResend ? 'OTP sent again' : 'OTP sent 📲', `Code sent to +91 ${normaliseMobile(mobile)}`)
    } catch (caught) {
      const failure = toApiFailure(caught)
      setError(failure.message)
      toast.error(failure.message)
    } finally {
      setBusy(false)
    }
  }

  const submitOtp = async (code = otp) => {
    if (code.length !== 6) {
      setOtpError(true)
      setError('Enter all six digits.')
      return
    }
    setBusy(true)
    setError('')
    setOtpError(false)

    try {
      const result = await verifyOtp(mobile, code)
      setToken(result.token)
      setAccounts(result.accounts)

      const existing = result.accounts.worker ?? result.accounts.customer
      if (result.accounts.worker && result.accounts.customer) {
        setStep('role')
      } else if (existing) {
        finishSignIn(result.token, result.accounts.worker, result.accounts.customer)
      } else {
        // No account on this number yet — let them choose which one to create.
        setStep('role')
      }
    } catch (caught) {
      const failure = toApiFailure(caught)
      setOtpError(true)
      setError(caught instanceof Error && !failure.status ? caught.message : failure.message)
      toast.error('Verification failed', failure.message)
    } finally {
      setBusy(false)
    }
  }

  const finishSignIn = (sessionToken: string, worker: Worker | null, customer: Customer | null) => {
    if (worker) signInAsWorker(worker, sessionToken)
    else if (customer) signInAsCustomer(customer, sessionToken)
    else return

    toast.success(`Welcome back, ${(worker ?? customer)!.name.split(' ')[0]} 👋`)
    void refresh({ silent: true })
    const redirectTo = takeRedirect()
    void navigate({ to: (redirectTo ?? homeFor(worker ? 'worker' : 'customer')) as never })
  }

  const chooseRole = (role: 'customer' | 'worker') => {
    if (role === 'worker') {
      if (accounts.worker) return finishSignIn(token, accounts.worker, null)
      toast.info('Let’s set up your worker profile', 'It takes about a minute.')
      return void navigate({ to: '/worker/register', search: { mobile: normaliseMobile(mobile) } as never })
    }
    if (accounts.customer) return finishSignIn(token, null, accounts.customer)
    toast.info('Let’s create your customer account')
    return void navigate({ to: '/customer/register', search: { mobile: normaliseMobile(mobile) } as never })
  }

  const useAdminConsole = () => {
    signInAsAdmin(normaliseMobile(mobile) || '9840000000')
    toast.success('Admin console unlocked')
    void navigate({ to: '/admin' })
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-void-950">
      <GradientBlobs />

      <div className="sc-container relative flex h-[var(--sc-nav-h)] items-center justify-between">
        <Logo />
        <Link to="/" className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-haze-400 transition hover:text-white">
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Back home
        </Link>
      </div>

      <div className="sc-container relative grid items-center gap-10 pb-16 pt-6 lg:grid-cols-2 lg:gap-16 lg:pt-10">
        {/* ------------------------------ left promo ----------------------------- */}
        <motion.div
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="hidden lg:block"
        >
          <h1 className="text-[2.6rem] font-extrabold leading-tight tracking-tight text-white">
            One number. <br />
            <span className="sc-gradient-text">Both sides of the job.</span>
          </h1>
          <p className="mt-4 max-w-md text-[16px] leading-relaxed text-haze-300">
            SkillConnect signs you in with your mobile number — no passwords to remember, and it works the same for
            workers on feature phones.
          </p>

          <ul className="mt-8 space-y-3.5">
            {[
              { icon: ShieldCheck, text: 'OTP verified — nobody books using your number' },
              { icon: Smartphone, text: 'Works on any phone, including non-smartphones' },
              { icon: KeyRound, text: 'No password to forget or reset' },
            ].map((item, index) => {
              const Icon = item.icon
              return (
                <motion.li
                  key={item.text}
                  initial={{ opacity: 0, x: -18 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.25 + index * 0.1 }}
                  className="flex items-center gap-3 text-[14.5px] font-medium text-haze-200"
                >
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/[0.035] text-brand-300 shadow-glass">
                    <Icon className="h-4 w-4" aria-hidden />
                  </span>
                  {item.text}
                </motion.li>
              )
            })}
          </ul>

          <div className="mt-10 max-w-[220px]">
            <Emblem size={220} />
          </div>
        </motion.div>

        {/* -------------------------------- card -------------------------------- */}
        <motion.div
          initial={{ opacity: 0, y: 28, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto w-full max-w-md"
        >
          <div className="overflow-hidden rounded-[2rem] border border-white/[0.08] bg-void-900/80 p-6 shadow-glass backdrop-blur-xl sm:p-8">
            <StepDots step={step} />

            <AnimatePresence mode="wait" initial={false}>
              {step === 'mobile' && (
                <motion.div
                  key="mobile"
                  initial={{ opacity: 0, x: 30, filter: 'blur(6px)' }}
                  animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, x: -30, filter: 'blur(6px)' }}
                  transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                >
                  <h2 className="text-2xl font-extrabold tracking-tight text-white">
                    {search.intent === 'start' ? 'Get started with SkillConnect' : 'Welcome back to SkillConnect'}
                  </h2>
                  <p className="mt-1.5 text-[14.5px] leading-relaxed text-haze-400">
                    Enter your mobile number and we will send you a one-time code.
                  </p>

                  <form
                    className="mt-6"
                    onSubmit={(event) => {
                      event.preventDefault()
                      void sendOtp()
                    }}
                  >
                    <Input
                      label="Mobile number"
                      required
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel"
                      maxLength={10}
                      prefix="+91"
                      placeholder="98400 12345"
                      value={mobile}
                      error={error || undefined}
                      onChange={(event) => {
                        setMobile(event.target.value.replace(/\D/g, ''))
                        setError('')
                      }}
                    />

                    <Button type="submit" size="lg" fullWidth className="mt-5" loading={busy} loadingText="Sending OTP…" rightIcon={<ArrowRight className="h-4 w-4" />}>
                      Send OTP
                    </Button>
                  </form>

                  <p className="mt-5 text-center text-[13px] leading-relaxed text-haze-500">
                    By continuing you agree to SkillConnect’s terms and privacy policy.
                  </p>

                  <div className="mt-6 border-t border-white/[0.08] pt-5">
                    <p className="text-center text-[13px] text-haze-400">
                      New worker?{' '}
                      <Link to="/worker/register" className="font-bold text-brand-300 hover:text-brand-300">
                        Create a worker profile
                      </Link>
                    </p>
                    <button
                      type="button"
                      onClick={useAdminConsole}
                      className="mx-auto mt-3 block text-[12.5px] font-semibold text-haze-500 transition hover:text-haze-200"
                    >
                      Open the admin console (demo)
                    </button>
                  </div>
                </motion.div>
              )}

              {step === 'otp' && (
                <motion.div
                  key="otp"
                  initial={{ opacity: 0, x: 30, filter: 'blur(6px)' }}
                  animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, x: -30, filter: 'blur(6px)' }}
                  transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setStep('mobile')
                      setError('')
                    }}
                    className="mb-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-haze-400 transition hover:text-white"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden />
                    Change number
                  </button>

                  <h2 className="text-2xl font-extrabold tracking-tight text-white">Verify your number</h2>
                  <p className="mt-1.5 text-[14.5px] text-haze-400">
                    We sent a 6 digit code to <span className="font-bold text-haze-100">+91 {normaliseMobile(mobile)}</span>
                  </p>

                  <div className="mt-7">
                    <OtpInput
                      value={otp}
                      onChange={(next) => {
                        setOtp(next)
                        setOtpError(false)
                        setError('')
                      }}
                      onComplete={(code) => void submitOtp(code)}
                      disabled={busy}
                      error={otpError}
                    />
                  </div>

                  {error && (
                    <motion.p initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="mt-3 text-center text-[13px] font-medium text-signal-alert" role="alert">
                      {error}
                    </motion.p>
                  )}

                  {devOtp && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-5 rounded-2xl border border-signal-warn/25 bg-signal-warn/12 px-4 py-3 text-center"
                    >
                      <p className="text-[12px] font-bold uppercase tracking-wide text-signal-warn">
                        {simulated ? 'Offline demo mode' : 'No SMS gateway connected yet'}
                      </p>
                      <p className="mt-1 text-[13.5px] text-signal-warn">
                        Use code <span className="font-mono text-base font-extrabold tracking-[0.2em]">{devOtp}</span>
                      </p>
                    </motion.div>
                  )}

                  <Button size="lg" fullWidth className="mt-6" loading={busy} loadingText="Verifying…" onClick={() => void submitOtp()}>
                    Verify OTP
                  </Button>

                  <div className="mt-4 text-center">
                    {resendIn > 0 ? (
                      <p className="text-[13px] text-haze-500">
                        Resend available in <span className="font-bold text-haze-300">{resendIn}s</span>
                      </p>
                    ) : (
                      <button
                        type="button"
                        onClick={() => void sendOtp(true)}
                        className="text-[13.5px] font-bold text-brand-300 transition hover:text-brand-300"
                      >
                        Resend OTP
                      </button>
                    )}
                  </div>
                </motion.div>
              )}

              {step === 'role' && (
                <motion.div
                  key="role"
                  initial={{ opacity: 0, x: 30, filter: 'blur(6px)' }}
                  animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, x: -30 }}
                  transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="mx-auto w-fit">
                    <SuccessCheck size={64} />
                  </div>
                  <h2 className="mt-4 text-center text-2xl font-extrabold tracking-tight text-white">Number verified</h2>
                  <p className="mt-1.5 text-center text-[14.5px] text-haze-400">
                    {accounts.worker || accounts.customer
                      ? 'How would you like to continue?'
                      : 'You are new here — pick how you want to use SkillConnect.'}
                  </p>

                  <div className="mt-7 space-y-3">
                    <RoleOption
                      icon={UserRound}
                      title="Continue as a customer"
                      description={accounts.customer ? `Signed up as ${accounts.customer.name}` : 'Post jobs and hire skilled workers near you'}
                      badge={accounts.customer ? 'Existing account' : 'Create account'}
                      onClick={() => chooseRole('customer')}
                    />
                    <RoleOption
                      icon={BriefcaseBusiness}
                      title="Continue as a worker"
                      description={accounts.worker ? `Registered as ${accounts.worker.name} · ${accounts.worker.profession}` : 'Receive job alerts and grow your business'}
                      badge={accounts.worker ? 'Existing profile' : 'Register free'}
                      onClick={() => chooseRole('worker')}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </div>
  )
}

function StepDots({ step }: { step: Step }) {
  const steps: Step[] = ['mobile', 'otp', 'role']
  const activeIndex = steps.indexOf(step)

  return (
    <div className="mb-6 flex items-center gap-2" aria-hidden>
      {steps.map((item, index) => (
        <motion.span
          key={item}
          className="h-1.5 rounded-full"
          animate={{
            width: index === activeIndex ? 32 : 16,
            backgroundColor: index <= activeIndex ? '#4a68f5' : '#dfe3ea',
          }}
          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
        />
      ))}
    </div>
  )
}

function RoleOption({
  icon: Icon,
  title,
  description,
  badge,
  onClick,
}: {
  icon: typeof UserRound
  title: string
  description: string
  badge: string
  onClick: () => void
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.985 }}
      className="group flex w-full items-center gap-4 rounded-2xl border border-white/[0.12] bg-white/[0.035] p-4 text-left transition-all duration-200 hover:border-brand-400/50 hover:shadow-lift"
    >
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand-500/14 text-brand-300 transition-transform duration-300 group-hover:scale-110">
        <Icon className="h-5 w-5" aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2">
          <span className="truncate text-[15px] font-bold text-white">{title}</span>
        </span>
        <span className="mt-0.5 block truncate text-[13px] text-haze-400">{description}</span>
        <span className="mt-1.5 inline-flex rounded-full bg-white/[0.07] px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-wide text-haze-400">
          {badge}
        </span>
      </span>
      <ArrowRight className="h-4 w-4 shrink-0 text-haze-600 transition-transform group-hover:translate-x-1 group-hover:text-brand-300" aria-hidden />
    </motion.button>
  )
}

export default SignInPage
