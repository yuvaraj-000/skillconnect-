import { API, withFallback } from '@/lib/api'
import { cacheCollection, local } from '@/lib/localDb'
import type { Job, JobStatus, Profession, Worker } from '@/types'

export interface JobFilters {
  profession?: Profession | 'all'
  status?: JobStatus | 'all'
  customerId?: string
  workerId?: string
}

export interface CreateJobInput {
  title: string
  profession: Profession
  description: string
  location: string
  budget?: number
  preferredDate: string
  preferredTime?: string
  imageUrl?: string
  customerId: string
  customerName: string
  customerMobile?: string
}

/** GET /api/jobs */
export async function getJobs(filters: JobFilters = {}): Promise<Job[]> {
  return withFallback(
    async () => {
      const params: Record<string, string> = {}
      if (filters.profession && filters.profession !== 'all') params.profession = filters.profession
      if (filters.status && filters.status !== 'all') params.status = filters.status
      if (filters.customerId) params.customerId = filters.customerId
      if (filters.workerId) params.workerId = filters.workerId

      const { data } = await API.get<{ jobs: Job[] }>('/jobs', { params })
      if (!Object.keys(params).length) cacheCollection('jobs', data.jobs)
      return data.jobs
    },
    () => {
      let jobs = local.listJobs()
      if (filters.profession && filters.profession !== 'all') jobs = jobs.filter((job) => job.profession === filters.profession)
      if (filters.status && filters.status !== 'all') jobs = jobs.filter((job) => job.status === filters.status)
      if (filters.customerId) jobs = jobs.filter((job) => job.customerId === filters.customerId)
      if (filters.workerId) jobs = jobs.filter((job) => job.workerId === filters.workerId)
      return jobs
    },
  )
}

/** GET /api/jobs/:id */
export async function getJobById(id: string): Promise<{ job: Job; worker: Worker | null } | null> {
  return withFallback(
    async () => {
      const { data } = await API.get<{ job: Job; worker: Worker | null }>(`/jobs/${id}`)
      return { job: data.job, worker: data.worker ?? null }
    },
    () => {
      const job = local.getJob(id)
      if (!job) return null
      return { job, worker: job.workerId ? local.getWorker(job.workerId) ?? null : null }
    },
  )
}

/** POST /api/jobs */
export async function createJob(input: CreateJobInput): Promise<{ job: Job; alertedWorkers: number }> {
  return withFallback(
    async () => {
      const { data } = await API.post<{ job: Job; alertedWorkers: number }>('/jobs', input)
      return { job: data.job, alertedWorkers: data.alertedWorkers ?? 0 }
    },
    () => {
      const job = local.createJob({
        ...input,
        budget: input.budget ?? 0,
        preferredTime: input.preferredTime ?? '',
        imageUrl: input.imageUrl ?? '',
        status: 'open',
        rejectedBy: [],
      })
      const alertedWorkers = local
        .listWorkers()
        .filter((worker) => worker.profession === job.profession && worker.available).length
      return { job, alertedWorkers }
    },
  )
}

/** PATCH /api/jobs/:id */
export async function updateJob(id: string, patch: Partial<Job>): Promise<Job | undefined> {
  return withFallback(
    async () => {
      const { data } = await API.patch<{ job: Job }>(`/jobs/${id}`, patch)
      local.updateJob(id, patch)
      return data.job
    },
    () => local.updateJob(id, patch),
  )
}

/** PATCH /api/jobs/:id/status — the single lifecycle entry point. */
export async function updateJobStatus(
  id: string,
  status: JobStatus,
  worker?: { workerId: string; workerName: string },
): Promise<Job | undefined> {
  const stamp = new Date().toISOString()
  const stampKey: Partial<Record<JobStatus, keyof Job>> = {
    accepted: 'acceptedAt',
    in_progress: 'startedAt',
    completed: 'completedAt',
    cancelled: 'cancelledAt',
  }

  return withFallback(
    async () => {
      const { data } = await API.patch<{ job: Job }>(`/jobs/${id}/status`, { status, ...worker })
      local.updateJob(id, data.job)
      return data.job
    },
    () => {
      const patch: Partial<Job> = { status, ...worker }
      const key = stampKey[status]
      if (key) Object.assign(patch, { [key]: stamp })
      const job = local.updateJob(id, patch)

      if (job?.customerId) {
        const messages: Partial<Record<JobStatus, { title: string; body: string }>> = {
          accepted: {
            title: `${job.workerName || 'A worker'} accepted your job`,
            body: `${job.title} is confirmed for ${job.preferredDate}.`,
          },
          in_progress: { title: `${job.workerName || 'Your worker'} has started the job`, body: `${job.title} is now in progress.` },
          completed: { title: 'Job completed — how did it go?', body: `Rate ${job.workerName || 'your worker'} for "${job.title}".` },
        }
        const message = messages[status]
        if (message) {
          local.createNotification({
            userId: job.customerId,
            role: 'customer',
            type: status === 'accepted' ? 'job_accepted' : status === 'completed' ? 'job_completed' : 'job_started',
            title: message.title,
            body: message.body,
            jobId: job._id,
            workerId: job.workerId,
          })
        }
      }
      return job
    },
  )
}

/** POST /api/jobs/:id/hire — customer picks a worker from the matching screen. */
export async function hireWorker(jobId: string, worker: Worker, customerName: string): Promise<Job | undefined> {
  return withFallback(
    async () => {
      const { data } = await API.post<{ job: Job }>(`/jobs/${jobId}/hire`, { workerId: worker._id })
      local.updateJob(jobId, data.job)
      return data.job
    },
    () => {
      const job = local.updateJob(jobId, { status: 'requested', workerId: worker._id, workerName: worker.name })
      if (job) {
        local.createNotification({
          userId: worker._id,
          role: 'worker',
          type: 'hire_request',
          title: `${customerName} wants to hire you`,
          body: `${job.title} · ${job.location}`,
          jobId: job._id,
        })
      }
      return job
    },
  )
}

/** POST /api/jobs/:id/reject — worker declines; job returns to the open pool. */
export async function rejectJob(jobId: string, workerId: string): Promise<Job | undefined> {
  return withFallback(
    async () => {
      const { data } = await API.post<{ job: Job }>(`/jobs/${jobId}/reject`, { workerId })
      local.updateJob(jobId, data.job)
      return data.job
    },
    () => {
      const job = local.getJob(jobId)
      if (!job) return undefined
      const rejectedBy = Array.from(new Set([...(job.rejectedBy ?? []), workerId]))
      const patch: Partial<Job> = { rejectedBy }
      if (job.workerId === workerId) {
        patch.status = 'open'
        patch.workerId = ''
        patch.workerName = ''
      }
      return local.updateJob(jobId, patch)
    },
  )
}
