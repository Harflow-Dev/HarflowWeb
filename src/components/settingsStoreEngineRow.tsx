import type { SettingsGeneralRowView } from '../presentation/settingsGeneralRowTypes'
import { CodeSpans } from './CodeSpans'
import { SettingsRowGlyph } from './SettingsRowGlyph'

const LABEL_STYLE = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 'var(--space-2)',
} as const

/** Engine / waiting store row: secondary button + message/details/note. */
export function SettingsStoreEngineRow({
  view,
  onUnavailable,
}: {
  readonly view: SettingsGeneralRowView
  readonly onUnavailable: (label: string) => void
}) {
  const disabled = view.disabled
  return (
    <>
      <div
        className={`hd-form-row${disabled ? ' hd-ev-disabled' : ''}`}
        style={{ minHeight: 40 }}
        aria-disabled={disabled ? true : undefined}
      >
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
            disabled={disabled}
            onClick={() => {
              if (disabled) return
              onUnavailable(view.actionLabel!)
            }}
          >
            {view.actionLabel}
          </button>
        ) : null}
      </div>
      <StoreEngineExtras view={view} disabled={disabled} />
    </>
  )
}

function StoreEngineExtras({
  view,
  disabled,
}: {
  readonly view: SettingsGeneralRowView
  readonly disabled: boolean
}) {
  return (
    <>
      {view.message !== null ? (
        <p className={`hd-ev-msg${disabled ? ' hd-ev-disabled' : ''}`}>
          <CodeSpans text={view.message} />
        </p>
      ) : null}
      {view.rows.length > 0 ? (
        <div className="hd-ev-details">
          {view.rows.map((row) => (
            <div key={`${row.label}:${row.value}`} className="hd-ev-detail">
              <span className="caption hd-faint">{row.label}</span>
              <span className="hd-ev-mono">{row.value}</span>
            </div>
          ))}
        </div>
      ) : null}
      {view.note !== null ? <p className="hd-ev-msg">{view.note}</p> : null}
    </>
  )
}
