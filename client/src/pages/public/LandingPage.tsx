import { lazy, Suspense, useRef, useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { motion, useScroll, useTransform } from 'framer-motion'
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Bell,
  BriefcaseBusiness,
  CheckCircle2,
  ClipboardList,
  Radio,
  ShieldCheck,
  Sparkles,
  Star,
  UserPlus,
  Wallet,
  Zap,
} from 'lucide-react'
import { LinkButton } from '@/components/ui/Button'
import { Magnetic, Marquee, Spotlight, TiltCard } from '@/components/ui/Interactive'
import {
  Aurora,
  CountUp,
  EASE,
  GridField,
  LineReveal,
  Reveal,
  ScanLine,
  Stagger,
  StaggerItem,
  TextReveal,
} from '@/components/ui/Motion'
import { Avatar, RatingStars } from '@/components/ui/Primitives'
import { SERVICES } from '@/lib/constants'
import { cn } from '@/lib/utils'
import { gsap, useGsap, useScrollTo } from '@/lib/smoothScroll'
import { useAppData } from '@/context/AppDataContext'

/* The 3D layer is the heaviest chunk in the app — never in the entry bundle. */
const HeroScene3D = lazy(() => import('@/components/three/HeroScene3D'))

export function LandingPage() {
  const navigate = useNavigate()
  const { workers } = useAppData()

  const countFor = (profession: string) => workers.filter((worker) => worker.profession === profession).length

  return (
    <div className="sc-grain relative">
      <Hero />
      <TradeStrip countFor={countFor} onPick={(slug) => navigate({ to: '/services', hash: slug })} />
      <NarrativeScroll />
      <MetricsBand workerCount={workers.length} />
      <CapabilityGrid />
      <FeaturedWorkers />
      <VoicesSection />
      <ClosingCta />
    </div>
  )
}

/* ================================================================== hero == */

function Hero() {
  const ref = useRef<HTMLElement>(null)
  const scrollTo = useScrollTo()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })

  // Copy drifts up and dissolves as the 3D scene takes over the frame.
  const copyY = useTransform(scrollYProgress, [0, 1], [0, -140])
  const copyOpacity = useTransform(scrollYProgress, [0, 0.65], [1, 0])
  const copyBlur = useTransform(scrollYProgress, [0, 0.7], ['blur(0px)', 'blur(12px)'])

  return (
    <section ref={ref} className="relative isolate min-h-[100svh] overflow-hidden">
      <Suspense fallback={null}>
        <HeroScene3D className="pointer-events-none absolute inset-0 z-0" />
      </Suspense>

      <Aurora className="z-[1] opacity-70" />
      <GridField className="z-[1]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-64 bg-gradient-to-t from-void-950 via-void-950/70 to-transparent" />

      <div className="sc-container relative z-10 flex min-h-[100svh] flex-col justify-center pb-28 pt-[calc(var(--sc-nav-h)+3rem)]">
        <motion.div style={{ y: copyY, opacity: copyOpacity, filter: copyBlur }} className="max-w-3xl">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.2, ease: EASE }}>
            <span className="sc-eyebrow">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-signal-live opacity-75" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-signal-live" />
              </span>
              Live network · Chennai
            </span>
          </motion.div>

          <h1 className="mt-7 text-[clamp(2.75rem,7.5vw,5.75rem)]">
            <TextReveal as="span" text="Skilled hands," className="sc-display block" delay={0.35} />
            {/* The gradient has to sit on each word: background-clip:text does not
                reach through the per-word clipping spans the reveal creates. */}
            <TextReveal
              as="span"
              text="found in seconds."
              className="sc-display block"
              wordClassName="bg-brand-sheen bg-clip-text text-transparent"
              delay={0.5}
            />
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 20, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 1, delay: 0.9, ease: EASE }}
            className="mt-8 max-w-xl text-[17px] leading-relaxed text-haze-300 sm:text-[19px]"
          >
            Plumbers, electricians, carpenters, painters, tailors and mechanics — matched by trade, distance, language
            and rating. Reaching every worker, including the ones on a feature phone.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 1.1, ease: EASE }}
            className="mt-11 flex flex-col gap-3.5 sm:flex-row sm:items-center"
          >
            <LinkButton to="/signin" size="xl" magnetic rightIcon={<ArrowRight className="h-[18px] w-[18px]" />}>
              Find a worker
            </LinkButton>
            <LinkButton
              to="/worker/register"
              size="xl"
              variant="glass"
              magnetic
              leftIcon={<BriefcaseBusiness className="h-[18px] w-[18px]" />}
            >
              Join as a worker
            </LinkButton>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.2, delay: 1.35 }}
            className="mt-12 flex flex-wrap items-center gap-x-7 gap-y-4"
          >
            <div className="flex items-center -space-x-2">
              {['Ramesh Kumar', 'Anitha Selvam', 'Suresh Babu', 'Fathima Noor'].map((name) => (
                <Avatar key={name} name={name} size="sm" circle ring />
              ))}
              <span className="grid h-10 w-10 place-items-center rounded-full border border-white/15 bg-white/[0.08] text-[10.5px] font-semibold text-white backdrop-blur-xl">
                2k+
              </span>
            </div>
            <div>
              <RatingStars value={4.8} size="sm" />
              <p className="mt-1 text-[12.5px] text-haze-400">12,400+ jobs completed on the network</p>
            </div>
          </motion.div>
        </motion.div>
      </div>

      <motion.button
        type="button"
        onClick={() => scrollTo('#narrative')}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.8, duration: 1 }}
        style={{ opacity: copyOpacity }}
        className="absolute bottom-9 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-2.5 text-haze-500 transition-colors hover:text-white sm:flex"
        aria-label="Scroll to how it works"
      >
        <span className="text-[10.5px] font-medium uppercase tracking-[0.22em]">Scroll</span>
        <span className="relative h-11 w-[22px] rounded-full border border-white/15">
          <motion.span
            className="absolute left-1/2 top-2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-white"
            animate={{ y: [0, 16, 0], opacity: [1, 0.2, 1] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          />
        </span>
      </motion.button>
    </section>
  )
}

