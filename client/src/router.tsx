import {
  createRootRoute,
  createRoute,
  createRouter,
  lazyRouteComponent,
  Outlet,
  redirect,
  useRouterState,
} from '@tanstack/react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { getSession, homeFor, rememberRedirect } from '@/lib/authStore'
import { AppShell } from '@/components/layout/AppShell'
import { PublicLayout } from '@/components/layout/PublicLayout'
import { NotFoundPage } from '@/pages/shared/NotFoundPage'

/* public pages are part of the first paint, so they stay eager */
import { LandingPage } from '@/pages/public/LandingPage'
import { ServicesPage } from '@/pages/public/ServicesPage'
import { AboutPage } from '@/pages/public/AboutPage'
import { ContactPage } from '@/pages/public/ContactPage'
import { SignInPage } from '@/pages/public/SignInPage'
import type { Role } from '@/types'

/* ------------------------------- route guards ------------------------------- */

const requireAuth = ({ location }: { location: { href: string } }) => {
  const session = getSession()
  if (!session) {
    rememberRedirect(location.href)
    throw redirect({ to: '/signin' })
  }
  return { session }
}

/** Keeps customers out of worker screens, workers out of admin, and so on. */
const requireRole =
  (role: Role) =>
  ({ location }: { location: { href: string } }) => {
    const session = getSession()
    if (!session) {
      rememberRedirect(location.href)
      throw redirect({ to: '/signin' })
    }
    if (session.user.role !== role) {
      throw redirect({ to: homeFor(session.user.role) })
    }
    return { session }
  }

/* --------------------------------- root ----------------------------------- */

function RouteProgress() {
  const isLoading = useRouterState({ select: (state) => state.status === 'pending' })
  return (
    <AnimatePresence>
      {isLoading && (
        <motion.div
          className="fixed inset-x-0 top-0 z-[120] h-0.5 origin-left bg-brand-gradient"
          initial={{ scaleX: 0, opacity: 1 }}
          animate={{ scaleX: 0.85 }}
          exit={{ scaleX: 1, opacity: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        />
      )}
    </AnimatePresence>
  )
}

const rootRoute = createRootRoute({
  component: () => (
    <>
      <RouteProgress />
      <Outlet />
    </>
  ),
  notFoundComponent: NotFoundPage,
})

/* ------------------------------ public section ----------------------------- */

const publicLayoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: 'public',
  component: PublicLayout,
})

const landingRoute = createRoute({ getParentRoute: () => publicLayoutRoute, path: '/', component: LandingPage })
const servicesRoute = createRoute({ getParentRoute: () => publicLayoutRoute, path: '/services', component: ServicesPage })
const aboutRoute = createRoute({ getParentRoute: () => publicLayoutRoute, path: '/about', component: AboutPage })
const contactRoute = createRoute({ getParentRoute: () => publicLayoutRoute, path: '/contact', component: ContactPage })

const signInRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/signin',
  component: SignInPage,
  validateSearch: (search: Record<string, unknown>): { intent?: string; role?: 'worker' | 'customer' } => ({
    intent: typeof search.intent === 'string' ? search.intent : undefined,
    role: search.role === 'worker' || search.role === 'customer' ? search.role : undefined,
  }),
})

/* ----------------------------- customer section ---------------------------- */

const customerSectionRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/customer',
  component: lazyRouteComponent(() => import('@/pages/customer/CustomerSection'), 'CustomerSection'),
})

const customerRegisterRoute = createRoute({
  getParentRoute: () => customerSectionRoute,
  path: '/register',
  validateSearch: (search: Record<string, unknown>): { mobile?: string } => ({
    mobile: typeof search.mobile === 'string' ? search.mobile : undefined,
  }),
  component: lazyRouteComponent(() => import('@/pages/customer/CustomerRegisterPage'), 'CustomerRegisterPage'),
})

const customerDashboardRoute = createRoute({
  getParentRoute: () => customerSectionRoute,
  path: '/dashboard',
  beforeLoad: requireRole('customer'),
  component: lazyRouteComponent(() => import('@/pages/customer/CustomerDashboardPage'), 'CustomerDashboardPage'),
})

const customerFindWorkersRoute = createRoute({
  getParentRoute: () => customerSectionRoute,
  path: '/find-workers',
  beforeLoad: requireRole('customer'),
  validateSearch: (search: Record<string, unknown>): { profession?: string; jobId?: string } => ({
    profession: typeof search.profession === 'string' ? search.profession : undefined,
    jobId: typeof search.jobId === 'string' ? search.jobId : undefined,
  }),
  component: lazyRouteComponent(() => import('@/pages/customer/FindWorkersPage'), 'FindWorkersPage'),
})

