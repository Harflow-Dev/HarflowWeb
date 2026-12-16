import type { RunComposerLock } from '../presentation/workflowRunMessageLocks'
import { Icon } from './Icon'

type Props = {
  readonly laneId: string
  readonly composerName: string
  readonly lock: RunComposerLock
  /** Describes the mock-unavailable composer while it is open. */
  readonly unavailableId: string
}

/**
 * A Parallel lane's composer. Open, it is the mock-unavailable composer; a
 * settled or cancelling run locks it with the reason as its placeholder; an
 * unsupported runtime empties and disables it (Design 461e10c run-message-locks).
 */
export function WorkflowRunLaneComposer({ laneId, composerName, lock, unavailableId }: Props) {
  const messageLabel = `Message ${composerName}`
  const sendLabel = `Send to ${composerName}`
  const reason = lock.kind === 'locked' ? lock.reason : null
  // A locked or unsupported composer says nothing about the mock: the lock
  // (or, unsupported, nothing at all) is the reason.
  const describedBy = lock.kind === 'open' ? unavailableId : undefined
  const placeholder = reason ?? (lock.kind === 'unsupported' ? '' : messageLabel)
  return (
    <div className="hd-lane__foot">
      <form
        className="hd-composer"
        aria-label={messageLabel}
        style={{
          padding: 'var(--space-2) var(--space-2) var(--space-2) var(--space-3)',
          flexDirection: 'row',
          alignItems: 'center',
        }}
        onSubmit={(event) => event.preventDefault()}
      >
        {reason !== null ? <Icon name="lock" size="sm" /> : null}
        <label className="hd-sr" htmlFor={`msg-${laneId}`}>
          {messageLabel}
        </label>
        <textarea
          id={`msg-${laneId}`}
          className="hd-composer__input"
          rows={1}
          placeholder={placeholder}
          style={{ minHeight: reason !== null ? 40 : 24 }}
          disabled
          aria-disabled="true"
          aria-describedby={describedBy}
        />
        <button
          type="submit"
          className="hd-composer__send"
          aria-label={sendLabel}
          disabled
          aria-disabled="true"
          aria-describedby={describedBy}
          style={{ width: 28, height: 28 }}
        >
          <Icon name="arrow-up" />
        </button>
      </form>
    </div>
  )
}
