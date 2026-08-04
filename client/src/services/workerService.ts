import { API, withFallback } from '@/lib/api'
import { cacheCollection, local } from '@/lib/localDb'
import type { ExperienceBand, PhoneType, Profession, Review, Worker } from '@/types'

export interface WorkerFilters {
  profession?: Profession | 'all'
  q?: string
  location?: string
  available?: boolean
  language?: string
  verified?: boolean
}

export interface WorkerRegistrationInput {
  name: string
  mobile: string
  gender: 'male' | 'female' | 'other'
  profession: Profession
  experience: ExperienceBand
  languages: string[]
  phoneType: PhoneType
  location: string
  about?: string
  skills?: string[]
  hourlyRate?: number
}

/** GET /api/workers */
export async function getWorkers(filters: WorkerFilters = {}): Promise<Worker[]> {
  return withFallback(
    async () => {
      const params: Record<string, string> = {}
      if (filters.profession && filters.profession !== 'all') params.profession = filters.profession
      if (filters.q) params.q = filters.q
      if (filters.location) params.location = filters.location
      if (filters.available) params.available = 'true'
      if (filters.verified) params.verified = 'true'
      if (filters.language) params.language = filters.language

      const { data } = await API.get<{ workers: Worker[] }>('/workers', { params })
      // Only cache unfiltered reads so the offline copy stays complete.
      if (!Object.keys(params).length) cacheCollection('workers', data.workers)
      return data.workers
    },
    () => {
      let workers = local.listWorkers()
      if (filters.profession && filters.profession !== 'all') {
        workers = workers.filter((worker) => worker.profession === filters.profession)
      }
      if (filters.available) workers = workers.filter((worker) => worker.available)
      if (filters.verified) workers = workers.filter((worker) => worker.verified)
      if (filters.language) workers = workers.filter((worker) => worker.languages.includes(filters.language!))
      if (filters.q) {
        const needle = filters.q.toLowerCase()
        workers = workers.filter((worker) =>
          [worker.name, worker.profession, worker.location, ...worker.skills].join(' ').toLowerCase().includes(needle),
        )
      }
      return workers
    },
  )
}

/** GET /api/workers/:id */
export async function getWorkerById(id: string): Promise<{ worker: Worker; reviews: Review[] } | null> {
  return withFallback(
    async () => {
      const { data } = await API.get<{ worker: Worker; reviews: Review[] }>(`/workers/${id}`)
      return { worker: data.worker, reviews: data.reviews ?? [] }
    },
    () => {
      const worker = local.getWorker(id)
      if (!worker) return null
      return { worker, reviews: local.listReviews().filter((review) => review.workerId === id) }
    },
  )
}

/** POST /api/workers/register */
export async function registerWorker(input: WorkerRegistrationInput): Promise<Worker> {
  return withFallback(
    async () => {
      const { data } = await API.post<{ worker: Worker }>('/workers/register', input)
      return data.worker
    },
    () =>
      local.createWorker({
        ...input,
        about: input.about ?? '',
        skills: input.skills ?? [],
        hourlyRate: input.hourlyRate ?? 300,
        rating: 0,
        ratingCount: 0,
        completedJobs: 0,
        available: true,
        verified: false,
      }),
  )
}

/** PATCH /api/workers/:id */
export async function updateWorker(id: string, patch: Partial<Worker>): Promise<Worker | undefined> {
  return withFallback(
    async () => {
      const { data } = await API.patch<{ worker: Worker }>(`/workers/${id}`, patch)
      local.updateWorker(id, patch)
      return data.worker
    },
    () => local.updateWorker(id, patch),
  )
}

/** Admin verification / suspension toggles. */
export async function adminUpdateWorker(id: string, patch: { verified?: boolean; available?: boolean }): Promise<Worker | undefined> {
  return withFallback(
    async () => {
      const { data } = await API.patch<{ worker: Worker }>(`/admin/workers/${id}`, patch)
      local.updateWorker(id, patch)
      return data.worker
    },
    () => local.updateWorker(id, patch),
  )
}
