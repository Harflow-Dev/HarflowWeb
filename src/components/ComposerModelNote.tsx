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
          title="Try again is unwired in this mock"
          onClick={() => undefined}
        >
          Try again
        </button>
      ) : null}
    </div>
  )
}
