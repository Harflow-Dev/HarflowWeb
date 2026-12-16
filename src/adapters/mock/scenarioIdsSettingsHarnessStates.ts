/**
 * Scenario ids for HarflowDesign harness-settings.md and
 * menu-bar-and-notifications.md Settings states (approved 2026-11-23).
 */
export type SettingsHarnessStatesScenarioId =
  | 'settings-harnesses-registration-failed'
  | 'settings-harnesses-empty'
  | 'settings-harnesses-setup-refused'
  | 'settings-harnesses-remove-confirm'
  | 'settings-qualification-mixed'
  | 'settings-qualification-not-checked'
  | 'settings-qualification-cancelled'
  | 'settings-qualification-unsupported'
  | 'settings-qualification-discovery-failed'
  | 'settings-mcp-approvals-empty'
  | 'settings-mcp-approvals-add-confirm'
  | 'settings-mcp-approvals-remove-confirm'
  | 'settings-mcp-approvals-write-refused'
  | 'settings-mcp-approvals-vibe'
  | 'settings-mcp-approvals-unsupported'
  | 'settings-mcp-approvals-read-failed'
  | 'settings-mcp-approvals-capability-missing'
  | 'settings-mcp-approvals-human-only'
  | 'settings-notifications-not-requested'
  | 'settings-notifications-denied'
  | 'settings-notifications-allowed'
  | 'settings-notifications-unavailable'
