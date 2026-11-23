import type { ModelListingNoteView } from '../presentation/modelListingNote'

type Props = {
  readonly note: ModelListingNoteView
}

/** Note (and optional Try again) under the Model combo. */
export function ComposerModelNote(props: Props) {
  return (
    <div className="hd-m04-model-note">
      <p className="hd-field__hint" style={{ margin: 0 }}>
        {props.note.text}
      </p>
      {props.note.showsRetry ? (
        <button
          type="button"
          className="hd-btn hd-btn--secondary hd-btn--sm"
          disabled
          aria-disabled="true"
          title="Try again is unavailable until listing retry is wired"
          aria-description="Try again is unavailable until listing retry is wired"
        >
          Try again
        </button>
      ) : null}
    </div>
  )
}
