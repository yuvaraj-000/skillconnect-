import { useEffect, useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  BadgeCheck,
  Bell,
  BriefcaseBusiness,
  CheckCircle2,
  ClipboardList,
  HandshakeIcon,
  MessageSquareText,
  PhoneCall,
  Quote,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  UserPlus,
  Wallet,
  Zap,
} from 'lucide-react'
import { HeroScene } from '@/components/illustrations/HeroScene'
import { LinkButton } from '@/components/ui/Button'
import { CountUp, GradientBlobs, GridPattern, Reveal, Stagger, StaggerItem } from '@/components/ui/Motion'
import { Avatar, RatingStars } from '@/components/ui/Primitives'
import { SERVICES } from '@/lib/constants'
import { cn } from '@/lib/utils'
import { useAppData } from '@/context/AppDataContext'

export function LandingPage() {
  const navigate = useNavigate()
  const { workers } = useAppData()

  const countFor = (profession: string) => workers.filter((worker) => worker.profession === profession).length

  return (
    <div className="overflow-x-hidden">
      <Hero />
      <TrustedCategories countFor={countFor} onPick={(slug) => navigate({ to: '/services', hash: slug })} />
      <StatsStrip workerCount={workers.length} />
      <HowItWorks />
      <FeaturedWorkers />
      <FeatureGrid />
      <Testimonials />
      <FinalCta />
    </div>
  )
}

/* ---------------------------------- hero ---------------------------------- */

function Hero() {
  const words = ['Trusted', 'Verified', 'Nearby', 'Skilled']
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const timer = window.setInterval(() => setIndex((current) => (current + 1) % words.length), 2600)
    return () => window.clearInterval(timer)
  }, [words.length])

  return (
    <section className="relative isolate overflow-hidden bg-mesh pb-16 pt-10 sm:pb-24 sm:pt-16">
      <GradientBlobs />
      <GridPattern className="text-ink-900/[0.045]" />

      <div className="sc-container relative grid items-center gap-12 lg:grid-cols-2 lg:gap-8">
        <div className="text-center lg:text-left">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 rounded-full border border-brand-100 bg-white/80 px-3.5 py-1.5 text-[12.5px] font-semibold text-brand-700 shadow-soft backdrop-blur"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            Workers available near you right now
          </motion.div>

          <h1 className="mt-5 text-[34px] font-extrabold leading-[1.08] tracking-tight text-ink-900 sm:text-5xl lg:text-[3.4rem]">
            {/* Assistive tech reads one clean headline; the rotating stack below
                is decorative because all four words live in the DOM at once. */}
            <span className="sr-only">Find trusted skilled workers near you</span>

            <span aria-hidden>
              Find{' '}
              <span className="relative inline-grid">
                {words.map((word, wordIndex) => (
                  <motion.span
                    key={word}
                    className="sc-gradient-text col-start-1 row-start-1"
                    initial={{ opacity: 0, y: 18, filter: 'blur(8px)' }}
                    animate={
                      wordIndex === index
                        ? { opacity: 1, y: 0, filter: 'blur(0px)' }
                        : { opacity: 0, y: -18, filter: 'blur(8px)' }
                    }
                    transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {word}
                  </motion.span>
                ))}
              </span>{' '}
              <br className="hidden sm:block" />
              Skilled Workers Near You
            </span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="mx-auto mt-5 max-w-xl text-[16px] leading-relaxed text-ink-600 lg:mx-0 sm:text-[17px]"
          >
            Connect with verified local professionals for plumbing, electrical, tailoring, carpentry, painting,
            mechanical work and more — matched by trade, distance, language and rating.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.28 }}
            className="mt-8 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start"
          >
            <LinkButton to="/signin" search={{ role: 'customer' }} size="xl" rightIcon={<ArrowRight className="h-5 w-5" />}>
              Find a Worker
            </LinkButton>
            <LinkButton to="/worker/register" size="xl" variant="outline" leftIcon={<BriefcaseBusiness className="h-5 w-5" />}>
              Join as a Worker
            </LinkButton>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.45 }}
            className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 lg:justify-start"
          >
            <div className="flex items-center -space-x-3">
              {['Ramesh Kumar', 'Anitha Selvam', 'Suresh Babu', 'Fathima Noor'].map((name) => (
                <Avatar key={name} name={name} size="sm" circle ring />
              ))}
              <span className="grid h-10 w-10 place-items-center rounded-full bg-ink-900 text-[11px] font-bold text-white ring-2 ring-white">
                2k+
              </span>
            </div>
            <div className="text-left">
              <RatingStars value={4.8} size="sm" />
              <p className="mt-0.5 text-[12.5px] text-ink-500">from 12,400+ completed jobs</p>
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="animate-float-slow"
        >
          <HeroScene />
        </motion.div>
      </div>
    </section>
  )
}

