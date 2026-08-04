import { Link } from '@tanstack/react-router'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

export function LogoMark({ className, animated = true }: { className?: string; animated?: boolean }) {
  return (
    <motion.span
      className={cn('relative grid shrink-0 place-items-center overflow-hidden rounded-xl bg-brand-gradient shadow-glow', className)}
      whileHover={animated ? { rotate: -6, scale: 1.06 } : undefined}
      transition={{ type: 'spring', stiffness: 400, damping: 18 }}
      aria-hidden
    >
      <svg viewBox="0 0 32 32" className="h-[62%] w-[62%]" fill="none">
        {/* stylised spark + connection node: two skills meeting */}
        <path d="M6 24 L14 10 L18.5 18 L21.5 13.5 L26 24 Z" fill="white" fillOpacity="0.95" />
        <circle cx="10.5" cy="8.5" r="3.2" fill="white" />
      </svg>
      <motion.span
        className="absolute inset-0 bg-shimmer"
        initial={{ x: '-120%' }}
        animate={{ x: ['-120%', '160%'] }}
        transition={{ duration: 2.6, repeat: Infinity, repeatDelay: 4, ease: 'easeInOut' }}
      />
    </motion.span>
  )
}

export function Logo({
  size = 'md',
  showTagline,
  to = '/',
  className,
}: {
  size?: 'sm' | 'md' | 'lg'
  showTagline?: boolean
  to?: string
  className?: string
}) {
  const dimensions = { sm: 'h-8 w-8', md: 'h-9 w-9', lg: 'h-11 w-11' }[size]
  const text = { sm: 'text-[15px]', md: 'text-[17px]', lg: 'text-xl' }[size]

  return (
    <Link to={to as never} className={cn('group inline-flex items-center gap-2.5', className)} aria-label="SkillConnect home">
      <LogoMark className={dimensions} />
      <span className="min-w-0">
        <span className={cn('block font-display font-extrabold leading-none tracking-tight text-ink-900', text)}>
          Skill<span className="sc-gradient-text">Connect</span>
        </span>
        {showTagline && <span className="mt-1 block text-[11px] font-medium leading-none text-ink-400">Get work done.</span>}
      </span>
    </Link>
  )
}
