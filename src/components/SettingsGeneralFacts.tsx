import type { RuntimeFact, TaskStoreFact } from '../model'
import {
  SettingsRuntimeRow,
  type SettingsRuntimeRowGateAction,
} from './SettingsRuntimeRow'
import { SettingsStoreRow } from './SettingsStoreRow'

const SECTION_STYLE = {
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--space-3)',
  marginTop: 'var(--space-6)',
} as const

export function SettingsRuntimeSection({
  loading,
  runtime,
  onUnavailable,
  gateAction = null,
}: {
  readonly loading: boolean
  readonly runtime: RuntimeFact | null
  readonly onUnavailable: (label: string) => void
  readonly gateAction?: SettingsRuntimeRowGateAction | null
}) {
  return (
    <section
      aria-label="Harflow runtime"
      aria-busy={loading ? true : undefined}
      style={SECTION_STYLE}
    >
      <h2 className="label hd-faint" style={{ margin: 0, fontWeight: 500 }}>
        Harflow runtime
      </h2>
      <SettingsRuntimeRow
        loading={loading}
        runtime={runtime}
        onUnavailable={onUnavailable}
        gateAction={gateAction}
      />
    </section>
  )
}

export function SettingsStoreSection({
  loading,
  runtime,
  taskStore,
  inspectInFlight,
  onInspect,
  storeWaiting = false,
}: {
  readonly loading: boolean
  readonly runtime: RuntimeFact | null
  readonly taskStore: TaskStoreFact | null
  readonly inspectInFlight: boolean
  readonly onInspect: () => void
  readonly storeWaiting?: boolean
}) {
  return (
    <section
      aria-label="Task store"
      aria-busy={loading ? true : undefined}
      style={SECTION_STYLE}
    >
      <h2 className="label hd-faint" style={{ margin: 0, fontWeight: 500 }}>
        Task store
      </h2>
      <SettingsStoreRow
        loading={loading}
        runtime={runtime}
        taskStore={taskStore}
        inspectInFlight={inspectInFlight}
        onInspect={onInspect}
        storeWaiting={storeWaiting}
      />
    </section>
  )
}
