import { motion } from 'framer-motion'
import { Link } from '@tanstack/react-router'
import { BadgeCheck, Briefcase, Heart, Languages, MapPin, MessageCircle, Phone, Sparkles } from 'lucide-react'
import { Avatar, Chip, RatingStars } from '@/components/ui/Primitives'
import { Button } from '@/components/ui/Button'
import { cn, distanceFor, inr } from '@/lib/utils'
import { serviceFor } from '@/lib/constants'
import type { Worker } from '@/types'

export interface WorkerCardProps {
  worker: Worker
  distanceKm?: number
  matchScore?: number
  reasons?: string[]
  isFavourite?: boolean
  onFavourite?: (workerId: string) => void
  onContact?: (worker: Worker) => void
  onHire?: (worker: Worker) => void
  hireLabel?: string
  profileHref?: string
  compact?: boolean
  className?: string
}

export function WorkerCard({
  worker,
  distanceKm,
  matchScore,
  reasons,
  isFavourite,
  onFavourite,
  onContact,
  onHire,
  hireLabel = 'Hire',
  profileHref,
  compact,
  className,
}: WorkerCardProps) {
  const service = serviceFor(worker.profession)
  const Icon = service.icon
  const distance = distanceKm ?? distanceFor(worker._id)
  const href = profileHref ?? `/customer/worker/${worker._id}`

  return (
    <motion.article
      layout
      whileHover={{ y: -5 }}
      transition={{ type: 'spring', stiffness: 320, damping: 26 }}
      className={cn('group relative flex h-full flex-col overflow-hidden rounded-3xl border border-ink-100 bg-white p-5 shadow-soft transition-shadow duration-300 hover:shadow-lift', className)}
    >
      {/* subtle gradient wash that appears on hover */}
      <span
        className={cn('pointer-events-none absolute inset-x-0 -top-24 h-32 bg-gradient-to-b opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-25', service.gradient)}
        aria-hidden
      />

      {matchScore !== undefined && (
        <div className="absolute right-4 top-4 flex items-center gap-1 rounded-full bg-brand-gradient px-2.5 py-1 text-[11px] font-bold text-white shadow-soft">
          <Sparkles className="h-3 w-3" aria-hidden />
          {matchScore}% match
        </div>
      )}

      {onFavourite && matchScore === undefined && (
        <button
          type="button"
          onClick={() => onFavourite(worker._id)}
          aria-label={isFavourite ? `Remove ${worker.name} from favourites` : `Save ${worker.name} to favourites`}
          aria-pressed={isFavourite}
          className="absolute right-3 top-3 z-10 rounded-xl p-2 text-ink-300 transition hover:bg-red-50 hover:text-red-500"
        >
          <motion.span whileTap={{ scale: 0.8 }} className="block">
            <Heart className={cn('h-4 w-4', isFavourite && 'fill-red-500 text-red-500')} aria-hidden />
          </motion.span>
        </button>
      )}

      <div className="relative flex items-start gap-3.5">
        <Link to={href as never}>
          <Avatar name={worker.name} src={worker.photo} size="lg" online={worker.available} />
        </Link>

        <div className="min-w-0 flex-1 pr-6">
          <Link to={href as never} className="block">
            <h3 className="truncate text-[15px] font-bold text-ink-900 transition-colors group-hover:text-brand-700">
              {worker.name}
              {worker.verified && <BadgeCheck className="ml-1 inline h-4 w-4 text-brand-600" aria-label="Verified" />}
            </h3>
          </Link>

          <p className="mt-0.5 flex items-center gap-1.5 text-[13px] font-semibold" style={{ color: service.accent }}>
            <Icon className="h-3.5 w-3.5" aria-hidden />
            {worker.profession}
            <span className="text-ink-300">·</span>
            <span className="font-medium text-ink-500">{worker.experience}</span>
          </p>

          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
            <RatingStars value={worker.rating} count={worker.ratingCount} size="sm" />
            <span className="inline-flex items-center gap-1 text-[12px] text-ink-500">
              <Briefcase className="h-3 w-3" aria-hidden />
              {worker.completedJobs} jobs
            </span>
          </div>
        </div>
      </div>

      {!compact && (
        <div className="mt-3.5 space-y-2 text-[12.5px] text-ink-500">
          <p className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-ink-400" aria-hidden />
            <span className="truncate">{worker.location}</span>
            <span className="ml-auto shrink-0 font-semibold text-ink-700">{distance} km</span>
          </p>
          <p className="flex items-center gap-1.5">
            <Languages className="h-3.5 w-3.5 shrink-0 text-ink-400" aria-hidden />
            <span className="truncate">{worker.languages.join(', ')}</span>
          </p>
        </div>
      )}

      {reasons && reasons.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {reasons.map((reason) => (
            <Chip key={reason} tone="brand">
              {reason}
            </Chip>
          ))}
        </div>
      )}

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-ink-100 pt-3.5">
        <span className="text-[12px] text-ink-500">
          from <span className="font-bold text-ink-900">{inr(worker.hourlyRate)}</span>
        </span>
        <span
          className={cn(
            'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold',
            worker.available ? 'bg-emerald-50 text-emerald-700' : 'bg-ink-100 text-ink-500',
          )}
        >
          <span className={cn('h-1.5 w-1.5 rounded-full', worker.available ? 'bg-emerald-500' : 'bg-ink-400')} />
          {worker.available ? 'Available now' : 'Busy'}
        </span>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2">
        <Button
          size="sm"
          variant="outline"
          onClick={() => onContact?.(worker)}
          leftIcon={<Phone className="h-3.5 w-3.5" />}
          className="col-span-1"
          aria-label={`Contact ${worker.name}`}
        >
          Contact
        </Button>

        <Link to={href as never} className="col-span-1">
          <Button size="sm" variant="outline" fullWidth leftIcon={<MessageCircle className="h-3.5 w-3.5" />}>
            Profile
          </Button>
        </Link>

        <Button size="sm" onClick={() => onHire?.(worker)} className="col-span-1" aria-label={`${hireLabel} ${worker.name}`}>
          {hireLabel}
        </Button>
      </div>
    </motion.article>
  )
}
