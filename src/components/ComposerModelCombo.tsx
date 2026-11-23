import type { HarnessOption, ModelId } from '../model'
import {
  modelListingNote,
  modelListingSuggestions,
} from '../presentation/modelListingNote'
import { Icon } from './Icon'

type Props = {
  readonly harness: HarnessOption | null
  readonly modelText: string
  readonly suggestionsOpen: boolean
  readonly disabled: boolean
  readonly onModelText: (value: string) => void
  readonly onSelectModel: (id: ModelId) => void
  readonly onSelectDefault: () => void
  readonly onSuggestionsOpen: (open: boolean) => void
}

/**
 * Editable Model combo (Design f8d7147): free text + Suggested models menu.
 * A typed model is never blocked by the listing.
 */
export function ComposerModelCombo(props: Props) {
  const note = modelListingNote(props.harness, props.harness?.modelsListing)
  const suggestions = modelListingSuggestions(
    props.harness,
    props.harness?.modelsListing,
  )
  const choices = [{ id: '', label: 'Default', isDefault: false }, ...suggestions]
  const canOpen = !props.disabled && choices.length > 1
  const open = props.suggestionsOpen && canOpen
  const selectedId = props.modelText.trim()

  return (
    <>
      <label className="hd-m04-menu-field hd-m04-model-field">
        Model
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
              if (event.key === 'Escape' && open) {
                event.preventDefault()
                props.onSuggestionsOpen(false)
              }
            }}
          />
          <button
            type="button"
            className="hd-m04-combo__toggle"
            aria-label="Suggested models"
            aria-expanded={open}
            disabled={!canOpen}
            onClick={() => props.onSuggestionsOpen(!open)}
          >
            <Icon name="chevron-down" />
          </button>
        </div>
        {open ? (
          <div className="hd-m04-combo__list" role="listbox" aria-label="Suggested models">
            {choices.map((choice) => {
              const selected =
                choice.id === ''
                  ? selectedId === ''
                  : selectedId === choice.id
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
        ) : null}
      </label>
      {note !== null ? (
        <div className="hd-m04-model-note">
          <p className="hd-field__hint" style={{ margin: 0 }}>
            {note.text}
          </p>
          {note.showsRetry ? (
            <button
              type="button"
              className="hd-btn hd-btn--ghost"
              title="Try again is unwired in this mock"
              onClick={() => undefined}
            >
              Try again
            </button>
          ) : null}
        </div>
      ) : null}
    </>
  )
}
