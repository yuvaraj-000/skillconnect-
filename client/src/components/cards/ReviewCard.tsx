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
      className={cn('relative overflow-hidden rounded-3xl border border-ink-100 bg-white p-5 shadow-soft', className)}
    >
      <Quote className="absolute -right-2 -top-2 h-16 w-16 text-ink-50" aria-hidden />

      <div className="relative flex items-start gap-3">
        <Avatar name={review.customerName} size="sm" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold text-ink-900">{review.customerName}</p>
          <div className="mt-0.5 flex flex-wrap items-center gap-2">
            <RatingStars value={review.rating} size="sm" showValue={false} />
            <span className="text-[11.5px] text-ink-400">{timeAgo(review.createdAt)}</span>
          </div>
        </div>
      </div>

      {review.comment && <p className="relative mt-3 text-[14px] leading-relaxed text-ink-600">{review.comment}</p>}

      {review.jobTitle && (
        <p className="mt-2.5 inline-flex rounded-lg bg-ink-50 px-2 py-1 text-[11.5px] font-semibold text-ink-500">{review.jobTitle}</p>
      )}

      {showBreakdown && review.categories && (
        <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-ink-100 pt-3.5">
          {REVIEW_CATEGORIES.map((category) => {
            const score = review.categories[category.key] ?? 0
            return (
              <div key={category.key} className="flex items-center justify-between gap-2">
                <dt className="truncate text-[11.5px] text-ink-500">{category.label}</dt>
                <dd className="flex items-center gap-1">
                  <span className="h-1.5 w-12 overflow-hidden rounded-full bg-ink-100">
                    <motion.span
                      className="block h-full rounded-full bg-amber-400"
                      initial={{ width: 0 }}
                      whileInView={{ width: `${(score / 5) * 100}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.8, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
                    />
                  </span>
                  <span className="w-5 text-right text-[11.5px] font-bold text-ink-700">{score.toFixed(1)}</span>
                </dd>
              </div>
            )
          })}
        </dl>
      )}
    </motion.article>
  )
}
