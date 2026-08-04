import { Outlet, useRouterState } from '@tanstack/react-router'
import { AppShell } from '@/components/layout/AppShell'

/** Routes under /worker reachable before a profile exists. */
const ONBOARDING_PATHS = ['/worker/register']

export function WorkerSection() {
  const pathname = useRouterState({ select: (state) => state.location.pathname })

  if (ONBOARDING_PATHS.includes(pathname)) return <Outlet />
  return <AppShell role="worker" />
}

export default WorkerSection
