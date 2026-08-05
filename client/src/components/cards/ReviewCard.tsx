import { motion } from 'framer-motion'
import { Quote } from 'lucide-react'
import { Avatar, RatingStars } from '@/components/ui/Primitives'
import { REVIEW_CATEGORIES } from '@/lib/constants'
import { cn, timeAgo } from '@/lib/utils'
import type { Review } from '@/types'

export function ReviewCard({ review, index = 0, showBreakdown = true, className }: { review: Review; index?: number; showBreakdown?: boolean; className?: string }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-8% 0px' }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.08, 0.4), ease: [0.22, 1, 0.36, 1] }}
      className={cn('sc-glass relative overflow-hidden p-5', className)}
    >
      <Quote className="absolute -right-2 -top-2 h-16 w-16 text-haze-400" aria-hidden />

      <div className="relative flex items-start gap-3">
        <Avatar name={review.customerName} size="sm" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold text-white">{review.customerName}</p>
          <div className="mt-0.5 flex flex-wrap items-center gap-2">
            <RatingStars value={review.rating} size="sm" showValue={false} />
            <span className="text-[11.5px] text-haze-500">{timeAgo(review.createdAt)}</span>
          </div>
        </div>
      </div>

      {review.comment && <p className="relative mt-3 text-[14px] leading-relaxed text-haze-300">{review.comment}</p>}

      {review.jobTitle && (
        <p className="mt-2.5 inline-flex rounded-lg bg-white/[0.04] px-2 py-1 text-[11.5px] font-semibold text-haze-400">{review.jobTitle}</p>
      )}

      {showBreakdown && review.categories && (
        <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-white/[0.08] pt-3.5">
          {REVIEW_CATEGORIES.map((category) => {
            const score = review.categories[category.key] ?? 0
            return (
              <div key={category.key} className="flex items-center justify-between gap-2">
                <dt className="truncate text-[11.5px] text-haze-400">{category.label}</dt>
                <dd className="flex items-center gap-1">
                  <span className="h-1.5 w-12 overflow-hidden rounded-full bg-white/[0.07]">
                    <motion.span
                      className="block h-full rounded-full bg-signal-warn"
                      initial={{ width: 0 }}
                      whileInView={{ width: `${(score / 5) * 100}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.8, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
                    />
                  </span>
                  <span className="w-5 text-right text-[11.5px] font-bold text-haze-200">{score.toFixed(1)}</span>
                </dd>
              </div>
            )
          })}
        </dl>
      )}
    </motion.article>
  )
}
