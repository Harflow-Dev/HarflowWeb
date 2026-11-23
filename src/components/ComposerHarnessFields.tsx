import type { HarnessId, HarnessOption, ModelId } from '../model'
import { ComposerModelCombo } from './ComposerModelCombo'

const HINT_ID = 'm04-harness-hint'

type Props = {
  readonly harnesses: readonly HarnessOption[]
  readonly selectedHarnessId: HarnessId | null
  readonly modelText: string
  readonly modelSuggestionsOpen: boolean
  readonly qualificationHint: string | null
  readonly disabled: boolean
  readonly onSelectHarness: (id: HarnessId) => void
  readonly onModelText: (value: string) => void
  readonly onSelectModel: (id: ModelId) => void
  readonly onSelectDefaultModel: () => void
  readonly onModelSuggestionsOpen: (open: boolean) => void
}

function harnessOptionLabel(item: HarnessOption): string {
  if (item.notInstalled === true) return `${item.label} — not installed`
  return item.label
}

function HarnessSelect(props: {
  readonly harnesses: readonly HarnessOption[]
  readonly value: string
  readonly disabled: boolean
  readonly describedBy: string | undefined
  readonly onSelect: (id: HarnessId) => void
}) {
  return (
    <select
      value={props.value}
      disabled={props.disabled}
      aria-describedby={props.describedBy}
      aria-label="Harness"
      onChange={(event) => {
        const id = event.target.value as HarnessId
        const next = props.harnesses.find((h) => h.id === id)
        if (next === undefined || !next.available) return
        props.onSelect(id)
      }}
    >
      {props.harnesses.map((item) => (
        <option key={item.id} value={item.id} disabled={!item.available}>
          {harnessOptionLabel(item)}
        </option>
      ))}
    </select>
  )
}

/**
 * Centered harness picker body: Harness select + editable Model combo
 * (Design 854caae + model field amendment 2026-11-15).
 */
export function ComposerHarnessFields(props: Props) {
  const selected =
    props.harnesses.find((h) => h.id === props.selectedHarnessId) ?? null
  const hint = props.qualificationHint
  return (
    <>
      <label className="hd-m04-menu-field">
        Harness
        <HarnessSelect
          harnesses={props.harnesses}
          value={props.selectedHarnessId ?? ''}
          disabled={props.disabled}
          describedBy={hint !== null ? HINT_ID : undefined}
          onSelect={props.onSelectHarness}
        />
        {hint !== null ? (
          <span className="hd-field__hint" id={HINT_ID}>
            {hint}
          </span>
        ) : null}
      </label>
      <ComposerModelCombo
        harness={selected}
        modelText={props.modelText}
        suggestionsOpen={props.modelSuggestionsOpen}
        disabled={props.disabled}
        onModelText={props.onModelText}
        onSelectModel={props.onSelectModel}
        onSelectDefault={props.onSelectDefaultModel}
        onSuggestionsOpen={props.onModelSuggestionsOpen}
      />
    </>
  )
}
