import type { HarnessOption, ModelId } from '../model'
import {
  modelListingNote,
  modelListingSuggestions,
} from '../presentation/modelListingNote'
import { ComposerModelComboInput } from './ComposerModelComboInput'
import { ComposerModelNote } from './ComposerModelNote'
import { ComposerModelSuggestions } from './ComposerModelSuggestions'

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
  const choices = [
    { id: '', label: 'Default', isDefault: false },
    ...suggestions,
  ]
  const canOpen = !props.disabled && choices.length > 1
  const open = props.suggestionsOpen && canOpen

  return (
    <>
      <label className="hd-m04-menu-field hd-m04-model-field">
        Model
        <ComposerModelComboInput
          modelText={props.modelText}
          open={open}
          canOpen={canOpen}
          disabled={props.disabled}
          onModelText={props.onModelText}
          onSuggestionsOpen={props.onSuggestionsOpen}
        />
        {open ? (
          <ComposerModelSuggestions
            choices={choices}
            selectedId={props.modelText.trim()}
            onSelectDefault={props.onSelectDefault}
            onSelectModel={props.onSelectModel}
          />
        ) : null}
      </label>
      {note !== null ? <ComposerModelNote note={note} /> : null}
    </>
  )
}