const customerPostJobRoute = createRoute({
  getParentRoute: () => customerSectionRoute,
  path: '/post-job',
  beforeLoad: requireRole('customer'),
  validateSearch: (search: Record<string, unknown>): { profession?: string; workerId?: string } => ({
    profession: typeof search.profession === 'string' ? search.profession : undefined,
    workerId: typeof search.workerId === 'string' ? search.workerId : undefined,
  }),
  component: lazyRouteComponent(() => import('@/pages/customer/PostJobPage'), 'PostJobPage'),
})

const customerMatchingRoute = createRoute({
  getParentRoute: () => customerSectionRoute,
  path: '/matching',
  beforeLoad: requireRole('customer'),
  validateSearch: (search: Record<string, unknown>): { jobId?: string } => ({
    jobId: typeof search.jobId === 'string' ? search.jobId : undefined,
  }),
  component: lazyRouteComponent(() => import('@/pages/customer/MatchingPage'), 'MatchingPage'),
})

const customerBookingsRoute = createRoute({
  getParentRoute: () => customerSectionRoute,
  path: '/bookings',
  beforeLoad: requireRole('customer'),
  component: lazyRouteComponent(() => import('@/pages/customer/BookingsPage'), 'BookingsPage'),
})

const customerFavouritesRoute = createRoute({
  getParentRoute: () => customerSectionRoute,
  path: '/favourites',
  beforeLoad: requireRole('customer'),
  component: lazyRouteComponent(() => import('@/pages/customer/FavouritesPage'), 'FavouritesPage'),
})

const customerSettingsRoute = createRoute({
  getParentRoute: () => customerSectionRoute,
  path: '/settings',
  beforeLoad: requireRole('customer'),
  component: lazyRouteComponent(() => import('@/pages/customer/CustomerSettingsPage'), 'CustomerSettingsPage'),
})

const customerWorkerProfileRoute = createRoute({
  getParentRoute: () => customerSectionRoute,
  path: '/worker/$workerId',
  beforeLoad: requireRole('customer'),
  component: lazyRouteComponent(() => import('@/pages/customer/WorkerProfileViewPage'), 'WorkerProfileViewPage'),
})

/* ------------------------------ worker section ----------------------------- */

const workerSectionRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/worker',
  component: lazyRouteComponent(() => import('@/pages/worker/WorkerSection'), 'WorkerSection'),
})

const workerRegisterRoute = createRoute({
  getParentRoute: () => workerSectionRoute,
  path: '/register',
  validateSearch: (search: Record<string, unknown>): { mobile?: string } => ({
    mobile: typeof search.mobile === 'string' ? search.mobile : undefined,
  }),
  component: lazyRouteComponent(() => import('@/pages/worker/WorkerRegisterPage'), 'WorkerRegisterPage'),
})

const workerDashboardRoute = createRoute({
  getParentRoute: () => workerSectionRoute,
  path: '/dashboard',
  beforeLoad: requireRole('worker'),
  component: lazyRouteComponent(() => import('@/pages/worker/WorkerDashboardPage'), 'WorkerDashboardPage'),
})

const workerJobsRoute = createRoute({
  getParentRoute: () => workerSectionRoute,
  path: '/jobs',
  beforeLoad: requireRole('worker'),
  validateSearch: (search: Record<string, unknown>): { tab?: string } => ({
    tab: typeof search.tab === 'string' ? search.tab : undefined,
  }),
  component: lazyRouteComponent(() => import('@/pages/worker/WorkerJobsPage'), 'WorkerJobsPage'),
})

const workerCompletedRoute = createRoute({
  getParentRoute: () => workerSectionRoute,
  path: '/completed',
  beforeLoad: requireRole('worker'),
  component: lazyRouteComponent(() => import('@/pages/worker/WorkerCompletedPage'), 'WorkerCompletedPage'),
})

const workerProfileRoute = createRoute({
  getParentRoute: () => workerSectionRoute,
  path: '/profile',
  beforeLoad: requireRole('worker'),
  component: lazyRouteComponent(() => import('@/pages/worker/WorkerProfilePage'), 'WorkerProfilePage'),
})

const workerReviewsRoute = createRoute({
  getParentRoute: () => workerSectionRoute,
  path: '/reviews',
  beforeLoad: requireRole('worker'),
  component: lazyRouteComponent(() => import('@/pages/worker/WorkerReviewsPage'), 'WorkerReviewsPage'),
})