/* ============================================================ trade strip == */

function TradeStrip({ countFor, onPick }: { countFor: (profession: string) => number; onPick: (slug: string) => void }) {
  return (
    <section className="relative z-10 border-y border-white/[0.06] bg-void-950/60 py-10 backdrop-blur-xl">
      <Marquee speed={44} className="items-center">
        {SERVICES.map((service) => {
          const Icon = service.icon
          const count = countFor(service.profession)
          return (
            <button
              key={service.profession}
              type="button"
              onClick={() => onPick(service.slug)}
              className="group flex shrink-0 items-center gap-3 rounded-2xl px-5 py-2.5 transition-colors hover:bg-white/[0.04]"
            >
              <Icon className="h-5 w-5 shrink-0 text-haze-500 transition-colors group-hover:text-white" aria-hidden />
              <span className="whitespace-nowrap text-[19px] font-medium tracking-tight text-haze-300 transition-colors group-hover:text-white">
                {service.profession}
              </span>
              <span className="rounded-full border border-white/[0.10] px-2 py-0.5 text-[10.5px] font-medium text-haze-500">
                {count}
              </span>
            </button>
          )
        })}
      </Marquee>
    </section>
  )
}

/* ========================================================= scroll story === */

const CHAPTERS = [
  {
    id: 'post',
    step: '01',
    eyebrow: 'The customer',
    title: 'Describe the work.',
    body: 'A title, a trade, a date. Under a minute, no account gymnastics — and your number stays hidden until someone accepts.',
    icon: ClipboardList,
    accent: '#5063f7',
  },
  {
    id: 'match',
    step: '02',
    eyebrow: 'The network',
    title: 'We rank who fits.',
    body: 'Trade is a hard filter. Distance, availability, rating, experience and shared language decide the order — and every suggestion shows its reasoning.',
    icon: Sparkles,
    accent: '#7439e8',
  },
  {
    id: 'alert',
    step: '03',
    eyebrow: 'The worker',
    title: 'The alert lands.',
    body: 'In the app on Android. As a plain SMS on a feature phone. Same job, same speed, no worker left outside the network.',
    icon: Radio,
    accent: '#a78bfa',
  },
  {
    id: 'done',
    step: '04',
    eyebrow: 'Both sides',
    title: 'Accepted, tracked, rated.',
    body: 'One tap unlocks contact details. Status moves from accepted to in-progress to complete, and the rating that follows is tied to a real job.',
    icon: CheckCircle2,
    accent: '#38d6ff',
  },
]

