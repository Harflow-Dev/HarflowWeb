/**
 * Task store compatibility facts. Independent of runtime readiness.
 * Unknown stays unknown and is never shown as compatible. Fixture facts,
 * not a host probe.
 */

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

export type TaskStoreLoad =
  | { readonly kind: 'loading' }
  | { readonly kind: 'ready'; readonly fact: TaskStoreFact }