/* ------------------------------- categories ------------------------------- */

function TrustedCategories({ countFor, onPick }: { countFor: (profession: string) => number; onPick: (slug: string) => void }) {
  return (
    <section className="sc-container -mt-4 pb-16 sm:pb-20">
      <Reveal>
        <p className="mb-5 text-center text-[13px] font-bold uppercase tracking-[0.14em] text-ink-400">
          Trusted trades on SkillConnect
        </p>
      </Reveal>

      <Stagger className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6" stagger={0.07}>
        {SERVICES.map((service) => {
          const Icon = service.icon
          const count = countFor(service.profession)
          return (
            <StaggerItem key={service.profession}>
              <button
                type="button"
                onClick={() => onPick(service.slug)}
                className="group flex w-full flex-col items-center gap-2.5 rounded-3xl border border-ink-100 bg-white p-5 shadow-soft transition-all duration-300 ease-premium hover:-translate-y-1.5 hover:border-brand-200 hover:shadow-lift"
              >
                <span
                  className={cn(
                    'grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br text-white shadow-soft transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3',
                    service.gradient,
                  )}
                >
                  <Icon className="h-6 w-6" aria-hidden />
                </span>
                <span className="text-[14px] font-bold text-ink-900">{service.profession}</span>
                <span className="text-[11.5px] font-medium text-ink-400">
                  {count > 0 ? `${count} available` : 'Coming to your area'}
                </span>
              </button>
            </StaggerItem>
          )
        })}
      </Stagger>
    </section>
  )
}

/* -------------------------------- stats strip ------------------------------ */

