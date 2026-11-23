/**
 * Backend model listing (`backend-models.v1`) — contract field names only.
 * Source: HarflowMCP docs/contracts.md "Backend model listing" and
 * contracts/v1/ctl-backend-models-*.json.
 */

import type { ModelId } from './ids'

/** Wire `state` values; unknown strings stay as reported. */
export type BackendModelsState =
  | 'available'
  | 'not_installed'
  | 'unsupported'
  | 'unavailable'
  | (string & {})

/** Wire `reason` for `unavailable`; unknown strings stay as reported. */
export type BackendModelsReason =
  | 'timeout'
  | 'exit_nonzero'
  | 'auth_required'
  | 'unparseable'
  | 'source_missing'
  | 'output_ceiling'
  | 'spawn_failed'
  | (string & {})

/** Wire `source`; unknown strings stay as reported. */
export type BackendModelsSource =
  | 'cli_output'
  | 'harness_cache'
  | 'documented_aliases'
  | 'config_aliases'
  | (string & {})

/** One row from `result.models` in engine order. */
export type BackendModelRow = {
  readonly id: ModelId
  readonly label: string
  /** Contract `default`: true, false, or null when the source does not say. */
  readonly default: boolean | null
  /** Contract `effort_levels`; null when the source says nothing. */
  readonly effort_levels: readonly string[] | null
}

/**
 * Successful `harflow-ctl backend-models --backend NAME --json` result.
 * Advisory and user-scoped; a harness may accept an id it does not list.
 */
export type BackendModelsListing = {
  readonly backend: string
  readonly state: BackendModelsState
  readonly reason: BackendModelsReason | null
  readonly source: BackendModelsSource | null
  readonly scope: 'user' | (string & {})
  readonly advisory: true | boolean
  readonly harness_version: string | null
  readonly source_observed_at: string | null
  readonly observed_at: string
  readonly truncated: boolean
  readonly dropped_count: number
  readonly models: readonly BackendModelRow[]
}

/**
 * Client observation of one harness listing for the Model field.
 * `loading` and `not_read` are client phases (not wire `state` values).
 */
export type HarnessModelsObservation =
  | { readonly kind: 'loading' }
  | { readonly kind: 'not_read' }
  | { readonly kind: 'ready'; readonly listing: BackendModelsListing }
