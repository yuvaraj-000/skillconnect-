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
  { to: '/#narrative', label: 'How It Works' },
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
    <div className="flex min-h-screen flex-col bg-white/[0.035]">
      <motion.header
        initial={{ y: -80 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className={cn(
          'fixed inset-x-0 top-0 z-50 transition-all duration-700 ease-cinema',
          scrolled ? 'border-b border-white/[0.07] bg-void-950/70 backdrop-blur-2xl' : 'border-b border-transparent bg-transparent',
        )}
      >
        <nav
          className={cn(
            'sc-container flex items-center justify-between gap-4 transition-all duration-700 ease-cinema',
            scrolled ? 'h-[3.75rem]' : 'h-[var(--sc-nav-h)]',
          )}
          aria-label="Main"
        >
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
                      'relative px-3.5 py-2 text-[14px] font-medium transition-colors duration-300',
                      active ? 'text-white' : 'text-haze-400 hover:text-white',
                    )}
                  >
                    <span className="relative">{link.label}</span>
                    {active && (
                      <motion.span
                        layoutId="sc-public-nav"
                        className="absolute inset-x-3 -bottom-0.5 h-px bg-gradient-to-r from-transparent via-white to-transparent"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      />
                    )}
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
            className="rounded-xl p-2.5 text-haze-200 transition hover:bg-white/[0.07] lg:hidden"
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
              className="overflow-hidden border-t border-white/[0.08] bg-white/[0.035] lg:hidden"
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
                      className="block rounded-xl px-4 py-3 text-[15px] font-semibold text-haze-200 transition hover:bg-brand-500/14 hover:text-brand-300"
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

      {/* The landing hero renders full-bleed under the fixed header; every
          other page needs clearance for it. */}
      <main className={cn('flex-1', pathname !== '/' && 'pt-[var(--sc-nav-h)]')}>
        <Outlet />
      </main>

      <PublicFooter />
    </div>
  )
}

function PublicFooter() {
  return (
    <footer className="relative mt-auto overflow-hidden border-t border-white/[0.08] bg-white/[0.03]">
      <div className="sc-container grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <Logo size="lg" />
          <p className="mt-4 max-w-xs text-[14px] leading-relaxed text-haze-400">{TAGLINE}</p>
          <p className="mt-3 max-w-xs text-[13px] leading-relaxed text-haze-500">
            Built for every worker — including the ones on feature phones. Jobs reach them over SMS, not just apps.
          </p>
          <div className="mt-5 flex gap-2">
            {[Twitter, Instagram, Facebook, Linkedin].map((Icon, index) => (
              <a
                key={index}
                href="#"
                onClick={(event) => event.preventDefault()}
                className="grid h-9 w-9 place-items-center rounded-xl border border-white/[0.12] bg-white/[0.035] text-haze-400 transition hover:-translate-y-0.5 hover:border-brand-400/35 hover:text-brand-300 hover:shadow-glass"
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

      <div className="sc-container flex flex-col items-center justify-between gap-3 border-t border-white/[0.12]/70 py-6 text-center sm:flex-row sm:text-left">
        <p className="text-[13px] text-haze-500">© {new Date().getFullYear()} SkillConnect. Made for local trades.</p>
        <p className="text-[13px] text-haze-500">Chennai · Coimbatore · Madurai — and growing.</p>
      </div>
    </footer>
  )
}

function FooterColumn({ title, links }: { title: string; links: Array<{ label: string; to: string; hash?: string }> }) {
  return (
    <div>
      <h3 className="text-[13px] font-bold uppercase tracking-wide text-white">{title}</h3>
      <ul className="mt-4 space-y-2.5">
        {links.map((link) => (
          <li key={link.label}>
            <Link
              to={link.to as never}
              hash={link.hash}
              className="text-[14px] text-haze-400 transition-colors hover:text-brand-300"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