function StatsStrip({ workerCount }: { workerCount: number }) {
  const stats = [
    { value: Math.max(workerCount, 2400), suffix: '+', label: 'Verified workers' },
    { value: 12400, suffix: '+', label: 'Jobs completed' },
    { value: 18, suffix: ' min', label: 'Average response' },
    { value: 4.8, decimals: 1, suffix: '★', label: 'Average rating' },
  ]

  return (
    <section className="relative overflow-hidden bg-ink-900 py-12 sm:py-14">
      <div className="pointer-events-none absolute inset-0 bg-brand-gradient opacity-25 [background-size:200%_200%] animate-gradient-pan" aria-hidden />
      <div className="sc-noise pointer-events-none absolute inset-0 opacity-[0.06]" aria-hidden />

      <div className="sc-container relative grid grid-cols-2 gap-8 lg:grid-cols-4">
        {stats.map((stat, index) => (
          <Reveal key={stat.label} delay={index * 0.09} className="text-center">
            <p className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              <CountUp value={stat.value} decimals={stat.decimals} suffix={stat.suffix} />
            </p>
            <p className="mt-1.5 text-[13px] font-medium text-white/60">{stat.label}</p>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

/* ------------------------------- how it works ------------------------------ */

const CUSTOMER_STEPS = [
  { icon: ClipboardList, title: 'Post a job', text: 'Describe the work, pick a date and set your budget. Takes under a minute.' },
  { icon: Sparkles, title: 'We find matching workers', text: 'SkillConnect ranks nearby workers by trade, distance, language and rating.' },
  { icon: HandshakeIcon, title: 'A worker accepts', text: 'You are notified the moment someone confirms, with their full profile.' },
  { icon: PhoneCall, title: 'Get connected', text: 'Call or message directly, track the job and rate the work when it is done.' },
]

const WORKER_STEPS = [
  { icon: UserPlus, title: 'Register free', text: 'Add your trade, experience and languages. No commission to join.' },
  { icon: Bell, title: 'Receive job alerts', text: 'Matching jobs reach you in the app — or over SMS on a feature phone.' },
  { icon: CheckCircle2, title: 'Accept the job', text: 'Accept with one tap. The customer’s details unlock immediately.' },
  { icon: Star, title: 'Complete & get rated', text: 'Finish the work, get paid directly, and grow your rating and profile.' },
]

function HowItWorks() {
  const [audience, setAudience] = useState<'customer' | 'worker'>('customer')
  const steps = audience === 'customer' ? CUSTOMER_STEPS : WORKER_STEPS

  return (
    <section id="how-it-works" className="sc-section scroll-mt-20 bg-white">
      <div className="sc-container">
        <Reveal className="text-center">
          <span className="sc-chip mx-auto border-brand-100 bg-brand-50 text-brand-700">How it works</span>
          <h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Four steps from “it’s broken” to <span className="sc-gradient-text">“it’s fixed”</span>
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-[15.5px] leading-relaxed text-ink-500">
            The same simple flow whether you are hiring or working. Switch below to see both sides.
          </p>
        </Reveal>

        <Reveal delay={0.1} className="mt-7 flex justify-center">
          <div className="inline-flex rounded-2xl border border-ink-100 bg-ink-50 p-1">
            {(['customer', 'worker'] as const).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setAudience(option)}
                className={cn(
                  'relative rounded-xl px-5 py-2.5 text-sm font-bold capitalize transition-colors',
                  audience === option ? 'text-white' : 'text-ink-500 hover:text-ink-800',
                )}
              >
                {audience === option && (
                  <motion.span layoutId="sc-audience" className="absolute inset-0 rounded-xl bg-brand-gradient shadow-soft" transition={{ type: 'spring', stiffness: 380, damping: 30 }} />
                )}
                <span className="relative">I’m a {option}</span>
              </button>
            ))}
          </div>
        </Reveal>

        <div className="relative mt-12">
          {/* connecting line on desktop */}
          <motion.div
            className="absolute left-0 right-0 top-[38px] hidden h-0.5 origin-left bg-gradient-to-r from-brand-200 via-violetish-300 to-brand-200 lg:block"
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
            aria-hidden
          />

          <motion.ol key={audience} className="relative grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => {
              const Icon = step.icon
              return (
                <motion.li
                  key={step.title}
                  initial={{ opacity: 0, y: 28, filter: 'blur(6px)' }}
                  whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  viewport={{ once: true, margin: '-10% 0px' }}
                  transition={{ duration: 0.55, delay: index * 0.13, ease: [0.22, 1, 0.36, 1] }}
                  className="group relative"
                >
                  <div className="relative z-10 mx-auto grid h-[76px] w-[76px] place-items-center rounded-3xl border border-ink-100 bg-white shadow-card transition-transform duration-300 group-hover:-translate-y-1.5 lg:mx-0">
                    <Icon className="h-7 w-7 text-brand-600" aria-hidden />
                    <span className="absolute -right-2 -top-2 grid h-7 w-7 place-items-center rounded-full bg-brand-gradient text-[12px] font-bold text-white shadow-soft">
                      {index + 1}
                    </span>
                  </div>
                  <div className="mt-5 text-center lg:text-left">
                    <h3 className="text-[16.5px] font-bold text-ink-900">{step.title}</h3>
                    <p className="mt-1.5 text-[14px] leading-relaxed text-ink-500">{step.text}</p>
                  </div>
                </motion.li>
              )
            })}
          </motion.ol>
        </div>

        <Reveal delay={0.2} className="mt-12 text-center">
          <LinkButton
            to={audience === 'customer' ? '/signin' : '/worker/register'}
            size="lg"
            rightIcon={<ArrowRight className="h-4 w-4" />}
          >
            {audience === 'customer' ? 'Post your first job' : 'Create your worker profile'}
          </LinkButton>
        </Reveal>
      </div>
    </section>
  )
}

/* ----------------------------- featured workers ---------------------------- */

