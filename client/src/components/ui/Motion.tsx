import { useEffect, useRef, useState, type ReactNode } from 'react'
import { animate, motion, useInView, useReducedMotion, type Variants } from 'framer-motion'
import { cn } from '@/lib/utils'

/** One easing language across the whole product. */
export const EASE = [0.16, 1, 0.3, 1] as const

/* --------------------------- scroll-triggered reveal -------------------------- */

type Direction = 'up' | 'down' | 'left' | 'right' | 'none'

const OFFSETS: Record<Direction, { x: number; y: number }> = {
  up: { x: 0, y: 40 },
  down: { x: 0, y: -40 },
  left: { x: 48, y: 0 },
  right: { x: -48, y: 0 },
  none: { x: 0, y: 0 },
}

export function Reveal({
  children,
  direction = 'up',
  delay = 0,
  duration = 0.9,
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
  const inView = useInView(ref, { once, margin: '-10% 0px -8% 0px' })
  const reduced = useReducedMotion()
  const offset = OFFSETS[direction]
  const Component = motion[as]

  const hidden = reduced
    ? { opacity: 0 }
    : { opacity: 0, x: offset.x, y: offset.y, filter: blur ? 'blur(14px)' : 'blur(0px)' }

  return (
    <Component
      ref={ref as never}
      className={className}
      initial={hidden}
      animate={inView ? { opacity: 1, x: 0, y: 0, filter: 'blur(0px)' } : hidden}
      transition={{ duration: reduced ? 0.2 : duration, delay, ease: EASE }}
    >
      {children}
    </Component>
  )
}

/* --------------------------------- text reveal -------------------------------- */

/**
 * Word-by-word reveal — each word rises out of a clipping mask while its blur
 * resolves. Reads as type being *set* rather than faded in.
 */
export function TextReveal({
  text,
  className,
  wordClassName,
  delay = 0,
  stagger = 0.055,
  once = true,
  as: Tag = 'span',
}: {
  text: string
  className?: string
  wordClassName?: string
  delay?: number
  stagger?: number
  once?: boolean
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span'
}) {
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref, { once, margin: '-8% 0px' })
  const reduced = useReducedMotion()
  const words = text.split(' ')

  return (
    <Tag ref={ref as never} className={className}>
      {words.map((word, index) => (
        <span key={`${word}-${index}`} className="inline-block overflow-hidden align-bottom">
          <motion.span
            className={cn('inline-block', wordClassName)}
            initial={reduced ? { opacity: 0 } : { y: '110%', opacity: 0, filter: 'blur(10px)' }}
            animate={
              inView
                ? { y: '0%', opacity: 1, filter: 'blur(0px)' }
                : reduced
                  ? { opacity: 0 }
                  : { y: '110%', opacity: 0, filter: 'blur(10px)' }
            }
            transition={{ duration: reduced ? 0.2 : 1, delay: delay + index * stagger, ease: EASE }}
          >
            {word}
            {index < words.length - 1 ? ' ' : ''}
          </motion.span>
        </span>
      ))}
    </Tag>
  )
}

/** Single line that wipes upward behind a mask — for eyebrows and captions. */
export function LineReveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: '-8% 0px' })

  return (
    <span ref={ref} className={cn('inline-block overflow-hidden', className)}>
      <motion.span
        className="inline-block"
        initial={{ y: '120%' }}
        animate={inView ? { y: '0%' } : { y: '120%' }}
        transition={{ duration: 1, delay, ease: EASE }}
      >
        {children}
      </motion.span>
    </span>
  )
}

/* -------------------------------- stagger lists ------------------------------- */

export const staggerParent = (stagger = 0.09, delayChildren = 0.06): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: stagger, delayChildren } },
})

export const staggerChild: Variants = {
  hidden: { opacity: 0, y: 34, filter: 'blur(12px)' },
  show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.9, ease: EASE } },
}

export function Stagger({
  children,
  className,
  stagger = 0.09,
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
      {...(viewport ? { whileInView: 'show', viewport: { once: true, margin: '-6% 0px' } } : { animate: 'show' })}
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

/* ----------------------------------- count up --------------------------------- */

export function CountUp({
  value,
  duration = 1.8,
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
      ease: [0.16, 1, 0.3, 1],
      onUpdate: setDisplay,
    })
    return () => controls.stop()
  }, [inView, value, duration, reduced])

  const formatted = decimals ? display.toFixed(decimals) : Math.round(display).toLocaleString('en-IN')

  return (
    <span ref={ref} className={cn('tabular-nums', className)}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  )
}

