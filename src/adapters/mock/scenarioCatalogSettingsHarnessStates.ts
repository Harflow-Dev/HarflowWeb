import type { NotificationPermissionFact } from '../../model'
import { populatedHarnessesLoad } from './harnessFixtures'
import {
  HARNESSES_REGISTRATION_FAILURE,
  MCP_HUMAN_ONLY,
  MCP_WRITE_REFUSED,
  harnessesEmptyLoad,
  harnessesRegistrationFailedLoad,
  harnessesSetupRefusedLoad,
  mcpApprovalsCapabilityMissingLoad,
  mcpApprovalsEmptyLoad,
  mcpApprovalsReadFailedLoad,
  mcpApprovalsUnsupportedLoad,
  mcpApprovalsVibeLoad,
} from './harnessStateFixtures'
import {
  qualificationCancelledLoad,
  qualificationDiscoveryFailedLoad,
  qualificationMixedLoad,
  qualificationNotCheckedLoad,
  qualificationUnsupportedLoad,
} from './harnessQualificationFixtures'
import { settingsNotificationsLoad } from './settingsGeneralFixtures'
import { accepted, base, readyContext } from './scenarioBase'
import type { HarnessesChromeScenarioSeed } from './scenarioSeed'
import type { ScenarioDefinition } from './scenarios'
import type { HarnessesLoad } from '../../model'

const APPROVED =
  'Approved by the owner 2026-11-23 (HarflowDesign harness-settings.md, e2bfeba).'
const NOTIFY_APPROVED =
  'Approved by the owner 2026-11-23 (HarflowDesign menu-bar-and-notifications.md, e2bfeba).'
const ACTIONS = 'Every harness action stays unavailable on web.'

type HarnessOpts = {
  readonly id: Parameters<typeof base>[0]['id']
  readonly label: string
  readonly description: string
  readonly harnesses: HarnessesLoad
  readonly expanded?: string
  readonly chrome?: HarnessesChromeScenarioSeed
}

function harnessScenario(o: HarnessOpts): ScenarioDefinition {
  return base({
    id: o.id,
    label: o.label,
    description: o.description,
    context: readyContext(),
    harnesses: o.harnesses,
    startOutcome: accepted,
    holdStart: false,
    seed: {
      openRoute: 'settings',
      settingsSection: 'harnesses',
      ...(o.expanded !== undefined ? { settingsExpandedHarnessId: o.expanded } : {}),
      ...(o.chrome !== undefined ? { settingsHarnessesChrome: o.chrome } : {}),
    },
  })
}

function notificationsScenario(
  id: Parameters<typeof base>[0]['id'],
  label: string,
  fact: NotificationPermissionFact,
  description: string,
): ScenarioDefinition {
  return base({
    id,
    label,
    description: `${description} ${NOTIFY_APPROVED}`,
    context: readyContext(),
    settingsGeneral: settingsNotificationsLoad(fact),
    startOutcome: accepted,
    holdStart: false,
    seed: { openRoute: 'settings', settingsSection: 'general' },
  })
}

/**
 * Settings → Harnesses registration, qualification and MCP approval states,
 * and the General notification permission row. Command outcomes (a failed
 * update, a typed value, a refused change, a confirmation) are session chrome.
 */
