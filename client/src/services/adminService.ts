import { API, withFallback } from '@/lib/api'
import { local } from '@/lib/localDb'
import { PROFESSIONS } from '@/lib/constants'

export interface AdminStats {
  totalWorkers: number
  totalCustomers: number
  totalJobs: number
  completedJobs: number
  pendingJobs: number
  activeJobs: number
  cancelledJobs: number
  totalReviews: number
  averageRating: number
  grossValue: number
  verifiedWorkers: number
  availableWorkers: number
}

export interface ProfessionSeries {
  label: string
  total: number
  completed: number
  workers: number
}

export interface MonthSeries {
  label: string
  key: string
  jobs: number
  workers: number
  customers: number
  completed: number
}

export interface AdminAnalytics {
  jobsByProfession: ProfessionSeries[]
  months: MonthSeries[]
  ratingBuckets: { label: string; value: number }[]
}

const monthKey = (iso?: string) => String(iso ?? '').slice(0, 7)

function computeStatsLocally(): AdminStats {
  const workers = local.listWorkers()
  const customers = local.listCustomers()
  const jobs = local.listJobs()
  const reviews = local.listReviews()

  const byStatus = (status: string) => jobs.filter((job) => job.status === status).length
  const rated = workers.filter((worker) => worker.ratingCount > 0)

  return {
    totalWorkers: workers.length,
    totalCustomers: customers.length,
    totalJobs: jobs.length,
    completedJobs: byStatus('completed'),
    pendingJobs: byStatus('open') + byStatus('requested'),
    activeJobs: byStatus('accepted') + byStatus('in_progress'),
    cancelledJobs: byStatus('cancelled'),
    totalReviews: reviews.length,
    averageRating: rated.length
      ? Math.round((rated.reduce((sum, worker) => sum + worker.rating, 0) / rated.length) * 10) / 10
      : 0,
    grossValue: jobs.filter((job) => job.status === 'completed').reduce((sum, job) => sum + (job.budget || 0), 0),
    verifiedWorkers: workers.filter((worker) => worker.verified).length,
    availableWorkers: workers.filter((worker) => worker.available).length,
  }
}

function computeAnalyticsLocally(): AdminAnalytics {
  const workers = local.listWorkers()
  const customers = local.listCustomers()
  const jobs = local.listJobs()
  const reviews = local.listReviews()

  const jobsByProfession = PROFESSIONS.map((profession) => ({
    label: profession,
    total: jobs.filter((job) => job.profession === profession).length,
    completed: jobs.filter((job) => job.profession === profession && job.status === 'completed').length,
    workers: workers.filter((worker) => worker.profession === profession).length,
  }))

  const months: MonthSeries[] = []
  for (let i = 5; i >= 0; i -= 1) {
    const date = new Date()
    date.setMonth(date.getMonth() - i)
    const key = date.toISOString().slice(0, 7)
    months.push({
      label: date.toLocaleString('en-IN', { month: 'short' }),
      key,
      jobs: jobs.filter((job) => monthKey(job.createdAt) === key).length,
      workers: workers.filter((worker) => monthKey(worker.createdAt) === key).length,
      customers: customers.filter((customer) => monthKey(customer.createdAt) === key).length,
      completed: jobs.filter((job) => job.status === 'completed' && monthKey(job.completedAt) === key).length,
    })
  }

  const ratingBuckets = [5, 4, 3, 2, 1].map((star) => ({
    label: `${star} star`,
    value: reviews.filter((review) => Math.round(review.rating) === star).length,
  }))

  return { jobsByProfession, months, ratingBuckets }
}

/** GET /api/admin/stats */
export async function getAdminStats(): Promise<AdminStats> {
  return withFallback(async () => {
    const { data } = await API.get<{ stats: AdminStats }>('/admin/stats')
    return data.stats
  }, computeStatsLocally)
}

/** GET /api/admin/analytics */
export async function getAdminAnalytics(): Promise<AdminAnalytics> {
  return withFallback(async () => {
    const { data } = await API.get<{ analytics: AdminAnalytics }>('/admin/analytics')
    return data.analytics
  }, computeAnalyticsLocally)
}
