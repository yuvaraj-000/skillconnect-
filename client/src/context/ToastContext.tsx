import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2, Info, TriangleAlert, X, XCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

export type ToastTone = 'success' | 'error' | 'info' | 'warning'

export interface Toast {
  id: string
  tone: ToastTone
  title: string
  description?: string
}

interface ToastContextValue {
  toasts: Toast[]
  push: (toast: Omit<Toast, 'id'>) => string
  success: (title: string, description?: string) => string
  error: (title: string, description?: string) => string
  info: (title: string, description?: string) => string
  warning: (title: string, description?: string) => string
  dismiss: (id: string) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

const TONE_STYLES: Record<ToastTone, { icon: typeof CheckCircle2; ring: string; iconClass: string; bar: string }> = {
  success: { icon: CheckCircle2, ring: 'border-signal-live/25', iconClass: 'text-signal-live bg-signal-live/12', bar: 'bg-signal-live' },
  error: { icon: XCircle, ring: 'border-signal-alert/25', iconClass: 'text-signal-alert bg-signal-alert/12', bar: 'bg-signal-alert' },
  warning: { icon: TriangleAlert, ring: 'border-signal-warn/25', iconClass: 'text-signal-warn bg-signal-warn/12', bar: 'bg-amber-500' },
  info: { icon: Info, ring: 'border-brand-400/25', iconClass: 'text-brand-300 bg-brand-500/14', bar: 'bg-brand-500' },
}

const DURATION = 4200

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const timers = useRef(new Map<string, number>())

  const dismiss = useCallback((id: string) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
    const timer = timers.current.get(id)
    if (timer) {
      window.clearTimeout(timer)
      timers.current.delete(id)
    }
  }, [])

  const push = useCallback(
    (toast: Omit<Toast, 'id'>) => {
      const id = `t_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`
      setToasts((current) => [...current.slice(-3), { ...toast, id }])
      timers.current.set(id, window.setTimeout(() => dismiss(id), DURATION))
      return id
    },
    [dismiss],
  )

  const value = useMemo<ToastContextValue>(
    () => ({
      toasts,
      push,
      dismiss,
      success: (title, description) => push({ tone: 'success', title, description }),
      error: (title, description) => push({ tone: 'error', title, description }),
      info: (title, description) => push({ tone: 'info', title, description }),
      warning: (title, description) => push({ tone: 'warning', title, description }),
    }),
    [toasts, push, dismiss],
  )

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastViewport toasts={toasts} onDismiss={dismiss} />
    </ToastContext.Provider>
  )
}

function ToastViewport({ toasts, onDismiss }: { toasts: Toast[]; onDismiss: (id: string) => void }) {
  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className="pointer-events-none fixed inset-x-0 top-3 z-[100] flex flex-col items-center gap-2 px-3 sm:inset-x-auto sm:right-5 sm:top-5 sm:items-end sm:px-0"
    >
      <AnimatePresence initial={false}>
        {toasts.map((toast) => {
          const meta = TONE_STYLES[toast.tone]
          const Icon = meta.icon
          return (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, y: -18, scale: 0.94, filter: 'blur(6px)' }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
              exit={{ opacity: 0, x: 24, scale: 0.95, transition: { duration: 0.18 } }}
              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              className={cn(
                'pointer-events-auto relative w-full max-w-sm overflow-hidden rounded-2xl border bg-void-900/85 p-3.5 pr-10 shadow-glass backdrop-blur',
                meta.ring,
              )}
              role="status"
            >
              <div className="flex gap-3">
                <span className={cn('grid h-9 w-9 shrink-0 place-items-center rounded-xl', meta.iconClass)}>
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <div className="min-w-0 flex-1 pt-0.5">
                  <p className="text-sm font-semibold leading-snug text-white">{toast.title}</p>
                  {toast.description && <p className="mt-0.5 text-[13px] leading-snug text-haze-400">{toast.description}</p>}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onDismiss(toast.id)}
                className="absolute right-2 top-2 rounded-lg p-1.5 text-haze-500 transition hover:bg-white/[0.07] hover:text-haze-200"
                aria-label="Dismiss notification"
              >
                <X className="h-4 w-4" aria-hidden />
              </button>

              <motion.span
                className={cn('absolute bottom-0 left-0 h-0.5', meta.bar)}
                initial={{ width: '100%' }}
                animate={{ width: '0%' }}
                transition={{ duration: DURATION / 1000, ease: 'linear' }}
              />
            </motion.div>
          )
        })}
      </AnimatePresence>
    </div>
  )
}

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext)
  if (!context) throw new Error('useToast must be used inside <ToastProvider>')
  return context
}