export const SETTINGS_HARNESS_STATES_SCENARIOS: readonly ScenarioDefinition[] = [
  harnessScenario({
    id: 'settings-harnesses-registration-failed',
    label: 'Harnesses · Registration failed',
    description: `settings/harnesses-registration-failed. ${APPROVED} The Codex row shows the update error, its code and a note, with Retry. ${ACTIONS}`,
    harnesses: harnessesRegistrationFailedLoad(),
    chrome: { actionFailure: HARNESSES_REGISTRATION_FAILURE },
  }),
  harnessScenario({
    id: 'settings-harnesses-empty',
    label: 'Harnesses · None found',
    description: `settings/harnesses-empty. ${APPROVED} No harness found; the qualification section stays.`,
    harnesses: harnessesEmptyLoad(),
  }),
  harnessScenario({
    id: 'settings-harnesses-setup-refused',
    label: 'Harnesses · Setup refused',
    description: `settings/harnesses-setup-refused. ${APPROVED} The setup refusal, its code and Retry, without rows.`,
    harnesses: harnessesSetupRefusedLoad(),
  }),
  harnessScenario({
    id: 'settings-harnesses-remove-confirm',
    label: 'Harnesses · Remove confirmation',
    description: `settings/harnesses-remove-confirm. ${APPROVED} Cancel closes; Remove stays unavailable.`,
    harnesses: populatedHarnessesLoad(),
    chrome: {
      dialog: { kind: 'remove-harness', harnessId: 'claude-code', harnessLabel: 'Claude Code' },
    },
  }),
  harnessScenario({
    id: 'settings-qualification-mixed',
    label: 'Qualification · Mixed',
    description: `settings/qualification-mixed. ${APPROVED} Ready, failed and qualifying cards above the plain lines.`,
    harnesses: qualificationMixedLoad(),
  }),
  harnessScenario({
    id: 'settings-qualification-not-checked',
    label: 'Qualification · Not checked',
    description: `settings/qualification-not-checked. ${APPROVED}`,
    harnesses: qualificationNotCheckedLoad(),
  }),
  harnessScenario({
    id: 'settings-qualification-cancelled',
    label: 'Qualification · Cancelled and changed',
    description: `settings/qualification-cancelled. ${APPROVED} Cancelled, binary changed and failed at runtime.`,
    harnesses: qualificationCancelledLoad(),
  }),
  harnessScenario({
    id: 'settings-qualification-unsupported',
    label: 'Qualification · Unsupported runtime',
    description: `settings/qualification-unsupported. ${APPROVED}`,
    harnesses: qualificationUnsupportedLoad(),
  }),
  harnessScenario({
    id: 'settings-qualification-discovery-failed',
    label: 'Qualification · Discovery failed',
    description: `settings/qualification-discovery-failed. ${APPROVED} One discovery card, no plain lines.`,
    harnesses: qualificationDiscoveryFailedLoad(),
  }),
  harnessScenario({
    id: 'settings-mcp-approvals-empty',
    label: 'MCP approvals · Empty',
    description: `settings/mcp-approvals-empty. ${APPROVED}`,
    harnesses: mcpApprovalsEmptyLoad(),
    expanded: 'claude-code',
  }),
  harnessScenario({
    id: 'settings-mcp-approvals-add-confirm',
    label: 'MCP approvals · Add confirmation',
    description: `settings/mcp-approvals-add-confirm. ${APPROVED} Typed github/* with its confirmation; Allow globally stays unavailable.`,
    harnesses: populatedHarnessesLoad(),
    expanded: 'claude-code',
    chrome: {
      approvalDraft: 'github/*',
      dialog: {
        kind: 'add-approval',
        harnessId: 'claude-code',
        harnessLabel: 'Claude Code',
        value: 'github/*',
        wildcards: true,
      },
    },
  }),
  harnessScenario({
    id: 'settings-mcp-approvals-remove-confirm',
    label: 'MCP approvals · Remove confirmation',
    description: `settings/mcp-approvals-remove-confirm. ${APPROVED} Remove approval stays unavailable.`,
    harnesses: populatedHarnessesLoad(),
    expanded: 'claude-code',
    chrome: {
      dialog: {
        kind: 'remove-approval',
        harnessId: 'claude-code',
        harnessLabel: 'Claude Code',
        entry: 'linear/get_issue',
      },
    },
  }),
  harnessScenario({
    id: 'settings-mcp-approvals-write-refused',
    label: 'MCP approvals · Change refused',
    description: `settings/mcp-approvals-write-refused. ${APPROVED} The refusal and its code above the list.`,
    harnesses: populatedHarnessesLoad(),
    expanded: 'claude-code',
    chrome: { approvalDraft: 'github/get_issue', approvalRefusal: MCP_WRITE_REFUSED },
  }),
  harnessScenario({
    id: 'settings-mcp-approvals-vibe',
    label: 'MCP approvals · Exact names only',
    description: `settings/mcp-approvals-vibe. ${APPROVED} Vibe takes exact tool names; a server wildcard is not offered.`,
    harnesses: mcpApprovalsVibeLoad(),
    expanded: 'mistral-vibe',
    chrome: { approvalDraft: 'github/*' },
  }),
  harnessScenario({
    id: 'settings-mcp-approvals-unsupported',
    label: 'MCP approvals · Not editable',
    description: `settings/mcp-approvals-unsupported. ${APPROVED} Cursor approvals are per project; the panel is read-only.`,
    harnesses: mcpApprovalsUnsupportedLoad(),
    expanded: 'cursor',
  }),
  harnessScenario({
    id: 'settings-mcp-approvals-read-failed',
    label: 'MCP approvals · Read failed',
    description: `settings/mcp-approvals-read-failed. ${APPROVED}`,
    harnesses: mcpApprovalsReadFailedLoad(),
    expanded: 'claude-code',
  }),
  harnessScenario({
    id: 'settings-mcp-approvals-capability-missing',
    label: 'MCP approvals · Runtime missing a feature',
    description: `settings/mcp-approvals-capability-missing. ${APPROVED} Mock only: the engine capability (mcp-allowlist.v1) is a future contract item.`,
    harnesses: mcpApprovalsCapabilityMissingLoad(),
    expanded: 'claude-code',
  }),
  harnessScenario({
    id: 'settings-mcp-approvals-human-only',
    label: 'MCP approvals · Human only',
    description: `settings/mcp-approvals-human-only. ${APPROVED} A change called from a task is refused.`,
    harnesses: populatedHarnessesLoad(),
    expanded: 'claude-code',
    chrome: { approvalDraft: 'github/get_issue', approvalRefusal: MCP_HUMAN_ONLY },
  }),
  notificationsScenario(
    'settings-notifications-not-requested',
    'Notifications · Not asked yet',
    { kind: 'not-requested' },
    'settings/notifications-not-requested.',
  ),
  notificationsScenario(
    'settings-notifications-denied',
    'Notifications · Off in System Settings',
    { kind: 'denied' },
    'settings/notifications-denied. Open System Settings stays unavailable.',
  ),
  notificationsScenario(
    'settings-notifications-allowed',
    'Notifications · Allowed',
    { kind: 'allowed' },
    'settings/notifications-allowed.',
  ),
  notificationsScenario(
    'settings-notifications-unavailable',
    'Notifications · Runtime missing a feature',
    { kind: 'unavailable' },
    'settings/notifications-unavailable.',
  ),
]
