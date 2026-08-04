import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { Loader2, RefreshCw, ServerCrash, WifiOff } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button, LinkButton } from './Button'

/* --------------------------------- skeletons -------------------------------- */

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('sc-skeleton', className)} aria-hidden />
}

export function SkeletonText({ lines = 3, className }: { lines?: number; className?: string }) {
  return (
    <div className={cn('space-y-2', className)} aria-hidden>
      {Array.from({ length: lines }).map((_, index) => (
        <Skeleton key={index} className={cn('h-3', index === lines - 1 ? 'w-2/3' : 'w-full')} />
      ))}
    </div>
  )
}

export function WorkerCardSkeleton() {
  return (
    <div className="sc-glass p-5">
      <div className="flex items-center gap-3">
        <Skeleton className="h-14 w-14 rounded-2xl" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-3 w-1/3" />
        </div>
      </div>
      <SkeletonText lines={2} className="mt-4" />
      <div className="mt-4 flex gap-2">
        <Skeleton className="h-9 flex-1 rounded-xl" />
        <Skeleton className="h-9 flex-1 rounded-xl" />
      </div>
    </div>
  )
}

export function JobCardSkeleton() {
  return (
    <div className="sc-glass p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-3/5" />
          <Skeleton className="h-3 w-2/5" />
        </div>
        <Skeleton className="h-6 w-20 rounded-full" />
      </div>
      <SkeletonText lines={2} className="mt-4" />
      <div className="mt-4 flex gap-2">
        <Skeleton className="h-10 flex-1 rounded-xl" />
        <Skeleton className="h-10 w-24 rounded-xl" />
      </div>
    </div>
  )
}

export function StatCardSkeleton() {
  return (
    <div className="sc-glass p-5">
      <Skeleton className="h-10 w-10 rounded-xl" />
      <Skeleton className="mt-4 h-7 w-20" />
      <Skeleton className="mt-2 h-3 w-24" />
    </div>
  )
}

export function SkeletonGrid({
  count = 6,
  variant = 'worker',
  className,
}: {
  count?: number
  variant?: 'worker' | 'job' | 'stat'
  className?: string
}) {
  const Card = variant === 'job' ? JobCardSkeleton : variant === 'stat' ? StatCardSkeleton : WorkerCardSkeleton
  return (
    <div className={cn('grid gap-4 sm:grid-cols-2 lg:grid-cols-3', className)}>
      {Array.from({ length: count }).map((_, index) => (
        <motion.div key={index} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: index * 0.05 }}>
          <Card />
        </motion.div>
      ))}
    </div>
  )
}

/* --------------------------------- spinner --------------------------------- */

export function Spinner({ className, label }: { className?: string; label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-10" role="status">
      <Loader2 className={cn('h-7 w-7 animate-spin text-brand-500', className)} aria-hidden />
      {label && <p className="text-sm font-medium text-haze-400">{label}</p>}
    </div>
  )
}

/* ------------------------------- empty states ------------------------------- */

export function EmptyState({
  icon,
  title,
  message,
  action,
  secondaryAction,
  className,
}: {
  icon?: ReactNode
  title: string
  message?: string
  action?: ReactNode
  secondaryAction?: ReactNode
  className?: string
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14, filter: 'blur(4px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className={cn('flex flex-col items-center justify-center rounded-3xl border border-dashed border-white/[0.12] bg-white/[0.025] px-6 py-14 text-center', className)}
    >
      {icon && (
        <motion.div
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          className="mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-white/[0.035] text-brand-500 shadow-glass"
        >
          {icon}
        </motion.div>
      )}
      <h3 className="text-lg font-bold text-white">{title}</h3>
      {message && <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-haze-400">{message}</p>}
      {(action || secondaryAction) && (
        <div className="mt-6 flex flex-col gap-2 sm:flex-row">
          {action}
          {secondaryAction}
        </div>
      )}
    </motion.div>
  )
}

/* ------------------------------- error states ------------------------------- */

export function ErrorState({
  title = 'Unable to connect to SkillConnect server.',
  message = 'We could not reach the server. Check that it is running, then try again.',
  onRetry,
  offline = true,
  retrying,
}: {
  title?: string
  message?: string
  onRetry?: () => void
  offline?: boolean
  retrying?: boolean
}) {
  const Icon = offline ? WifiOff : ServerCrash
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center justify-center rounded-3xl border border-signal-alert/25 bg-signal-alert/12/60 px-6 py-12 text-center"
      role="alert"
    >
      <span className="mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-white/[0.035] text-signal-alert shadow-glass">
        <Icon className="h-7 w-7" aria-hidden />
      </span>
      <h3 className="text-lg font-bold text-white">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-haze-300">{message}</p>
      <div className="mt-6 flex flex-col gap-2 sm:flex-row">
        {onRetry && (
          <Button onClick={onRetry} loading={retrying} loadingText="Retrying…" leftIcon={<RefreshCw className="h-4 w-4" />}>
            Retry
          </Button>
        )}
        <LinkButton to="/" variant="outline">
          Go home
        </LinkButton>
      </div>
    </motion.div>
  )
}

/** Slim persistent banner shown while the API is unreachable. */
export function OfflineBanner({ onRetry, retrying }: { onRetry: () => void; retrying?: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-b border-signal-warn/30 bg-signal-warn/12 px-4 py-2 text-center text-[13px] font-medium text-signal-warn"
      role="status"
    >
      <span className="inline-flex items-center gap-1.5">
        <WifiOff className="h-3.5 w-3.5" aria-hidden />
        Offline — showing saved demo data. Start the API on port 5000 for live data.
      </span>
      <button
        type="button"
        onClick={onRetry}
        className="inline-flex items-center gap-1 rounded-lg bg-signal-warn/20 px-2 py-0.5 font-semibold text-signal-warn transition hover:bg-amber-200"
      >
        <RefreshCw className={cn('h-3 w-3', retrying && 'animate-spin')} aria-hidden />
        Retry
      </button>
    </motion.div>
  )
}
