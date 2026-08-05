import { useCallback, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { cn } from '@/lib/utils'

/* ------------------------------------------------------------------ magnetic */

/**
 * Pulls toward the cursor as it approaches, then springs back on exit.
 * The label counter-moves slightly less than the shell, which reads as the
 * surface having depth rather than the whole element sliding.
 */
export function Magnetic({
  children,
  strength = 0.35,
  radius = 90,
  className,
}: {
  children: ReactNode
  strength?: number
  radius?: number
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)

  const springX = useSpring(x, { stiffness: 260, damping: 18, mass: 0.4 })
  const springY = useSpring(y, { stiffness: 260, damping: 18, mass: 0.4 })

  const onMove = useCallback(
    (event: MouseEvent<HTMLDivElement>) => {
      const node = ref.current
      if (!node) return

      const rect = node.getBoundingClientRect()
      const dx = event.clientX - (rect.left + rect.width / 2)
      const dy = event.clientY - (rect.top + rect.height / 2)
      const distance = Math.hypot(dx, dy)

      // Falls off with distance so far-away movement does not tug the button.
      const falloff = Math.max(0, 1 - distance / (radius + rect.width / 2))
      x.set(dx * strength * falloff)
      y.set(dy * strength * falloff)
    },
    [radius, strength, x, y],
  )

  const reset = useCallback(() => {
    x.set(0)
    y.set(0)
  }, [x, y])

  return (
    <motion.div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={reset}
      style={{ x: springX, y: springY }}
      className={cn('inline-block', className)}
    >
      {children}
    </motion.div>
  )
}

/* ---------------------------------------------------------------- tilt card */

/**
 * Pointer-tracked 3D tilt with a specular sheen that follows the cursor.
 * The sheen is what sells it — tilt alone looks like a CSS trick.
 */
export function TiltCard({
  children,
  className,
  intensity = 8,
  glare = true,
}: {
  children: ReactNode
  className?: string
  intensity?: number
  glare?: boolean
}) {
  const ref = useRef<HTMLDivElement>(null)
  const px = useMotionValue(0.5)
  const py = useMotionValue(0.5)

  const springConfig = { stiffness: 220, damping: 22, mass: 0.5 }
  const rotateX = useSpring(useTransform(py, [0, 1], [intensity, -intensity]), springConfig)
  const rotateY = useSpring(useTransform(px, [0, 1], [-intensity, intensity]), springConfig)

  const glareX = useTransform(px, [0, 1], ['0%', '100%'])
  const glareY = useTransform(py, [0, 1], ['0%', '100%'])
  const glareBackground = useMotionTemplate`radial-gradient(circle at ${glareX} ${glareY}, rgba(255,255,255,0.13), transparent 55%)`

  const onMove = (event: MouseEvent<HTMLDivElement>) => {
    const rect = ref.current?.getBoundingClientRect()
    if (!rect) return
    px.set((event.clientX - rect.left) / rect.width)
    py.set((event.clientY - rect.top) / rect.height)
  }

  return (
    <motion.div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={() => {
        px.set(0.5)
        py.set(0.5)
      }}
      style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
      className={cn('sc-perspective relative', className)}
    >
      {children}
      {glare && (
        <motion.span
          aria-hidden
          style={{ background: glareBackground }}
          className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        />
      )}
    </motion.div>
  )
}

/* ------------------------------------------------------------------ spotlight */

/** Cursor-following glow inside a card border. Used on feature grids. */
export function Spotlight({ children, className, color = 'rgba(80,99,247,0.16)' }: { children: ReactNode; className?: string; color?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const mx = useMotionValue(-200)
  const my = useMotionValue(-200)
  const background = useMotionTemplate`radial-gradient(340px circle at ${mx}px ${my}px, ${color}, transparent 70%)`

  return (
    <div
      ref={ref}
      onMouseMove={(event) => {
        const rect = ref.current?.getBoundingClientRect()
        if (!rect) return
        mx.set(event.clientX - rect.left)
        my.set(event.clientY - rect.top)
      }}
      className={cn('group relative overflow-hidden', className)}
    >
      <motion.span aria-hidden style={{ background }} className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
      {children}
    </div>
  )
}

/* --------------------------------------------------------------------- ripple */

/** Material-style ripple, sized to reach the far corner from the click point. */
export function useRipple() {
  const [ripples, setRipples] = useState<Array<{ id: number; x: number; y: number; size: number }>>([])

  const spawn = useCallback((event: MouseEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top
    const size = Math.max(
      Math.hypot(x, y),
      Math.hypot(rect.width - x, y),
      Math.hypot(x, rect.height - y),
      Math.hypot(rect.width - x, rect.height - y),
    ) * 2

    const id = Date.now() + Math.random()
    setRipples((current) => [...current, { id, x, y, size }])
    window.setTimeout(() => setRipples((current) => current.filter((r) => r.id !== id)), 620)
  }, [])

  const element = (
    <span aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
      {ripples.map((ripple) => (
        <motion.span
          key={ripple.id}
          initial={{ scale: 0, opacity: 0.45 }}
          animate={{ scale: 1, opacity: 0 }}
          transition={{ duration: 0.62, ease: [0.16, 1, 0.3, 1] }}
          className="absolute rounded-full bg-white"
          style={{ left: ripple.x - ripple.size / 2, top: ripple.y - ripple.size / 2, width: ripple.size, height: ripple.size }}
        />
      ))}
    </span>
  )

  return { spawn, element }
}

/* ------------------------------------------------------------------ marquee */

export function Marquee({ children, className, speed = 38 }: { children: ReactNode; className?: string; speed?: number }) {
  return (
    <div className={cn('sc-mask-fade-r relative flex overflow-hidden', className)}>
      <div className="flex shrink-0 animate-marquee items-center gap-12" style={{ animationDuration: `${speed}s` }}>
        {children}
        {children}
      </div>
    </div>
  )
}
