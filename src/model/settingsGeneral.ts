/**
 * Settings General facts: Harflow runtime readiness and task store
 * compatibility. The two are independent. Unknown stays unknown and is never
 * shown as ready or compatible. Fixture facts, not a host probe.
 */

export type RuntimeFact =
  | { readonly kind: 'ready'; readonly version: string }
  | { readonly kind: 'unknown' }
  | { readonly kind: 'checking' }
  | { readonly kind: 'install_required'; readonly requiredVersion: string }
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

export type TaskStoreFact =
  | { readonly kind: 'compatible' }
  | { readonly kind: 'unknown' }
  | { readonly kind: 'inspecting' }
  | {
      readonly kind: 'missing'
      readonly message: string
      readonly stateRoot: string
      readonly reason: string
    }
  | {
      readonly kind: 'incompatible'
      readonly message: string
      readonly stateRoot: string
      readonly reason: string
    }
  | {
      readonly kind: 'interrupted'
      readonly message: string
      readonly stateRoot: string
      readonly reason: string
      readonly backupPath: string
      readonly recoveryOperation: string
      readonly phase: string
    }
  | { readonly kind: 'inspect_failed'; readonly message: string }

export type SettingsGeneralObservation = {
  readonly runtime: RuntimeFact
  readonly taskStore: TaskStoreFact
}

export type SettingsGeneralLoad =
  | { readonly kind: 'loading' }
  | { readonly kind: 'unavailable'; readonly message: string }
  | { readonly kind: 'ready'; readonly observation: SettingsGeneralObservation }
