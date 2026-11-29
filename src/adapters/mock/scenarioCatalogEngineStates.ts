import {
  RUNTIME_GATE_HELD_TASK_ID,
  runtimeGateCapabilityMissingLoad,
  runtimeGateContractRefusedLoad,
  runtimeGateDeepLinkHeldLoad,
  runtimeGateUpdateFailedLoad,
} from './runtimeGateFixtures'
import { waitingNeedsYouLoad } from './needsYouFixtures'
import { accepted, base, readyContext } from './scenarioBase'
import type { ScenarioDefinition } from './scenarios'
import {
  contextWithRefreshFailure,
  timedOutWorkRefreshContext,
} from './workRefreshFixtures'

const REFUSED = {
  kind: 'refused' as const,
  code: 'unavailable',
  reason: 'Runtime setup is required.',
}

/**
 * Approved app-states + harness-runtime minimum twins (Design be5c743).
 */
export const ENGINE_STATES_SCENARIOS: readonly ScenarioDefinition[] = [
  base({
    id: 'app-states-contract-refused',
    label: 'Runtime does not match the app',
    description:
      "Approved app-states/contract-refused (Design be5c743)",
    context: readyContext(),
    startOutcome: REFUSED,
    holdStart: false,
    runtimeGate: runtimeGateContractRefusedLoad(),
  }),
  base({
    id: 'app-states-contract-refused-minimum',
    label: 'Runtime does not match the app · minimum',
    description:
      "Approved app-states/contract-refused-minimum (Design be5c743)",
    context: readyContext(),
    startOutcome: REFUSED,
    holdStart: false,
    runtimeGate: runtimeGateContractRefusedLoad(),
    seed: { frame: 'minimum' },
  }),
  base({
    id: 'app-states-capability-missing',
    label: 'Runtime missing a feature',
    description:
      'Approved app-states/capability-missing (Design be5c743)',
    context: readyContext(),
    startOutcome: REFUSED,
    holdStart: false,
    runtimeGate: runtimeGateCapabilityMissingLoad(),
  }),
  base({
    id: 'app-states-capability-missing-minimum',
    label: 'Runtime missing a feature · minimum',
    description:
      'Approved app-states/capability-missing-minimum (Design be5c743)',
    context: readyContext(),
    startOutcome: REFUSED,
    holdStart: false,
    runtimeGate: runtimeGateCapabilityMissingLoad(),
    seed: { frame: 'minimum' },
  }),
  base({
    id: 'app-states-engine-call-failed',
    label: 'Work could not be refreshed',
    description:
      'Approved app-states/engine-call-failed (Design be5c743)',
    context: contextWithRefreshFailure(),
    startOutcome: accepted,
    holdStart: false,
    needsYou: waitingNeedsYouLoad(),
    seed: { openRoute: 'needs-you', connectionTipOpen: true },
  }),
  base({
    id: 'app-states-engine-call-failed-minimum',
    label: 'Work could not be refreshed · minimum',
    description:
      'Approved app-states/engine-call-failed-minimum (Design be5c743)',
    context: contextWithRefreshFailure(),
    startOutcome: accepted,
    holdStart: false,
    needsYou: waitingNeedsYouLoad(),
    seed: {
      frame: 'minimum',
      openRoute: 'needs-you',
      connectionTipOpen: true,
    },
  }),
  base({
    id: 'app-states-engine-call-timed-out',
    label: 'Work refresh timed out',
    description:
      'Approved app-states/engine-call-timed-out (Design be5c743)',
    context: timedOutWorkRefreshContext(),
    startOutcome: accepted,
    holdStart: false,
    needsYou: waitingNeedsYouLoad(),
    seed: { openRoute: 'needs-you', connectionTipOpen: true },
  }),
  base({
    id: 'app-states-engine-call-timed-out-minimum',
    label: 'Work refresh timed out · minimum',
    description:
      'Approved app-states/engine-call-timed-out-minimum (Design be5c743)',
    context: timedOutWorkRefreshContext(),
    startOutcome: accepted,
    holdStart: false,
    needsYou: waitingNeedsYouLoad(),
    seed: {
      frame: 'minimum',
      openRoute: 'needs-you',
      connectionTipOpen: true,
    },
  }),
  base({
    id: 'harness-runtime-update-failed-minimum',
    label: 'Runtime · Update failed · minimum',
    description:
      'Approved harness-runtime/update-failed-minimum (Design be5c743)',
    context: readyContext(),
    startOutcome: {
      kind: 'refused',
      code: 'unavailable',
      reason: 'Runtime update did not finish.',
    },
    holdStart: false,
    runtimeGate: runtimeGateUpdateFailedLoad(),
    seed: { frame: 'minimum' },
  }),
  base({
    id: 'harness-runtime-deep-link-held-minimum',
    label: 'Runtime · Task link held · minimum',
    description:
      'Approved harness-runtime/deep-link-held-minimum (Design be5c743)',
    context: readyContext(),
    startOutcome: REFUSED,
    holdStart: false,
    runtimeGate: runtimeGateDeepLinkHeldLoad(),
    seed: { frame: 'minimum', openTaskId: RUNTIME_GATE_HELD_TASK_ID },
  }),
]
