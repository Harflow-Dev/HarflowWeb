import type {
  HarnessApprovalsFact,
  HarnessQualificationEntry,
  HarnessesLoad,
  HarnessesObservation,
  SettingsHarnessFact,
} from '../../model'
import {
  antigravityHarness,
  claudeCodeHarness,
  codexHarness,
  fact,
  populatedHarnessesObservation,
  readyInstalledHarnesses,
} from './harnessFixtures'

/*
 * Settings harness, qualification and MCP approval states. HarflowDesign
 * v2/docs/decisions/harness-settings.md, approved by the owner 2026-11-23,
 * drawn in v2/scripts/states-harness-settings.js at e2bfeba. Identities,
 * versions, paths and messages are fixture text from those drawings.
 */

function ready(load: HarnessesObservation): HarnessesLoad {
  return { kind: 'ready', observation: load }
}

export function withObservation(
  patch: Partial<HarnessesObservation>,
): HarnessesLoad {
  return ready({ ...populatedHarnessesObservation(), ...patch })
}

/** The approved page's qualification lines, read from harflow-ctl backends. */
function specimenQualificationLines(): readonly HarnessQualificationEntry[] {
  return populatedHarnessesObservation().harnesses.map((row) => ({
    kind: 'line' as const,
    id: row.id,
    identity: row.label,
    fact: row.qualification,
  }))
}

// Registration ------------------------------------------------------------

/** settings/harnesses-registration-failed: Codex row with its error, code and note. */
export function harnessesRegistrationFailedLoad(): HarnessesLoad {
  const codex: SettingsHarnessFact = {
    ...codexHarness(),
    note: 'Registered via `codex mcp add`.',
  }
  return withObservation({
    harnesses: [
      claudeCodeHarness(),
      codex,
      ...readyInstalledHarnesses(),
      antigravityHarness(),
    ],
  })
}

export const HARNESSES_REGISTRATION_FAILURE = {
  harnessId: 'codex',
  refusal: {
    message: 'Could not update the Codex configuration: permission denied',
    code: 'setup_error',
  },
} as const

/** settings/harnesses-empty: no harness found; qualification stays. */
export function harnessesEmptyLoad(): HarnessesLoad {
  return withObservation({
    harnesses: [],
    qualification: specimenQualificationLines(),
  })
}

/** settings/harnesses-setup-refused: the refusal and Retry, without rows. */
export function harnessesSetupRefusedLoad(): HarnessesLoad {
  return withObservation({
    server: { kind: 'unknown' },
    harnesses: [],
    setupRefusal: {
      message: 'Incompatible Harflow runtime: unsupported harflow.setup format',
      code: 'incompatible_runtime',
    },
    qualification: specimenQualificationLines(),
  })
}

// MCP approvals -----------------------------------------------------------

function withClaudeApprovals(approvals: HarnessApprovalsFact): HarnessesLoad {
  const base = populatedHarnessesObservation()
  return ready({
    ...base,
    harnesses: base.harnesses.map((row) =>
      row.id === 'claude-code' ? { ...row, approvals } : row,
    ),
  })
}

export function mcpApprovalsEmptyLoad(): HarnessesLoad {
  return withClaudeApprovals({
    kind: 'listed',
    entries: [],
    configPath: '~/.claude/settings.json',
    detail:
      'Global rules apply to future sessions. Harness deny rules and project overrides still apply.',
    wildcards: true,
  })
}

export function mcpApprovalsReadFailedLoad(): HarnessesLoad {
  return withClaudeApprovals({
    kind: 'read-failed',
    message: '`harflow-ctl mcp-allowlist` exited 1 without a JSON answer.',
  })
}

export function mcpApprovalsCapabilityMissingLoad(): HarnessesLoad {
  return withClaudeApprovals({ kind: 'capability-missing' })
}

/** settings/mcp-approvals-vibe: exact tool names only. */
export function mcpApprovalsVibeLoad(): HarnessesLoad {
  const base = populatedHarnessesObservation()
  return ready({
    ...base,
    harnesses: base.harnesses.map((row) =>
      row.id === 'mistral-vibe'
        ? {
            ...row,
            approvals: {
              kind: 'listed',
              entries: ['github/create_pull_request'],
              configPath: '~/.vibe/config.toml',
              detail:
                'Vibe requires individual server/tool entries. Global rules apply to future sessions. Harness deny rules and project overrides still apply.',
              wildcards: false,
            },
            actions: ['mcp-approvals', 'remove'],
          }
        : row,
    ),
  })
}

/** settings/mcp-approvals-unsupported: a Cursor row before Antigravity. */
export function mcpApprovalsUnsupportedLoad(): HarnessesLoad {
  const base = populatedHarnessesObservation()
  const cursor = fact({
    id: 'cursor',
    label: 'Cursor',
    hint: null,
    install: { kind: 'installed' },
    registration: { kind: 'registered' },
    qualification: { kind: 'plain', label: 'No native qualification for this harness' },
    approvals: {
      kind: 'unsupported',
      configPath: '~/.cursor/mcp.json',
      reason:
        'Cursor MCP approvals are per project directory and are not edited by Harflow.',
    },
    actions: ['mcp-approvals', 'remove'],
  })
  const rows = base.harnesses.filter((row) => row.id !== 'antigravity')
  return ready({ ...base, harnesses: [...rows, cursor, antigravityHarness()] })
}

export const MCP_WRITE_REFUSED = {
  harnessId: 'claude-code',
  refusal: {
    message: 'Harness configuration changed; reload and try again',
    code: 'allowlist_error',
  },
} as const

export const MCP_HUMAN_ONLY = {
  harnessId: 'claude-code',
  refusal: {
    message:
      'Only a verified human may change global MCP approval rules: it was called from task 4f2a91c0 (detected by lineage)',
    code: 'human_only',
  },
} as const
