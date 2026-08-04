export type Role = 'customer' | 'worker' | 'admin'

export type Profession = 'Plumber' | 'Electrician' | 'Tailor' | 'Carpenter' | 'Painter' | 'Mechanic'

export type ExperienceBand = '0-1 Years' | '1-3 Years' | '3-5 Years' | '5-10 Years' | '10+ Years'

export type Language = 'Tamil' | 'English' | 'Hindi' | 'Telugu' | 'Malayalam' | 'Kannada'

export type PhoneType = 'android' | 'feature'

export type JobStatus = 'open' | 'requested' | 'accepted' | 'in_progress' | 'completed' | 'cancelled'

export interface Worker {
  _id: string
  name: string
  mobile: string
  gender?: 'male' | 'female' | 'other'
  profession: Profession
  experience: ExperienceBand
  languages: string[]
  phoneType: PhoneType
  location: string
  about?: string
  skills: string[]
  hourlyRate?: number
  rating: number
  ratingCount: number
  completedJobs: number
  available: boolean
  verified: boolean
  photo?: string
  createdAt: string
}

export interface Customer {
  _id: string
  name: string
  mobile: string
  location: string
  photo?: string
  favourites: string[]
  createdAt: string
}

export interface Job {
  _id: string
  title: string
  profession: Profession
  description: string
  location: string
  budget: number
  preferredDate: string
  preferredTime?: string
  imageUrl?: string
  status: JobStatus
  customerId: string
  customerName: string
  customerMobile?: string
  workerId?: string
  workerName?: string
  rejectedBy: string[]
  reviewId?: string
  acceptedAt?: string
  startedAt?: string
  completedAt?: string
  cancelledAt?: string
  createdAt: string
}

export interface ReviewCategories {
  professionalism: number
  quality: number
  punctuality: number
  communication: number
}

export interface Review {
  _id: string
  jobId: string
  jobTitle?: string
  workerId: string
  customerId: string
  customerName: string
  rating: number
  comment: string
  categories: ReviewCategories
  createdAt: string
}

export type NotificationType =
  | 'job_alert'
  | 'hire_request'
  | 'job_accepted'
  | 'job_rejected'
  | 'job_started'
  | 'job_completed'
  | 'job_cancelled'
  | 'review'
  | 'reminder'
  | 'system'

export interface AppNotification {
  _id: string
  userId: string
  role: Role
  type: NotificationType
  title: string
  body: string
  jobId?: string
  workerId?: string
  read: boolean
  createdAt: string
}

/** The signed-in identity kept in the auth store. */
export interface SessionUser {
  id: string
  role: Role
  name: string
  mobile: string
  location?: string
  profession?: Profession
  phoneType?: PhoneType
  photo?: string
}

export interface Session {
  token: string
  user: SessionUser
}

export interface MatchResult {
  worker: Worker
  score: number
  distanceKm: number
  reasons: string[]
}

export type ConnectionState = 'unknown' | 'online' | 'offline'
