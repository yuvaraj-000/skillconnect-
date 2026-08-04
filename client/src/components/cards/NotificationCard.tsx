import { motion } from 'framer-motion'
import { Link } from '@tanstack/react-router'
import {
  BellRing,
  CalendarClock,
  CheckCircle2,
  CircleX,
  Hammer,
  PartyPopper,
  Star,
  UserCheck,
  XCircle,
  type LucideIcon,
} from 'lucide-react'
import { cn, timeAgo } from '@/lib/utils'
import type { AppNotification, NotificationType } from '@/types'

const ICONS: Record<NotificationType, { icon: LucideIcon; className: string }> = {
  job_alert: { icon: BellRing, className: 'bg-brand-50 text-brand-600' },
  hire_request: { icon: UserCheck, className: 'bg-violet-50 text-violet-600' },
  job_accepted: { icon: CheckCircle2, className: 'bg-emerald-50 text-emerald-600' },
  job_rejected: { icon: XCircle, className: 'bg-amber-50 text-amber-600' },
  job_started: { icon: Hammer, className: 'bg-sky-50 text-sky-600' },
  job_completed: { icon: PartyPopper, className: 'bg-emerald-50 text-emerald-600' },
  job_cancelled: { icon: CircleX, className: 'bg-red-50 text-red-600' },
  review: { icon: Star, className: 'bg-amber-50 text-amber-600' },
  reminder: { icon: CalendarClock, className: 'bg-violet-50 text-violet-600' },
  system: { icon: BellRing, className: 'bg-ink-100 text-ink-600' },
}

export function NotificationCard({
  notification,
  onRead,
  index = 0,
}: {
  notification: AppNotification
  onRead?: (id: string) => void
  index?: number
}) {
  const meta = ICONS[notification.type] ?? ICONS.system
  const Icon = meta.icon
  const body = (
    <div className="flex gap-3.5">
      <span className={cn('relative grid h-11 w-11 shrink-0 place-items-center rounded-2xl', meta.className)}>
        <Icon className="h-5 w-5" aria-hidden />
        {!notification.read && (
          <span className="absolute -right-0.5 -top-0.5 flex h-3 w-3">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-400 opacity-75" />
            <span className="relative inline-flex h-3 w-3 rounded-full border-2 border-white bg-brand-500" />
          </span>
        )}
      </span>

      <div className="min-w-0 flex-1">
        <p className={cn('text-[14px] leading-snug', notification.read ? 'font-semibold text-ink-700' : 'font-bold text-ink-900')}>
          {notification.title}
        </p>
        {notification.body && <p className="mt-0.5 line-clamp-2 text-[13px] leading-snug text-ink-500">{notification.body}</p>}
        <p className="mt-1.5 text-[11.5px] font-medium text-ink-400">{timeAgo(notification.createdAt)}</p>
      </div>
    </div>
  )

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -16 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 24 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.05, 0.4), ease: [0.22, 1, 0.36, 1] }}
      onClick={() => !notification.read && onRead?.(notification._id)}
      className={cn(
        'relative cursor-pointer rounded-2xl border p-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-soft',
        notification.read ? 'border-ink-100 bg-white' : 'border-brand-100 bg-brand-50/40',
      )}
    >
      {notification.jobId ? (
        <Link to={`/jobs/${notification.jobId}` as never} className="block">
          {body}
        </Link>
      ) : (
        body
      )}
    </motion.div>
  )
}
