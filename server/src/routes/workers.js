import { Router } from 'express'
import { db } from '../store/index.js'
import { asyncHandler, requireFields, conflict, notFound, badRequest } from '../middleware/error.js'

const router = Router()

const PROFESSIONS = ['Plumber', 'Electrician', 'Tailor', 'Carpenter', 'Painter', 'Mechanic']

/** GET /api/workers — list with optional filters used by discovery + matching. */
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { profession, q, location, available, language, verified } = req.query
    const filter = {}
    if (profession && profession !== 'all') filter.profession = profession
    if (available === 'true') filter.available = true
    if (verified === 'true') filter.verified = true
    if (language) filter.languages = language

    let workers = await db.workers.find(filter, { sort: { rating: -1 } })

    if (location) {
      const needle = String(location).toLowerCase().split(',')[0].trim()
      workers = workers.sort((a, b) => {
        const aHit = a.location?.toLowerCase().includes(needle) ? 0 : 1
        const bHit = b.location?.toLowerCase().includes(needle) ? 0 : 1
        return aHit - bHit
      })
    }

    if (q) {
      const needle = String(q).toLowerCase()
      workers = workers.filter((w) =>
        [w.name, w.profession, w.location, ...(w.skills || [])].join(' ').toLowerCase().includes(needle),
      )
    }

    res.json({ success: true, count: workers.length, workers })
  }),
)

/** POST /api/workers/register — worker onboarding. */
router.post(
  '/register',
  asyncHandler(async (req, res) => {
    requireFields(req.body, ['name', 'mobile', 'profession', 'experience'])

    const mobile = String(req.body.mobile).replace(/\D/g, '')
    if (mobile.length < 10) throw badRequest('Please enter a valid 10 digit mobile number.')

    const existing = await db.workers.findOne({ mobile })
    if (existing) throw conflict('This mobile number is already registered on SkillConnect.')

    const profession = PROFESSIONS.includes(req.body.profession) ? req.body.profession : 'Plumber'

    const worker = await db.workers.create({
      name: String(req.body.name).trim(),
      mobile,
      gender: req.body.gender || 'male',
      profession,
      experience: req.body.experience,
      languages: Array.isArray(req.body.languages)
        ? req.body.languages
        : String(req.body.language || 'Tamil')
            .split(',')
            .map((l) => l.trim())
            .filter(Boolean),
      phoneType: req.body.phoneType === 'feature' ? 'feature' : 'android',
      location: req.body.location || '',
      about: req.body.about || '',
      skills: Array.isArray(req.body.skills) ? req.body.skills : [],
      hourlyRate: Number(req.body.hourlyRate) || 300,
      available: req.body.available !== false,
      rating: 0,
      ratingCount: 0,
      completedJobs: 0,
      verified: false,
    })

    await db.notifications.create({
      userId: worker._id,
      role: 'worker',
      type: 'system',
      title: 'Welcome to SkillConnect 🎉',
      body: 'Your profile is live. Matching job alerts from customers near you will appear here.',
    })

    res.status(201).json({ success: true, worker })
  }),
)

/** GET /api/workers/:id */
router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const worker = await db.workers.findById(req.params.id)
    if (!worker) throw notFound('Worker not found')
    const reviews = await db.reviews.find({ workerId: worker._id })
    res.json({ success: true, worker, reviews })
  }),
)

/** PATCH /api/workers/:id — profile + availability updates. */
router.patch(
  '/:id',
  asyncHandler(async (req, res) => {
    const allowed = [
      'name',
      'location',
      'about',
      'skills',
      'languages',
      'phoneType',
      'available',
      'hourlyRate',
      'experience',
      'profession',
      'photo',
    ]
    const patch = {}
    for (const key of allowed) if (key in req.body) patch[key] = req.body[key]

    const worker = await db.workers.updateById(req.params.id, patch)
    if (!worker) throw notFound('Worker not found')
    res.json({ success: true, worker })
  }),
)

export default router
