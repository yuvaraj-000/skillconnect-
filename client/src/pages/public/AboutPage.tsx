import { motion } from 'framer-motion'
import { ArrowRight, Compass, HeartHandshake, Radio, ShieldCheck, Smartphone, Users } from 'lucide-react'
import { LinkButton } from '@/components/ui/Button'
import { CountUp, GradientBlobs, GridPattern, Reveal, Stagger, StaggerItem } from '@/components/ui/Motion'
import { Emblem } from '@/components/ui/Emblem'

const VALUES = [
  {
    icon: Radio,
    title: 'Reach every worker',
    text: 'Roughly a third of skilled workers we meet do not own a smartphone. SkillConnect delivers jobs over SMS so they are not locked out of digital demand.',
  },
  {
    icon: ShieldCheck,
    title: 'Trust you can check',
    text: 'Verification badges, real completed-job counts and reviews tied to actual bookings. Nothing on a profile is decorative.',
  },
  {
    icon: HeartHandshake,
    title: 'The worker keeps the money',
    text: 'We do not take a cut of the job price. The customer and the worker agree the amount and settle it directly.',
  },
  {
    icon: Compass,
    title: 'Local first',
    text: 'Matching weights distance and language heavily, because the best worker for a job is usually the one two streets away.',
  },
]

const MILESTONES = [
  { year: '2023', title: 'A leaking tap and no plumber', text: 'SkillConnect started after three days of unanswered calls looking for a plumber in T. Nagar.' },
  { year: '2024', title: 'First 500 workers', text: 'Onboarded across six trades in Chennai, half of them registered from a feature phone.' },
  { year: '2025', title: 'SMS job alerts', text: 'Job alerts started reaching workers without apps, and acceptance rates more than doubled.' },
  { year: 'Today', title: 'Growing across Tamil Nadu', text: 'Chennai, Coimbatore and Madurai, with 12,400+ jobs completed on the platform.' },
]

export function AboutPage() {
  return (
    <div>
      <section className="relative overflow-hidden bg-void-950 py-14 sm:py-20">
        <GradientBlobs />
        <div className="sc-container relative grid items-center gap-10 lg:grid-cols-2">
          <Reveal>
            <span className="sc-chip border-brand-400/25 bg-brand-500/14 text-brand-300">About us</span>
            <h1 className="mt-4 text-[32px] font-extrabold leading-tight tracking-tight sm:text-5xl">
              Local skill deserves <span className="sc-gradient-text">modern demand</span>
            </h1>
            <p className="mt-4 max-w-xl text-[16px] leading-relaxed text-haze-300">
              Skilled workers rarely lack ability — they lack a steady, fair way to be found. SkillConnect is the bridge:
              customers describe the work, and the right worker nearby hears about it within seconds.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <LinkButton to="/worker/register" size="lg" rightIcon={<ArrowRight className="h-4 w-4" />}>
                Join as a worker
              </LinkButton>
              <LinkButton to="/contact" size="lg" variant="outline">
                Talk to the team
              </LinkButton>
            </div>
          </Reveal>

          <Reveal direction="left" delay={0.15}>
            <div className="relative mx-auto max-w-[320px]">
              <motion.div
                className="absolute inset-0 -z-10 rounded-[3rem] bg-brand-gradient opacity-15 blur-3xl"
                animate={{ scale: [1, 1.08, 1] }}
                transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
                aria-hidden
              />
              <Emblem size={300} tone="live" className="mx-auto" />
            </div>
          </Reveal>
        </div>
      </section>

      <section className="relative overflow-hidden bg-void-900 py-14">
        <div className="pointer-events-none absolute inset-0 bg-brand-gradient opacity-25 [background-size:200%_200%] animate-gradient-pan" aria-hidden />
        <GridPattern className="text-white/[0.06]" />
        <div className="sc-container relative grid grid-cols-2 gap-8 lg:grid-cols-4">
          {[
            { value: 2400, suffix: '+', label: 'Registered workers', icon: Users },
            { value: 12400, suffix: '+', label: 'Jobs completed', icon: ShieldCheck },
            { value: 38, suffix: '%', label: 'On feature phones', icon: Smartphone },
            { value: 6, label: 'Trades supported', icon: Compass },
          ].map((stat, index) => {
            const Icon = stat.icon
            return (
              <Reveal key={stat.label} delay={index * 0.08} className="text-center">
                <Icon className="mx-auto h-5 w-5 text-white/50" aria-hidden />
                <p className="mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                  <CountUp value={stat.value} suffix={stat.suffix} />
                </p>
                <p className="mt-1 text-[13px] text-white/60">{stat.label}</p>
              </Reveal>
            )
          })}
        </div>
      </section>

      <section className="sc-section bg-white/[0.035]">
        <div className="sc-container">
          <Reveal className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">What we hold to</h2>
            <p className="mt-3 text-[15.5px] leading-relaxed text-haze-400">
              Four commitments that decide what we build and what we refuse to build.
            </p>
          </Reveal>

          <Stagger className="mt-11 grid gap-5 sm:grid-cols-2" stagger={0.1}>
            {VALUES.map((value) => {
              const Icon = value.icon
              return (
                <StaggerItem key={value.title}>
                  <motion.div
                    whileHover={{ y: -5 }}
                    className="h-full rounded-3xl border border-white/[0.08] bg-white/[0.035] p-7 shadow-glass transition-shadow hover:shadow-lift"
                  >
                    <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-500/14 text-brand-300">
                      <Icon className="h-5 w-5" aria-hidden />
                    </span>
                    <h3 className="mt-4 text-[17px] font-bold text-white">{value.title}</h3>
                    <p className="mt-2 text-[14.5px] leading-relaxed text-haze-400">{value.text}</p>
                  </motion.div>
                </StaggerItem>
              )
            })}
          </Stagger>
        </div>
      </section>

      <section className="sc-section bg-white/[0.03]">
        <div className="sc-container max-w-3xl">
          <Reveal className="text-center">
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">How we got here</h2>
          </Reveal>

          <ol className="relative mt-11 space-y-8 border-l-2 border-white/[0.12] pl-8">
            {MILESTONES.map((milestone, index) => (
              <motion.li
                key={milestone.year}
                initial={{ opacity: 0, x: -22 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: '-10% 0px' }}
                transition={{ duration: 0.5, delay: index * 0.1, ease: [0.22, 1, 0.36, 1] }}
                className="relative"
              >
                <span className="absolute -left-[41px] grid h-6 w-6 place-items-center rounded-full border-4 border-white/[0.06] bg-brand-gradient">
                  <span className="h-1.5 w-1.5 rounded-full bg-white/[0.035]" />
                </span>
                <span className="text-[12px] font-bold uppercase tracking-wide text-brand-300">{milestone.year}</span>
                <h3 className="mt-1 text-[17px] font-bold text-white">{milestone.title}</h3>
                <p className="mt-1.5 text-[14.5px] leading-relaxed text-haze-400">{milestone.text}</p>
              </motion.li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  )
}

export default AboutPage
