import type { ModelId } from '../model'
import { Icon } from './Icon'

type Choice = {
  readonly id: string
  readonly label: string
  readonly isDefault: boolean
}

type Props = {
  readonly choices: readonly Choice[]
  readonly selectedId: string
  readonly onSelectDefault: () => void
  readonly onSelectModel: (id: ModelId) => void
}

/** Floating Suggested models list beside the Model combo. */
export function ComposerModelSuggestions(props: Props) {
  return (
    <div className="hd-m04-combo__list" role="listbox" aria-label="Suggested models">
      {props.choices.map((choice) => {
        const selected =
          choice.id === ''
            ? props.selectedId === ''
            : props.selectedId === choice.id
        return (
          <button
            key={choice.id || 'default'}
            type="button"
            role="option"
            aria-selected={selected}
            className={`hd-menu__item hd-m04-combo__option${selected ? ' is-selected' : ''}`}
            onClick={() => {
              if (choice.id === '') props.onSelectDefault()
              else props.onSelectModel(choice.id as ModelId)
            }}
          >
            <Icon name="check" />
            <span className="hd-m04-combo__label">{choice.label}</span>
            {choice.isDefault ? (
              <span className="hd-m04-combo__tag">default</span>
            ) : null}
          </button>
        )
      })}
    </div>
  )
}
