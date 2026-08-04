import { useEffect, useState } from 'react'
import { Link, Outlet, useRouterState } from '@tanstack/react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Facebook, Instagram, Linkedin, Menu, Twitter, X } from 'lucide-react'
import { Logo } from './Logo'
import { LinkButton } from '@/components/ui/Button'
import { useAuth } from '@/context/AuthContext'
import { homeFor } from '@/lib/authStore'
import { SERVICES, TAGLINE } from '@/lib/constants'
import { cn } from '@/lib/utils'

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/#how-it-works', label: 'How It Works' },
  { to: '/services', label: 'Services' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
]

export function PublicLayout() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const { isAuthenticated, user } = useAuth()
  const pathname = useRouterState({ select: (state) => state.location.pathname })

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => setMenuOpen(false), [pathname])

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [menuOpen])

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <motion.header
        initial={{ y: -80 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className={cn(
          'sticky top-0 z-50 transition-all duration-300',
          scrolled ? 'border-b border-ink-100 bg-white/85 shadow-soft backdrop-blur-xl' : 'bg-transparent',
        )}
      >
        <nav className="sc-container flex h-[var(--sc-nav-h)] items-center justify-between gap-4" aria-label="Main">
          <Logo />

          <ul className="hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((link) => {
              const active = link.to === pathname
              return (
                <li key={link.label}>
                  <Link
                    to={link.to.split('#')[0] as never}
                    hash={link.to.split('#')[1]}
                    className={cn(
                      'relative rounded-xl px-3.5 py-2 text-[14px] font-semibold transition-colors',
                      active ? 'text-brand-700' : 'text-ink-600 hover:text-ink-900',
                    )}
                  >
                    {active && (
                      <motion.span layoutId="sc-public-nav" className="absolute inset-0 rounded-xl bg-brand-50" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />
                    )}
                    <span className="relative">{link.label}</span>
                  </Link>
                </li>
              )
            })}
          </ul>

          <div className="hidden items-center gap-2 lg:flex">
            {isAuthenticated && user ? (
              <LinkButton to={homeFor(user.role)} size="sm" rightIcon={<ArrowRight className="h-4 w-4" />}>
                Go to dashboard
              </LinkButton>
            ) : (
              <>
                <LinkButton to="/signin" variant="ghost" size="sm">
                  Sign In
                </LinkButton>
                <LinkButton to="/signin" search={{ intent: 'start' }} size="sm">
                  Get Started
                </LinkButton>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            className="rounded-xl p-2.5 text-ink-700 transition hover:bg-ink-100 lg:hidden"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={menuOpen ? 'close' : 'open'}
                initial={{ rotate: -90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: 90, opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="block"
              >
                {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </motion.span>
            </AnimatePresence>
          </button>
        </nav>

        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden border-t border-ink-100 bg-white lg:hidden"
            >
              <ul className="sc-container space-y-1 py-4">
                {NAV_LINKS.map((link, index) => (
                  <motion.li
                    key={link.label}
                    initial={{ opacity: 0, x: -18 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 + 0.05 }}
                  >
                    <Link
                      to={link.to.split('#')[0] as never}
                      hash={link.to.split('#')[1]}
                      className="block rounded-xl px-4 py-3 text-[15px] font-semibold text-ink-700 transition hover:bg-brand-50 hover:text-brand-700"
                    >
                      {link.label}
                    </Link>
                  </motion.li>
                ))}
                <motion.li
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="grid grid-cols-2 gap-2 pt-3"
                >
                  {isAuthenticated && user ? (
                    <LinkButton to={homeFor(user.role)} fullWidth className="col-span-2">
                      Go to dashboard
                    </LinkButton>
                  ) : (
                    <>
                      <LinkButton to="/signin" variant="outline" fullWidth>
                        Sign In
                      </LinkButton>
                      <LinkButton to="/signin" search={{ intent: 'start' }} fullWidth>
                        Get Started
                      </LinkButton>
                    </>
                  )}
                </motion.li>
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>

      <main className="flex-1">
        <Outlet />
      </main>

      <PublicFooter />
    </div>
  )
}

function PublicFooter() {
  return (
    <footer className="relative mt-auto overflow-hidden border-t border-ink-100 bg-ink-50/60">
      <div className="sc-container grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <Logo size="lg" />
          <p className="mt-4 max-w-xs text-[14px] leading-relaxed text-ink-500">{TAGLINE}</p>
          <p className="mt-3 max-w-xs text-[13px] leading-relaxed text-ink-400">
            Built for every worker — including the ones on feature phones. Jobs reach them over SMS, not just apps.
          </p>
          <div className="mt-5 flex gap-2">
            {[Twitter, Instagram, Facebook, Linkedin].map((Icon, index) => (
              <a
                key={index}
                href="#"
                onClick={(event) => event.preventDefault()}
                className="grid h-9 w-9 place-items-center rounded-xl border border-ink-200 bg-white text-ink-500 transition hover:-translate-y-0.5 hover:border-brand-200 hover:text-brand-600 hover:shadow-soft"
                aria-label={`SkillConnect on social network ${index + 1}`}
              >
                <Icon className="h-4 w-4" aria-hidden />
              </a>
            ))}
          </div>
        </div>

        <FooterColumn
          title="Services"
          links={SERVICES.map((service) => ({ label: service.label, to: '/services', hash: service.slug }))}
        />
        <FooterColumn
          title="Company"
          links={[
            { label: 'About us', to: '/about' },
            { label: 'How it works', to: '/', hash: 'how-it-works' },
            { label: 'Contact', to: '/contact' },
            { label: 'Admin console', to: '/admin' },
          ]}
        />
        <FooterColumn
          title="Get started"
          links={[
            { label: 'Sign in', to: '/signin' },
            { label: 'Join as a worker', to: '/worker/register' },
            { label: 'Create customer account', to: '/customer/register' },
            { label: 'Browse workers', to: '/services' },
          ]}
        />
      </div>

      <div className="sc-container flex flex-col items-center justify-between gap-3 border-t border-ink-200/70 py-6 text-center sm:flex-row sm:text-left">
        <p className="text-[13px] text-ink-400">© {new Date().getFullYear()} SkillConnect. Made for local trades.</p>
        <p className="text-[13px] text-ink-400">Chennai · Coimbatore · Madurai — and growing.</p>
      </div>
    </footer>
  )
}

function FooterColumn({ title, links }: { title: string; links: Array<{ label: string; to: string; hash?: string }> }) {
  return (
    <div>
      <h3 className="text-[13px] font-bold uppercase tracking-wide text-ink-900">{title}</h3>
      <ul className="mt-4 space-y-2.5">
        {links.map((link) => (
          <li key={link.label}>
            <Link
              to={link.to as never}
              hash={link.hash}
              className="text-[14px] text-ink-500 transition-colors hover:text-brand-700"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

