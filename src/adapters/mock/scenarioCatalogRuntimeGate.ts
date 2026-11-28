import { RUNTIME_GATE_HELD_TASK_ID } from './runtimeGateFixtures'
import {
  runtimeGateCheckingLoad,
  runtimeGateDeepLinkHeldLoad,
  runtimeGateFailedLoad,
  runtimeGateInstallRequiredLoad,
  runtimeGateInstallingLoad,
  runtimeGateListingFailedLoad,
  runtimeGateListingPendingLoad,
  runtimeGateUpdateFailedLoad,
  runtimeGateUpdateRequiredLoad,
  runtimeGateUpdatingLoad,
} from './runtimeGateFixtures'
import { base, readyContext } from './scenarioBase'
import type { ScenarioDefinition } from './scenarios'

/**
 * Approved harness-runtime gate scenarios (Design be5c743).
 * Each opens directly on its gate state.
 */
export const RUNTIME_GATE_SCENARIOS: readonly ScenarioDefinition[] = [
  base({
    id: 'harness-runtime-checking',
    label: 'Runtime · Checking',
    description:
      'Approved harness-runtime/checking (Design be5c743). Checking the managed runtime.',
    context: readyContext(),
    startOutcome: {
      kind: 'refused',
      code: 'unavailable',
      reason: 'Runtime setup is required.',
    },
    holdStart: false,
    runtimeGate: runtimeGateCheckingLoad(),
  }),
  base({
    id: 'harness-runtime-install-required',
    label: 'Runtime · Install required',
    description:
      'Approved harness-runtime/install-required (Design be5c743). First-run install gate.',
    context: readyContext(),
    startOutcome: {
      kind: 'refused',
      code: 'unavailable',
      reason: 'Runtime setup is required.',
    },
    holdStart: false,
    runtimeGate: runtimeGateInstallRequiredLoad(),
  }),
  base({
    id: 'harness-runtime-update-required',
    label: 'Runtime · Update required',
    description:
      'Approved harness-runtime/update-required (Design be5c743). Installed 0.0.7 · required 0.0.8.',
    context: readyContext(),
    startOutcome: {
      kind: 'refused',
      code: 'unavailable',
      reason: 'Runtime setup is required.',
    },
    holdStart: false,
    runtimeGate: runtimeGateUpdateRequiredLoad(),
  }),
  base({
    id: 'harness-runtime-installing',
    label: 'Runtime · Installing',
    description:
      'Approved harness-runtime/installing (Design be5c743). Installation in progress.',
    context: readyContext(),
    startOutcome: {
      kind: 'refused',
      code: 'unavailable',
      reason: 'Runtime setup is required.',
    },
    holdStart: false,
    runtimeGate: runtimeGateInstallingLoad(),
  }),
  base({
    id: 'harness-runtime-failed',
    label: 'Runtime · Failed',
    description:
      'Approved harness-runtime/failed (Design be5c743). Retained failure with Retry setup.',
    context: readyContext(),
    startOutcome: {
      kind: 'refused',
      code: 'unavailable',
      reason: 'Runtime setup is required.',
    },
    holdStart: false,
    runtimeGate: runtimeGateFailedLoad(),
  }),
  base({
    id: 'harness-runtime-listing',
    label: 'Runtime · Listing',
    description:
      'Approved harness-runtime/listing (Design be5c743). Qualified; first list pending.',
    context: readyContext(),
    startOutcome: {
      kind: 'refused',
      code: 'unavailable',
      reason: 'Work listing is still pending.',
    },
    holdStart: false,
    runtimeGate: runtimeGateListingPendingLoad(),
  }),
  base({
    id: 'harness-runtime-listing-failed',
    label: 'Runtime · Listing failed',
    description:
      'First listing failure after ready (owner decision O4; 2026-11-14 accepted deviation). Selectable engine message; Retry loading work.',
    context: readyContext(),
    startOutcome: {
      kind: 'refused',
      code: 'unavailable',
      reason: 'Work listing failed.',
    },
    holdStart: false,
    runtimeGate: runtimeGateListingFailedLoad(),
  }),
  base({
    id: 'harness-runtime-updating',
    label: 'Runtime · Updating',
    description:
      'Approved harness-runtime/updating (Design be5c743). Populated sidebar; update in progress.',
    context: readyContext(),
    startOutcome: {
      kind: 'refused',
      code: 'unavailable',
      reason: 'Runtime update is in progress.',
    },
    holdStart: false,
    runtimeGate: runtimeGateUpdatingLoad(),
  }),
  base({
    id: 'harness-runtime-update-failed',
    label: 'Runtime · Update failed',
    description:
      'Approved harness-runtime/update-failed (Design be5c743). Installed runtime kept; populated sidebar.',
    context: readyContext(),
    startOutcome: {
      kind: 'refused',
      code: 'unavailable',
      reason: 'Runtime update did not finish.',
    },
    holdStart: false,
    runtimeGate: runtimeGateUpdateFailedLoad(),
  }),
  base({
    id: 'harness-runtime-deep-link-held',
    label: 'Runtime · Task link held',
    description:
      'Approved harness-runtime/deep-link-held (Design be5c743). Install gate; selection held under the gate.',
    context: readyContext(),
    startOutcome: {
      kind: 'refused',
      code: 'unavailable',
      reason: 'Runtime setup is required.',
    },
    holdStart: false,
    runtimeGate: runtimeGateDeepLinkHeldLoad(),
    seed: { openTaskId: RUNTIME_GATE_HELD_TASK_ID },
  }),
]
