import type {
  HarnessQualificationEntry,
  HarnessesLoad,
  QualificationFeatureFact,
} from '../../model'
import { withObservation } from './harnessStateFixtures'

/*
 * Settings qualification cards (HarflowDesign harness-settings.md, approved
 * 2026-11-23; v2/scripts/states-harness-settings.js at e2bfeba). Identities,
 * versions and reasons are fixture text from those drawings.
 */

const CLAUDE = 'Claude Code · 2.1.150'
const CODEX = 'Codex · 0.130.0'
const VIBE = 'Mistral Vibe · 2.4.1'
const MSG_UNAVAILABLE =
  'Required feature evidence is unavailable. Check this harness explicitly.'
const NOT_CHECKED = 'Check the required harness features before running.'
const CANCELLING =
  'Cancelling stops waiting for this check. The runtime may still finish it.'

/** Lines that stay below the cards: harnesses without native qualification. */
function plainLines(): readonly HarnessQualificationEntry[] {
  return [
    {
      kind: 'line',
      id: 'opencode',
      identity: 'Opencode',
      fact: { kind: 'plain', label: 'No native qualification for this harness' },
    },
    {
      kind: 'line',
      id: 'antigravity',
      identity: 'Antigravity',
      fact: {
        kind: 'not-qualified',
        label: 'Antigravity was not found on PATH. Install it, then refresh.',
      },
    },
  ]
}

function feature(
  id: string,
  result: string,
  reason: string | null = null,
): QualificationFeatureFact {
  return { id, result, reason }
}

// Qualification -----------------------------------------------------------

export function qualificationMixedLoad(): HarnessesLoad {
  return withObservation({
    qualification: [
      {
        kind: 'card',
        id: 'claude-code',
        identity: CLAUDE,
        state: 'ready',
        message: 'Required features are ready.',
        features: [],
        action: 'check-again',
        note: null,
      },
      {
        kind: 'card',
        id: 'codex',
        identity: CODEX,
        state: 'failed',
        message: MSG_UNAVAILABLE,
        features: [
          feature('live_input', 'Failed · failed', 'feature is not qualified on this platform'),
          feature(
            'approval_requests',
            'Failed · failed',
            'probe bundle did not establish this feature',
          ),
        ],
        action: 'retry-qualification',
        note: null,
      },
      {
        kind: 'card',
        id: 'mistral-vibe',
        identity: VIBE,
        state: 'qualifying',
        message: 'Checking required features…',
        features: [
          feature('live_input', 'Checking'),
          feature('approval_requests', 'Checking'),
        ],
        action: 'cancel-check',
        note: CANCELLING,
      },
      ...plainLines(),
    ],
  })
}

export function qualificationNotCheckedLoad(): HarnessesLoad {
  const card = (id: string, identity: string): HarnessQualificationEntry => ({
    kind: 'card',
    id,
    identity,
    state: 'not-checked',
    message: NOT_CHECKED,
    features: [],
    action: 'check-harness',
    note: null,
  })
  return withObservation({
    qualification: [
      card('claude-code', CLAUDE),
      card('codex', CODEX),
      card('mistral-vibe', VIBE),
      ...plainLines(),
    ],
  })
}

export function qualificationCancelledLoad(): HarnessesLoad {
  return withObservation({
    qualification: [
      {
        kind: 'card',
        id: 'claude-code',
        identity: CLAUDE,
        state: 'cancelled',
        message: 'Check cancelled. Late results will not enable launch.',
        features: [],
        action: 'retry-qualification',
        note: null,
      },
      {
        kind: 'card',
        id: 'codex',
        identity: CODEX,
        state: 'binary-changed',
        message: 'The request changed. Fresh qualification evidence is required.',
        features: [],
        action: 'check-harness',
        note: null,
      },
      {
        kind: 'card',
        id: 'mistral-vibe',
        identity: VIBE,
        state: 'failed-at-runtime',
        message: MSG_UNAVAILABLE,
        features: [
          feature('live_input', 'Failed · failed-at-runtime', 'feature failed at runtime'),
        ],
        action: 'retry-qualification',
        note: null,
      },
      ...plainLines(),
    ],
  })
}

export function qualificationUnsupportedLoad(): HarnessesLoad {
  const card = (id: string, identity: string): HarnessQualificationEntry => ({
    kind: 'card',
    id,
    identity,
    state: 'unsupported-runtime',
    message:
      'Harness qualification is unavailable in this Harflow runtime. A supporting managed runtime is required.',
    features: [],
    action: null,
    note: null,
  })
  return withObservation({
    qualification: [
      card('claude-code', CLAUDE),
      card('codex', CODEX),
      card('mistral-vibe', VIBE),
      ...plainLines(),
    ],
  })
}

export function qualificationDiscoveryFailedLoad(): HarnessesLoad {
  return withObservation({
    qualification: [
      {
        kind: 'card',
        id: 'discovery',
        identity: 'Harness discovery',
        state: 'failed',
        message:
          '`harflow-ctl backends` exited 0 without a JSON answer: Harness qualification discovery is unavailable. Refresh to retry.',
        features: [],
        action: 'retry-qualification',
        note: null,
      },
    ],
  })
}