const workerSettingsRoute = createRoute({
  getParentRoute: () => workerSectionRoute,
  path: '/settings',
  beforeLoad: requireRole('worker'),
  component: lazyRouteComponent(() => import('@/pages/worker/WorkerSettingsPage'), 'WorkerSettingsPage'),
})

/* ------------------------------- admin section ----------------------------- */

const adminSectionRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin',
  beforeLoad: requireRole('admin'),
  component: () => <AppShell role="admin" />,
})

const adminDashboardRoute = createRoute({
  getParentRoute: () => adminSectionRoute,
  path: '/',
  component: lazyRouteComponent(() => import('@/pages/admin/AdminDashboardPage'), 'AdminDashboardPage'),
})
const adminWorkersRoute = createRoute({
  getParentRoute: () => adminSectionRoute,
  path: '/workers',
  component: lazyRouteComponent(() => import('@/pages/admin/AdminWorkersPage'), 'AdminWorkersPage'),
})
const adminCustomersRoute = createRoute({
  getParentRoute: () => adminSectionRoute,
  path: '/customers',
  component: lazyRouteComponent(() => import('@/pages/admin/AdminCustomersPage'), 'AdminCustomersPage'),
})
const adminJobsRoute = createRoute({
  getParentRoute: () => adminSectionRoute,
  path: '/jobs',
  component: lazyRouteComponent(() => import('@/pages/admin/AdminJobsPage'), 'AdminJobsPage'),
})
const adminRatingsRoute = createRoute({
  getParentRoute: () => adminSectionRoute,
  path: '/ratings',
  component: lazyRouteComponent(() => import('@/pages/admin/AdminRatingsPage'), 'AdminRatingsPage'),
})
const adminReportsRoute = createRoute({
  getParentRoute: () => adminSectionRoute,
  path: '/reports',
  component: lazyRouteComponent(() => import('@/pages/admin/AdminReportsPage'), 'AdminReportsPage'),
})
const adminAnalyticsRoute = createRoute({
  getParentRoute: () => adminSectionRoute,
  path: '/analytics',
  component: lazyRouteComponent(() => import('@/pages/admin/AdminAnalyticsPage'), 'AdminAnalyticsPage'),
})
const adminSettingsRoute = createRoute({
  getParentRoute: () => adminSectionRoute,
  path: '/settings',
  component: lazyRouteComponent(() => import('@/pages/admin/AdminSettingsPage'), 'AdminSettingsPage'),
})

/* ------------------------------ shared section ----------------------------- */

function RoleShell() {
  const role = getSession()?.user.role ?? 'customer'
  return <AppShell role={role} />
}

const sharedSectionRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: 'shared',
  beforeLoad: requireAuth,
  component: RoleShell,
})

const jobDetailRoute = createRoute({
  getParentRoute: () => sharedSectionRoute,
  path: '/jobs/$jobId',
  component: lazyRouteComponent(() => import('@/pages/shared/JobDetailsPage'), 'JobDetailsPage'),
})

const notificationsRoute = createRoute({
  getParentRoute: () => sharedSectionRoute,
  path: '/notifications',
  component: lazyRouteComponent(() => import('@/pages/shared/NotificationsPage'), 'NotificationsPage'),
})

/* -------------------------------- route tree ------------------------------- */

const routeTree = rootRoute.addChildren([
  publicLayoutRoute.addChildren([landingRoute, servicesRoute, aboutRoute, contactRoute]),
  signInRoute,
  customerSectionRoute.addChildren([
    customerRegisterRoute,
    customerDashboardRoute,
    customerFindWorkersRoute,
    customerPostJobRoute,
    customerMatchingRoute,
    customerBookingsRoute,
    customerFavouritesRoute,
    customerSettingsRoute,
    customerWorkerProfileRoute,
  ]),
  workerSectionRoute.addChildren([
    workerRegisterRoute,
    workerDashboardRoute,
    workerJobsRoute,
    workerCompletedRoute,
    workerProfileRoute,
    workerReviewsRoute,
    workerSettingsRoute,
  ]),
  adminSectionRoute.addChildren([
    adminDashboardRoute,
    adminWorkersRoute,
    adminCustomersRoute,
    adminJobsRoute,
    adminRatingsRoute,
    adminReportsRoute,
    adminAnalyticsRoute,
    adminSettingsRoute,
  ]),
  sharedSectionRoute.addChildren([jobDetailRoute, notificationsRoute]),
])

export const router = createRouter({
  routeTree,
  defaultPreload: 'intent',
  defaultPreloadStaleTime: 0,
  scrollRestoration: true,
  defaultNotFoundComponent: NotFoundPage,
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
