import { Router } from 'express'
import { db, storeState } from '../store/index.js'
import { asyncHandler } from '../middleware/error.js'

const router = Router()

const PROFESSIONS = ['Plumber', 'Electrician', 'Tailor', 'Carpenter', 'Painter', 'Mechanic']

const monthKey = (iso) => String(iso || '').slice(0, 7)

/** GET /api/admin/stats — headline numbers for the admin dashboard. */
router.get(
  '/stats',
  asyncHandler(async (req, res) => {
    const [workers, customers, jobs, reviews] = await Promise.all([
      db.workers.find({}),
      db.customers.find({}),
      db.jobs.find({}),
      db.reviews.find({}),
    ])

    const byStatus = jobs.reduce((acc, job) => {
      acc[job.status] = (acc[job.status] || 0) + 1
      return acc
    }, {})

    const rated = workers.filter((w) => w.ratingCount > 0)
    const averageRating = rated.length ? rated.reduce((sum, w) => sum + w.rating, 0) / rated.length : 0

    const revenue = jobs.filter((j) => j.status === 'completed').reduce((sum, j) => sum + (j.budget || 0), 0)

    res.json({
      success: true,
      storage: storeState.driver,
      stats: {
        totalWorkers: workers.length,
        totalCustomers: customers.length,
        totalJobs: jobs.length,
        completedJobs: byStatus.completed || 0,
        pendingJobs: (byStatus.open || 0) + (byStatus.requested || 0),
        activeJobs: (byStatus.accepted || 0) + (byStatus.in_progress || 0),
        cancelledJobs: byStatus.cancelled || 0,
        totalReviews: reviews.length,
        averageRating: Math.round(averageRating * 10) / 10,
        grossValue: revenue,
        verifiedWorkers: workers.filter((w) => w.verified).length,
        availableWorkers: workers.filter((w) => w.available).length,
      },
    })
  }),
)

/** GET /api/admin/analytics — series used by the charts. */
router.get(
  '/analytics',
  asyncHandler(async (req, res) => {
    const [workers, customers, jobs, reviews] = await Promise.all([
      db.workers.find({}),
      db.customers.find({}),
      db.jobs.find({}),
      db.reviews.find({}),
    ])

    const jobsByProfession = PROFESSIONS.map((profession) => ({
      label: profession,
      total: jobs.filter((j) => j.profession === profession).length,
      completed: jobs.filter((j) => j.profession === profession && j.status === 'completed').length,
      workers: workers.filter((w) => w.profession === profession).length,
    }))

    const months = []
    for (let i = 5; i >= 0; i -= 1) {
      const date = new Date()
      date.setMonth(date.getMonth() - i)
      const key = date.toISOString().slice(0, 7)
      months.push({
        label: date.toLocaleString('en-IN', { month: 'short' }),
        key,
        jobs: jobs.filter((j) => monthKey(j.createdAt) === key).length,
        workers: workers.filter((w) => monthKey(w.createdAt) === key).length,
        customers: customers.filter((c) => monthKey(c.createdAt) === key).length,
        completed: jobs.filter((j) => j.status === 'completed' && monthKey(j.completedAt) === key).length,
      })
    }

    const ratingBuckets = [5, 4, 3, 2, 1].map((star) => ({
      label: `${star} star`,
      value: reviews.filter((r) => Math.round(r.rating) === star).length,
    }))

    res.json({ success: true, analytics: { jobsByProfession, months, ratingBuckets } })
  }),
)

/** Verification / suspension toggles used by the admin workers table. */
router.patch(
  '/workers/:id',
  asyncHandler(async (req, res) => {
    const patch = {}
    if ('verified' in req.body) patch.verified = Boolean(req.body.verified)
    if ('available' in req.body) patch.available = Boolean(req.body.available)
    const worker = await db.workers.updateById(req.params.id, patch)
    res.json({ success: true, worker })
  }),
)

export default router
