import {
  settingsRuntimeCheckingLoad,
  settingsRuntimeFailedLoad,
  settingsRuntimeInstallRequiredLoad,
  settingsRuntimeInstallingLoad,
  settingsRuntimeUpdateFailedLoad,
  settingsRuntimeUpdateRequiredLoad,
  settingsRuntimeUpdatingLoad,
  populatedSettingsGeneralLoad,
} from './settingsGeneralFixtures'
import {
  incompatibleTaskStoreLoad,
  inspectFailedTaskStoreLoad,
  inspectingTaskStoreLoad,
  interruptedTaskStoreLoad,
  missingTaskStoreLoad,
} from './taskStoreFixtures'
import { runtimeGateInstallRequiredLoad } from './runtimeGateFixtures'
import { accepted, base, readyContext } from './scenarioBase'
import type { ScenarioDefinition } from './scenarios'

const SETTINGS_SEED = {
  openRoute: 'settings' as const,
  settingsSection: 'general' as const,
}

const SPECIMEN =
  'specimen: in the app a non-ready runtime shows the gate; Settings over that gate is settings-over-runtime-gate (Design 461e10c)'

const OVER_RUNTIME_GATE =
  'Approved by the owner 2026-12-13 (Design 461e10c, drawing 1b40c25).'

const GATE_REFUSED = {
  kind: 'refused',
  code: 'unavailable',
  reason: 'Runtime setup is required.',
} as const
const STORE_OVER_GATE =
  'Raises the store gate with Settings open over it.'
const STORE_NO_GATE =
  'No store gate (compatible / missing / inspecting / inspect_failed without a prior refusal).'

/**
 * Approved Settings → General runtime/store row specimens (Design be5c743).
 */
