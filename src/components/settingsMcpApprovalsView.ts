import type { HarnessApprovalsFact } from '../model'

export const LIST_COPY = 'Global tool approvals apply across projects and future tasks.'
/** Design settings/mcp-approvals-empty (approved 2026-11-23). */
export const MCP_APPROVALS_EMPTY = 'No global approvals yet.'
export const HINT_COPY = 'Use server/* to approve every tool on one server.'
export const MCP_APPROVALS_HINT_EXACT =
  'Vibe supports exact tool names only; server wildcards are unavailable.'
/** Design settings/mcp-approvals-capability-missing (owner answer 7). */
export const MCP_APPROVALS_CAPABILITY_MISSING =
  "This Harflow runtime can't edit global MCP approvals. Update Harflow to use it."
export const PLACEHOLDER = 'server/tool or server/*'
export const PLACEHOLDER_EXACT = 'server/tool'

/** What the inline panel draws for one engine answer (HarflowDesign harness-settings.md). */
export type PanelView = {
  readonly entries: readonly string[]
  readonly configPath: string | null
  readonly detail: string | null
  /** Failed read: the line above the empty list. Backticks mark the command. */
  readonly failure: string | null
  readonly sentence: string | null
  readonly empty: boolean
  readonly fieldOff: boolean
  readonly wildcards: boolean
}

export function panelView(approvals: Exclude<HarnessApprovalsFact, { kind: 'unknown' }>): PanelView {
  const none = {
    entries: [],
    configPath: null,
    detail: null,
    failure: null,
    sentence: null,
    empty: false,
    fieldOff: true,
    wildcards: true,
  }
  switch (approvals.kind) {
    case 'listed':
      return {
        ...none,
        entries: approvals.entries,
        configPath: approvals.configPath,
        detail: approvals.detail,
        empty: approvals.entries.length === 0,
        fieldOff: false,
        wildcards: approvals.wildcards,
      }
    case 'unsupported':
      // The engine's reason stands as the detail line (mcp-approvals-unsupported).
      return { ...none, configPath: approvals.configPath, detail: approvals.reason }
    case 'read-failed':
      return { ...none, failure: approvals.message }
    case 'capability-missing':
      return { ...none, sentence: MCP_APPROVALS_CAPABILITY_MISSING }
  }
}
