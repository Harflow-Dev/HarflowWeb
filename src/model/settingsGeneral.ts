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

export type SettingsGeneralObservation = {
  readonly runtime: RuntimeFact
}

export type SettingsGeneralLoad =
  | { readonly kind: 'loading' }
  | { readonly kind: 'unavailable'; readonly message: string }
  | { readonly kind: 'ready'; readonly observation: SettingsGeneralObservation }
