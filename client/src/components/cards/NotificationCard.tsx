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
  job_alert: { icon: BellRing, className: 'bg-brand-500/14 text-brand-300' },
  hire_request: { icon: UserCheck, className: 'bg-iris-500/14 text-iris-400' },
  job_accepted: { icon: CheckCircle2, className: 'bg-signal-live/12 text-signal-live' },
  job_rejected: { icon: XCircle, className: 'bg-signal-warn/12 text-signal-warn' },
  job_started: { icon: Hammer, className: 'bg-signal-data/14 text-signal-data' },
  job_completed: { icon: PartyPopper, className: 'bg-signal-live/12 text-signal-live' },
  job_cancelled: { icon: CircleX, className: 'bg-signal-alert/12 text-signal-alert' },
  review: { icon: Star, className: 'bg-signal-warn/12 text-signal-warn' },
  reminder: { icon: CalendarClock, className: 'bg-iris-500/14 text-iris-400' },
  system: { icon: BellRing, className: 'bg-white/[0.07] text-haze-300' },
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
            <span className="relative inline-flex h-3 w-3 rounded-full border-2 border-void-900 bg-brand-500" />
          </span>
        )}
      </span>

      <div className="min-w-0 flex-1">
        <p className={cn('text-[14px] leading-snug', notification.read ? 'font-semibold text-haze-200' : 'font-bold text-white')}>
          {notification.title}
        </p>
        {notification.body && <p className="mt-0.5 line-clamp-2 text-[13px] leading-snug text-haze-400">{notification.body}</p>}
        <p className="mt-1.5 text-[11.5px] font-medium text-haze-500">{timeAgo(notification.createdAt)}</p>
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
        'relative cursor-pointer rounded-2xl border p-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-glass',
        notification.read ? 'border-white/[0.08] bg-white/[0.035]' : 'border-brand-400/25 bg-brand-500/08',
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
