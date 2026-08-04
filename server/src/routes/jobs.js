import { Router } from 'express'
import { db } from '../store/index.js'
import { asyncHandler, requireFields, notFound, badRequest } from '../middleware/error.js'

const router = Router()

const FLOW = {
  open: ['requested', 'accepted', 'cancelled'],
  requested: ['accepted', 'open', 'cancelled'],
  accepted: ['in_progress', 'cancelled'],
  in_progress: ['completed', 'cancelled'],
  completed: [],
  cancelled: [],
}

const money = (value) => (value ? `₹${Number(value).toLocaleString('en-IN')}` : 'Quote on visit')

/** Fan a freshly posted job out to every available worker in that trade. */
async function alertMatchingWorkers(job) {
  const candidates = await db.workers.find({ profession: job.profession, available: true })
  await Promise.all(
    candidates.map((worker) =>
      db.notifications.create({
        userId: worker._id,
        role: 'worker',
        type: 'job_alert',
        title: `New ${job.profession.toLowerCase()} job near ${job.location.split(',')[0]}`,
        body: `${job.title} · ${money(job.budget)} · ${job.preferredDate}${job.preferredTime ? ` ${job.preferredTime}` : ''}`,
        jobId: job._id,
      }),
    ),
  )
  return candidates.length
}

/** GET /api/jobs — the worker job board and the customer booking list share this. */
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { profession, status, customerId, workerId, location } = req.query
    const filter = {}
    if (profession && profession !== 'all') filter.profession = profession
    if (status && status !== 'all') filter.status = status
    if (customerId) filter.customerId = customerId
    if (workerId) filter.workerId = workerId
    if (location) filter.location = { $regex: String(location).split(',')[0].trim(), $options: 'i' }

    const jobs = await db.jobs.find(filter)
    res.json({ success: true, count: jobs.length, jobs })
  }),
)

/** POST /api/jobs — customer posts work. */
router.post(
  '/',
  asyncHandler(async (req, res) => {
    requireFields(req.body, ['title', 'profession', 'description', 'location', 'preferredDate'])

    const job = await db.jobs.create({
      title: String(req.body.title).trim(),
      profession: req.body.profession,
      description: String(req.body.description).trim(),
      location: String(req.body.location).trim(),
      budget: Number(req.body.budget) || 0,
      preferredDate: req.body.preferredDate,
      preferredTime: req.body.preferredTime || '',
      imageUrl: req.body.imageUrl || '',
      status: 'open',
      customerId: req.body.customerId || '',
      customerName: req.body.customerName || 'SkillConnect customer',
      customerMobile: req.body.customerMobile || '',
      rejectedBy: [],
    })

    const alerted = await alertMatchingWorkers(job)
    res.status(201).json({ success: true, job, alertedWorkers: alerted })
  }),
)

/** GET /api/jobs/:id */
router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const job = await db.jobs.findById(req.params.id)
    if (!job) throw notFound('Job not found')
    const worker = job.workerId ? await db.workers.findById(job.workerId) : null
    res.json({ success: true, job, worker })
  }),
)

/** PATCH /api/jobs/:id — edit an open job. */
router.patch(
  '/:id',
  asyncHandler(async (req, res) => {
    const allowed = ['title', 'description', 'location', 'budget', 'preferredDate', 'preferredTime', 'profession']
    const patch = {}
    for (const key of allowed) if (key in req.body) patch[key] = req.body[key]

    const job = await db.jobs.updateById(req.params.id, patch)
    if (!job) throw notFound('Job not found')
    res.json({ success: true, job })
  }),
)

/**
 * PATCH /api/jobs/:id/status — the single place job lifecycle changes happen.
 * Body: { status, workerId?, workerName?, actor? }
 */
