import { useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearch } from '@tanstack/react-router'
import { motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Camera, MapPin, Sparkles, UserRound, X } from 'lucide-react'
import { Logo } from '@/components/layout/Logo'
import { Button } from '@/components/ui/Button'
import { Input, Select } from '@/components/ui/Field'
import { GradientBlobs, SuccessCheck } from '@/components/ui/Motion'
import { Avatar } from '@/components/ui/Primitives'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { useAppData } from '@/context/AppDataContext'
import { registerCustomer } from '@/services/authService'
import { toApiFailure } from '@/lib/api'
import { LOCATIONS } from '@/lib/constants'
import { isValidMobile, readFileAsDataUrl, sleep } from '@/lib/utils'

export function CustomerRegisterPage() {
  const navigate = useNavigate()
  const toast = useToast()
  const { signInAsCustomer } = useAuth()
  const { refresh } = useAppData()
  const search = useSearch({ strict: false }) as { mobile?: string }
  const fileRef = useRef<HTMLInputElement>(null)

  const [form, setForm] = useState({ name: '', mobile: search.mobile ?? '', location: '', photo: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)

  const update = (key: keyof typeof form, value: string) => {
    setForm((current) => ({ ...current, [key]: value }))
    setErrors((current) => ({ ...current, [key]: '' }))
  }

  const pickPhoto = async (file?: File | null) => {
    if (!file) return
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Photo too large', 'Please choose an image under 2 MB.')
      return
    }
    try {
      update('photo', await readFileAsDataUrl(file))
    } catch {
      toast.error('Could not read that image')
    }
  }

  const validate = () => {
    const next: Record<string, string> = {}
    if (form.name.trim().length < 2) next.name = 'Please enter your full name.'
    if (!isValidMobile(form.mobile)) next.mobile = 'Enter a valid 10 digit mobile number.'
    if (!form.location) next.location = 'Choose your area so we can match nearby workers.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (!validate()) {
      toast.error('Please check the form', 'A few required details are missing.')
      return
    }

    setSubmitting(true)
    try {
      const customer = await registerCustomer(form)
      setDone(true)
      toast.success('Account created 🎉', `Welcome to SkillConnect, ${customer.name.split(' ')[0]}!`)

      signInAsCustomer(customer, btoa(JSON.stringify({ id: customer._id, iat: Date.now() })))
      void refresh({ silent: true })

      await sleep(1600)
      void navigate({ to: '/customer/dashboard' })
    } catch (caught) {
      const failure = toApiFailure(caught)
      if (failure.status === 409 || /already/i.test(failure.message)) {
        setErrors({ mobile: failure.message })
      }
      toast.error('Could not create your account', failure.message)
      setSubmitting(false)
    }
  }

  if (done) return <SuccessScreen name={form.name} />

  return (
    <div className="relative min-h-screen overflow-hidden bg-mesh">
      <GradientBlobs />

      <div className="sc-container relative flex h-[var(--sc-nav-h)] items-center justify-between">
        <Logo />
        <Link to="/signin" className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-ink-500 transition hover:text-ink-900">
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Sign in instead
        </Link>
      </div>

      <div className="sc-container relative pb-16 pt-4">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto w-full max-w-lg"
        >
          <div className="mb-6 text-center">
            <span className="sc-chip mx-auto border-brand-100 bg-brand-50 text-brand-700">
              <Sparkles className="h-3 w-3" aria-hidden />
              Customer account
            </span>
            <h1 className="mt-4 text-[28px] font-extrabold tracking-tight text-ink-900 sm:text-[34px]">
              Let’s get your work done
            </h1>
            <p className="mt-2 text-[15px] leading-relaxed text-ink-500">
              Three details and you can post your first job. No password needed.
            </p>
          </div>

          <form onSubmit={onSubmit} noValidate className="rounded-[2rem] border border-ink-100 bg-white/90 p-6 shadow-card backdrop-blur-xl sm:p-8">
            {/* photo */}
            <div className="mb-6 flex flex-col items-center">
              <div className="relative">
                {form.photo ? (
                  <motion.img
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    src={form.photo}
                    alt="Your profile"
                    className="h-24 w-24 rounded-3xl object-cover shadow-soft"
                  />
                ) : (
                  <Avatar name={form.name || 'SkillConnect'} size="xl" />
                )}

                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="absolute -bottom-1 -right-1 grid h-9 w-9 place-items-center rounded-2xl border-2 border-white bg-brand-gradient text-white shadow-soft transition hover:scale-105"
                  aria-label="Upload a profile photo"
                >
                  <Camera className="h-4 w-4" aria-hidden />
                </button>

                {form.photo && (
                  <button
                    type="button"
                    onClick={() => update('photo', '')}
                    className="absolute -left-1 -top-1 grid h-7 w-7 place-items-center rounded-full border-2 border-white bg-ink-900 text-white shadow-soft"
                    aria-label="Remove photo"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden />
                  </button>
                )}
              </div>
              <p className="mt-2.5 text-[12.5px] text-ink-400">Profile photo (optional)</p>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(event) => void pickPhoto(event.target.files?.[0])}
              />
            </div>

            <div className="space-y-4">
              <Input
                label="Full name"
                required
                autoFocus
                icon={<UserRound className="h-4 w-4" />}
                placeholder="e.g. Priya Raghavan"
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
                hint="Workers will only see this after you hire them."
                value={form.mobile}
                error={errors.mobile}
                onChange={(event) => update('mobile', event.target.value.replace(/\D/g, ''))}
              />

              <Select
                label="Your area"
                required
                placeholder="Choose your locality"
                options={LOCATIONS.map((location) => ({ value: location, label: location }))}
                value={form.location}
                error={errors.location}
                onChange={(event) => update('location', event.target.value)}
              />
              <p className="-mt-2 flex items-center gap-1.5 text-[12.5px] text-ink-400">
                <MapPin className="h-3.5 w-3.5" aria-hidden />
                We rank workers by how close they are to this area.
              </p>
            </div>

            <Button type="submit" size="lg" fullWidth className="mt-7" loading={submitting} loadingText="Creating account…" rightIcon={<ArrowRight className="h-4 w-4" />}>
              Create account
            </Button>

            <p className="mt-4 text-center text-[13px] text-ink-500">
              Looking for work instead?{' '}
              <Link to="/worker/register" className="font-bold text-brand-600 hover:text-brand-700">
                Join as a worker
              </Link>
            </p>
          </form>
        </motion.div>
      </div>
    </div>
  )
}

function SuccessScreen({ name }: { name: string }) {
  return (
    <div className="grid min-h-screen place-items-center bg-mesh px-4">
      <GradientBlobs />
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="relative text-center">
        <div className="mx-auto w-fit">
          <SuccessCheck size={96} />
        </div>
        <motion.h1
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="mt-6 text-3xl font-extrabold tracking-tight text-ink-900"
        >
          Welcome, {name.split(' ')[0]} 🎉
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.55 }}
          className="mt-2 text-[15px] text-ink-500"
        >
          Taking you to your dashboard…
        </motion.p>
        <motion.div
          className="mx-auto mt-6 h-1 w-40 overflow-hidden rounded-full bg-ink-200"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          <motion.div className="h-full rounded-full bg-brand-gradient" initial={{ width: '0%' }} animate={{ width: '100%' }} transition={{ duration: 1.4, delay: 0.6 }} />
        </motion.div>
      </motion.div>
    </div>
  )
}

export default CustomerRegisterPage
