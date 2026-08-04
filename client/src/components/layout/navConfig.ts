import {
  BarChart3,
  Bell,
  Briefcase,
  CalendarCheck,
  CheckCircle2,
  FileText,
  Heart,
  LayoutDashboard,
  PlusCircle,
  Search,
  Settings,
  Star,
  Users,
  UserCircle,
  UsersRound,
  type LucideIcon,
} from 'lucide-react'
import type { Role } from '@/types'

export interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  /** Shown in the mobile bottom bar (max 5 per role). */
  primary?: boolean
  badge?: 'notifications'
}

export const CUSTOMER_NAV: NavItem[] = [
  { to: '/customer/dashboard', label: 'Dashboard', icon: LayoutDashboard, primary: true },
  { to: '/customer/find-workers', label: 'Find Workers', icon: Search, primary: true },
  { to: '/customer/post-job', label: 'Post a Job', icon: PlusCircle, primary: true },
  { to: '/customer/bookings', label: 'My Bookings', icon: CalendarCheck, primary: true },
  { to: '/customer/favourites', label: 'Favourites', icon: Heart },
  { to: '/notifications', label: 'Notifications', icon: Bell, primary: true, badge: 'notifications' },
  { to: '/customer/settings', label: 'Settings', icon: Settings },
]

export const WORKER_NAV: NavItem[] = [
  { to: '/worker/dashboard', label: 'Dashboard', icon: LayoutDashboard, primary: true },
  { to: '/worker/jobs', label: 'My Jobs', icon: Briefcase, primary: true },
  { to: '/worker/completed', label: 'Completed', icon: CheckCircle2 },
  { to: '/worker/reviews', label: 'Reviews', icon: Star, primary: true },
  { to: '/worker/profile', label: 'Profile', icon: UserCircle, primary: true },
  { to: '/notifications', label: 'Job Alerts', icon: Bell, primary: true, badge: 'notifications' },
  { to: '/worker/settings', label: 'Settings', icon: Settings },
]

export const ADMIN_NAV: NavItem[] = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, primary: true },
  { to: '/admin/workers', label: 'Workers', icon: UsersRound, primary: true },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/jobs', label: 'Jobs', icon: Briefcase, primary: true },
  { to: '/admin/ratings', label: 'Ratings', icon: Star },
  { to: '/admin/reports', label: 'Reports', icon: FileText },
  { to: '/admin/analytics', label: 'Analytics', icon: BarChart3, primary: true },
  { to: '/admin/settings', label: 'Settings', icon: Settings, primary: true },
]

export const navForRole = (role: Role): NavItem[] => {
  if (role === 'worker') return WORKER_NAV
  if (role === 'admin') return ADMIN_NAV
  return CUSTOMER_NAV
}

export const roleLabel: Record<Role, string> = {
  customer: 'Customer',
  worker: 'Worker',
  admin: 'Administrator',
}
