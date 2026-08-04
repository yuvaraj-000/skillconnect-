import { Router } from 'express'
import { db } from '../store/index.js'
import { asyncHandler, requireFields, badRequest } from '../middleware/error.js'

const router = Router()

/**
 * Mobile-first authentication.
 *
 * SkillConnect deliberately avoids email/password: a large share of workers are
 * on feature phones. Until an SMS gateway is wired up the OTP is generated
 * here and echoed back in the response so the flow is testable end to end.
 * Swap `issueToken` for a real JWT signer and delete `devOtp` to go live.
 */

const otpStore = new Map()
const OTP_TTL_MS = 5 * 60 * 1000

const normalise = (mobile) => String(mobile || '').replace(/\D/g, '').slice(-10)

const issueToken = (payload) =>
  Buffer.from(JSON.stringify({ ...payload, iat: Date.now() })).toString('base64url')

router.post(
  '/otp/request',
  asyncHandler(async (req, res) => {
    requireFields(req.body, ['mobile'])
    const mobile = normalise(req.body.mobile)
    if (mobile.length !== 10) throw badRequest('Please enter a valid 10 digit mobile number.')

    const code = process.env.DEV_OTP || String(Math.floor(100000 + Math.random() * 900000))
    otpStore.set(mobile, { code, expiresAt: Date.now() + OTP_TTL_MS })

    const [worker, customer] = await Promise.all([db.workers.findOne({ mobile }), db.customers.findOne({ mobile })])

    res.json({
      success: true,
      message: `OTP sent to +91 ${mobile}`,
      // Present only because no SMS provider is connected yet.
      devOtp: code,
      channel: worker?.phoneType === 'feature' ? 'sms' : 'sms',
      existing: { worker: Boolean(worker), customer: Boolean(customer) },
    })
  }),
)

router.post(
  '/otp/verify',
  asyncHandler(async (req, res) => {
    requireFields(req.body, ['mobile', 'otp'])
    const mobile = normalise(req.body.mobile)
    const record = otpStore.get(mobile)

    if (!record) throw badRequest('Please request an OTP first.')
    if (Date.now() > record.expiresAt) {
      otpStore.delete(mobile)
      throw badRequest('That OTP has expired. Please request a new one.')
    }
    if (String(req.body.otp).trim() !== record.code) throw badRequest('That OTP is not correct. Please try again.')

    otpStore.delete(mobile)

    const [worker, customer] = await Promise.all([db.workers.findOne({ mobile }), db.customers.findOne({ mobile })])

    res.json({
      success: true,
      token: issueToken({ mobile }),
      accounts: { worker: worker || null, customer: customer || null },
    })
  }),
)

/** Lets the client re-hydrate a session on reload. */
router.get(
  '/me',
  asyncHandler(async (req, res) => {
    const { role, id } = req.query
    if (!role || !id) throw badRequest('role and id are required.')
    const account = role === 'worker' ? await db.workers.findById(id) : await db.customers.findById(id)
    res.json({ success: true, account: account || null })
  }),
)

export default router
