import { Outlet, useRouterState } from '@tanstack/react-router'
import { AppShell } from '@/components/layout/AppShell'

/** Routes under /customer that are reachable before signing in. */
const ONBOARDING_PATHS = ['/customer/register']

/**
 * Customer area chrome. Onboarding renders bare so a brand-new visitor never
 * sees a dashboard sidebar they cannot use yet; everything else gets the shell.
 */
export function CustomerSection() {
  const pathname = useRouterState({ select: (state) => state.location.pathname })

  if (ONBOARDING_PATHS.includes(pathname)) return <Outlet />
  return <AppShell role="customer" />
}

export default CustomerSection
