import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { EASE } from './Motion'

/**
 * Lightweight stand-in for the hero's 3D core, used on pages where spinning up
 * a WebGL context would be wasteful — auth, onboarding, empty states.
 *
 * Pure CSS: concentric gimbal rings around a glowing centre, so it echoes the
 * hero silhouette at a fraction of the cost.
 */
export function Emblem({
  size = 260,
  className,
  tone = 'brand',
}: {
  size?: number
  className?: string
  tone?: 'brand' | 'live' | 'iris'
}) {
  const glow = { brand: 'rgba(80,99,247,0.55)', live: 'rgba(62,229,148,0.5)', iris: 'rgba(139,92,246,0.55)' }[tone]

  return (
    <div className={cn('relative grid place-items-center', className)} style={{ width: size, height: size }} aria-hidden>
      {/* core */}
      <motion.div
        className="absolute rounded-full blur-2xl"
        style={{ width: size * 0.42, height: size * 0.42, background: glow }}
        animate={{ scale: [1, 1.16, 1], opacity: [0.55, 0.85, 0.55] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute rounded-full border border-white/25 bg-white/[0.06] backdrop-blur-xl"
        style={{ width: size * 0.26, height: size * 0.26 }}
        animate={{ rotate: 360 }}
        transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
      />

      {/* gimbal rings at fixed tilts, each on its own period */}
      {[
        { scale: 0.52, tilt: 0, duration: 22, opacity: 0.34 },
        { scale: 0.72, tilt: 62, duration: 34, opacity: 0.24 },
        { scale: 0.94, tilt: 28, duration: 46, opacity: 0.16 },
      ].map((ring, index) => (
        <motion.div
          key={index}
          className="absolute rounded-full border border-white"
          style={{
            width: size * ring.scale,
            height: size * ring.scale,
            opacity: ring.opacity,
            transform: `rotateX(${ring.tilt}deg)`,
          }}
          animate={{ rotate: index % 2 === 0 ? 360 : -360 }}
          transition={{ duration: ring.duration, repeat: Infinity, ease: 'linear' }}
        />
      ))}

      {/* orbiting nodes */}
      {[0, 1, 2, 3].map((index) => (
        <motion.div
          key={`node-${index}`}
          className="absolute"
          style={{ width: size, height: size }}
          animate={{ rotate: 360 }}
          transition={{ duration: 18 + index * 5, repeat: Infinity, ease: 'linear' }}
        >
          <motion.span
            className="absolute left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-white"
            style={{ top: `${8 + index * 6}%`, boxShadow: `0 0 12px ${glow}` }}
            animate={{ opacity: [0.35, 1, 0.35] }}
            transition={{ duration: 3 + index, repeat: Infinity, ease: 'easeInOut' }}
          />
        </motion.div>
      ))}
    </div>
  )
}

/** Same language, laid out horizontally — for narrow columns and 404s. */
export function EmblemBar({ className }: { className?: string }) {
  return (
    <div className={cn('flex items-center gap-2', className)} aria-hidden>
      {Array.from({ length: 5 }).map((_, index) => (
        <motion.span
          key={index}
          className="h-10 w-1 rounded-full bg-gradient-to-b from-brand-400 to-iris-500"
          initial={{ scaleY: 0.3, opacity: 0.35 }}
          animate={{ scaleY: [0.3, 1, 0.3], opacity: [0.35, 1, 0.35] }}
          transition={{ duration: 1.8, repeat: Infinity, delay: index * 0.14, ease: EASE }}
        />
      ))}
    </div>
  )
}
