import { API, withFallback } from '@/lib/api'
import { local } from '@/lib/localDb'
import type { AppNotification } from '@/types'

/** GET /api/notifications */
export async function getNotifications(userId?: string): Promise<AppNotification[]> {
  return withFallback(
    async () => {
      const { data } = await API.get<{ notifications: AppNotification[] }>('/notifications', {
        params: userId ? { userId } : {},
      })
      return data.notifications
    },
    () => {
      const rows = local.listNotifications()
      return userId ? rows.filter((row) => row.userId === userId) : rows
    },
  )
}

/** PATCH /api/notifications/:id/read */
export async function markNotificationRead(id: string, read = true): Promise<void> {
  await withFallback(
    async () => {
      await API.patch(`/notifications/${id}/read`, { read })
      local.markNotification(id, read)
    },
    () => local.markNotification(id, read),
  )
}

/** POST /api/notifications/read-all */
export async function markAllNotificationsRead(userId: string): Promise<void> {
  await withFallback(
    async () => {
      await API.post('/notifications/read-all', { userId })
      local.markAllNotifications(userId)
    },
    () => local.markAllNotifications(userId),
  )
}
