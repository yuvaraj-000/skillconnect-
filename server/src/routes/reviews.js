import { Router } from 'express'
import { db } from '../store/index.js'
import { asyncHandler, requireFields, notFound, badRequest } from '../middleware/error.js'

const router = Router()

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const filter = {}
    if (req.query.workerId) filter.workerId = req.query.workerId
    if (req.query.customerId) filter.customerId = req.query.customerId
    const reviews = await db.reviews.find(filter)
    res.json({ success: true, count: reviews.length, reviews })
  }),
)

/** POST /api/reviews — closes the loop after a completed job. */
router.post(
  '/',
  asyncHandler(async (req, res) => {
    requireFields(req.body, ['workerId', 'rating'])
    const rating = Number(req.body.rating)
    if (!(rating >= 1 && rating <= 5)) throw badRequest('Rating must be between 1 and 5 stars.')

    const worker = await db.workers.findById(req.body.workerId)
    if (!worker) throw notFound('Worker not found')

    const job = req.body.jobId ? await db.jobs.findById(req.body.jobId) : null
    if (job?.reviewId) throw badRequest('This job has already been reviewed.')

    const review = await db.reviews.create({
      jobId: req.body.jobId || '',
      jobTitle: job?.title || req.body.jobTitle || '',
      workerId: worker._id,
      customerId: req.body.customerId || '',
      customerName: req.body.customerName || 'SkillConnect customer',
      rating,
      comment: req.body.comment || '',
      categories: {
        professionalism: Number(req.body.categories?.professionalism) || rating,
        quality: Number(req.body.categories?.quality) || rating,
        punctuality: Number(req.body.categories?.punctuality) || rating,
        communication: Number(req.body.categories?.communication) || rating,
      },
    })

    // Roll the worker's aggregate rating forward.
    const ratingCount = (worker.ratingCount || 0) + 1
    const nextRating = ((worker.rating || 0) * (worker.ratingCount || 0) + rating) / ratingCount
    await db.workers.updateById(worker._id, {
      rating: Math.round(nextRating * 10) / 10,
      ratingCount,
      completedJobs: (worker.completedJobs || 0) + (job ? 1 : 0),
    })

    if (job) await db.jobs.updateById(job._id, { reviewId: review._id })

    await db.notifications.create({
      userId: worker._id,
      role: 'worker',
      type: 'review',
      title: `${review.customerName} rated you ${rating} star${rating > 1 ? 's' : ''}`,
      body: review.comment ? `"${review.comment.slice(0, 90)}"` : 'A new review was added to your profile.',
      jobId: review.jobId,
    })

    res.status(201).json({ success: true, review })
  }),
)

export default router
