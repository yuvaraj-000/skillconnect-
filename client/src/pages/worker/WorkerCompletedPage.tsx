import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { CheckCircle2, Eye, IndianRupee, Star, Trophy } from 'lucide-react'
import { PageHeader } from '@/components/layout/AppShell'
import { JobCard } from '@/components/cards/JobCard'
import { StatsCard } from '@/components/cards/StatsCard'
import { LinkButton } from '@/components/ui/Button'
import { EmptyState, SkeletonGrid } from '@/components/ui/Feedback'
import { RatingStars } from '@/components/ui/Primitives'
import { Stagger, StaggerItem } from '@/components/ui/Motion'
import { useAppData } from '@/context/AppDataContext'
import { useAuth } from '@/context/AuthContext'
import { formatDate } from '@/lib/utils'

export function WorkerCompletedPage() {
  const { user } = useAuth()
  const { jobs, reviews, loading } = useAppData()

  const completed = useMemo(
    () => jobs.filter((job) => job.workerId === user?.id && job.status === 'completed'),
    [jobs, user?.id],
  )

  const earnings = completed.reduce((sum, job) => sum + (job.budget || 0), 0)
  const reviewFor = (jobId: string) => reviews.find((review) => review.jobId === jobId)
  const ratedCount = completed.filter((job) => reviewFor(job._id)).length

  return (
    <div>
      <PageHeader
        title="Completed jobs"
        subtitle="Your finished work, what you earned, and how customers rated it."
        actions={
          <LinkButton to="/worker/reviews" variant="outline" leftIcon={<Star className="h-4 w-4" />}>
            My reviews
          </LinkButton>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatsCard label="Jobs completed" value={completed.length} icon={CheckCircle2} tone="emerald" />
        <StatsCard label="Total earned" value={earnings} prefix="₹" icon={IndianRupee} tone="brand" delay={0.08} />
        <StatsCard label="Jobs rated" value={ratedCount} icon={Trophy} tone="amber" delay={0.16} />
      </div>

      <div className="mt-8">
        {loading ? (
          <SkeletonGrid count={4} variant="job" className="lg:grid-cols-2" />
        ) : completed.length ? (
          <Stagger className="grid gap-4 sm:grid-cols-2" stagger={0.08} viewport={false}>
            {completed.map((job) => {
              const review = reviewFor(job._id)
              return (
                <StaggerItem key={job._id}>
                  <JobCard
                    job={job}
                    actions={
                      <>
                        <LinkButton to="/jobs/$jobId" params={{ jobId: job._id }} size="sm" variant="outline" leftIcon={<Eye className="h-3.5 w-3.5" />}>
                          View details
                        </LinkButton>
                        {review ? (
                          <motion.span
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="inline-flex items-center gap-2 rounded-xl bg-signal-warn/12 px-3 py-2"
                          >
                            <RatingStars value={review.rating} size="sm" showValue={false} />
                            <span className="text-[12px] font-bold text-signal-warn">rated {formatDate(review.createdAt)}</span>
                          </motion.span>
                        ) : (
                          <span className="inline-flex items-center rounded-xl bg-white/[0.07] px-3 py-2 text-[12px] font-semibold text-haze-400">
                            Awaiting customer rating
                          </span>
                        )}
                      </>
                    }
                  />
                </StaggerItem>
              )
            })}
          </Stagger>
        ) : (
          <EmptyState
            icon={<CheckCircle2 className="h-7 w-7" />}
            title="No completed jobs yet"
            message="Accept a job alert, finish the work and mark it complete — it will appear here with your earnings."
            action={<LinkButton to="/worker/dashboard">See job alerts</LinkButton>}
          />
        )}
      </div>
    </div>
  )
}

export default WorkerCompletedPage
