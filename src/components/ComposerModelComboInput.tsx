import { Icon } from './Icon'

type Props = {
  readonly modelText: string
  readonly open: boolean
  readonly canOpen: boolean
  readonly disabled: boolean
  readonly onModelText: (value: string) => void
  readonly onSuggestionsOpen: (open: boolean) => void
}

/** Model free-text field and suggestions toggle. */
export function ComposerModelComboInput(props: Props) {
  return (
    <div className="hd-m04-combo">
      <input
        className="hd-m04-combo__input"
        type="text"
        value={props.modelText}
        placeholder="Default"
        disabled={props.disabled}
        aria-label="Model"
        onChange={(event) => props.onModelText(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && props.open) {
            event.preventDefault()
            props.onSuggestionsOpen(false)
          }
        }}
      />
      <button
        type="button"
        className="hd-m04-combo__toggle"
        aria-label="Suggested models"
        aria-expanded={props.open}
        disabled={!props.canOpen}
        onClick={() => props.onSuggestionsOpen(!props.open)}
      >
        <Icon name="chevron-down" />
      </button>
    </div>
  )
}