function FeaturedWorkers() {
  const { workers, loading } = useAppData()
  const featured = [...workers].sort((a, b) => b.rating - a.rating).slice(0, 4)

  return (
    <section className="sc-section bg-ink-50/70">
      <div className="sc-container">
        <Reveal className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="sc-chip border-brand-100 bg-brand-50 text-brand-700">Top rated this week</span>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">Workers people keep re-hiring</h2>
            <p className="mt-2 max-w-lg text-[15.5px] text-ink-500">
              Every profile carries real completed jobs, verified ID and reviews from customers in the same area.
            </p>
          </div>
          <LinkButton to="/services" variant="outline" rightIcon={<ArrowRight className="h-4 w-4" />}>
            Browse all
          </LinkButton>
        </Reveal>

        <Stagger className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" stagger={0.09}>
          {(loading ? [] : featured).map((worker) => (
            <StaggerItem key={worker._id}>
              <Link to="/signin" className="block h-full">
                <motion.div
                  whileHover={{ y: -6 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                  className="flex h-full flex-col items-center rounded-3xl border border-ink-100 bg-white p-6 text-center shadow-soft transition-shadow hover:shadow-lift"
                >
                  <Avatar name={worker.name} size="xl" online={worker.available} verified={worker.verified} />
                  <h3 className="mt-4 text-[15.5px] font-bold text-ink-900">{worker.name}</h3>
                  <p className="text-[13px] font-semibold text-brand-600">{worker.profession}</p>
                  <div className="mt-2">
                    <RatingStars value={worker.rating} count={worker.ratingCount} size="sm" />
                  </div>
                  <p className="mt-3 line-clamp-2 text-[13px] leading-relaxed text-ink-500">{worker.about}</p>
                  <p className="mt-4 w-full border-t border-ink-100 pt-3 text-[12.5px] font-semibold text-ink-600">
                    {worker.completedJobs} jobs · {worker.experience}
                  </p>
                </motion.div>
              </Link>
            </StaggerItem>
          ))}

          {loading &&
            Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="h-[300px] animate-pulse rounded-3xl border border-ink-100 bg-white" />
            ))}
        </Stagger>
      </div>
    </section>
  )
}

/* ------------------------------- feature grid ------------------------------ */

const FEATURES = [
  {
    icon: ShieldCheck,
    title: 'Verified before they knock',
    text: 'ID and trade checks on every worker badge. You see the same profile the platform sees.',
  },
  {
    icon: MessageSquareText,
    title: 'Works on feature phones',
    text: 'Workers without smartphones get jobs over SMS and reply with a call — no app required.',
  },
  {
    icon: Zap,
    title: 'Matched in seconds',
    text: 'Trade, distance, language, availability and rating are scored together, not guessed.',
  },
  {
    icon: Wallet,
    title: 'No hidden commission',
    text: 'Agree the price up front. SkillConnect never takes a cut out of a worker’s payment.',
  },
  {
    icon: BadgeCheck,
    title: 'Real reviews only',
    text: 'A review can only be left against a job that was actually completed on the platform.',
  },
  {
    icon: Search,
    title: 'Transparent matching',
    text: 'Every suggestion explains itself — “2.1 km away”, “speaks Tamil”, “4.9 rating”.',
  },
]