export const SETTINGS_RUNTIME_SCENARIOS: readonly ScenarioDefinition[] = [
  base({
    id: 'settings-over-runtime-gate',
    label: 'Settings · Runtime setup required',
    description: `settings/over-runtime-gate. ${OVER_RUNTIME_GATE} Settings over the install-required gate: back item above the setup line, runtime row from the gate, store waiting row.`,
    context: readyContext(),
    startOutcome: GATE_REFUSED,
    holdStart: false,
    runtimeGate: runtimeGateInstallRequiredLoad(),
    seed: {
      openRoute: 'settings',
      settingsSection: 'general',
      applyUnderRuntimeGate: true,
    },
  }),
  base({
    id: 'settings-harnesses-over-runtime-gate',
    label: 'Harnesses · Runtime setup required',
    description: `settings/harnesses-over-runtime-gate. ${OVER_RUNTIME_GATE} Harnesses runtime-not-ready note with Open setup beside the gate sidebar.`,
    context: readyContext(),
    startOutcome: GATE_REFUSED,
    holdStart: false,
    runtimeGate: runtimeGateInstallRequiredLoad(),
    seed: {
      openRoute: 'settings',
      settingsSection: 'harnesses',
      applyUnderRuntimeGate: true,
    },
  }),
  base({
    id: 'harness-runtime-install-required-rail',
    label: 'Runtime · Install required · Sidebar collapsed',
    description: `harness-runtime/install-required-rail. ${OVER_RUNTIME_GATE} The rail keeps expand and footer; one static alert item stands for the setup line.`,
    context: readyContext(),
    startOutcome: GATE_REFUSED,
    holdStart: false,
    runtimeGate: runtimeGateInstallRequiredLoad(),
    seed: { sidebarCollapsed: true, applyUnderRuntimeGate: true },
  }),
  base({
    id: 'settings-over-runtime-gate-rail',
    label: 'Settings · Runtime setup required · Sidebar collapsed',
    description: `settings/over-runtime-gate-rail. ${OVER_RUNTIME_GATE} The alert item becomes the back link; Settings in the rail is current.`,
    context: readyContext(),
    startOutcome: GATE_REFUSED,
    holdStart: false,
    runtimeGate: runtimeGateInstallRequiredLoad(),
    seed: {
      sidebarCollapsed: true,
      openRoute: 'settings',
      settingsSection: 'general',
      applyUnderRuntimeGate: true,
    },
  }),
  base({
    id: 'settings-runtime-checking',
    label: 'Settings · Runtime checking',
    description: `Approved settings/runtime-checking (Design be5c743). ${SPECIMEN}`,
    context: readyContext(),
    startOutcome: accepted,
    holdStart: false,
    settingsGeneral: settingsRuntimeCheckingLoad(),
    seed: SETTINGS_SEED,
  }),
  base({
    id: 'settings-runtime-install-required',
    label: 'Settings · Runtime install required',
    description: `Approved settings/runtime-install-required (Design be5c743). ${SPECIMEN}`,
    context: readyContext(),
    startOutcome: accepted,
    holdStart: false,
    settingsGeneral: settingsRuntimeInstallRequiredLoad(),
    seed: SETTINGS_SEED,
  }),
  base({
    id: 'settings-runtime-update-required',
    label: 'Settings · Runtime update required',
    description: `Approved settings/runtime-update-required (Design be5c743). ${SPECIMEN}`,
    context: readyContext(),
    startOutcome: accepted,
    holdStart: false,
    settingsGeneral: settingsRuntimeUpdateRequiredLoad(),
    seed: SETTINGS_SEED,
  }),
  base({
    id: 'settings-runtime-installing',
    label: 'Settings · Runtime installing',
    description: `Approved settings/runtime-installing (Design be5c743). ${SPECIMEN}`,
    context: readyContext(),
    startOutcome: accepted,
    holdStart: false,
    settingsGeneral: settingsRuntimeInstallingLoad(),
    seed: SETTINGS_SEED,
  }),
  base({
    id: 'settings-runtime-updating',
    label: 'Settings · Runtime updating',
    description: `Approved settings/runtime-updating (Design be5c743). ${SPECIMEN}`,
    context: readyContext(),
    startOutcome: accepted,
    holdStart: false,
    settingsGeneral: settingsRuntimeUpdatingLoad(),
    seed: SETTINGS_SEED,
  }),
  base({
    id: 'settings-runtime-update-failed',
    label: 'Settings · Runtime update failed',
    description: `Approved settings/runtime-update-failed (Design be5c743). ${SPECIMEN}`,
    context: readyContext(),
    startOutcome: accepted,
    holdStart: false,
    settingsGeneral: settingsRuntimeUpdateFailedLoad(),
    seed: SETTINGS_SEED,
  }),
  base({
    id: 'settings-runtime-failed',
    label: 'Settings · Runtime setup failed',
    description: `Approved settings/runtime-failed (Design be5c743). ${SPECIMEN}`,
    context: readyContext(),
    startOutcome: accepted,
    holdStart: false,
    settingsGeneral: settingsRuntimeFailedLoad(),
    seed: SETTINGS_SEED,
  }),
  base({
    id: 'settings-store-inspecting',
    label: 'Settings · Task store inspecting',
    description: `Approved settings/store-inspecting (Design be5c743). ${STORE_NO_GATE}`,
    context: readyContext(),
    startOutcome: accepted,
    holdStart: false,
    settingsGeneral: populatedSettingsGeneralLoad(),
    taskStore: inspectingTaskStoreLoad(),
    seed: SETTINGS_SEED,
  }),
  base({
    id: 'settings-store-missing',
    label: 'Settings · Task store not created',
    description: `Approved settings/store-missing (Design be5c743). ${STORE_NO_GATE}`,
    context: readyContext(),
    startOutcome: accepted,
    holdStart: false,
    settingsGeneral: populatedSettingsGeneralLoad(),
    taskStore: missingTaskStoreLoad(),
    seed: SETTINGS_SEED,
  }),
  base({
    id: 'settings-store-incompatible',
    label: 'Settings · Task store incompatible',
    description: `Approved settings/store-incompatible (Design be5c743). ${STORE_OVER_GATE}`,
    context: readyContext(),
    startOutcome: accepted,
    holdStart: false,
    settingsGeneral: populatedSettingsGeneralLoad(),
    taskStore: incompatibleTaskStoreLoad(),
    seed: SETTINGS_SEED,
  }),
  base({
    id: 'settings-store-interrupted',
    label: 'Settings · Task store recovery interrupted',
    description: `Approved settings/store-interrupted (Design be5c743). ${STORE_OVER_GATE}`,
    context: readyContext(),
    startOutcome: accepted,
    holdStart: false,
    settingsGeneral: populatedSettingsGeneralLoad(),
    taskStore: interruptedTaskStoreLoad(),
    seed: SETTINGS_SEED,
  }),
  base({
    id: 'settings-store-inspect-failed',
    label: 'Settings · Task store inspection failed',
    description: `Approved settings/store-inspect-failed (Design be5c743). ${STORE_NO_GATE}`,
    context: readyContext(),
    startOutcome: accepted,
    holdStart: false,
    settingsGeneral: populatedSettingsGeneralLoad(),
    taskStore: inspectFailedTaskStoreLoad(),
    seed: SETTINGS_SEED,
  }),
]
