import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { MessageSquare, Star, TrendingUp } from 'lucide-react'
import { PageHeader } from '@/components/layout/AppShell'
import { ReviewCard } from '@/components/cards/ReviewCard'
import { LinkButton } from '@/components/ui/Button'
import { EmptyState, SkeletonGrid } from '@/components/ui/Feedback'
import { ProgressBar, RatingStars } from '@/components/ui/Primitives'
import { CountUp, Stagger, StaggerItem } from '@/components/ui/Motion'
import { useAppData } from '@/context/AppDataContext'
import { useAuth } from '@/context/AuthContext'
import { REVIEW_CATEGORIES } from '@/lib/constants'

export function WorkerReviewsPage() {
  const { user } = useAuth()
  const { reviews, workers, loading } = useAppData()

  const me = workers.find((worker) => worker._id === user?.id)
  const myReviews = useMemo(
    () => reviews.filter((review) => review.workerId === user?.id).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)),
    [reviews, user?.id],
  )

  const average = myReviews.length ? myReviews.reduce((sum, review) => sum + review.rating, 0) / myReviews.length : (me?.rating ?? 0)

  const distribution = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: myReviews.filter((review) => Math.round(review.rating) === star).length,
  }))

  const categoryAverages = myReviews.length
    ? REVIEW_CATEGORIES.map((category) => ({
        label: category.label,
        value: myReviews.reduce((sum, review) => sum + (review.categories?.[category.key] ?? 0), 0) / myReviews.length,
      }))
    : null

  return (
    <div>
      <PageHeader
        title="My reviews"
        subtitle="Ratings can only be left by customers whose job you actually completed."
        actions={
          <LinkButton to="/worker/profile" variant="outline">
            View my profile
          </LinkButton>
        }
      />

      {loading ? (
        <SkeletonGrid count={4} className="lg:grid-cols-2" />
      ) : myReviews.length ? (
        <>
          <div className="grid gap-5 lg:grid-cols-3">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center justify-center rounded-3xl border border-white/[0.08] bg-white/[0.035] p-7 text-center shadow-glass"
            >
              <p className="text-5xl font-extrabold tracking-tight text-white">
                <CountUp value={average} decimals={1} />
              </p>
              <div className="mt-2">
                <RatingStars value={average} size="lg" showValue={false} />
              </div>
              <p className="mt-2 text-[13px] text-haze-400">
                from {myReviews.length} review{myReviews.length === 1 ? '' : 's'}
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08 }}
              className="rounded-3xl border border-white/[0.08] bg-white/[0.035] p-6 shadow-glass"
            >
              <h2 className="text-[14px] font-bold text-white">Rating spread</h2>
              <div className="mt-4 space-y-2.5">
                {distribution.map((row) => (
                  <div key={row.star} className="flex items-center gap-2.5">
                    <span className="inline-flex w-8 items-center gap-0.5 text-[12px] font-bold text-haze-300">
                      {row.star}
                      <Star className="h-3 w-3 fill-signal-warn text-signal-warn" aria-hidden />
                    </span>
                    <ProgressBar className="h-1.5 flex-1" value={myReviews.length ? (row.count / myReviews.length) * 100 : 0} tone="amber" />
                    <span className="w-6 text-right text-[12px] font-bold text-haze-400">{row.count}</span>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.16 }}
              className="rounded-3xl border border-white/[0.08] bg-white/[0.035] p-6 shadow-glass"
            >
              <h2 className="flex items-center gap-1.5 text-[14px] font-bold text-white">
                <TrendingUp className="h-4 w-4 text-brand-300" aria-hidden />
                Where you score best
              </h2>
              {categoryAverages && (
                <div className="mt-4 space-y-3">
                  {categoryAverages.map((category) => (
                    <div key={category.label}>
                      <div className="flex items-center justify-between text-[12.5px]">
                        <span className="text-haze-300">{category.label}</span>
                        <span className="font-bold text-white">{category.value.toFixed(1)}</span>
                      </div>
                      <ProgressBar className="mt-1.5 h-1.5" value={(category.value / 5) * 100} tone="brand" />
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </div>

          <Stagger className="mt-8 grid gap-4 sm:grid-cols-2" stagger={0.08} viewport={false}>
            {myReviews.map((review, index) => (
              <StaggerItem key={review._id}>
                <ReviewCard review={review} index={index} />
              </StaggerItem>
            ))}
          </Stagger>
        </>
      ) : (
        <EmptyState
          icon={<MessageSquare className="h-7 w-7" />}
          title="No reviews yet"
          message="Once you complete a job, the customer is prompted to rate you. Good ratings push you higher in matching."
          action={<LinkButton to="/worker/dashboard">See job alerts</LinkButton>}
          secondaryAction={
            <LinkButton to="/worker/profile" variant="outline">
              Improve my profile
            </LinkButton>
          }
        />
      )}
    </div>
  )
}

export default WorkerReviewsPage
