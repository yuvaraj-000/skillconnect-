import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { Link } from '@tanstack/react-router'
import { CalendarDays, Clock, IndianRupee, MapPin, User } from 'lucide-react'
import { Avatar, StatusBadge } from '@/components/ui/Primitives'
import { cn, distanceFor, formatDayLabel, inr } from '@/lib/utils'
import { serviceFor } from '@/lib/constants'
import type { Job } from '@/types'

export interface JobCardProps {
  job: Job
  actions?: ReactNode
  showCustomer?: boolean
  showWorker?: boolean
  showDistance?: boolean
  href?: string
  highlight?: boolean
  className?: string
}

export function JobCard({
  job,
  actions,
  showCustomer = true,
  showWorker,
  showDistance,
  href,
  highlight,
  className,
}: JobCardProps) {
  const service = serviceFor(job.profession)
  const Icon = service.icon
  const link = href ?? `/jobs/${job._id}`

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 18, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: -60, scale: 0.94, transition: { duration: 0.28 } }}
      transition={{ type: 'spring', stiffness: 300, damping: 28 }}
      className={cn(
        'sc-glass sc-glass-hover group relative flex h-full flex-col overflow-hidden p-5',
        highlight ? 'border-brand-400/35 ring-1 ring-brand-400/25' : 'border-white/[0.08]',
        className,
      )}
    >
      {highlight && <span className="absolute inset-x-0 top-0 h-1 bg-brand-gradient" aria-hidden />}

      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span className={cn('grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br text-white shadow-glass', service.gradient)}>
            <Icon className="h-5 w-5" aria-hidden />
          </span>
          <div className="min-w-0">
            <Link to={link as never} className="block">
              <h3 className="line-clamp-2 text-[15px] font-bold leading-snug text-white transition-colors group-hover:text-brand-300">
                {job.title}
              </h3>
            </Link>
            <p className="mt-0.5 text-[12.5px] font-semibold" style={{ color: service.accent }}>
              {job.profession}
            </p>
          </div>
        </div>
        <StatusBadge status={job.status} />
      </div>

      <p className="mt-3 line-clamp-2 text-[13.5px] leading-relaxed text-haze-400">{job.description}</p>

      <dl className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2.5 text-[12.5px]">
        <div className="flex items-center gap-1.5 text-haze-300">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-haze-500" aria-hidden />
          <dd className="truncate">{job.location}</dd>
        </div>
        <div className="flex items-center gap-1.5 text-haze-300">
          <CalendarDays className="h-3.5 w-3.5 shrink-0 text-haze-500" aria-hidden />
          <dd className="truncate">{formatDayLabel(job.preferredDate)}</dd>
        </div>
        {job.preferredTime && (
          <div className="flex items-center gap-1.5 text-haze-300">
            <Clock className="h-3.5 w-3.5 shrink-0 text-haze-500" aria-hidden />
            <dd>{job.preferredTime}</dd>
          </div>
        )}
        <div className="flex items-center gap-1.5 font-bold text-white">
          <IndianRupee className="h-3.5 w-3.5 shrink-0 text-signal-live" aria-hidden />
          <dd>{job.budget ? job.budget.toLocaleString('en-IN') : inr(0)}</dd>
        </div>
      </dl>

      {(showCustomer || showWorker) && (
        <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/[0.08] pt-3.5">
          {showWorker && job.workerName ? (
            <div className="flex min-w-0 items-center gap-2">
              <Avatar name={job.workerName} size="xs" />
              <span className="truncate text-[12.5px] font-semibold text-haze-200">{job.workerName}</span>
            </div>
          ) : showCustomer ? (
            <div className="flex min-w-0 items-center gap-2 text-[12.5px] text-haze-300">
              <User className="h-3.5 w-3.5 shrink-0 text-haze-500" aria-hidden />
              <span className="truncate">{job.customerName}</span>
            </div>
          ) : (
            <span />
          )}

          {showDistance && (
            <span className="shrink-0 rounded-full bg-white/[0.07] px-2 py-0.5 text-[11px] font-bold text-haze-300">
              {distanceFor(job._id)} km
            </span>
          )}
        </div>
      )}

      {actions && <div className="mt-4 flex flex-wrap gap-2">{actions}</div>}
    </motion.article>
  )
}
