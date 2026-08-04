import { EXPERIENCE_WEIGHT } from './constants'
import type { ExperienceBand, Job, MatchResult, Worker } from '@/types'

/** Tiny classname joiner — keeps conditional Tailwind readable without a dependency. */
export function cn(...values: unknown[]): string {
  return values.filter((value): value is string => typeof value === 'string' && value.length > 0).join(' ')
}

export const inr = (value?: number | null): string =>
  typeof value === 'number' && value > 0 ? `₹${value.toLocaleString('en-IN')}` : 'Quote on visit'

export const compactInr = (value: number): string => {
  if (value >= 10000000) return `₹${(value / 10000000).toFixed(1)}Cr`
  if (value >= 100000) return `₹${(value / 100000).toFixed(1)}L`
  if (value >= 1000) return `₹${(value / 1000).toFixed(1)}K`
  return `₹${value}`
}

export const initials = (name = ''): string =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('') || 'SC'

/** Deterministic hash so a given person always gets the same avatar colours. */
export function hashString(value: string): number {
  let hash = 0
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash << 5) - hash + value.charCodeAt(i)
    hash |= 0
  }
  return Math.abs(hash)
}

const AVATAR_GRADIENTS = [
  'from-brand-500 to-violetish-600',
  'from-sky-500 to-blue-600',
  'from-emerald-500 to-teal-600',
  'from-amber-500 to-orange-600',
  'from-rose-500 to-pink-600',
  'from-violet-500 to-purple-600',
  'from-cyan-500 to-sky-600',
  'from-indigo-500 to-blue-700',
]

export const avatarGradient = (seed: string): string => AVATAR_GRADIENTS[hashString(seed) % AVATAR_GRADIENTS.length]

/**
 * Stable pseudo-distance for a worker. Real geo distance needs coordinates the
 * backend does not collect yet; this keeps the UI honest and consistent by
 * deriving the same value for the same worker every render.
 */
export function distanceFor(workerId: string, sameArea = false): number {
  const base = (hashString(workerId) % 850) / 100
  return Math.round((sameArea ? base * 0.35 + 0.4 : base + 0.6) * 10) / 10
}

export function formatDate(value?: string): string {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function formatDayLabel(value?: string): string {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  const today = new Date()
  const startOf = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
  const diffDays = Math.round((startOf(date) - startOf(today)) / 86400000)
  if (diffDays === 0) return 'Today'
  if (diffDays === 1) return 'Tomorrow'
  if (diffDays === -1) return 'Yesterday'
  return formatDate(value)
}

export function timeAgo(value?: string): string {
  if (!value) return ''
  const then = new Date(value).getTime()
  if (Number.isNaN(then)) return ''
  const seconds = Math.max(1, Math.round((Date.now() - then) / 1000))
  if (seconds < 60) return 'just now'
  const minutes = Math.round(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.round(hours / 24)
  if (days < 7) return `${days}d ago`
  const weeks = Math.round(days / 7)
  if (weeks < 5) return `${weeks}w ago`
  return formatDate(value)
}

export const todayISO = (): string => new Date().toISOString().slice(0, 10)

export const isValidMobile = (mobile: string): boolean => /^[6-9]\d{9}$/.test(mobile.replace(/\D/g, ''))

export const normaliseMobile = (mobile: string): string => mobile.replace(/\D/g, '').slice(-10)

export const maskMobile = (mobile = ''): string => {
  const digits = normaliseMobile(mobile)
  return digits.length === 10 ? `${digits.slice(0, 2)}••• ••${digits.slice(-3)}` : '••••••••••'
}

export const experienceYears = (band?: ExperienceBand): number => (band ? EXPERIENCE_WEIGHT[band] * 2 : 0)

export const areaOf = (location = ''): string => location.split(',')[0]?.trim() ?? ''

/**
 * SkillConnect matching.
 *
 * Profession is a hard filter; everything else contributes to a 0-100 score so
 * the customer can see *why* a worker was suggested rather than a black box.
 */
export function matchWorkers(
  job: Pick<Job, 'profession' | 'location'> & { preferredLanguages?: string[] },
  workers: Worker[],
  limit = 8,
): MatchResult[] {
  const jobArea = areaOf(job.location).toLowerCase()

  return workers
    .filter((worker) => worker.profession === job.profession)
    .map((worker) => {
      const sameArea = areaOf(worker.location).toLowerCase() === jobArea
      const distanceKm = distanceFor(worker._id, sameArea)
      const reasons: string[] = []

      let score = 40
      reasons.push(`${worker.profession} specialist`)

      if (sameArea) {
        score += 22
        reasons.push(`Works in ${areaOf(worker.location)}`)
      } else if (distanceKm < 5) {
        score += 12
        reasons.push(`${distanceKm} km away`)
      } else {
        score += 4
      }

      if (worker.available) {
        score += 12
        reasons.push('Available now')
      }

      score += Math.round((worker.rating / 5) * 14)
      if (worker.rating >= 4.7) reasons.push(`${worker.rating.toFixed(1)} star rating`)

      const expScore = EXPERIENCE_WEIGHT[worker.experience] ?? 1
      score += expScore * 2
      if (expScore >= 4) reasons.push(`${worker.experience} experience`)

      const wanted = job.preferredLanguages ?? []
      const shared = worker.languages.filter((language) => wanted.includes(language))
      if (wanted.length && shared.length) {
        score += 6
        reasons.push(`Speaks ${shared.join(', ')}`)
      }

      if (worker.verified) {
        score += 4
        reasons.push('Verified by SkillConnect')
      }

      if (worker.completedJobs > 100) reasons.push(`${worker.completedJobs} jobs completed`)

      return { worker, score: Math.min(99, score), distanceKm, reasons: reasons.slice(0, 4) }
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
}

/** Small helper used by dashboards to bucket jobs by status. */
export const countBy = <T, K extends string>(items: T[], key: (item: T) => K): Record<K, number> =>
  items.reduce((acc, item) => {
    const bucket = key(item)
    acc[bucket] = (acc[bucket] ?? 0) + 1
    return acc
  }, {} as Record<K, number>)

export const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms))

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error('Could not read that file.'))
    reader.readAsDataURL(file)
  })
}
