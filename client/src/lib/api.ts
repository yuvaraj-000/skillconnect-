import axios, { AxiosError } from 'axios'

/**
 * One Axios instance for the whole product. Every service file imports this
 * rather than repeating the base URL, so pointing the app at a deployed API is
 * a single env-var change.
 */
export const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 12000,
  headers: { 'Content-Type': 'application/json' },
})

const TOKEN_KEY = 'skillconnect.token'

export const setAuthToken = (token: string | null) => {
  if (token) localStorage.setItem(TOKEN_KEY, token)
  else localStorage.removeItem(TOKEN_KEY)
}

// The structure real JWT auth will slot into — the server currently ignores it.
API.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export type ConnectionListener = (online: boolean) => void

const listeners = new Set<ConnectionListener>()
let lastKnownOnline: boolean | null = null

export const onConnectionChange = (listener: ConnectionListener) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function publishConnection(online: boolean) {
  if (lastKnownOnline === online) return
  lastKnownOnline = online
  listeners.forEach((listener) => listener(online))
}

/** True when the request never reached the server (offline, DNS, CORS, timeout). */
export const isNetworkError = (error: unknown): boolean => {
  const err = error as AxiosError
  return Boolean(err?.isAxiosError && !err.response)
}

export interface ApiFailure {
  message: string
  status?: number
  network: boolean
  details?: unknown
}

/**
 * Turns anything thrown by Axios into a message we are happy to show a
 * customer or a worker. Raw stack traces stay in the console only.
 */
export function toApiFailure(error: unknown): ApiFailure {
  const err = error as AxiosError<{ message?: string; details?: unknown }>

  if (isNetworkError(err)) {
    return {
      message: 'Unable to connect to the SkillConnect server.',
      network: true,
    }
  }

  const status = err?.response?.status
  const serverMessage = err?.response?.data?.message

  if (import.meta.env.DEV) console.error('[SkillConnect API]', status, err?.response?.data ?? err)

  if (status === 409) return { message: serverMessage || 'That record already exists.', status, network: false }
  if (status === 400) {
    return {
      message: serverMessage || 'Please check the details you entered and try again.',
      status,
      network: false,
      details: err?.response?.data?.details,
    }
  }
  if (status === 404) return { message: serverMessage || 'We could not find what you were looking for.', status, network: false }
  if (status && status >= 500) {
    return { message: 'The SkillConnect server ran into a problem. Please try again in a moment.', status, network: false }
  }

  return { message: serverMessage || 'Something went wrong. Please try again.', status, network: false }
}

API.interceptors.response.use(
  (response) => {
    publishConnection(true)
    return response
  },
  (error) => {
    if (isNetworkError(error)) publishConnection(false)
    else publishConnection(true)
    return Promise.reject(error)
  },
)

/**
 * Runs a live API call and falls back to a locally cached/simulated result when
 * — and only when — the server is unreachable. Real validation errors (400/409)
 * are re-thrown so the UI can show them properly.
 */
export async function withFallback<T>(request: () => Promise<T>, fallback: () => T | Promise<T>): Promise<T> {
  try {
    return await request()
  } catch (error) {
    if (isNetworkError(error)) {
      if (import.meta.env.DEV) console.warn('[SkillConnect] server offline — using local demo data')
      return fallback()
    }
    throw error
  }
}

export const pingServer = async (): Promise<boolean> => {
  try {
    await API.get('/health', { timeout: 4000 })
    return true
  } catch {
    return false
  }
}
