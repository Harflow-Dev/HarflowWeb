import type { RuntimeFact } from '../model'
import { settingsRuntimeRow } from '../presentation/settingsGeneralRows'
import type { SettingsGeneralRowView } from '../presentation/settingsGeneralRowTypes'
import { Icon } from './Icon'
import { SettingsRowGlyph } from './SettingsRowGlyph'
import { SkelLine } from './skeletonPrimitives'

const LABEL_STYLE = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 'var(--space-2)',
} as const

type Props = {
  readonly loading: boolean
  readonly runtime: RuntimeFact | null
  readonly onUnavailable: (label: string) => void
}

/** Harflow runtime section body for Settings → General. */
export function SettingsRuntimeRow({
  loading,
  runtime,
  onUnavailable,
}: Props) {
  if (loading || runtime === null) {
    return (
      <div className="hd-form-row" style={{ minHeight: 40 }}>
        <div className="hd-form-row__label">
          <SkelLine width={200} height={12} />
        </div>
      </div>
    )
  }
  const view = settingsRuntimeRow(runtime)
  if (runtime.kind === 'ready' || runtime.kind === 'unknown') {
    return <ReadyRuntimeRow view={view} />
  }
  return <ProgressRuntimeRow view={view} onUnavailable={onUnavailable} />
}

function ReadyRuntimeRow({ view }: { readonly view: SettingsGeneralRowView }) {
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
        {view.detail !== null ? (
          <span className="hd-form-row__hint">{view.detail}</span>
        ) : null}
      </div>
    </div>
  )
}

function ProgressRuntimeRow({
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
          <SettingsRowGlyph glyph={view.glyph} />
          {view.title}
        </span>
        {view.detail !== null ? (
          <span className="hd-form-row__hint">{view.detail}</span>
        ) : null}
      </div>
      {view.actionLabel !== null ? (
        <button
          type="button"
          className="hd-btn hd-btn--secondary"
          onClick={() => onUnavailable(view.actionLabel!)}
        >
          {view.actionLabel}
        </button>
      ) : null}
    </div>
  )
}
