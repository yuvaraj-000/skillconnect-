import { API, withFallback } from '@/lib/api'
import { local } from '@/lib/localDb'
import { normaliseMobile } from '@/lib/utils'
import type { Customer, Worker } from '@/types'

/**
 * Mobile-number authentication.
 *
 * Many SkillConnect workers use feature phones, so OTP over SMS is the primary
 * login rather than email + password. While no SMS gateway is connected the API
 * echoes the generated code back, and when the API is unreachable the client
 * simulates the same contract locally so the journey never dead-ends.
 */

const OFFLINE_OTP = '123456'
const OFFLINE_KEY = 'skillconnect.offlineOtp'

export interface OtpRequestResult {
  message: string
  devOtp?: string
  simulated: boolean
  existing: { worker: boolean; customer: boolean }
}

export interface OtpVerifyResult {
  token: string
  accounts: { worker: Worker | null; customer: Customer | null }
  simulated: boolean
}

export async function requestOtp(mobileInput: string): Promise<OtpRequestResult> {
  const mobile = normaliseMobile(mobileInput)

  return withFallback<OtpRequestResult>(
    async () => {
      const { data } = await API.post<{ message: string; devOtp?: string; existing: { worker: boolean; customer: boolean } }>(
        '/auth/otp/request',
        { mobile },
      )
      return {
        message: data.message,
        devOtp: data.devOtp,
        simulated: false,
        existing: data.existing ?? { worker: false, customer: false },
      }
    },
    () => {
      sessionStorage.setItem(OFFLINE_KEY, OFFLINE_OTP)
      return {
        message: `OTP sent to +91 ${mobile}`,
        devOtp: OFFLINE_OTP,
        simulated: true,
        existing: {
          worker: Boolean(local.findWorkerByMobile(mobile)),
          customer: Boolean(local.findCustomerByMobile(mobile)),
        },
      }
    },
  )
}

export async function verifyOtp(mobileInput: string, otp: string): Promise<OtpVerifyResult> {
  const mobile = normaliseMobile(mobileInput)

  return withFallback<OtpVerifyResult>(
    async () => {
      const { data } = await API.post<{ token: string; accounts: { worker: Worker | null; customer: Customer | null } }>(
        '/auth/otp/verify',
        { mobile, otp },
      )
      return { token: data.token, accounts: data.accounts, simulated: false }
    },
    () => {
      const expected = sessionStorage.getItem(OFFLINE_KEY) ?? OFFLINE_OTP
      if (otp.trim() !== expected) throw new Error('That OTP is not correct. Please try again.')
      sessionStorage.removeItem(OFFLINE_KEY)
      return {
        token: btoa(JSON.stringify({ mobile, offline: true, iat: Date.now() })),
        accounts: {
          worker: local.findWorkerByMobile(mobile) ?? null,
          customer: local.findCustomerByMobile(mobile) ?? null,
        },
        simulated: true,
      }
    },
  )
}

export interface CustomerRegistrationInput {
  name: string
  mobile: string
  location: string
  photo?: string
}

/** POST /api/customers/register */
export async function registerCustomer(input: CustomerRegistrationInput): Promise<Customer> {
  const payload = { ...input, mobile: normaliseMobile(input.mobile) }

  return withFallback(
    async () => {
      const { data } = await API.post<{ customer: Customer }>('/customers/register', payload)
      return data.customer
    },
    () => local.createCustomer({ ...payload, favourites: [] }),
  )
}

export async function getCustomer(id: string): Promise<Customer | null> {
  return withFallback(
    async () => {
      const { data } = await API.get<{ customer: Customer }>(`/customers/${id}`)
      return data.customer
    },
    () => local.getCustomer(id) ?? null,
  )
}

export async function updateCustomer(id: string, patch: Partial<Customer>): Promise<Customer | undefined> {
  return withFallback(
    async () => {
      const { data } = await API.patch<{ customer: Customer }>(`/customers/${id}`, patch)
      local.updateCustomer(id, patch)
      return data.customer
    },
    () => local.updateCustomer(id, patch),
  )
}

export async function toggleFavourite(customerId: string, workerId: string, action: 'add' | 'remove'): Promise<Customer | undefined> {
  return withFallback(
    async () => {
      const { data } = await API.post<{ customer: Customer }>(`/customers/${customerId}/favourites`, { workerId, action })
      local.updateCustomer(customerId, { favourites: data.customer.favourites })
      return data.customer
    },
    () => {
      const customer = local.getCustomer(customerId)
      if (!customer) return undefined
      const favourites = new Set(customer.favourites ?? [])
      if (action === 'remove') favourites.delete(workerId)
      else favourites.add(workerId)
      return local.updateCustomer(customerId, { favourites: [...favourites] })
    },
  )
}

export async function getAllCustomers(): Promise<Customer[]> {
  return withFallback(
    async () => {
      const { data } = await API.get<{ customers: Customer[] }>('/customers')
      return data.customers
    },
    () => local.listCustomers(),
  )
}
