import { Router } from 'express'
import { db } from '../store/index.js'
import { asyncHandler, requireFields, conflict, notFound, badRequest } from '../middleware/error.js'

const router = Router()

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const customers = await db.customers.find({})
    res.json({ success: true, count: customers.length, customers })
  }),
)

router.post(
  '/register',
  asyncHandler(async (req, res) => {
    requireFields(req.body, ['name', 'mobile'])
    const mobile = String(req.body.mobile).replace(/\D/g, '')
    if (mobile.length < 10) throw badRequest('Please enter a valid 10 digit mobile number.')

    const existing = await db.customers.findOne({ mobile })
    if (existing) throw conflict('This mobile number already has a SkillConnect account.')

    const customer = await db.customers.create({
      name: String(req.body.name).trim(),
      mobile,
      location: req.body.location || '',
      photo: req.body.photo || '',
      favourites: [],
    })

    await db.notifications.create({
      userId: customer._id,
      role: 'customer',
      type: 'system',
      title: 'Welcome to SkillConnect 🎉',
      body: 'Post your first job and we will match you with verified workers nearby.',
    })

    res.status(201).json({ success: true, customer })
  }),
)

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const customer = await db.customers.findById(req.params.id)
    if (!customer) throw notFound('Customer not found')
    res.json({ success: true, customer })
  }),
)

router.patch(
  '/:id',
  asyncHandler(async (req, res) => {
    const allowed = ['name', 'location', 'photo', 'favourites']
    const patch = {}
    for (const key of allowed) if (key in req.body) patch[key] = req.body[key]
    const customer = await db.customers.updateById(req.params.id, patch)
    if (!customer) throw notFound('Customer not found')
    res.json({ success: true, customer })
  }),
)

/** POST /api/customers/:id/favourites  { workerId, action: 'add' | 'remove' } */
router.post(
  '/:id/favourites',
  asyncHandler(async (req, res) => {
    requireFields(req.body, ['workerId'])
    const customer = await db.customers.findById(req.params.id)
    if (!customer) throw notFound('Customer not found')

    const current = new Set(customer.favourites || [])
    if (req.body.action === 'remove') current.delete(req.body.workerId)
    else current.add(req.body.workerId)

    const updated = await db.customers.updateById(customer._id, { favourites: [...current] })
    res.json({ success: true, customer: updated })
  }),
)

export default router
