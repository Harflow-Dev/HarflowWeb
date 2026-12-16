import type { HarnessRowChrome } from '../components'
import { SettingsPage, TopbarConnection } from '../components'
import type { SettingsRuntimeRowGateAction } from '../components/SettingsRuntimeRow'
import type {
  Appearance,
  HarnessesLoad,
  SettingsGeneralLoad,
  TaskStoreLoad,
} from '../model'
import type { SettingsSection } from '../presentation'

type Props = {
  readonly section: SettingsSection
  readonly onSection: (section: SettingsSection) => void
  readonly appearance: Appearance
  readonly onAppearance: (appearance: Appearance) => void
  readonly onUnavailable: (label: string) => void
  readonly general: SettingsGeneralLoad
  readonly taskStore: TaskStoreLoad
  readonly inspectInFlight: boolean
  readonly onInspectTaskStore: () => void
  readonly harnesses: HarnessesLoad
  readonly expandedHarnessId: string | null
  /** Session chrome on Harnesses: a failed action, typed value, refusal. */
  readonly harnessChrome?: HarnessRowChrome
  readonly onExpandHarness: (id: string | null) => void
  readonly overRuntimeGate?: {
    readonly runtimeAction: SettingsRuntimeRowGateAction | null
    readonly onOpenSetup: () => void
    readonly storeWaiting?: boolean
  } | null
}

/** Settings general page. Appearance is the shared session value. */
export function SettingsMain({
  section,
  onSection,
  appearance,
  onAppearance,
  onUnavailable,
  general,
  taskStore,
  inspectInFlight,
  onInspectTaskStore,
  harnesses,
  expandedHarnessId,
  harnessChrome,
  onExpandHarness,
  overRuntimeGate = null,
}: Props) {
  return (
    <>
      <div className="hd-topbar">
        <span className="hd-topbar__spacer" />
        <TopbarConnection />
      </div>
      <div className="hd-scroll hd-thin-scroll">
        <SettingsPage
          section={section}
          onSection={onSection}
          appearance={appearance}
          onAppearance={onAppearance}
          onUnavailable={onUnavailable}
          general={general}
          taskStore={taskStore}
          inspectInFlight={inspectInFlight}
          onInspectTaskStore={onInspectTaskStore}
          harnesses={harnesses}
          expandedHarnessId={expandedHarnessId}
          {...(harnessChrome !== undefined ? { harnessChrome } : {})}
          onExpandHarness={onExpandHarness}
          overRuntimeGate={overRuntimeGate}
        />
      </div>
    </>
  )
}
