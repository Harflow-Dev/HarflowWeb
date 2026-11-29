import type { RuntimeFact, TaskStoreFact } from '../model'
import { settingsStoreRowForRuntime } from '../presentation/settingsGeneralRows'
import type { SettingsGeneralRowView } from '../presentation/settingsGeneralRowTypes'
import { Icon } from './Icon'
import { SettingsStoreEngineRow } from './settingsStoreEngineRow'
import { SkelLine } from './skeletonPrimitives'

const LABEL_STYLE = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 'var(--space-2)',
} as const

type Props = {
  readonly loading: boolean
  readonly runtime: RuntimeFact | null
  readonly taskStore: TaskStoreFact | null
  readonly onUnavailable: (label: string) => void
}

/** Task store section body for Settings → General. */
export function SettingsStoreRow({
  loading,
  runtime,
  taskStore,
  onUnavailable,
}: Props) {
  if (loading || runtime === null || taskStore === null) {
    return <LoadingStoreRow onUnavailable={onUnavailable} />
  }
  const view = settingsStoreRowForRuntime(runtime, taskStore)
  if (isLegacyCompatibleRow(runtime, taskStore, view)) {
    return <CompatibleStoreRow view={view} onUnavailable={onUnavailable} />
  }
  return <SettingsStoreEngineRow view={view} onUnavailable={onUnavailable} />
}

function isLegacyCompatibleRow(
  runtime: RuntimeFact,
  store: TaskStoreFact,
  view: SettingsGeneralRowView,
): boolean {
  if (view.disabled) return false
  if (view.message !== null || view.rows.length > 0 || view.note !== null) {
    return false
  }
  if (store.kind !== 'compatible' && store.kind !== 'unknown') return false
  return runtime.kind === 'ready' || runtime.kind === 'unknown'
}

function LoadingStoreRow({
  onUnavailable,
}: {
  readonly onUnavailable: (label: string) => void
}) {
  return (
    <div className="hd-form-row" style={{ minHeight: 40 }}>
      <div className="hd-form-row__label">
        <SkelLine width={170} height={12} />
      </div>
      <button
        type="button"
        className="hd-btn hd-btn--secondary"
        disabled
        aria-disabled="true"
        onClick={() => onUnavailable('Inspect task store')}
      >
        Inspect task store
      </button>
    </div>
  )
}

function CompatibleStoreRow({
  view,
  onUnavailable,
}: {
  readonly view: SettingsGeneralRowView
  readonly onUnavailable: (label: string) => void
}) {
  return (
    <div className="hd-form-row" style={{ minHeight: 40 }}>
      <div className="hd-form-row__label">
        <span style={LABEL_STYLE}>
          {view.glyph === 'done' ? (
            <span className="hd-glyph hd-glyph--done" aria-hidden="true">
              <Icon name="check" size="sm" />
            </span>
          ) : null}
          {view.title}
        </span>
      </div>
      <button
        type="button"
        className="hd-btn hd-btn--secondary"
        onClick={() => onUnavailable(view.actionLabel ?? 'Inspect task store')}
      >
        {view.actionLabel ?? 'Inspect task store'}
      </button>
    </div>
  )
}
