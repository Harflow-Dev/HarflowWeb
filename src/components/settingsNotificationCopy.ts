import type { NotificationPermissionFact } from '../model'

/**
 * Notification permission row (HarflowDesign menu-bar-and-notifications.md,
 * settings/notifications-*, approved 2026-11-23). Wording is verbatim.
 */
export const NOTIFICATION_PERMISSION_COPY: Record<NotificationPermissionFact['kind'], string> = {
  'not-requested': 'macOS asks the first time Harflow sends a notification.',
  denied:
    'Notifications are off for Harflow in System Settings. The two switches above have no effect until you allow them.',
  allowed: 'Notifications are allowed for Harflow.',
  unavailable:
    "This Harflow runtime can't send notifications. Update Harflow to use it.",
}