function FeatureGrid() {
  return (
    <section className="sc-section bg-white">
      <div className="sc-container">
        <Reveal className="mx-auto max-w-2xl text-center">
          <span className="sc-chip mx-auto border-brand-100 bg-brand-50 text-brand-700">Why SkillConnect</span>
          <h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">Built around how local work actually happens</h2>
          <p className="mt-3 text-[15.5px] leading-relaxed text-ink-500">
            Not a directory. A working system for finding, booking, tracking and rating skilled trades.
          </p>
        </Reveal>

        <Stagger className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3" stagger={0.08}>
          {FEATURES.map((feature) => {
            const Icon = feature.icon
            return (
              <StaggerItem key={feature.title}>
                <motion.div
                  whileHover={{ y: -5 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                  className="group h-full rounded-3xl border border-ink-100 bg-white p-6 shadow-soft transition-shadow hover:shadow-lift"
                >
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-600 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
                    <Icon className="h-5 w-5" aria-hidden />
                  </span>
                  <h3 className="mt-4 text-[16.5px] font-bold text-ink-900">{feature.title}</h3>
                  <p className="mt-2 text-[14px] leading-relaxed text-ink-500">{feature.text}</p>
                </motion.div>
              </StaggerItem>
            )
          })}
        </Stagger>
      </div>
    </section>
  )
}

/* ------------------------------- testimonials ------------------------------ */

const TESTIMONIALS = [
  {
    quote:
      'I posted a leaking sink at 9pm and had a plumber confirmed for 10am the next morning. He arrived on time and the app already had his rating and past jobs.',
    name: 'Priya Raghavan',
    role: 'Customer · T. Nagar',
  },
  {
    quote:
      'I do not use a smartphone. SkillConnect sends me the job by SMS and I call back to accept. I get four to five jobs a week now.',
    name: 'Murugan S',
    role: 'Mechanic · Guindy',
  },
  {
    quote:
      'The matching actually explains why a worker was suggested. Seeing “speaks Tamil, 1.2 km away, 4.9 stars” made the decision easy.',
    name: 'Arun Viswanathan',
    role: 'Customer · Adyar',
  },
]

function Testimonials() {
  return (
    <section className="sc-section bg-ink-50/70">
      <div className="sc-container">
        <Reveal className="text-center">
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Both sides of the job</h2>
          <p className="mx-auto mt-3 max-w-lg text-[15.5px] text-ink-500">
            SkillConnect only works if it works for the worker too.
          </p>
        </Reveal>

        <Stagger className="mt-10 grid gap-5 lg:grid-cols-3" stagger={0.1}>
          {TESTIMONIALS.map((testimonial) => (
            <StaggerItem key={testimonial.name}>
              <motion.figure
                whileHover={{ y: -5 }}
                className="relative h-full overflow-hidden rounded-3xl border border-ink-100 bg-white p-6 shadow-soft transition-shadow hover:shadow-lift"
              >
                <Quote className="absolute -right-3 -top-3 h-20 w-20 text-ink-50" aria-hidden />
                <RatingStars value={5} size="sm" showValue={false} />
                <blockquote className="relative mt-4 text-[14.5px] leading-relaxed text-ink-700">“{testimonial.quote}”</blockquote>
                <figcaption className="mt-5 flex items-center gap-3 border-t border-ink-100 pt-4">
                  <Avatar name={testimonial.name} size="sm" />
                  <span>
                    <span className="block text-[14px] font-bold text-ink-900">{testimonial.name}</span>
                    <span className="block text-[12px] text-ink-500">{testimonial.role}</span>
                  </span>
                </figcaption>
              </motion.figure>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  )
}

/* --------------------------------- final CTA ------------------------------- */

function FinalCta() {
  return (
    <section className="sc-container pb-20 pt-4 sm:pb-28">
      <Reveal>
        <div className="relative overflow-hidden rounded-[2.5rem] bg-ink-900 px-6 py-14 text-center shadow-2xl sm:px-14 sm:py-20">
          <div className="pointer-events-none absolute inset-0 bg-brand-gradient opacity-30 [background-size:200%_200%] animate-gradient-pan" aria-hidden />
          <GridPattern className="text-white/[0.07]" />

          <motion.div
            className="pointer-events-none absolute -left-10 top-8 h-40 w-40 rounded-full bg-white/10 blur-2xl"
            animate={{ x: [0, 40, 0], y: [0, 22, 0] }}
            transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
            aria-hidden
          />

          <div className="relative">
            <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-[2.6rem]">
              Get it fixed this week.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-[16px] leading-relaxed text-white/70">
              Post a job in under a minute, or join 2,000+ workers already getting matched with paying customers nearby.
            </p>

            <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
              <LinkButton to="/signin" size="xl" variant="secondary" className="bg-white !text-ink-900 hover:bg-white/90" rightIcon={<ArrowRight className="h-5 w-5" />}>
                Find a Worker
              </LinkButton>
              <LinkButton
                to="/worker/register"
                size="xl"
                variant="outline"
                className="border-white/25 bg-white/5 !text-white hover:border-white/50 hover:bg-white/10 hover:!text-white"
              >
                Join as a Worker
              </LinkButton>
            </div>

            <p className="mt-6 text-[13px] text-white/50">Free to join · No commission · Works on any phone</p>
          </div>
        </div>
      </Reveal>
    </section>
  )
}

export default LandingPage
