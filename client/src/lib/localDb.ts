import { seedData } from './seed'
import type { AppNotification, Customer, Job, Review, Worker } from '@/types'

/**
 * Local cache + offline fallback store.
 *
 * Two jobs:
 *  1. Mirror whatever the API last returned, so a reload is instant.
 *  2. Stand in for the API when it is unreachable, so the product still works
 *     instead of showing empty screens.
 */

const KEY = 'skillconnect.cache.v2'

export interface LocalDb {
  workers: Worker[]
  customers: Customer[]
  jobs: Job[]
  reviews: Review[]
  notifications: AppNotification[]
}

export type Collection = keyof LocalDb

const fresh = (): LocalDb => JSON.parse(JSON.stringify(seedData)) as LocalDb

let memoryDb: LocalDb | null = null

export function readDb(): LocalDb {
  if (memoryDb) return memoryDb
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<LocalDb>
      memoryDb = { ...fresh(), ...parsed }
      return memoryDb
    }
  } catch {
    // Corrupted or unavailable storage — start clean rather than crash.
  }
  memoryDb = fresh()
  persist()
  return memoryDb
}

function persist() {
  if (!memoryDb) return
  try {
    localStorage.setItem(KEY, JSON.stringify(memoryDb))
  } catch {
    // Private-mode / quota errors are non-fatal: the in-memory copy still works.
  }
}

export function writeDb(mutate: (db: LocalDb) => void): LocalDb {
  const db = readDb()
  mutate(db)
  persist()
  return db
}

/** Replace a collection with fresh server data. */
export function cacheCollection<K extends Collection>(name: K, rows: LocalDb[K]): void {
  writeDb((db) => {
    db[name] = rows
  })
}

export function resetDb(): void {
  memoryDb = fresh()
  persist()
}

export const localId = (prefix: string): string =>
  `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`

/* ------------------------------------------------------------------ *
 * Offline equivalents of the API operations.
 * ------------------------------------------------------------------ */

