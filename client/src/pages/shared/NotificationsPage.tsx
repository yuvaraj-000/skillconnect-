import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { BellOff, BellRing, CheckCheck } from 'lucide-react'
import { PageHeader } from '@/components/layout/AppShell'
import { NotificationCard } from '@/components/cards/NotificationCard'
import { Button, LinkButton } from '@/components/ui/Button'
import { EmptyState, ErrorState } from '@/components/ui/Feedback'
import { FilterPills } from '@/components/ui/Primitives'
import { useAppData } from '@/context/AppDataContext'
import { useAuth } from '@/context/AuthContext'
import { timeAgo } from '@/lib/utils'
import type { AppNotification } from '@/types'

type FilterKey = 'all' | 'unread' | 'jobs' | 'reviews'

const MATCHES: Record<FilterKey, (notification: AppNotification) => boolean> = {
  all: () => true,
  unread: (notification) => !notification.read,
  jobs: (notification) => notification.type.startsWith('job') || notification.type === 'hire_request',
  reviews: (notification) => notification.type === 'review',
}

/** Groups notifications into Today / Earlier so long lists stay scannable. */
function groupByDay(rows: AppNotification[]) {
  const today: AppNotification[] = []
  const week: AppNotification[] = []
  const older: AppNotification[] = []
  const now = Date.now()

  rows.forEach((row) => {
    const age = now - new Date(row.createdAt).getTime()
    if (age < 86400000) today.push(row)
    else if (age < 7 * 86400000) week.push(row)
    else older.push(row)
  })

  return [
    { label: 'Today', rows: today },
    { label: 'This week', rows: week },
    { label: 'Earlier', rows: older },
  ].filter((group) => group.rows.length > 0)
}

export function NotificationsPage() {
  const { role } = useAuth()
  const { notifications, unreadCount, loading, error, refresh, refreshing, readNotification, readAllNotifications } = useAppData()
  const [filter, setFilter] = useState<FilterKey>('all')

  const visible = useMemo(
    () => notifications.filter(MATCHES[filter]).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)),
    [notifications, filter],
  )
  const groups = useMemo(() => groupByDay(visible), [visible])

  const counts = useMemo(
    () => ({
      all: notifications.length,
      unread: unreadCount,
      jobs: notifications.filter(MATCHES.jobs).length,
      reviews: notifications.filter(MATCHES.reviews).length,
    }),
    [notifications, unreadCount],
  )

  if (error && !notifications.length) return <ErrorState onRetry={() => void refresh()} retrying={refreshing} />

  return (
    <div>
      <PageHeader
        title="Notifications"
        subtitle={
          unreadCount
            ? `${unreadCount} unread update${unreadCount === 1 ? '' : 's'}${notifications[0] ? ` · latest ${timeAgo(notifications[0].createdAt)}` : ''}`
            : 'Job requests, status changes and reviews all land here.'
        }
        actions={
          unreadCount > 0 && (
            <Button variant="outline" onClick={() => void readAllNotifications()} leftIcon={<CheckCheck className="h-4 w-4" />}>
              Mark all read
            </Button>
          )
        }
      />

      <FilterPills
        className="mb-5"
        value={filter}
        onChange={setFilter}
        counts={counts}
        options={[
          { value: 'all', label: 'All' },
          { value: 'unread', label: 'Unread' },
          { value: 'jobs', label: 'Jobs' },
          { value: 'reviews', label: 'Reviews' },
        ]}
      />

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="sc-skeleton h-24" />
          ))}
        </div>
      ) : visible.length ? (
        <div className="space-y-7">
          {groups.map((group, groupIndex) => (
            <motion.section
              key={group.label}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: groupIndex * 0.08 }}
            >
              <h2 className="mb-3 text-[12px] font-bold uppercase tracking-wide text-haze-500">{group.label}</h2>
              <div className="space-y-2.5">
                <AnimatePresence initial={false}>
                  {group.rows.map((notification, index) => (
                    <NotificationCard
                      key={notification._id}
                      notification={notification}
                      index={index}
                      onRead={(id) => void readNotification(id)}
                    />
                  ))}
                </AnimatePresence>
              </div>
            </motion.section>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={filter === 'unread' ? <CheckCheck className="h-7 w-7" /> : <BellOff className="h-7 w-7" />}
          title={filter === 'unread' ? 'You are all caught up' : 'No notifications yet'}
          message={
            filter === 'unread'
              ? 'Every notification has been read. New updates will show up here instantly.'
              : role === 'worker'
                ? 'Job alerts, hire requests and new reviews will appear here as they happen.'
                : 'Updates about your jobs — accepted, started, completed — will appear here.'
          }
          action={
            filter !== 'all' ? (
              <Button variant="outline" onClick={() => setFilter('all')} leftIcon={<BellRing className="h-4 w-4" />}>
                View all notifications
              </Button>
            ) : (
              <LinkButton to={role === 'worker' ? '/worker/dashboard' : '/customer/dashboard'}>Back to dashboard</LinkButton>
            )
          }
        />
      )}
    </div>
  )
}

export default NotificationsPage
