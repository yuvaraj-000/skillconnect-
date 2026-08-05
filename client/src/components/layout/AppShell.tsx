import { useEffect, useState, type ReactNode } from 'react'
import { Link, Outlet, useNavigate, useRouterState } from '@tanstack/react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { Bell, ChevronRight, LogOut, Menu, RefreshCw, Search, X } from 'lucide-react'
import { Logo, LogoMark } from './Logo'
import { navForRole, roleLabel } from './navConfig'
import { Avatar } from '@/components/ui/Primitives'
import { Button } from '@/components/ui/Button'
import { OfflineBanner } from '@/components/ui/Feedback'
import { useAuth } from '@/context/AuthContext'
import { useAppData } from '@/context/AppDataContext'
import { useToast } from '@/context/ToastContext'
import { cn } from '@/lib/utils'
import type { Role } from '@/types'

export function AppShell({ role }: { role: Role }) {
  const { user, signOut } = useAuth()
  const { unreadCount, connection, refresh, refreshing } = useAppData()
  const toast = useToast()
  const navigate = useNavigate()
  const pathname = useRouterState({ select: (state) => state.location.pathname })

  const [drawerOpen, setDrawerOpen] = useState(false)
  const items = navForRole(role)
  const primaryItems = items.filter((item) => item.primary).slice(0, 5)

  useEffect(() => setDrawerOpen(false), [pathname])

  const isActive = (to: string) => (to === '/admin' ? pathname === '/admin' : pathname === to || pathname.startsWith(`${to}/`))

  const handleSignOut = () => {
    signOut()
    toast.success('Signed out', 'See you again soon.')
    void navigate({ to: '/' })
  }

  const activeItem = items.find((item) => isActive(item.to))

  return (
    <div className="sc-grain relative min-h-screen bg-void-950">
      {/* one ambient wash behind the whole workspace */}
      <div className="pointer-events-none fixed inset-0 z-0 bg-aurora opacity-[0.55]" aria-hidden />
      {/* ---------------------------- desktop sidebar ---------------------------- */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[264px] flex-col border-r border-white/[0.06] bg-void-900/60 backdrop-blur-2xl lg:flex">
        <div className="flex h-[var(--sc-nav-h)] items-center px-5">
          <Logo />
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-3" aria-label={`${roleLabel[role]} navigation`}>
          {items.map((item) => {
            const active = isActive(item.to)
            const Icon = item.icon
            return (
              <Link
                key={item.to}
                to={item.to as never}
                className={cn(
                  'group relative flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-[14px] font-medium transition-colors duration-300',
                  active ? 'text-white' : 'text-haze-400 hover:bg-white/[0.04] hover:text-white',
                )}
                aria-current={active ? 'page' : undefined}
              >
                {active && (
                  <motion.span
                    layoutId="sc-sidebar-active"
                    className="absolute inset-0 rounded-2xl border border-white/[0.10] bg-white/[0.06]"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  />
                )}
                <Icon className={cn('relative h-[18px] w-[18px] transition-transform group-hover:scale-110', active && 'text-brand-300')} aria-hidden />
                <span className="relative flex-1">{item.label}</span>
                {item.badge === 'notifications' && unreadCount > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="relative grid h-5 min-w-[20px] place-items-center rounded-full bg-brand-gradient px-1.5 text-[11px] font-bold text-white"
                  >
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </motion.span>
                )}
              </Link>
            )
          })}
        </nav>

        <div className="border-t border-white/[0.08] p-3">
          <div className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.03] p-3">
            <Avatar name={user?.name ?? 'SkillConnect'} src={user?.photo} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13.5px] font-bold text-white">{user?.name}</p>
              <p className="truncate text-[11.5px] text-haze-400">{roleLabel[role]}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            className="mt-2 flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-[14px] font-semibold text-haze-400 transition hover:bg-signal-alert/12 hover:text-signal-alert"
          >
            <LogOut className="h-[18px] w-[18px]" aria-hidden />
            Logout
          </button>
        </div>
      </aside>

      {/* ------------------------------ mobile drawer ----------------------------- */}
      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
              className="fixed inset-0 z-50 bg-void-900/40 backdrop-blur-sm lg:hidden"
              aria-hidden
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 340, damping: 34 }}
              className="fixed inset-y-0 left-0 z-50 flex w-[82%] max-w-[300px] flex-col bg-white/[0.035] shadow-2xl lg:hidden"
              aria-label="Menu"
            >
              <div className="flex h-[var(--sc-nav-h)] items-center justify-between px-4">
                <Logo />
                <button type="button" onClick={() => setDrawerOpen(false)} className="rounded-xl p-2 text-haze-400 hover:bg-white/[0.07]" aria-label="Close menu">
                  <X className="h-5 w-5" aria-hidden />
                </button>
              </div>

              <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
                {items.map((item, index) => {
                  const active = isActive(item.to)
                  const Icon = item.icon
                  return (
                    <motion.div key={item.to} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.04 }}>
                      <Link
                        to={item.to as never}
                        className={cn(
                          'flex items-center gap-3 rounded-2xl px-4 py-3 text-[15px] font-semibold',
                          active ? 'bg-brand-500/14 text-brand-300 ring-1 ring-brand-400/25' : 'text-haze-300',
                        )}
                      >
                        <Icon className="h-5 w-5" aria-hidden />
                        <span className="flex-1">{item.label}</span>
                        {item.badge === 'notifications' && unreadCount > 0 && (
                          <span className="grid h-5 min-w-[20px] place-items-center rounded-full bg-brand-gradient px-1.5 text-[11px] font-bold text-white">
                            {unreadCount > 9 ? '9+' : unreadCount}
                          </span>
                        )}
                        <ChevronRight className="h-4 w-4 text-haze-600" aria-hidden />
                      </Link>
                    </motion.div>
                  )
                })}
              </nav>

              <div className="border-t border-white/[0.08] p-3">
                <Button variant="outline" fullWidth onClick={handleSignOut} leftIcon={<LogOut className="h-4 w-4" />}>
                  Logout
                </Button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* --------------------------------- content -------------------------------- */}
      <div className="relative z-10 lg:pl-[264px]">
        <AnimatePresence>{connection === 'offline' && <OfflineBanner onRetry={() => void refresh({ silent: true })} retrying={refreshing} />}</AnimatePresence>

        <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-void-950/70 backdrop-blur-2xl">
          <div className="flex h-[var(--sc-nav-h)] items-center gap-3 px-4 sm:px-6">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="rounded-xl p-2 text-haze-200 transition hover:bg-white/[0.07] lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" aria-hidden />
            </button>

            <span className="lg:hidden">
              <LogoMark className="h-8 w-8" />
            </span>

            <h1 className="hidden text-lg font-bold text-white lg:block">{activeItem?.label ?? 'SkillConnect'}</h1>

            <div className="ml-auto flex items-center gap-1.5">
              {role === 'customer' && (
                <Link
                  to="/customer/find-workers"
                  className="hidden rounded-xl p-2.5 text-haze-400 transition hover:bg-white/[0.07] hover:text-white sm:block"
                  aria-label="Find workers"
                >
                  <Search className="h-[18px] w-[18px]" aria-hidden />
                </Link>
              )}

              <button
                type="button"
                onClick={() => void refresh({ silent: true })}
                className="hidden rounded-xl p-2.5 text-haze-400 transition hover:bg-white/[0.07] hover:text-white sm:block"
                aria-label="Refresh data"
              >
                <RefreshCw className={cn('h-[18px] w-[18px]', refreshing && 'animate-spin')} aria-hidden />
              </button>

              <Link to="/notifications" className="relative rounded-xl p-2.5 text-haze-400 transition hover:bg-white/[0.07] hover:text-white" aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`}>
                <Bell className="h-[18px] w-[18px]" aria-hidden />
                {unreadCount > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 18 }}
                    className="absolute right-1 top-1 grid h-4 min-w-[16px] place-items-center rounded-full bg-signal-alert px-1 text-[10px] font-bold text-white"
                  >
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </motion.span>
                )}
              </Link>

              <Link
                to={(role === 'worker' ? '/worker/profile' : role === 'admin' ? '/admin/settings' : '/customer/settings') as never}
                className="ml-1 flex items-center gap-2 rounded-2xl p-1 transition hover:bg-white/[0.07]"
                aria-label="Your account"
              >
                <Avatar name={user?.name ?? 'SkillConnect'} src={user?.photo} size="sm" />
              </Link>
            </div>
          </div>
        </header>

        <main className="min-h-[calc(100vh-var(--sc-nav-h))] px-4 pb-28 pt-5 sm:px-6 lg:pb-12 lg:pt-7">
          <div className="mx-auto w-full max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>

      {/* ------------------------------ bottom nav ------------------------------- */}
      <nav
        className="sc-safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-white/[0.07] bg-void-950/85 pt-1 backdrop-blur-2xl lg:hidden"
        aria-label="Primary"
      >
        <ul className="grid grid-cols-5">
          {primaryItems.map((item) => {
            const active = isActive(item.to)
            const Icon = item.icon
            return (
              <li key={item.to}>
                <Link
                  to={item.to as never}
                  className={cn('relative flex flex-col items-center gap-1 px-1 py-2 text-[10.5px] font-semibold transition-colors', active ? 'text-brand-300' : 'text-haze-500')}
                  aria-current={active ? 'page' : undefined}
                >
                  {active && (
                    <motion.span layoutId="sc-bottom-nav" className="absolute -top-px h-0.5 w-10 rounded-full bg-brand-gradient" transition={{ type: 'spring', stiffness: 420, damping: 32 }} />
                  )}
                  <span className="relative">
                    <Icon className={cn('h-[21px] w-[21px] transition-transform', active && 'scale-110')} aria-hidden />
                    {item.badge === 'notifications' && unreadCount > 0 && (
                      <span className="absolute -right-1.5 -top-1 grid h-4 min-w-[16px] place-items-center rounded-full bg-signal-alert px-1 text-[9px] font-bold text-white">
                        {unreadCount > 9 ? '9+' : unreadCount}
                      </span>
                    )}
                  </span>
                  <span className="truncate">{item.label}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
    </div>
  )
}

/** Consistent page heading used by every in-app screen. */
export function PageHeader({
  title,
  subtitle,
  actions,
  className,
}: {
  title: ReactNode
  subtitle?: ReactNode
  actions?: ReactNode
  className?: string
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className={cn('mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between', className)}
    >
      <div className="min-w-0">
        <h1 className="text-[26px] font-semibold tracking-cinema text-white sm:text-[34px]">{title}</h1>
        {subtitle && <p className="mt-1 text-[14px] leading-relaxed text-haze-400">{subtitle}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </motion.div>
  )
}
