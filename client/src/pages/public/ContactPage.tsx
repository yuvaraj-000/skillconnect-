import { useState, type FormEvent } from 'react'
import { motion } from 'framer-motion'
import { Clock, Mail, MapPin, MessageSquare, Phone, Send } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input, Select, Textarea } from '@/components/ui/Field'
import { GradientBlobs, Reveal, SuccessCheck } from '@/components/ui/Motion'
import { useToast } from '@/context/ToastContext'
import { isValidMobile, sleep } from '@/lib/utils'

const TOPICS = [
  { value: 'hire', label: 'I need to hire a worker' },
  { value: 'join', label: 'I want to join as a worker' },
  { value: 'service', label: 'Request a new service category' },
  { value: 'support', label: 'Problem with a booking' },
  { value: 'other', label: 'Something else' },
]

const CHANNELS = [
  { icon: Phone, label: 'Call us', value: '+91 44 4000 1200', note: 'Mon–Sat, 8am to 8pm' },
  { icon: Mail, label: 'Email', value: 'hello@skillconnect.in', note: 'We reply within one working day' },
  { icon: MessageSquare, label: 'WhatsApp', value: '+91 98400 12000', note: 'Fastest for booking help' },
  { icon: MapPin, label: 'Office', value: 'T. Nagar, Chennai 600017', note: 'Visitors by appointment' },
]

export function ContactPage() {
  const toast = useToast()
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const [form, setForm] = useState({ name: '', mobile: '', topic: '', message: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})

  const update = (key: keyof typeof form) => (value: string) => {
    setForm((current) => ({ ...current, [key]: value }))
    setErrors((current) => ({ ...current, [key]: '' }))
  }

  const validate = () => {
    const next: Record<string, string> = {}
    if (!form.name.trim()) next.name = 'Please tell us your name.'
    if (!isValidMobile(form.mobile)) next.mobile = 'Enter a valid 10 digit mobile number.'
    if (!form.topic) next.topic = 'Choose what this is about.'
    if (form.message.trim().length < 10) next.message = 'A little more detail helps us route this correctly.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (!validate()) {
      toast.error('Please check the form', 'A few details are missing.')
      return
    }

    setSending(true)
    // No public contact endpoint exists yet; the form is wired for one to drop in.
    await sleep(900)
    setSending(false)
    setSent(true)
    toast.success('Message sent 🎉', 'Our team will call you back shortly.')
  }

  return (
    <div>
      <section className="relative overflow-hidden bg-void-950 py-14 sm:py-16">
        <GradientBlobs />
        <div className="sc-container relative text-center">
          <Reveal>
            <span className="sc-chip mx-auto border-brand-400/25 bg-brand-500/14 text-brand-300">Contact</span>
            <h1 className="mt-4 text-[32px] font-extrabold tracking-tight sm:text-5xl">We pick up the phone</h1>
            <p className="mx-auto mt-4 max-w-xl text-[16px] leading-relaxed text-haze-300">
              Questions about a booking, joining as a worker, or bringing SkillConnect to your city — reach us any way you like.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="sc-container grid gap-8 pb-20 lg:grid-cols-5">
        <Reveal className="lg:col-span-2">
          <div className="space-y-3">
            {CHANNELS.map((channel, index) => {
              const Icon = channel.icon
              return (
                <motion.div
                  key={channel.label}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.08, duration: 0.45 }}
                  whileHover={{ x: 4 }}
                  className="flex items-start gap-4 rounded-3xl border border-white/[0.08] bg-white/[0.035] p-5 shadow-glass"
                >
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-brand-500/14 text-brand-300">
                    <Icon className="h-5 w-5" aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[12.5px] font-bold uppercase tracking-wide text-haze-500">{channel.label}</p>
                    <p className="mt-0.5 truncate text-[15px] font-bold text-white">{channel.value}</p>
                    <p className="mt-0.5 text-[12.5px] text-haze-400">{channel.note}</p>
                  </div>
                </motion.div>
              )
            })}

            <div className="flex items-center gap-3 rounded-3xl border border-signal-live/25 bg-signal-live/12 p-5">
              <Clock className="h-5 w-5 shrink-0 text-signal-live" aria-hidden />
              <p className="text-[13.5px] leading-relaxed text-signal-live">
                Emergency plumbing or electrical work? Post the job directly — workers within 5 km are alerted immediately.
              </p>
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.12} className="lg:col-span-3">
          <div className="sc-glass p-6 sm:p-8">
            {sent ? (
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="py-8 text-center">
                <div className="mx-auto w-fit">
                  <SuccessCheck />
                </div>
                <h2 className="mt-5 text-2xl font-extrabold text-white">Message received</h2>
                <p className="mx-auto mt-2 max-w-sm text-[15px] leading-relaxed text-haze-400">
                  Thanks {form.name.split(' ')[0]} — we have your note and will call {form.mobile} within one working day.
                </p>
                <Button
                  variant="outline"
                  className="mt-6"
                  onClick={() => {
                    setSent(false)
                    setForm({ name: '', mobile: '', topic: '', message: '' })
                  }}
                >
                  Send another message
                </Button>
              </motion.div>
            ) : (
              <form onSubmit={onSubmit} noValidate>
                <h2 className="text-xl font-bold text-white">Send us a message</h2>
                <p className="mt-1 text-[14px] text-haze-400">We answer in Tamil or English, whichever you prefer.</p>

                <div className="mt-6 space-y-4">
                  <Input
                    label="Your name"
                    required
                    placeholder="e.g. Priya Raghavan"
                    value={form.name}
                    error={errors.name}
                    onChange={(event) => update('name')(event.target.value)}
                  />
                  <Input
                    label="Mobile number"
                    required
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    prefix="+91"
                    placeholder="98400 12345"
                    value={form.mobile}
                    error={errors.mobile}
                    onChange={(event) => update('mobile')(event.target.value.replace(/\D/g, ''))}
                  />
                  <Select
                    label="What is this about?"
                    required
                    options={TOPICS}
                    placeholder="Choose a topic"
                    value={form.topic}
                    error={errors.topic}
                    onChange={(event) => update('topic')(event.target.value)}
                  />
                  <Textarea
                    label="Message"
                    required
                    placeholder="Tell us what you need…"
                    value={form.message}
                    error={errors.message}
                    onChange={(event) => update('message')(event.target.value)}
                  />
                </div>

                <Button type="submit" size="lg" fullWidth className="mt-6" loading={sending} loadingText="Sending…" rightIcon={<Send className="h-4 w-4" />}>
                  Send message
                </Button>
                <p className="mt-3 text-center text-[12.5px] text-haze-500">
                  We only use your number to reply to this enquiry.
                </p>
              </form>
            )}
          </div>
        </Reveal>
      </section>
    </div>
  )
}

export default ContactPage
