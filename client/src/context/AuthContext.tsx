import { createContext, useCallback, useContext, useMemo, useSyncExternalStore, type ReactNode } from 'react'
import * as authStore from '@/lib/authStore'
import type { Customer, Role, Session, SessionUser, Worker } from '@/types'

interface AuthContextValue {
  session: Session | null
  user: SessionUser | null
  role: Role | null
  isAuthenticated: boolean
  signInAsWorker: (worker: Worker, token: string) => void
  signInAsCustomer: (customer: Customer, token: string) => void
  signInAsAdmin: (mobile: string) => void
  updateUser: (patch: Partial<SessionUser>) => void
  signOut: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const session = useSyncExternalStore(authStore.subscribe, authStore.getSnapshot, authStore.getSnapshot)

  const signInAsWorker = useCallback((worker: Worker, token: string) => {
    authStore.setSession({
      token,
      user: {
        id: worker._id,
        role: 'worker',
        name: worker.name,
        mobile: worker.mobile,
        location: worker.location,
        profession: worker.profession,
        phoneType: worker.phoneType,
        photo: worker.photo,
      },
    })
  }, [])

  const signInAsCustomer = useCallback((customer: Customer, token: string) => {
    authStore.setSession({
      token,
      user: {
        id: customer._id,
        role: 'customer',
        name: customer.name,
        mobile: customer.mobile,
        location: customer.location,
        photo: customer.photo,
      },
    })
  }, [])

  const signInAsAdmin = useCallback((mobile: string) => {
    authStore.setSession({
      token: btoa(JSON.stringify({ mobile, role: 'admin', iat: Date.now() })),
      user: { id: 'admin', role: 'admin', name: 'SkillConnect Admin', mobile },
    })
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user: session?.user ?? null,
      role: session?.user.role ?? null,
      isAuthenticated: Boolean(session),
      signInAsWorker,
      signInAsCustomer,
      signInAsAdmin,
      updateUser: authStore.patchUser,
      signOut: authStore.clearSession,
    }),
    [session, signInAsWorker, signInAsCustomer, signInAsAdmin],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>')
  return context
}