export const local = {
  listWorkers(): Worker[] {
    return [...readDb().workers].sort((a, b) => b.rating - a.rating)
  },

  getWorker(id: string): Worker | undefined {
    return readDb().workers.find((worker) => worker._id === id)
  },

  createWorker(input: Omit<Worker, '_id' | 'createdAt'>): Worker {
    const existing = readDb().workers.find((worker) => worker.mobile === input.mobile)
    if (existing) throw new Error('This mobile number is already registered on SkillConnect.')

    const worker: Worker = { ...input, _id: localId('w'), createdAt: new Date().toISOString() }
    writeDb((db) => {
      db.workers.unshift(worker)
      db.notifications.unshift({
        _id: localId('n'),
        userId: worker._id,
        role: 'worker',
        type: 'system',
        title: 'Welcome to SkillConnect 🎉',
        body: 'Your profile is live. Matching job alerts from customers near you will appear here.',
        read: false,
        createdAt: new Date().toISOString(),
      })
    })
    return worker
  },

  updateWorker(id: string, patch: Partial<Worker>): Worker | undefined {
    let updated: Worker | undefined
    writeDb((db) => {
      const index = db.workers.findIndex((worker) => worker._id === id)
      if (index >= 0) {
        db.workers[index] = { ...db.workers[index], ...patch }
        updated = db.workers[index]
      }
    })
    return updated
  },

  listCustomers(): Customer[] {
    return readDb().customers
  },

  getCustomer(id: string): Customer | undefined {
    return readDb().customers.find((customer) => customer._id === id)
  },

  findCustomerByMobile(mobile: string): Customer | undefined {
    return readDb().customers.find((customer) => customer.mobile === mobile)
  },

  findWorkerByMobile(mobile: string): Worker | undefined {
    return readDb().workers.find((worker) => worker.mobile === mobile)
  },

  createCustomer(input: Omit<Customer, '_id' | 'createdAt'>): Customer {
    const existing = readDb().customers.find((customer) => customer.mobile === input.mobile)
    if (existing) throw new Error('This mobile number already has a SkillConnect account.')

    const customer: Customer = { ...input, _id: localId('c'), createdAt: new Date().toISOString() }
    writeDb((db) => {
      db.customers.unshift(customer)
    })
    return customer
  },

  updateCustomer(id: string, patch: Partial<Customer>): Customer | undefined {
    let updated: Customer | undefined
    writeDb((db) => {
      const index = db.customers.findIndex((customer) => customer._id === id)
      if (index >= 0) {
        db.customers[index] = { ...db.customers[index], ...patch }
        updated = db.customers[index]
      }
    })
    return updated
  },

  listJobs(): Job[] {
    return [...readDb().jobs].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
  },

  getJob(id: string): Job | undefined {
    return readDb().jobs.find((job) => job._id === id)
  },

  createJob(input: Omit<Job, '_id' | 'createdAt'>): Job {
    const job: Job = { ...input, _id: localId('j'), createdAt: new Date().toISOString() }
    writeDb((db) => {
      db.jobs.unshift(job)
      db.workers
        .filter((worker) => worker.profession === job.profession && worker.available)
        .forEach((worker) => {
          db.notifications.unshift({
            _id: localId('n'),
            userId: worker._id,
            role: 'worker',
            type: 'job_alert',
            title: `New ${job.profession.toLowerCase()} job near ${job.location.split(',')[0]}`,
            body: `${job.title} · ₹${job.budget || 0} · ${job.preferredDate}`,
            jobId: job._id,
            read: false,
            createdAt: new Date().toISOString(),
          })
        })
    })
    return job
  },

  updateJob(id: string, patch: Partial<Job>): Job | undefined {
    let updated: Job | undefined
    writeDb((db) => {
      const index = db.jobs.findIndex((job) => job._id === id)
      if (index >= 0) {
        db.jobs[index] = { ...db.jobs[index], ...patch }
        updated = db.jobs[index]
      }
    })
    return updated
  },

  listReviews(): Review[] {
    return readDb().reviews
  },

  createReview(input: Omit<Review, '_id' | 'createdAt'>): Review {
    const review: Review = { ...input, _id: localId('r'), createdAt: new Date().toISOString() }
    writeDb((db) => {
      db.reviews.unshift(review)
      const index = db.workers.findIndex((worker) => worker._id === review.workerId)
      if (index >= 0) {
        const worker = db.workers[index]
        const ratingCount = worker.ratingCount + 1
        const rating = Math.round(((worker.rating * worker.ratingCount + review.rating) / ratingCount) * 10) / 10
        db.workers[index] = { ...worker, rating, ratingCount, completedJobs: worker.completedJobs + 1 }
      }
      const jobIndex = db.jobs.findIndex((job) => job._id === review.jobId)
      if (jobIndex >= 0) db.jobs[jobIndex] = { ...db.jobs[jobIndex], reviewId: review._id }
    })
    return review
  },

  listNotifications(): AppNotification[] {
    return [...readDb().notifications].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
  },

  createNotification(input: Omit<AppNotification, '_id' | 'createdAt' | 'read'> & { read?: boolean }): AppNotification {
    const notification: AppNotification = {
      read: false,
      ...input,
      _id: localId('n'),
      createdAt: new Date().toISOString(),
    }
    writeDb((db) => {
      db.notifications.unshift(notification)
    })
    return notification
  },

  markNotification(id: string, read = true): void {
    writeDb((db) => {
      const index = db.notifications.findIndex((notification) => notification._id === id)
      if (index >= 0) db.notifications[index] = { ...db.notifications[index], read }
    })
  },

  markAllNotifications(userId: string): void {
    writeDb((db) => {
      db.notifications = db.notifications.map((notification) =>
        notification.userId === userId ? { ...notification, read: true } : notification,
      )
    })
  },
}
