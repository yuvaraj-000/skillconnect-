import mongoose from 'mongoose'

const { Schema, model } = mongoose

/**
 * Readable string ids are used everywhere instead of ObjectIds so that a
 * document looks identical whether it came from Mongo or from the in-memory
 * fallback store, and so seeded demo ids stay stable across restarts.
 */
export const makeId = (prefix) =>
  `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`

const base = { _id: { type: String }, createdAt: { type: String } }

const workerSchema = new Schema(
  {
    ...base,
    _id: { type: String, default: () => makeId('w') },
    name: { type: String, required: true, trim: true },
    mobile: { type: String, required: true, unique: true, trim: true },
    gender: { type: String, enum: ['male', 'female', 'other'], default: 'male' },
    profession: { type: String, required: true },
    experience: { type: String, required: true },
    languages: { type: [String], default: [] },
    phoneType: { type: String, enum: ['android', 'feature'], default: 'android' },
    location: { type: String, default: '' },
    about: { type: String, default: '' },
    skills: { type: [String], default: [] },
    hourlyRate: { type: Number, default: 300 },
    rating: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
    completedJobs: { type: Number, default: 0 },
    available: { type: Boolean, default: true },
    verified: { type: Boolean, default: false },
    photo: { type: String, default: '' },
    createdAt: { type: String, default: () => new Date().toISOString() },
  },
  { versionKey: false, _id: false },
)

const customerSchema = new Schema(
  {
    _id: { type: String, default: () => makeId('c') },
    name: { type: String, required: true, trim: true },
    mobile: { type: String, required: true, unique: true, trim: true },
    location: { type: String, default: '' },
    photo: { type: String, default: '' },
    favourites: { type: [String], default: [] },
    createdAt: { type: String, default: () => new Date().toISOString() },
  },
  { versionKey: false, _id: false },
)

const jobSchema = new Schema(
  {
    _id: { type: String, default: () => makeId('j') },
    title: { type: String, required: true, trim: true },
    profession: { type: String, required: true },
    description: { type: String, required: true },
    location: { type: String, required: true },
    budget: { type: Number, default: 0 },
    preferredDate: { type: String, required: true },
    preferredTime: { type: String, default: '' },
    imageUrl: { type: String, default: '' },
    status: {
      type: String,
      enum: ['open', 'requested', 'accepted', 'in_progress', 'completed', 'cancelled'],
      default: 'open',
    },
    customerId: { type: String, default: '' },
    customerName: { type: String, default: '' },
    customerMobile: { type: String, default: '' },
    workerId: { type: String, default: '' },
    workerName: { type: String, default: '' },
    rejectedBy: { type: [String], default: [] },
    reviewId: { type: String, default: '' },
    acceptedAt: { type: String, default: '' },
    startedAt: { type: String, default: '' },
    completedAt: { type: String, default: '' },
    cancelledAt: { type: String, default: '' },
    createdAt: { type: String, default: () => new Date().toISOString() },
  },
  { versionKey: false, _id: false },
)

const reviewSchema = new Schema(
  {
    _id: { type: String, default: () => makeId('r') },
    jobId: { type: String, default: '' },
    jobTitle: { type: String, default: '' },
    workerId: { type: String, required: true },
    customerId: { type: String, default: '' },
    customerName: { type: String, default: '' },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, default: '' },
    categories: {
      professionalism: { type: Number, default: 5 },
      quality: { type: Number, default: 5 },
      punctuality: { type: Number, default: 5 },
      communication: { type: Number, default: 5 },
    },
    createdAt: { type: String, default: () => new Date().toISOString() },
  },
  { versionKey: false, _id: false },
)

const notificationSchema = new Schema(
  {
    _id: { type: String, default: () => makeId('n') },
    userId: { type: String, default: '' },
    role: { type: String, default: 'customer' },
    type: { type: String, default: 'system' },
    title: { type: String, required: true },
    body: { type: String, default: '' },
    jobId: { type: String, default: '' },
    workerId: { type: String, default: '' },
    read: { type: Boolean, default: false },
    createdAt: { type: String, default: () => new Date().toISOString() },
  },
  { versionKey: false, _id: false },
)

export const Worker = model('Worker', workerSchema)
export const Customer = model('Customer', customerSchema)
export const Job = model('Job', jobSchema)
export const Review = model('Review', reviewSchema)
export const Notification = model('Notification', notificationSchema)

export const models = { workers: Worker, customers: Customer, jobs: Job, reviews: Review, notifications: Notification }
