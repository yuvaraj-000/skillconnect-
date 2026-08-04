import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Star, TrendingUp } from 'lucide-react'
import { PageHeader } from '@/components/layout/AppShell'
import { ReviewCard } from '@/components/cards/ReviewCard'
import { StatsCard } from '@/components/cards/StatsCard'
import { ChartCard, DonutChart } from '@/components/charts/Charts'
import { Button } from '@/components/ui/Button'
import { EmptyState, SkeletonGrid } from '@/components/ui/Feedback'
import { Avatar, FilterPills, ProgressBar, RatingStars, SearchBar } from '@/components/ui/Primitives'
import { useAppData } from '@/context/AppDataContext'
import { REVIEW_CATEGORIES } from '@/lib/constants'

type Bucket = 'all' | '5' | '4' | '3' | 'low'

export function AdminRatingsPage() {
  const { reviews, workers, loading } = useAppData()
  const [query, setQuery] = useState('')
  const [bucket, setBucket] = useState<Bucket>('all')

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return reviews.filter((review) => {
      const rounded = Math.round(review.rating)
      if (bucket === '5' && rounded !== 5) return false
      if (bucket === '4' && rounded !== 4) return false
      if (bucket === '3' && rounded !== 3) return false
      if (bucket === 'low' && rounded > 2) return false
      if (needle) {
        const worker = workers.find((row) => row._id === review.workerId)
        const haystack = [review.customerName, review.comment, review.jobTitle ?? '', worker?.name ?? ''].join(' ').toLowerCase()
        if (!haystack.includes(needle)) return false
      }
      return true
    })
  }, [reviews, workers, query, bucket])

  const average = reviews.length ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length : 0
  const fiveStar = reviews.filter((review) => Math.round(review.rating) === 5).length
  const lowRated = reviews.filter((review) => review.rating <= 2).length

  const distribution = [5, 4, 3, 2, 1].map((star) => ({
    label: `${star} star`,
    value: reviews.filter((review) => Math.round(review.rating) === star).length,
  }))

  const categoryAverages = reviews.length
    ? REVIEW_CATEGORIES.map((category) => ({
        label: category.label,
        value: reviews.reduce((sum, review) => sum + (review.categories?.[category.key] ?? 0), 0) / reviews.length,
      }))
    : []

  const topWorkers = useMemo(
    () =>
      [...workers]
        .filter((worker) => worker.ratingCount > 0)
        .sort((a, b) => b.rating - a.rating || b.ratingCount - a.ratingCount)
        .slice(0, 5),
    [workers],
  )

  return (
    <div>
      <PageHeader title="Ratings & reviews" subtitle="Every review left against a completed SkillConnect job." />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard label="Total reviews" value={reviews.length} icon={Star} tone="brand" />
        <StatsCard label="Average rating" value={average} decimals={1} icon={Star} tone="amber" delay={0.08} />
        <StatsCard label="5 star reviews" value={fiveStar} icon={TrendingUp} tone="emerald" delay={0.16} />
        <StatsCard label="Needs attention (≤2★)" value={lowRated} icon={Star} tone="rose" delay={0.24} />
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-3">
        <ChartCard title="Rating distribution" subtitle="How reviews are spread" delay={0.1}>
          <DonutChart data={distribution} size={168} centerValue={average.toFixed(1)} centerLabel="average" />
        </ChartCard>

        <ChartCard title="Category averages" subtitle="Where workers score best and worst" delay={0.16}>
          <div className="space-y-3.5">
            {categoryAverages.map((category) => (
              <div key={category.label}>
                <div className="flex items-center justify-between text-[12.5px]">
                  <span className="text-haze-300">{category.label}</span>
                  <span className="font-bold text-white">{category.value.toFixed(1)}</span>
                </div>
                <ProgressBar className="mt-1.5 h-1.5" value={(category.value / 5) * 100} tone="amber" />
              </div>
            ))}
            {!categoryAverages.length && <p className="text-[13px] text-haze-400">No reviews yet.</p>}
          </div>
        </ChartCard>

        <ChartCard title="Top rated workers" subtitle="Highest rated with the most reviews" delay={0.22}>
          <ul className="space-y-3">
            {topWorkers.map((worker, index) => (
              <motion.li
                key={worker._id}
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.25 + index * 0.07 }}
                className="flex items-center gap-3"
              >
                <span className="w-4 text-[12px] font-bold text-haze-500">{index + 1}</span>
                <Avatar name={worker.name} size="sm" verified={worker.verified} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13.5px] font-bold text-white">{worker.name}</p>
                  <p className="text-[11.5px] text-haze-400">{worker.profession}</p>
                </div>
                <RatingStars value={worker.rating} count={worker.ratingCount} size="sm" />
              </motion.li>
            ))}
            {!topWorkers.length && <li className="text-[13px] text-haze-400">No rated workers yet.</li>}
          </ul>
        </ChartCard>
      </div>

      <div className="mb-5 mt-8 space-y-3">
        <SearchBar value={query} onChange={setQuery} placeholder="Search reviews by worker, customer or comment…" />
        <FilterPills
          value={bucket}
          onChange={setBucket}
          options={[
            { value: 'all', label: 'All reviews' },
            { value: '5', label: '5 star' },
            { value: '4', label: '4 star' },
            { value: '3', label: '3 star' },
            { value: 'low', label: '≤ 2 star' },
          ]}
          counts={{
            all: reviews.length,
            '5': fiveStar,
            '4': reviews.filter((review) => Math.round(review.rating) === 4).length,
            '3': reviews.filter((review) => Math.round(review.rating) === 3).length,
            low: lowRated,
          }}
        />
      </div>

      {loading ? (
        <SkeletonGrid count={4} className="lg:grid-cols-2" />
      ) : filtered.length ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {filtered.map((review, index) => {
            const worker = workers.find((row) => row._id === review.workerId)
            return (
              <div key={review._id} className="relative">
                <ReviewCard review={review} index={index} />
                {worker && (
                  <span className="absolute right-5 top-5 inline-flex items-center gap-1.5 rounded-full bg-void-900/85 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur">
                    for {worker.name}
                  </span>
                )}
              </div>
            )
          })}
        </div>
      ) : (
        <EmptyState
          icon={<Star className="h-7 w-7" />}
          title="No reviews match that filter"
          message="Reviews appear once customers rate a completed job."
          action={
            <Button
              variant="outline"
              onClick={() => {
                setQuery('')
                setBucket('all')
              }}
            >
              Reset filters
            </Button>
          }
        />
      )}
    </div>
  )
}

export default AdminRatingsPage
