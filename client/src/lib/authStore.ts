import { setAuthToken } from './api'
import type { Session, SessionUser } from '@/types'

/**
 * Session state lives outside React so TanStack Router `beforeLoad` guards can
 * read it synchronously, while components subscribe through useSyncExternalStore.
 */

const KEY = 'skillconnect.session'
const REDIRECT_KEY = 'skillconnect.redirect'

let current: Session | null = null
let hydrated = false

const listeners = new Set<() => void>()

function hydrate(): Session | null {
  if (hydrated) return current
  hydrated = true
  try {
    const raw = localStorage.getItem(KEY)
    current = raw ? (JSON.parse(raw) as Session) : null
    if (current?.token) setAuthToken(current.token)
  } catch {
    current = null
  }
  return current
}

export const getSession = (): Session | null => hydrate()

export const getUser = (): SessionUser | null => hydrate()?.user ?? null

export function setSession(session: Session | null): void {
  hydrated = true
  current = session
  try {
    if (session) localStorage.setItem(KEY, JSON.stringify(session))
    else localStorage.removeItem(KEY)
  } catch {
    // Storage may be unavailable; the in-memory session still works this visit.
  }
  setAuthToken(session?.token ?? null)
  listeners.forEach((listener) => listener())
}

export function patchUser(patch: Partial<SessionUser>): void {
  const session = hydrate()
  if (!session) return
  setSession({ ...session, user: { ...session.user, ...patch } })
}

export const clearSession = (): void => setSession(null)

export function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** Snapshot identity is stable between mutations — required by useSyncExternalStore. */
export const getSnapshot = (): Session | null => hydrate()

/* Remember where an unauthenticated visitor was heading. */
export const rememberRedirect = (path: string): void => {
  try {
    sessionStorage.setItem(REDIRECT_KEY, path)
  } catch {
    /* ignore */
  }
}

export function takeRedirect(): string | null {
  try {
    const value = sessionStorage.getItem(REDIRECT_KEY)
    if (value) sessionStorage.removeItem(REDIRECT_KEY)
    return value
  } catch {
    return null
  }
}

export const homeFor = (role?: string): string => {
  if (role === 'worker') return '/worker/dashboard'
  if (role === 'admin') return '/admin'
  return '/customer/dashboard'
}
