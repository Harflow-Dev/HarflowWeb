/**
 * Settings General facts: Harflow runtime readiness. Task store
 * compatibility lives on TaskStoreFact / TaskStoreLoad. Unknown stays
 * unknown and is never shown as ready. Fixture facts, not a host probe.
 */

export type RuntimeFact =
  | {
      readonly kind: 'ready'
      /**
       * Null when Settings opens over the listing gate: the runtime is ready
       * but the gate state carries no version. The ready row shows none.
       */
      readonly version: string | null
    }
  | { readonly kind: 'unknown' }
  | { readonly kind: 'checking' }
  | {
      readonly kind: 'install_required'
      /**
       * Null when Settings opens over the install-required runtime gate: the
       * gate state carries no version and nothing is read behind the gate.
       */
      readonly requiredVersion: string | null
    }
  | {
      readonly kind: 'update_required'
      readonly installedVersion: string
      readonly requiredVersion: string
    }
  | { readonly kind: 'installing' }
  | {
      readonly kind: 'updating'
      readonly installedVersion: string
      readonly requiredVersion: string
    }
  | {
      readonly kind: 'update_failed'
      readonly installedVersion: string
      readonly requiredVersion: string
      readonly message: string
    }
  | { readonly kind: 'failed'; readonly message: string }

/**
 * Notification permission row of the Behaviour group (HarflowDesign
 * menu-bar-and-notifications.md, settings/notifications-*). `unavailable`
 * is a runtime without `interaction-events.v1`: no notifications are sent.
 */
export type NotificationPermissionFact =
  | { readonly kind: 'not-requested' }
  | { readonly kind: 'denied' }
  | { readonly kind: 'allowed' }
  | { readonly kind: 'unavailable' }

export type SettingsGeneralObservation = {
  readonly runtime: RuntimeFact
  /** Null draws no permission row (the approved settings/general page). */
  readonly notifications: NotificationPermissionFact | null
}

export type SettingsGeneralLoad =
  | { readonly kind: 'loading' }
  | { readonly kind: 'unavailable'; readonly message: string }
  | { readonly kind: 'ready'; readonly observation: SettingsGeneralObservation }
