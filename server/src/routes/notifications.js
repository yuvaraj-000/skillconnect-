import { Router } from 'express'
import { db } from '../store/index.js'
import { asyncHandler, notFound } from '../middleware/error.js'

const router = Router()

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const filter = {}
    if (req.query.userId) filter.userId = req.query.userId
    if (req.query.role) filter.role = req.query.role
    if (req.query.unread === 'true') filter.read = false

    const notifications = await db.notifications.find(filter)
    const unread = notifications.filter((n) => !n.read).length
    res.json({ success: true, count: notifications.length, unread, notifications })
  }),
)

router.patch(
  '/:id/read',
  asyncHandler(async (req, res) => {
    const notification = await db.notifications.updateById(req.params.id, { read: req.body?.read !== false })
    if (!notification) throw notFound('Notification not found')
    res.json({ success: true, notification })
  }),
)

router.post(
  '/read-all',
  asyncHandler(async (req, res) => {
    const filter = {}
    if (req.body?.userId) filter.userId = req.body.userId
    const rows = await db.notifications.find({ ...filter, read: false })
    await Promise.all(rows.map((row) => db.notifications.updateById(row._id, { read: true })))
    res.json({ success: true, updated: rows.length })
  }),
)

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const removed = await db.notifications.deleteById(req.params.id)
    if (!removed) throw notFound('Notification not found')
    res.json({ success: true })
  }),
)

export default router
