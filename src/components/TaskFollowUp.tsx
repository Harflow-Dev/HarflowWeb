import { useState, type RefObject } from 'react'
import type { TaskStatusComposer } from '../presentation/taskStatusView'
import { TaskFollowUpBar } from './TaskFollowUpBar'

type Props = {
  readonly composer: TaskStatusComposer
  readonly onUnavailable?: ((label: string) => void) | undefined
  /** Opens the shared Stop confirmation (running / pending Stop control). */
  readonly onStop?: (() => void) | undefined
  /** Trailing-slot Stop (and Send when draft has text) for focus return. */
  readonly stopRef?: RefObject<HTMLButtonElement | null> | undefined
  /** Seeded draft for running-composer-draft preview scenarios. */
  readonly initialDraft?: string | undefined
}

/**
 * Follow-up composer. Running tasks use the approved trailing slot: icon-only
 * Stop when the draft is empty, queued Send when it has text; Send now only
 * with a nonblank draft while messaging.v1 is supported. Send stays mock-only.
 */
export function TaskFollowUp({
  composer,
  onUnavailable,
  onStop,
  stopRef,
  initialDraft = '',
}: Props) {
  // Derive from the seed until the person edits; avoids setState-in-effect.
  const [editedDraft, setEditedDraft] = useState<string | null>(null)
  const draft = editedDraft ?? initialDraft
  const hasText = draft.trim().length > 0
  const offerSendNow = composer.showSendNow && hasText
  // Stop stays while messaging is loading or unsupported, even with a draft.
  const trailingIsSend =
    composer.showSendNow && composer.stopMode === 'stop' && hasText

  return (
    <div
      className="hw-task-composer hd-m05-composer"
      style={{
        flex: 'none',
        width: '100%',
        maxWidth: 'var(--content-width)',
        margin: '0 auto',
        padding: 'var(--space-1) var(--space-6) var(--space-4)',
      }}
    >
      <form
        className={`hd-composer${composer.trailingSlot ? ' hd-m05-composer-proposal' : ''}`}
        aria-label="Follow-up"
        onSubmit={(event) => {
          event.preventDefault()
          if (!hasText) return
          onUnavailable?.('Send')
        }}
      >
        <label className="hd-sr" htmlFor="followup">
          Message this task
        </label>
        <textarea
          id="followup"
          className="hd-composer__input"
          rows={1}
          placeholder={composer.placeholder}
          style={{ minHeight: 26 }}
          value={composer.locked && !composer.trailingSlot ? '' : draft}
          readOnly={composer.locked && !composer.trailingSlot}
          aria-readonly={composer.locked && !composer.trailingSlot ? true : undefined}
          disabled={composer.locked}
          onChange={(event) => {
            if (composer.locked) return
            setEditedDraft(event.target.value)
          }}
        />
        <TaskFollowUpBar
          composer={composer}
          offerSendNow={offerSendNow}
          trailingIsSend={trailingIsSend}
          stopRef={stopRef}
          onStop={onStop}
          onUnavailable={onUnavailable}
        />
      </form>
    </div>
  )
}