/* -------------------------------- page transition ------------------------------ */

export function PageTransition({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16, filter: 'blur(8px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      exit={{ opacity: 0, y: -10, filter: 'blur(6px)' }}
      transition={{ duration: 0.5, ease: EASE }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

/* ----------------------------- ambient backgrounds ----------------------------- */

/** Slow aurora wash. The only large colour source on most dark screens. */
export function Aurora({ className, intensity = 1 }: { className?: string; intensity?: number }) {
  return (
    <div className={cn('pointer-events-none absolute inset-0 overflow-hidden', className)} aria-hidden>
      <motion.div
        className="absolute -left-[15%] -top-[25%] h-[70vmax] w-[70vmax] rounded-full blur-[120px]"
        style={{ background: `radial-gradient(circle, rgba(80,99,247,${0.22 * intensity}) 0%, transparent 62%)` }}
        animate={{ x: [0, 90, 0], y: [0, 60, 0], scale: [1, 1.15, 1] }}
        transition={{ duration: 26, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute -right-[10%] top-[5%] h-[58vmax] w-[58vmax] rounded-full blur-[120px]"
        style={{ background: `radial-gradient(circle, rgba(139,92,246,${0.20 * intensity}) 0%, transparent 62%)` }}
        animate={{ x: [0, -70, 0], y: [0, 80, 0], scale: [1, 1.2, 1] }}
        transition={{ duration: 32, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
      />
      <motion.div
        className="absolute bottom-[-20%] left-[25%] h-[50vmax] w-[50vmax] rounded-full blur-[120px]"
        style={{ background: `radial-gradient(circle, rgba(56,214,255,${0.12 * intensity}) 0%, transparent 62%)` }}
        animate={{ x: [0, 60, 0], y: [0, -50, 0] }}
        transition={{ duration: 30, repeat: Infinity, ease: 'easeInOut', delay: 5 }}
      />
    </div>
  )
}

/** Perspective grid that fades toward the horizon. */
export function GridField({ className }: { className?: string }) {
  return (
    <div className={cn('pointer-events-none absolute inset-0 overflow-hidden', className)} aria-hidden>
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.045) 1px, transparent 1px)',
          backgroundSize: '72px 72px',
          maskImage: 'radial-gradient(ellipse 70% 55% at 50% 40%, black 20%, transparent 75%)',
          WebkitMaskImage: 'radial-gradient(ellipse 70% 55% at 50% 40%, black 20%, transparent 75%)',
        }}
      />
    </div>
  )
}

/** Thin light sweep travelling down a surface — used on hero and CTA panels. */
export function ScanLine({ className }: { className?: string }) {
  return (
    <div className={cn('pointer-events-none absolute inset-0 overflow-hidden', className)} aria-hidden>
      <div className="absolute inset-x-0 top-0 h-24 animate-scan-line bg-gradient-to-b from-transparent via-white/[0.045] to-transparent" />
    </div>
  )
}

/* --------------------------------- success mark -------------------------------- */

export function SuccessCheck({ size = 84, className }: { size?: number; className?: string }) {
  return (
    <motion.svg width={size} height={size} viewBox="0 0 84 84" className={className} initial="hidden" animate="show" aria-hidden>
      <motion.circle
        cx="42"
        cy="42"
        r="38"
        fill="none"
        stroke="url(#sc-check-gradient)"
        strokeWidth="4"
        strokeLinecap="round"
        variants={{ hidden: { pathLength: 0, opacity: 0 }, show: { pathLength: 1, opacity: 1 } }}
        transition={{ duration: 0.9, ease: EASE }}
      />
      <motion.path
        d="M26 43.5 L37 54.5 L58 31"
        fill="none"
        stroke="url(#sc-check-gradient)"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
        variants={{ hidden: { pathLength: 0 }, show: { pathLength: 1 } }}
        transition={{ duration: 0.5, delay: 0.5, ease: EASE }}
      />
      <defs>
        <linearGradient id="sc-check-gradient" x1="0" y1="0" x2="84" y2="84" gradientUnits="userSpaceOnUse">
          <stop stopColor="#3ee594" />
          <stop offset="1" stopColor="#38d6ff" />
        </linearGradient>
      </defs>
    </motion.svg>
  )
}

/* Legacy aliases kept so existing imports keep working. */
export const GradientBlobs = Aurora
export const GridPattern = GridField
