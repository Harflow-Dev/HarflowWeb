import type { SettingsHarnessStatesScenarioId } from './scenarioIdsSettingsHarnessStates'

/** Scenario ids for Design be5c743 Settings → General runtime/store rows. */
export type SettingsRuntimeScenarioId =
  | 'settings-runtime-checking'
  | 'settings-runtime-install-required'
  | 'settings-runtime-update-required'
  | 'settings-runtime-installing'
  | 'settings-runtime-updating'
  | 'settings-runtime-update-failed'
  | 'settings-runtime-failed'
  | 'settings-store-inspecting'
  | 'settings-store-missing'
  | 'settings-store-incompatible'
  | 'settings-store-interrupted'
  | 'settings-store-inspect-failed'
  | 'settings-over-runtime-gate'
  | 'settings-harnesses-over-runtime-gate'
  | 'settings-over-runtime-gate-rail'
  | 'harness-runtime-install-required-rail'
  /** Settings harness and notification states (Design e2bfeba). */
  | SettingsHarnessStatesScenarioId
