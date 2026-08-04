import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { onConnectionChange, toApiFailure } from '@/lib/api'
import { getWorkers } from '@/services/workerService'
import { createJob, getJobs, hireWorker, rejectJob, updateJobStatus, type CreateJobInput } from '@/services/jobService'
import { createReview, getReviews, type CreateReviewInput } from '@/services/reviewService'
import { getNotifications, markAllNotificationsRead, markNotificationRead } from '@/services/notificationService'
import { getCustomer, toggleFavourite as toggleFavouriteApi } from '@/services/authService'
import { useAuth } from './AuthContext'
import { useToast } from './ToastContext'
import type { AppNotification, ConnectionState, Job, JobStatus, Review, Worker } from '@/types'

/**
 * One store for everything the signed-in journey touches.
 *
 * Pages read from here rather than fetching independently, which is what makes
 * SkillConnect behave like a single product: posting a job immediately shows up
 * in the worker's alerts, accepting it updates the customer's bookings, and a
 * review instantly moves the worker's rating.
 */

interface AppDataValue {
  workers: Worker[]
  jobs: Job[]
  reviews: Review[]
  notifications: AppNotification[]
  favourites: string[]
  loading: boolean
  refreshing: boolean
  error: string | null
  connection: ConnectionState
  unreadCount: number

  refresh: (options?: { silent?: boolean }) => Promise<void>
  postJob: (input: CreateJobInput) => Promise<{ job: Job; alertedWorkers: number }>
  hire: (jobId: string, worker: Worker) => Promise<Job | undefined>
  setJobStatus: (jobId: string, status: JobStatus, worker?: { workerId: string; workerName: string }) => Promise<Job | undefined>
  declineJob: (jobId: string) => Promise<void>
  submitReview: (input: CreateReviewInput) => Promise<Review>
  toggleFavourite: (workerId: string) => Promise<void>
  isFavourite: (workerId: string) => boolean
  readNotification: (id: string) => Promise<void>
  readAllNotifications: () => Promise<void>
  workerById: (id?: string) => Worker | undefined
  jobById: (id?: string) => Job | undefined
  reviewsForWorker: (id: string) => Review[]
}

const AppDataContext = createContext<AppDataValue | null>(null)

