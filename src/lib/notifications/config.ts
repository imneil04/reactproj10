/**
 * Master switch for the notifications bell.
 * false = no bell, no 30-second checks, and the /api/notifications endpoint is off.
 * Set to true to bring it back. Nothing else needs to change.
 * (Notifications are still saved in the database either way.)
 */
export const NOTIFICATIONS_ENABLED = false;