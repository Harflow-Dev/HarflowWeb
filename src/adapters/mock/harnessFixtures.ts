import type {
  HarnessesLoad,
  HarnessesObservation,
  SettingsHarnessFact,
} from '../../model'

const SPECIMEN_SERVER = '~/.harflow/bin/harflow-mcp'

/** settings/mcp-approvals specimen. These entries belong only to Claude Code. */
const CLAUDE_APPROVALS = {
  kind: 'listed' as const,
  entries: ['harflow/*', 'github/create_pull_request', 'linear/get_issue'],
  configPath: '~/.claude/settings.json',
  detail:
    'Global rules apply to future sessions. Harness deny rules and project overrides still apply.',
  wildcards: true,
}

/**
 * Approved settings/harnesses specimen (Design be5c743 amendments).
 * Each row sets install, registration, and qualification explicitly.
 * The server path is fixture copy, not a lookup on this computer.
 * Antigravity registration stays unknown: absence is not "not registered".
 */
export function claudeCodeHarness(): SettingsHarnessFact {
  return fact({
    id: 'claude-code',
    label: 'Claude Code',
    hint: null,
    install: { kind: 'installed' },
    registration: { kind: 'registered' },
    qualification: { kind: 'ready', label: 'Ready' },
    approvals: CLAUDE_APPROVALS,
    actions: ['mcp-approvals', 'remove'],
  })
}

export function codexHarness(): SettingsHarnessFact {
  return fact({
    id: 'codex',
    label: 'Codex',
    hint: null,
    install: { kind: 'update-available' },
    registration: { kind: 'registered' },
    qualification: { kind: 'ready', label: 'Ready' },
    approvals: null,
    actions: ['update'],
  })
}

export function readyInstalledHarnesses(): readonly SettingsHarnessFact[] {
  return [
    fact({
      id: 'opencode',
      label: 'Opencode',
      hint: null,
      install: { kind: 'installed' },
      registration: { kind: 'registered' },
      qualification: {
        kind: 'plain',
        label: 'No native qualification for this harness',
      },
      approvals: null,
      actions: ['remove'],
    }),
    fact({
      id: 'mistral-vibe',
      label: 'Mistral Vibe',
      hint: null,
      install: { kind: 'installed' },
      registration: { kind: 'registered' },
      qualification: { kind: 'ready', label: 'Ready' },
      approvals: null,
      actions: ['remove'],
    }),
  ]
}

export function antigravityHarness(): SettingsHarnessFact {
  return fact({
    id: 'antigravity',
    label: 'Antigravity',
    hint: 'Install Antigravity, then refresh.',
    install: { kind: 'not-found', label: 'Not found on PATH' },
    registration: { kind: 'unknown' },
    qualification: {
      kind: 'not-qualified',
      label: 'Antigravity was not found on PATH. Install it, then refresh.',
    },
    approvals: null,
    actions: [],
  })
}

export function populatedHarnessesObservation(): HarnessesObservation {
  return {
    server: { kind: 'registered', serverLabel: SPECIMEN_SERVER },
    harnesses: [
      claudeCodeHarness(),
      codexHarness(),
      ...readyInstalledHarnesses(),
      antigravityHarness(),
    ],
    setupRefusal: null,
    qualification: null,
  }
}

/**
 * States that must stay distinct from the specimen badges.
 * Installed does not imply registered or qualified.
 * Unknown does not collapse to not-found, not-registered, or Ready.
 */
export function divergentHarnessesObservation(): HarnessesObservation {
  return {
    server: { kind: 'unknown' },
    harnesses: [
      fact({
        id: 'installed-only',
        label: 'Installed only',
        hint: null,
        install: { kind: 'installed' },
        registration: { kind: 'not-registered' },
        qualification: { kind: 'unknown' },
        approvals: { kind: 'unknown' },
        actions: ['mcp-approvals'],
      }),
      fact({
        id: 'registered-qualified',
        label: 'Registered and qualified',
        hint: null,
        install: { kind: 'unknown' },
        registration: { kind: 'registered' },
        qualification: { kind: 'ready', label: 'Ready' },
        approvals: {
          kind: 'listed',
          entries: ['fixture/only-this-harness'],
          configPath: null,
          detail: null,
          wildcards: true,
        },
        actions: ['mcp-approvals'],
      }),
    ],
    setupRefusal: null,
    qualification: null,
  }
}

export function populatedHarnessesLoad(): HarnessesLoad {
  return { kind: 'ready', observation: populatedHarnessesObservation() }
}

export function unavailableHarnessesLoad(): HarnessesLoad {
  return {
    kind: 'unavailable',
    message: 'Harness registration is unavailable.',
  }
}

/** Builds a row; the setup row's notes default to none. */
export function fact(
  row: Omit<SettingsHarnessFact, 'note'> & { readonly note?: string | null },
): SettingsHarnessFact {
  return { ...row, note: row.note ?? null }
}

export const SPECIMEN_SERVER_LABEL = SPECIMEN_SERVER
export const CLAUDE_APPROVALS_SPECIMEN = CLAUDE_APPROVALS