export function AppDataProvider({ children }: { children: ReactNode }) {
  const { user, isAuthenticated } = useAuth()
  const toast = useToast()

  const [workers, setWorkers] = useState<Worker[]>([])
  const [jobs, setJobs] = useState<Job[]>([])
  const [reviews, setReviews] = useState<Review[]>([])
  const [notifications, setNotifications] = useState<AppNotification[]>([])
  const [favourites, setFavourites] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [connection, setConnection] = useState<ConnectionState>('unknown')

  const loadedOnce = useRef(false)
  const userId = user?.id
  const userRole = user?.role

  useEffect(() => {
    const unsubscribe = onConnectionChange((online) => setConnection(online ? 'online' : 'offline'))
    return () => {
      unsubscribe()
    }
  }, [])

  const refresh = useCallback(
    async ({ silent = false }: { silent?: boolean } = {}) => {
      if (!silent && !loadedOnce.current) setLoading(true)
      if (silent || loadedOnce.current) setRefreshing(true)

      try {
        const [workerRows, jobRows, reviewRows, notificationRows] = await Promise.all([
          getWorkers(),
          getJobs(),
          getReviews(),
          userId ? getNotifications(userId) : Promise.resolve([]),
        ])

        setWorkers(workerRows)
        setJobs(jobRows)
        setReviews(reviewRows)
        setNotifications(notificationRows)
        setError(null)

        if (userId && userRole === 'customer') {
          const customer = await getCustomer(userId)
          setFavourites(customer?.favourites ?? [])
        }
      } catch (caught) {
        const failure = toApiFailure(caught)
        setError(failure.message)
      } finally {
        loadedOnce.current = true
        setLoading(false)
        setRefreshing(false)
      }
    },
    [userId, userRole],
  )

  useEffect(() => {
    void refresh()
  }, [refresh])

  /* ----------------------------- mutations ----------------------------- */

  const postJob = useCallback(
    async (input: CreateJobInput) => {
      const result = await createJob(input)
      setJobs((current) => [result.job, ...current.filter((job) => job._id !== result.job._id)])
      return result
    },
    [],
  )

  const applyJob = useCallback((job?: Job) => {
    if (!job) return
    setJobs((current) => current.map((row) => (row._id === job._id ? job : row)))
  }, [])

  const hire = useCallback(
    async (jobId: string, worker: Worker) => {
      const job = await hireWorker(jobId, worker, user?.name ?? 'A customer')
      applyJob(job)
      return job
    },
    [applyJob, user?.name],
  )

  const setJobStatus = useCallback(
    async (jobId: string, status: JobStatus, worker?: { workerId: string; workerName: string }) => {
      const job = await updateJobStatus(jobId, status, worker)
      applyJob(job)
      if (userId) setNotifications(await getNotifications(userId))
      return job
    },
    [applyJob, userId],
  )

  const declineJob = useCallback(
    async (jobId: string) => {
      if (!userId) return
      const job = await rejectJob(jobId, userId)
      applyJob(job)
    },
    [applyJob, userId],
  )

  const submitReview = useCallback(
    async (input: CreateReviewInput) => {
      const review = await createReview(input)
      setReviews((current) => [review, ...current])
      setWorkers((current) =>
        current.map((worker) => {
          if (worker._id !== input.workerId) return worker
          const ratingCount = worker.ratingCount + 1
          const rating = Math.round(((worker.rating * worker.ratingCount + input.rating) / ratingCount) * 10) / 10
          return { ...worker, rating, ratingCount, completedJobs: worker.completedJobs + 1 }
        }),
      )
      setJobs((current) => current.map((job) => (job._id === input.jobId ? { ...job, reviewId: review._id } : job)))
      return review
    },
    [],
  )

  const toggleFavourite = useCallback(
    async (workerId: string) => {
      if (!userId) return
      const isSaved = favourites.includes(workerId)
      const next = isSaved ? favourites.filter((id) => id !== workerId) : [...favourites, workerId]
      setFavourites(next) // optimistic

      try {
        await toggleFavouriteApi(userId, workerId, isSaved ? 'remove' : 'add')
        const worker = workers.find((row) => row._id === workerId)
        if (isSaved) toast.info('Removed from favourites', worker?.name)
        else toast.success('Added to favourites ⭐', worker ? `${worker.name} is saved to your list.` : undefined)
      } catch (caught) {
        setFavourites(favourites)
        toast.error(toApiFailure(caught).message)
      }
    },
    [favourites, toast, userId, workers],
  )

  const readNotification = useCallback(async (id: string) => {
    setNotifications((current) => current.map((row) => (row._id === id ? { ...row, read: true } : row)))
    await markNotificationRead(id)
  }, [])

  const readAllNotifications = useCallback(async () => {
    if (!userId) return
    setNotifications((current) => current.map((row) => ({ ...row, read: true })))
    await markAllNotificationsRead(userId)
  }, [userId])

  /* ----------------------------- selectors ----------------------------- */

  const workerById = useCallback((id?: string) => workers.find((worker) => worker._id === id), [workers])
  const jobById = useCallback((id?: string) => jobs.find((job) => job._id === id), [jobs])
  const reviewsForWorker = useCallback(
    (id: string) => reviews.filter((review) => review.workerId === id),
    [reviews],
  )
  const isFavourite = useCallback((workerId: string) => favourites.includes(workerId), [favourites])

  const unreadCount = useMemo(() => notifications.filter((row) => !row.read).length, [notifications])

  const value = useMemo<AppDataValue>(
    () => ({
      workers,
      jobs,
      reviews,
      notifications,
      favourites,
      loading,
      refreshing,
      error,
      connection,
      unreadCount,
      refresh,
      postJob,
      hire,
      setJobStatus,
      declineJob,
      submitReview,
      toggleFavourite,
      isFavourite,
      readNotification,
      readAllNotifications,
      workerById,
      jobById,
      reviewsForWorker,
    }),
    [
      workers,
      jobs,
      reviews,
      notifications,
      favourites,
      loading,
      refreshing,
      error,
      connection,
      unreadCount,
      refresh,
      postJob,
      hire,
      setJobStatus,
      declineJob,
      submitReview,
      toggleFavourite,
      isFavourite,
      readNotification,
      readAllNotifications,
      workerById,
      jobById,
      reviewsForWorker,
    ],
  )

  // Keep favourites in sync when a customer signs in after first load.
  useEffect(() => {
    if (!isAuthenticated) {
      setFavourites([])
      setNotifications([])
    }
  }, [isAuthenticated])

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>
}

export function useAppData(): AppDataValue {
  const context = useContext(AppDataContext)
  if (!context) throw new Error('useAppData must be used inside <AppDataProvider>')
  return context
}
