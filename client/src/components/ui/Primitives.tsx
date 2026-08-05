import { useState, type ReactNode } from 'react'
import { motion } from 'framer-motion'
import { BadgeCheck, Search, Star, X } from 'lucide-react'
import { avatarGradient, cn, initials } from '@/lib/utils'
import { STATUS_META } from '@/lib/constants'
import type { JobStatus } from '@/types'

/* ---------------------------------- avatar ---------------------------------- */

/* Size and radius are kept apart: emitting both `rounded-xl` and `rounded-full`
   leaves the winner to stylesheet order rather than intent. */
const AVATAR_SIZES = {
  xs: 'h-8 w-8 text-[11px]',
  sm: 'h-10 w-10 text-xs',
  md: 'h-12 w-12 text-sm',
  lg: 'h-16 w-16 text-lg',
  xl: 'h-24 w-24 text-2xl',
  '2xl': 'h-32 w-32 text-4xl',
}

const AVATAR_RADII = {
  xs: 'rounded-lg',
  sm: 'rounded-xl',
  md: 'rounded-2xl',
  lg: 'rounded-2xl',
  xl: 'rounded-3xl',
  '2xl': 'rounded-[2rem]',
}

export function Avatar({
  name,
  src,
  size = 'md',
  online,
  verified,
  className,
  ring,
  circle,
}: {
  name: string
  src?: string
  size?: keyof typeof AVATAR_SIZES
  online?: boolean
  verified?: boolean
  className?: string
  ring?: boolean
  /** Circular presentation — used for overlapping "stacked" avatar groups. */
  circle?: boolean
}) {
  const shape = cn(AVATAR_SIZES[size], circle ? 'rounded-full' : AVATAR_RADII[size])

  return (
    <div className={cn('relative shrink-0', className)}>
      {src ? (
        <img src={src} alt={name} loading="lazy" className={cn('object-cover', shape, ring && 'ring-2 ring-void-900')} />
      ) : (
        <div
          className={cn(
            'grid place-items-center bg-gradient-to-br font-bold text-white shadow-glass',
            avatarGradient(name),
            shape,
            ring && 'ring-2 ring-void-900',
          )}
          aria-hidden
        >
          {initials(name)}
        </div>
      )}

      {online !== undefined && (
        <span
          className={cn(
            'absolute -bottom-0.5 -right-0.5 block rounded-full ring-2 ring-void-950',
            size === 'xs' || size === 'sm' ? 'h-3 w-3' : 'h-3.5 w-3.5',
            online ? 'bg-signal-live' : 'bg-haze-600',
          )}
          title={online ? 'Available now' : 'Currently busy'}
        >
          {online && <span className="absolute inset-0 animate-ping rounded-full bg-signal-live opacity-70" />}
        </span>
      )}

      {verified && (
        <span className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-void-900 ring-1 ring-white/10" title="Verified worker">
          <BadgeCheck className="h-4 w-4 text-brand-300" aria-hidden />
        </span>
      )}
    </div>
  )
}

/* -------------------------------- status badge ------------------------------- */

export function StatusBadge({ status, className, animated = true }: { status: JobStatus; className?: string; animated?: boolean }) {
  const meta = STATUS_META[status]
  return (
    <motion.span
      layout
      initial={animated ? { opacity: 0, scale: 0.9 } : false}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: 'spring', stiffness: 380, damping: 26 }}
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide',
        meta.className,
        className,
      )}
    >
      <span className={cn('relative h-1.5 w-1.5 rounded-full', meta.dot)}>
        {(status === 'in_progress' || status === 'open') && (
          <span className={cn('absolute inset-0 animate-ping rounded-full opacity-75', meta.dot)} />
        )}
      </span>
      {meta.label}
    </motion.span>
  )
}

/* --------------------------------- rating ----------------------------------- */