function NarrativeScroll() {
  const [active, setActive] = useState(0)

  const scope = useGsap((self) => {
    const panels = (self.selector?.('[data-chapter]') ?? []) as HTMLElement[]

    panels.forEach((panel, index) => {
      gsap.fromTo(
        panel,
        { opacity: 0, y: 70, filter: 'blur(14px)' },
        {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          duration: 1.1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: panel,
            start: 'top 78%',
            end: 'bottom 55%',
            toggleActions: 'play none none reverse',
            onEnter: () => setActive(index),
            onEnterBack: () => setActive(index),
          },
        },
      )
    })
  })

  return (
    <section id="narrative" ref={scope as React.RefObject<HTMLElement>} className="sc-section relative scroll-mt-24 overflow-hidden">
      <Aurora className="opacity-40" intensity={0.7} />

      <div className="sc-container relative">
        <div className="max-w-2xl">
          <LineReveal className="sc-eyebrow">How SkillConnect works</LineReveal>
          <TextReveal as="h2" text="Four moves from broken to fixed." className="sc-display mt-7 text-[clamp(2rem,4.6vw,3.5rem)]" />
        </div>

        <div className="mt-20 grid gap-16 lg:grid-cols-[1fr_minmax(0,26rem)] lg:gap-24">
          <ol className="space-y-20 lg:space-y-28">
            {CHAPTERS.map((chapter, index) => {
              const Icon = chapter.icon
              return (
                <li key={chapter.id} data-chapter className="relative">
                  <div className="flex items-start gap-6 sm:gap-9">
                    <div className="relative shrink-0">
                      <div
                        className="grid h-14 w-14 place-items-center rounded-2xl border border-white/[0.10] bg-white/[0.04] backdrop-blur-xl sm:h-16 sm:w-16"
                        style={{ boxShadow: `0 0 40px -12px ${chapter.accent}` }}
                      >
                        <Icon className="h-6 w-6" style={{ color: chapter.accent }} aria-hidden />
                      </div>
                      {index < CHAPTERS.length - 1 && (
                        <span className="absolute left-1/2 top-full h-20 w-px -translate-x-1/2 bg-gradient-to-b from-white/15 to-transparent lg:h-28" />
                      )}
                    </div>

                    <div className="min-w-0 pt-1">
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-[11px] tracking-[0.2em] text-haze-500">{chapter.step}</span>
                        <span className="text-[11px] uppercase tracking-[0.18em] text-haze-500">{chapter.eyebrow}</span>
                      </div>
                      <h3 className="mt-3 text-[clamp(1.6rem,3.4vw,2.6rem)] font-semibold tracking-cinema text-white">
                        {chapter.title}
                      </h3>
                      <p className="mt-4 max-w-lg text-[16px] leading-relaxed text-haze-300">{chapter.body}</p>
                    </div>
                  </div>
                </li>
              )
            })}
          </ol>

          <div className="hidden lg:block">
            <div className="sticky top-32">
              <PhoneMock active={active} />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/** Device frame whose screen changes as the narrative advances. */
function PhoneMock({ active }: { active: number }) {
  const screens = [
    { title: 'New job', sub: 'Kitchen sink leaking', meta: 'T. Nagar · ₹700 · Tomorrow', tone: 'brand' as const },
    { title: 'Matching', sub: '3 workers ranked', meta: 'Trade · distance · rating', tone: 'iris' as const },
    { title: 'SMS alert', sub: 'NEW SKILLCONNECT JOB', meta: 'REPLY 1 = ACCEPT', tone: 'mono' as const },
    { title: 'Accepted', sub: 'Ramesh Kumar', meta: 'Arriving tomorrow, 10:00 AM', tone: 'live' as const },
  ]
  const screen = screens[Math.min(active, screens.length - 1)]

  return (
    <TiltCard intensity={6} className="mx-auto w-[280px]">
      <div className="relative rounded-[2.6rem] border border-white/[0.12] bg-void-900/80 p-3 shadow-lift backdrop-blur-2xl">
        <div className="relative aspect-[9/19] overflow-hidden rounded-[2.1rem] border border-white/[0.06] bg-void-950">
          <ScanLine />
          <div className="absolute left-1/2 top-2.5 z-10 h-5 w-20 -translate-x-1/2 rounded-full bg-void-950" />

          <div className="relative flex h-full flex-col p-4 pt-10">
            <div className="flex items-center justify-between text-[9.5px] text-haze-500">
              <span className="font-mono">9:41</span>
              <span className="flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-signal-live" />
                SkillConnect
              </span>
            </div>

            <motion.div
              key={screen.title}
              initial={{ opacity: 0, y: 18, filter: 'blur(8px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: 0.6, ease: EASE }}
              className={cn(
                'mt-5 rounded-2xl border p-3.5',
                screen.tone === 'mono'
                  ? 'border-signal-live/25 bg-signal-live/[0.06] font-mono'
                  : screen.tone === 'live'
                    ? 'border-signal-live/25 bg-signal-live/[0.08]'
                    : screen.tone === 'iris'
                      ? 'border-iris-400/25 bg-iris-500/[0.10]'
                      : 'border-brand-400/25 bg-brand-500/[0.10]',
              )}
            >
              <p className="text-[9.5px] uppercase tracking-[0.16em] text-haze-400">{screen.title}</p>
              <p className="mt-1.5 text-[13.5px] font-semibold leading-snug text-white">{screen.sub}</p>
              <p className="mt-1 text-[11px] text-haze-400">{screen.meta}</p>

              {active === 3 && (
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 1.4, ease: EASE }}
                  className="mt-3 h-1 origin-left rounded-full bg-signal-live/70"
                />
              )}
              {active === 2 && (
                <div className="mt-3 flex gap-1.5">
                  <span className="flex-1 rounded-lg bg-signal-live/20 py-1.5 text-center text-[9.5px] font-semibold text-signal-live">
                    ACCEPT
                  </span>
                  <span className="flex-1 rounded-lg bg-white/[0.06] py-1.5 text-center text-[9.5px] font-semibold text-haze-400">
                    REJECT
                  </span>
                </div>
              )}
            </motion.div>

            <div className="mt-3 space-y-2 opacity-40">
              {[0, 1, 2].map((row) => (
                <div key={row} className="rounded-xl border border-white/[0.05] bg-white/[0.02] p-2.5">
                  <div className="h-1.5 w-2/3 rounded-full bg-white/10" />
                  <div className="mt-1.5 h-1.5 w-1/3 rounded-full bg-white/[0.06]" />
                </div>
              ))}
            </div>

            <div className="mt-auto flex justify-center pb-1">
              <span className="h-1 w-24 rounded-full bg-white/20" />
            </div>
          </div>
        </div>
      </div>
    </TiltCard>
  )
}

/* ============================================================== metrics === */

function MetricsBand({ workerCount }: { workerCount: number }) {
  const metrics = [
    { value: Math.max(workerCount, 2400), suffix: '+', label: 'Verified workers' },
    { value: 12400, suffix: '+', label: 'Jobs completed' },
    { value: 18, suffix: ' min', label: 'Median response' },
    { value: 4.8, decimals: 1, suffix: '', label: 'Average rating' },
  ]

  return (
    <section className="relative overflow-hidden border-y border-white/[0.06]">
      <div className="absolute inset-0 bg-aurora opacity-60" aria-hidden />
      <ScanLine />

      <div className="sc-container relative grid grid-cols-2 gap-y-12 py-20 lg:grid-cols-4 lg:py-24">
        {metrics.map((metric, index) => (
          <Reveal key={metric.label} delay={index * 0.1} className="text-center lg:text-left">
            <p className="text-[clamp(2.4rem,5vw,4rem)] font-semibold tracking-tightest text-white">
              <CountUp value={metric.value} decimals={metric.decimals} suffix={metric.suffix} />
            </p>
            <p className="mt-2 text-[13px] tracking-wide text-haze-400">{metric.label}</p>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

/* =========================================================== capability === */

const CAPABILITIES = [
  {
    icon: Radio,
    title: 'Reaches feature phones',
    body: 'Roughly a third of the workers we onboard have no smartphone. Job alerts go out as SMS, and they accept with a call.',
    span: 'lg:col-span-2',
  },
  { icon: ShieldCheck, title: 'Verified before they knock', body: 'ID and trade checks behind every badge.' },
  { icon: Zap, title: 'Matched in seconds', body: 'Six signals scored together — never a black box.' },
  { icon: Wallet, title: 'Zero commission', body: 'The price you agree is the price the worker keeps.' },
  {
    icon: BadgeCheck,
    title: 'Reviews tied to real jobs',
    body: 'A rating can only be left against work actually completed on the platform — which is what makes the numbers mean anything.',
    span: 'lg:col-span-2',
  },
]

function CapabilityGrid() {
  return (
    <section className="sc-section relative">
      <div className="sc-container">
        <div className="max-w-2xl">
          <LineReveal className="sc-eyebrow">Why it works</LineReveal>
          <TextReveal
            as="h2"
            text="Built around how local work actually happens."
            className="sc-display mt-7 text-[clamp(2rem,4.6vw,3.5rem)]"
          />
        </div>

        <Stagger className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" stagger={0.08}>
          {CAPABILITIES.map((capability) => {
            const Icon = capability.icon
            return (
              <StaggerItem key={capability.title} className={capability.span}>
                <Spotlight className="sc-glass sc-glass-hover h-full rounded-3xl">
                  <div className="relative flex h-full flex-col p-7">
                    <span className="grid h-12 w-12 place-items-center rounded-2xl border border-white/[0.10] bg-white/[0.05]">
                      <Icon className="h-5 w-5 text-brand-300" aria-hidden />
                    </span>
                    <h3 className="mt-6 text-[19px] font-semibold tracking-cinema text-white">{capability.title}</h3>
                    <p className="mt-2.5 text-[14.5px] leading-relaxed text-haze-400">{capability.body}</p>
                  </div>
                </Spotlight>
              </StaggerItem>
            )
          })}
        </Stagger>
      </div>
    </section>
  )
}

/* ============================================================= featured === */

function FeaturedWorkers() {
  const { workers, loading } = useAppData()
  const featured = [...workers].sort((a, b) => b.rating - a.rating).slice(0, 4)

  return (
    <section className="sc-section relative border-t border-white/[0.06]">
      <div className="sc-container">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-xl">
            <LineReveal className="sc-eyebrow">Top rated this week</LineReveal>
            <TextReveal as="h2" text="The people behind the network." className="sc-display mt-7 text-[clamp(2rem,4.6vw,3.5rem)]" />
          </div>
          <Magnetic>
            <Link
              to="/services"
              className="group inline-flex items-center gap-2 rounded-2xl border border-white/[0.12] px-5 py-3 text-[14px] font-medium text-haze-200 transition-colors hover:border-white/25 hover:text-white"
            >
              Browse all trades
              <ArrowUpRight
                className="h-4 w-4 transition-transform duration-500 ease-cinema group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                aria-hidden
              />
            </Link>
          </Magnetic>
        </div>

        <Stagger className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" stagger={0.09}>
          {(loading ? [] : featured).map((worker) => (
            <StaggerItem key={worker._id}>
              <Link to="/signin" className="group block h-full">
                <TiltCard intensity={7} className="h-full">
                  <div className="sc-glass sc-glass-hover flex h-full flex-col items-center p-7 text-center">
                    <Avatar name={worker.name} size="xl" circle online={worker.available} verified={worker.verified} />
                    <h3 className="mt-5 text-[16px] font-semibold text-white">{worker.name}</h3>
                    <p className="mt-1 text-[13px] text-brand-300">{worker.profession}</p>
                    <div className="mt-3">
                      <RatingStars value={worker.rating} count={worker.ratingCount} size="sm" />
                    </div>
                    <p className="mt-4 line-clamp-2 text-[13px] leading-relaxed text-haze-400">{worker.about}</p>
                    <p className="mt-5 w-full border-t border-white/[0.07] pt-4 text-[12px] text-haze-500">
                      {worker.completedJobs} jobs · {worker.experience}
                    </p>
                  </div>
                </TiltCard>
              </Link>
            </StaggerItem>
          ))}

          {loading && Array.from({ length: 4 }).map((_, index) => <div key={index} className="sc-skeleton h-[340px] rounded-3xl" />)}
        </Stagger>
      </div>
    </section>
  )
}

/* =============================================================== voices === */

const VOICES = [
  {
    quote:
      'Posted a leaking sink at 9pm and had a plumber confirmed for 10am. His rating and past jobs were right there before I said yes.',
    name: 'Priya Raghavan',
    role: 'Customer · T. Nagar',
  },
  {
    quote: 'I do not use a smartphone. The job comes to me as a message, I call back to accept. Four or five jobs a week now.',
    name: 'Murugan S',
    role: 'Mechanic · Guindy',
  },
  {
    quote: 'It tells you why a worker was suggested. Seeing “speaks Tamil, 1.2 km away, 4.9 stars” made the decision obvious.',
    name: 'Arun Viswanathan',
    role: 'Customer · Adyar',
  },
]

function VoicesSection() {
  return (
    <section className="sc-section relative overflow-hidden border-t border-white/[0.06]">
      <Aurora className="opacity-30" intensity={0.6} />

      <div className="sc-container relative">
        <div className="max-w-xl">
          <LineReveal className="sc-eyebrow">From both sides</LineReveal>
          <TextReveal
            as="h2"
            text="It only works if it works for the worker."
            className="sc-display mt-7 text-[clamp(2rem,4.6vw,3.5rem)]"
          />
        </div>

        <Stagger className="mt-14 grid gap-4 lg:grid-cols-3" stagger={0.1}>
          {VOICES.map((voice) => (
            <StaggerItem key={voice.name}>
              <TiltCard intensity={5} className="h-full">
                <figure className="sc-glass sc-glass-hover flex h-full flex-col p-7">
                  <RatingStars value={5} size="sm" showValue={false} />
                  <blockquote className="mt-5 flex-1 text-[15.5px] leading-relaxed text-haze-200">“{voice.quote}”</blockquote>
                  <figcaption className="mt-7 flex items-center gap-3 border-t border-white/[0.07] pt-5">
                    <Avatar name={voice.name} size="sm" circle />
                    <span>
                      <span className="block text-[14px] font-medium text-white">{voice.name}</span>
                      <span className="block text-[12px] text-haze-500">{voice.role}</span>
                    </span>
                  </figcaption>
                </figure>
              </TiltCard>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  )
}

/* ================================================================== cta === */

function ClosingCta() {
  return (
    <section className="relative overflow-hidden px-5 pb-28 pt-8 sm:px-8 lg:px-12">
      <Reveal>
        <div className="relative mx-auto max-w-[1400px] overflow-hidden rounded-[2.5rem] border border-white/[0.10] bg-void-900/60 px-6 py-20 text-center backdrop-blur-2xl sm:px-16 sm:py-24">
          <div className="absolute inset-0 bg-aurora opacity-80" aria-hidden />
          <GridField />
          <ScanLine />

          <div className="relative">
            <TextReveal as="h2" text="Get it fixed this week." className="sc-display mx-auto text-[clamp(2.2rem,6vw,4.5rem)]" />
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 1, delay: 0.3, ease: EASE }}
              className="mx-auto mt-7 max-w-xl text-[16.5px] leading-relaxed text-haze-300"
            >
              Post a job in under a minute, or join 2,000+ workers already getting matched with paying customers nearby.
            </motion.p>

            <div className="mt-11 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
              <LinkButton to="/signin" size="xl" variant="secondary" magnetic rightIcon={<ArrowRight className="h-[18px] w-[18px]" />}>
                Find a worker
              </LinkButton>
              <LinkButton to="/worker/register" size="xl" variant="glass" magnetic leftIcon={<UserPlus className="h-[18px] w-[18px]" />}>
                Join as a worker
              </LinkButton>
            </div>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-x-7 gap-y-2 text-[12.5px] text-haze-500">
              <span className="inline-flex items-center gap-1.5">
                <Star className="h-3.5 w-3.5" aria-hidden /> Free to join
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Wallet className="h-3.5 w-3.5" aria-hidden /> No commission
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Bell className="h-3.5 w-3.5" aria-hidden /> Works on any phone
              </span>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  )
}

export default LandingPage
