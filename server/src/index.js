import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import morgan from 'morgan'

import { initStore, storeState } from './store/index.js'
import { errorHandler, notFoundHandler } from './middleware/error.js'

import authRoutes from './routes/auth.js'
import workerRoutes from './routes/workers.js'
import customerRoutes from './routes/customers.js'
import jobRoutes from './routes/jobs.js'
import reviewRoutes from './routes/reviews.js'
import notificationRoutes from './routes/notifications.js'
import adminRoutes from './routes/admin.js'

const app = express()
const PORT = Number(process.env.PORT) || 5000

const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173,http://localhost:4173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean)

app.use(
  cors({
    origin(origin, callback) {
      // Allow same-origin/tooling requests (curl, Postman) which send no Origin.
      if (!origin || allowedOrigins.includes(origin) || process.env.NODE_ENV !== 'production') {
        return callback(null, true)
      }
      return callback(new Error(`Origin ${origin} is not allowed by SkillConnect CORS policy`))
    },
    credentials: true,
  }),
)

app.use(express.json({ limit: '2mb' }))
app.use(morgan('dev'))

app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    service: 'skillconnect-api',
    storage: storeState.driver,
    uptime: Math.round(process.uptime()),
    time: new Date().toISOString(),
  })
})

app.use('/api/auth', authRoutes)
app.use('/api/workers', workerRoutes)
app.use('/api/customers', customerRoutes)
app.use('/api/jobs', jobRoutes)
app.use('/api/reviews', reviewRoutes)
app.use('/api/notifications', notificationRoutes)
app.use('/api/admin', adminRoutes)

app.use(notFoundHandler)
app.use(errorHandler)

const driver = await initStore({ uri: process.env.MONGODB_URI || '' })

app.listen(PORT, () => {
  console.log(`\n  SkillConnect API ready on http://localhost:${PORT}`)
  console.log(`  storage: ${driver}`)
  console.log(`  cors:    ${allowedOrigins.join(', ')}\n`)
})
