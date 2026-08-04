import { useEffect, useRef, useState, type ReactNode } from 'react'
import { animate, motion, useInView, useReducedMotion, type Variants } from 'framer-motion'
import { cn } from '@/lib/utils'

export const EASE = [0.22, 1, 0.36, 1] as const

/* --------------------------- scroll-triggered reveal -------------------------- */

type Direction = 'up' | 'down' | 'left' | 'right' | 'none'

const OFFSETS: Record<Direction, { x: number; y: number }> = {
  up: { x: 0, y: 26 },
  down: { x: 0, y: -26 },
  left: { x: 32, y: 0 },
  right: { x: -32, y: 0 },
  none: { x: 0, y: 0 },
}

export function Reveal({
  children,
  direction = 'up',
  delay = 0,
  duration = 0.6,
  blur = true,
  once = true,
  className,
  as = 'div',
}: {
  children: ReactNode
  direction?: Direction
  delay?: number
  duration?: number
  blur?: boolean
  once?: boolean
  className?: string
  as?: 'div' | 'section' | 'li' | 'span'
}) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once, margin: '-12% 0px -8% 0px' })
  const reduced = useReducedMotion()
  const offset = OFFSETS[direction]
  const Component = motion[as]

  return (
    <Component
      ref={ref as never}
      className={className}
      initial={reduced ? { opacity: 0 } : { opacity: 0, x: offset.x, y: offset.y, filter: blur ? 'blur(8px)' : 'blur(0px)' }}
      animate={
        inView
          ? { opacity: 1, x: 0, y: 0, filter: 'blur(0px)' }
          : reduced
            ? { opacity: 0 }
            : { opacity: 0, x: offset.x, y: offset.y, filter: blur ? 'blur(8px)' : 'blur(0px)' }
      }
      transition={{ duration: reduced ? 0.2 : duration, delay, ease: EASE }}
    >
      {children}
    </Component>
  )
}

/* -------------------------------- stagger list ------------------------------- */

export const staggerParent = (stagger = 0.08, delayChildren = 0.05): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: stagger, delayChildren } },
})

export const staggerChild: Variants = {
  hidden: { opacity: 0, y: 22, scale: 0.98, filter: 'blur(6px)' },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    filter: 'blur(0px)',
    transition: { duration: 0.5, ease: EASE },
  },
}

/** Wraps a list so children fade up one after another (100ms apart by default). */
export function Stagger({
  children,
  className,
  stagger = 0.08,
  viewport = true,
}: {
  children: ReactNode
  className?: string
  stagger?: number
  viewport?: boolean
}) {
  return (
    <motion.div
      className={className}
      variants={staggerParent(stagger)}
      initial="hidden"
      {...(viewport ? { whileInView: 'show', viewport: { once: true, margin: '-8% 0px' } } : { animate: 'show' })}
    >
      {children}
    </motion.div>
  )
}

export function StaggerItem({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div variants={staggerChild} className={className}>
      {children}
    </motion.div>
  )
}

/* ---------------------------------- count up --------------------------------- */

export function CountUp({
  value,
  duration = 1.4,
  decimals = 0,
  prefix = '',
  suffix = '',
  className,
}: {
  value: number
  duration?: number
  decimals?: number
  prefix?: string
  suffix?: string
  className?: string
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: '-10% 0px' })
  const reduced = useReducedMotion()
  const [display, setDisplay] = useState(0)

  useEffect(() => {
    if (!inView) return undefined
    if (reduced) {
      setDisplay(value)
      return undefined
    }
    const controls = animate(0, value, {
      duration,
      ease: 'easeOut',
      onUpdate: (latest) => setDisplay(latest),
    })
    return () => controls.stop()
  }, [inView, value, duration, reduced])

  const formatted = decimals
    ? display.toFixed(decimals)
    : Math.round(display).toLocaleString('en-IN')

  return (
    <span ref={ref} className={className}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  )
}

/* ------------------------------ page transition ------------------------------ */

export function PageTransition({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12, filter: 'blur(6px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      exit={{ opacity: 0, y: -8, filter: 'blur(4px)' }}
      transition={{ duration: 0.38, ease: EASE }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

/* --------------------------- decorative backgrounds -------------------------- */

export function GradientBlobs({ className }: { className?: string }) {
  return (
    <div className={cn('pointer-events-none absolute inset-0 overflow-hidden', className)} aria-hidden>
      <motion.div
        className="absolute -left-24 -top-28 h-80 w-80 rounded-full bg-brand-400/25 blur-3xl"
        animate={{ x: [0, 40, 0], y: [0, 28, 0], scale: [1, 1.12, 1] }}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute -right-20 top-16 h-72 w-72 rounded-full bg-violetish-500/22 blur-3xl"
        animate={{ x: [0, -34, 0], y: [0, 40, 0], scale: [1, 1.16, 1] }}
        transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}
      />
      <motion.div
        className="absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-sky-400/18 blur-3xl"
        animate={{ x: [0, 28, 0], y: [0, -30, 0] }}
        transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut', delay: 3 }}
      />
    </div>
  )
}

export function GridPattern({ className }: { className?: string }) {
  return (
    <svg className={cn('pointer-events-none absolute inset-0 h-full w-full', className)} aria-hidden>
      <defs>
        <pattern id="sc-grid" width="44" height="44" patternUnits="userSpaceOnUse">
          <path d="M44 0H0V44" fill="none" stroke="currentColor" strokeWidth="1" />
        </pattern>
        <radialGradient id="sc-grid-fade" cx="50%" cy="0%" r="80%">
          <stop offset="0%" stopColor="white" stopOpacity="1" />
          <stop offset="100%" stopColor="white" stopOpacity="0" />
        </radialGradient>
        <mask id="sc-grid-mask">
          <rect width="100%" height="100%" fill="url(#sc-grid-fade)" />
        </mask>
      </defs>
      <rect width="100%" height="100%" fill="url(#sc-grid)" mask="url(#sc-grid-mask)" />
    </svg>
  )
}

/** Animated check mark used by success moments (job accepted, review sent). */
export function SuccessCheck({ size = 84, className }: { size?: number; className?: string }) {
  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 84 84"
      className={className}
      initial="hidden"
      animate="show"
      aria-hidden
    >
      <motion.circle
        cx="42"
        cy="42"
        r="38"
        fill="none"
        stroke="url(#sc-check-gradient)"
        strokeWidth="5"
        strokeLinecap="round"
        variants={{ hidden: { pathLength: 0, opacity: 0 }, show: { pathLength: 1, opacity: 1 } }}
        transition={{ duration: 0.7, ease: EASE }}
      />
      <motion.path
        d="M26 43.5 L37 54.5 L58 31"
        fill="none"
        stroke="url(#sc-check-gradient)"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
        variants={{ hidden: { pathLength: 0 }, show: { pathLength: 1 } }}
        transition={{ duration: 0.45, delay: 0.45, ease: EASE }}
      />
      <defs>
        <linearGradient id="sc-check-gradient" x1="0" y1="0" x2="84" y2="84" gradientUnits="userSpaceOnUse">
          <stop stopColor="#10b981" />
          <stop offset="1" stopColor="#059669" />
        </linearGradient>
      </defs>
    </motion.svg>
  )
}