export function RatingStars({
  value,
  count,
  size = 'md',
  interactive,
  onChange,
  className,
  showValue = true,
}: {
  value: number
  count?: number
  size?: 'sm' | 'md' | 'lg' | 'xl'
  interactive?: boolean
  onChange?: (rating: number) => void
  className?: string
  showValue?: boolean
}) {
  const [hovered, setHovered] = useState(0)
  const dimensions = { sm: 'h-3.5 w-3.5', md: 'h-4 w-4', lg: 'h-6 w-6', xl: 'h-9 w-9' }[size]
  const active = hovered || value

  return (
    <div className={cn('inline-flex items-center gap-1', className)}>
      <div
        className="flex items-center gap-0.5"
        role={interactive ? 'radiogroup' : 'img'}
        aria-label={interactive ? 'Choose a rating' : `Rated ${value.toFixed(1)} out of 5`}
      >
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = star <= Math.round(active)
          const Wrapper = interactive ? motion.button : motion.span
          return (
            <Wrapper
              key={star}
              {...(interactive
                ? {
                    type: 'button' as const,
                    role: 'radio',
                    'aria-checked': star === Math.round(value),
                    'aria-label': `${star} star${star > 1 ? 's' : ''}`,
                    onClick: () => onChange?.(star),
                    onMouseEnter: () => setHovered(star),
                    onMouseLeave: () => setHovered(0),
                    whileHover: { scale: 1.18, rotate: -6 },
                    whileTap: { scale: 0.9 },
                  }
                : {})}
              animate={interactive && filled ? { scale: [1, 1.22, 1] } : {}}
              transition={{ duration: 0.28 }}
              className={cn(interactive && 'cursor-pointer rounded p-0.5')}
            >
              <Star
                className={cn(dimensions, filled ? 'fill-signal-warn text-signal-warn' : 'fill-white/10 text-haze-600')}
                aria-hidden
              />
            </Wrapper>
          )
        })}
      </div>
      {showValue && value > 0 && (
        <span className={cn('font-bold text-haze-100', size === 'sm' ? 'text-xs' : 'text-sm')}>{value.toFixed(1)}</span>
      )}
      {typeof count === 'number' && count > 0 && (
        <span className={cn('text-haze-500', size === 'sm' ? 'text-[11px]' : 'text-xs')}>({count})</span>
      )}
    </div>
  )
}

/* ---------------------------------- chips ----------------------------------- */

export function Chip({
  children,
  icon,
  tone = 'neutral',
  className,
}: {
  children: ReactNode
  icon?: ReactNode
  tone?: 'neutral' | 'brand' | 'success' | 'warning' | 'danger'
  className?: string
}) {
  const tones = {
    neutral: 'border-white/[0.12] bg-white/[0.035] text-haze-300',
    brand: 'border-brand-400/25 bg-brand-500/14 text-brand-300',
    success: 'border-signal-live/25 bg-signal-live/12 text-signal-live',
    warning: 'border-signal-warn/25 bg-signal-warn/12 text-signal-warn',
    danger: 'border-signal-alert/25 bg-signal-alert/12 text-signal-alert',
  }
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold', tones[tone], className)}>
      {icon}
      {children}
    </span>
  )
}

/* --------------------------------- searchbar -------------------------------- */

export function SearchBar({
  value,
  onChange,
  placeholder = 'Search…',
  className,
  autoFocus,
}: {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  className?: string
  autoFocus?: boolean
}) {
  return (
    <div className={cn('relative', className)}>
      <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-haze-500" aria-hidden />
      <input
        type="search"
        value={value}
        autoFocus={autoFocus}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="sc-input pl-11 pr-10"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-haze-500 transition hover:bg-white/[0.07] hover:text-haze-200"
          aria-label="Clear search"
        >
          <X className="h-4 w-4" aria-hidden />
        </button>
      )}
    </div>
  )
}

/* --------------------------------- filter bar -------------------------------- */