router.patch(
  '/:id/status',
  asyncHandler(async (req, res) => {
    const { status, workerId, workerName } = req.body
    const job = await db.jobs.findById(req.params.id)
    if (!job) throw notFound('Job not found')
    if (!status) throw badRequest('A target status is required.')

    const allowedNext = FLOW[job.status] || []
    if (!allowedNext.includes(status)) {
      const from = job.status.replace('_', ' ')
      const article = /^[aeiou]/.test(from) ? 'An' : 'A'
      throw badRequest(`${article} ${from} job cannot move to ${status.replace('_', ' ')}.`)
    }

    const stamp = new Date().toISOString()
    const patch = { status }
    if (workerId) patch.workerId = workerId
    if (workerName) patch.workerName = workerName

    if (status === 'accepted') patch.acceptedAt = stamp
    if (status === 'in_progress') patch.startedAt = stamp
    if (status === 'completed') patch.completedAt = stamp
    if (status === 'cancelled') patch.cancelledAt = stamp

    const updated = await db.jobs.updateById(job._id, patch)

    const notifyCustomer = (type, title, body) =>
      job.customerId &&
      db.notifications.create({ userId: job.customerId, role: 'customer', type, title, body, jobId: job._id, workerId: updated.workerId })

    if (status === 'accepted') {
      await notifyCustomer(
        'job_accepted',
        `${updated.workerName || 'A worker'} accepted your job`,
        `${job.title} is confirmed for ${job.preferredDate}${job.preferredTime ? ` at ${job.preferredTime}` : ''}.`,
      )
    }
    if (status === 'in_progress') {
      await notifyCustomer('job_started', `${updated.workerName || 'Your worker'} has started the job`, `${job.title} is now in progress.`)
    }
    if (status === 'completed') {
      await notifyCustomer('job_completed', 'Job completed — how did it go?', `Rate ${updated.workerName || 'your worker'} for "${job.title}".`)
    }
    if (status === 'cancelled' && updated.workerId) {
      await db.notifications.create({
        userId: updated.workerId,
        role: 'worker',
        type: 'job_cancelled',
        title: 'A booking was cancelled',
        body: `${job.customerName} cancelled "${job.title}".`,
        jobId: job._id,
      })
    }

    res.json({ success: true, job: updated })
  }),
)

/** POST /api/jobs/:id/hire — customer picks a specific worker from matching. */
router.post(
  '/:id/hire',
  asyncHandler(async (req, res) => {
    requireFields(req.body, ['workerId'])
    const job = await db.jobs.findById(req.params.id)
    if (!job) throw notFound('Job not found')
    if (!['open', 'requested'].includes(job.status)) throw badRequest('This job already has a worker assigned.')

    const worker = await db.workers.findById(req.body.workerId)
    if (!worker) throw notFound('Worker not found')

    const updated = await db.jobs.updateById(job._id, {
      status: 'requested',
      workerId: worker._id,
      workerName: worker.name,
    })

    await db.notifications.create({
      userId: worker._id,
      role: 'worker',
      type: 'hire_request',
      title: `${job.customerName} wants to hire you`,
      body: `${job.title} · ${money(job.budget)} · ${job.location}`,
      jobId: job._id,
    })

    res.json({ success: true, job: updated })
  }),
)

/** POST /api/jobs/:id/reject — worker declines; the job stays open for others. */
router.post(
  '/:id/reject',
  asyncHandler(async (req, res) => {
    requireFields(req.body, ['workerId'])
    const job = await db.jobs.findById(req.params.id)
    if (!job) throw notFound('Job not found')

    const rejectedBy = Array.from(new Set([...(job.rejectedBy || []), req.body.workerId]))
    const patch = { rejectedBy }
    if (job.workerId === req.body.workerId) {
      patch.status = 'open'
      patch.workerId = ''
      patch.workerName = ''
      if (job.customerId) {
        await db.notifications.create({
          userId: job.customerId,
          role: 'customer',
          type: 'job_rejected',
          title: `${job.workerName} is unavailable`,
          body: `We are matching "${job.title}" with other workers near you.`,
          jobId: job._id,
        })
      }
    }

    const updated = await db.jobs.updateById(job._id, patch)
    res.json({ success: true, job: updated })
  }),
)

export default router