export function FilterPills<T extends string>({
  options,
  value,
  onChange,
  className,
  counts,
}: {
  options: Array<{ value: T; label: string }>
  value: T
  onChange: (value: T) => void
  className?: string
  counts?: Partial<Record<T, number>>
}) {
  return (
    <div className={cn('sc-scrollbar-none -mx-1 flex gap-2 overflow-x-auto px-1 pb-1', className)} role="tablist">
      {options.map((option) => {
        const active = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(option.value)}
            className={cn(
              'relative whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition-colors duration-200',
              active ? 'text-white' : 'text-haze-300 hover:bg-white/[0.07]',
            )}
          >
            {active && (
              <motion.span
                layoutId="sc-filter-pill"
                className="absolute inset-0 rounded-full bg-brand-gradient shadow-glass"
                transition={{ type: 'spring', stiffness: 380, damping: 32 }}
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-1.5">
              {option.label}
              {counts?.[option.value] !== undefined && (
                <span
                  className={cn(
                    'rounded-full px-1.5 py-0.5 text-[10px] font-bold',
                    active ? 'bg-white/25 text-white' : 'bg-white/[0.07] text-haze-400',
                  )}
                >
                  {counts[option.value]}
                </span>
              )}
            </span>
          </button>
        )
      })}
    </div>
  )
}

/* ---------------------------------- toggle ---------------------------------- */

export function Switch({
  checked,
  onChange,
  label,
  description,
  disabled,
}: {
  checked: boolean
  onChange: (checked: boolean) => void
  label: string
  description?: string
  disabled?: boolean
}) {
  return (
    <label className={cn('flex cursor-pointer items-start justify-between gap-4 py-3', disabled && 'cursor-not-allowed opacity-60')}>
      <span className="min-w-0">
        <span className="block text-sm font-semibold text-haze-100">{label}</span>
        {description && <span className="mt-0.5 block text-[13px] leading-snug text-haze-400">{description}</span>}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition-colors duration-300',
          checked ? 'bg-brand-gradient' : 'bg-white/[0.10]',
        )}
      >
        <motion.span
          layout
          transition={{ type: 'spring', stiffness: 620, damping: 34 }}
          className={cn('absolute top-0.5 h-5 w-5 rounded-full bg-white/[0.035] shadow-sm', checked ? 'left-[1.375rem]' : 'left-0.5')}
        />
      </button>
    </label>
  )
}

/* ----------------------------------- tabs ----------------------------------- */

export function Tabs<T extends string>({
  tabs,
  value,
  onChange,
  className,
}: {
  tabs: Array<{ value: T; label: string; count?: number }>
  value: T
  onChange: (value: T) => void
  className?: string
}) {
  return (
    <div className={cn('sc-scrollbar-none flex gap-1 overflow-x-auto border-b border-white/[0.08]', className)} role="tablist">
      {tabs.map((tab) => {
        const active = tab.value === value
        return (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.value)}
            className={cn(
              'relative whitespace-nowrap px-4 py-3 text-sm font-semibold transition-colors',
              active ? 'text-brand-300' : 'text-haze-400 hover:text-haze-100',
            )}
          >
            <span className="inline-flex items-center gap-2">
              {tab.label}
              {tab.count !== undefined && (
                <span
                  className={cn(
                    'rounded-full px-1.5 py-0.5 text-[10px] font-bold',
                    active ? 'bg-brand-500/22 text-brand-300' : 'bg-white/[0.07] text-haze-400',
                  )}
                >
                  {tab.count}
                </span>
              )}
            </span>
            {active && (
              <motion.span
                layoutId="sc-tab-underline"
                className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-brand-gradient"
                transition={{ type: 'spring', stiffness: 420, damping: 34 }}
              />
            )}
          </button>
        )
      })}
    </div>
  )
}

/* -------------------------------- progress bar ------------------------------- */

export function ProgressBar({ value, className, tone = 'brand' }: { value: number; className?: string; tone?: 'brand' | 'success' | 'amber' }) {
  const tones = { brand: 'bg-brand-gradient', success: 'bg-signal-live', amber: 'bg-amber-500' }
  return (
    <div className={cn('h-2 w-full overflow-hidden rounded-full bg-white/[0.07]', className)} role="progressbar" aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={100}>
      <motion.div
        className={cn('h-full rounded-full', tones[tone])}
        initial={{ width: 0 }}
        animate={{ width: `${Math.max(0, Math.min(100, value))}%` }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      />
    </div>
  )
}
