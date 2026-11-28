import type { RefObject } from 'react'
import type { TaskStatusComposer } from '../presentation/taskStatusView'
import { QUEUED_MESSAGE_COPY } from '../presentation/queuedMessages'
import { TASK_COMPOSER } from '../presentation/taskStatusCopy'
import { Icon } from './Icon'
import {
  TASK_STOP_UNAVAILABLE_EXPLANATION,
  TASK_STOP_UNAVAILABLE_ID,
} from './taskUnavailable'

type BarProps = {
  readonly composer: TaskStatusComposer
  readonly offerSendNow: boolean
  readonly trailingIsSend: boolean
  readonly stopRef?: RefObject<HTMLButtonElement | null> | undefined
  readonly onStop?: (() => void) | undefined
  readonly onUnavailable?: ((label: string) => void) | undefined
}

/** Composer action bar: hint, Send now, trailing Stop/Send or secondary Stop. */
export function TaskFollowUpBar({
  composer,
  offerSendNow,
  trailingIsSend,
  stopRef,
  onStop,
  onUnavailable,
}: BarProps) {
  const hint = composer.trailingSlot
    ? offerSendNow
      ? composer.hint || TASK_COMPOSER.hintDefault
      : ''
    : composer.hint
  return (
    <div className="hd-composer__bar">
      {hint ? (
        <span className="caption hd-faint">{hint}</span>
      ) : (
        <span className="hd-composer__spacer" />
      )}
      {hint ? <span className="hd-composer__spacer" /> : null}
      {!composer.trailingSlot && composer.stopMode === 'stop' ? (
        <SecondaryStop stopRef={stopRef} onStop={onStop} />
      ) : null}
      {!composer.trailingSlot && composer.stopMode === 'stopping' ? (
        <StoppingButton />
      ) : null}
      {offerSendNow ? (
        <button
          type="button"
          className="hd-btn hd-btn--ghost hd-btn--sm"
          title={QUEUED_MESSAGE_COPY.sendNowTitle}
          onClick={(event) => {
            event.preventDefault()
            onUnavailable?.('Send now')
          }}
        >
          {QUEUED_MESSAGE_COPY.sendNowLabel}
        </button>
      ) : null}
      {composer.trailingSlot ? (
        <TrailingSlot
          composer={composer}
          trailingIsSend={trailingIsSend}
          stopRef={stopRef}
          onStop={onStop}
          onUnavailable={onUnavailable}
        />
      ) : (
        <button
          type="submit"
          className="hd-composer__send"
          aria-label="Send follow-up (unavailable in this slice)"
          title="Send follow-up — unavailable in this slice"
          disabled
        >
          <Icon name="arrow-up" />
        </button>
      )}
    </div>
  )
}

function SecondaryStop({
  stopRef,
  onStop,
}: {
  readonly stopRef?: RefObject<HTMLButtonElement | null> | undefined
  readonly onStop?: (() => void) | undefined
}) {
  return (
    <button
      ref={stopRef}
      type="button"
      className="hd-btn hd-btn--secondary hd-btn--sm"
      aria-label="Stop"
      onClick={(event) => {
        event.preventDefault()
        onStop?.()
      }}
    >
      <Icon name="stop" size="sm" /> Stop
    </button>
  )
}

function StoppingButton() {
  return (
    <button
      type="button"
      className="hd-btn hd-btn--secondary hd-btn--sm is-disabled"
      aria-disabled="true"
      aria-describedby={TASK_STOP_UNAVAILABLE_ID}
      aria-label="Stopping…"
      title={TASK_STOP_UNAVAILABLE_EXPLANATION}
      onClick={(event) => {
        event.preventDefault()
      }}
    >
      <Icon name="stop" size="sm" /> Stopping…
    </button>
  )
}

function TrailingSlot({
  composer,
  trailingIsSend,
  stopRef,
  onStop,
  onUnavailable,
}: {
  readonly composer: TaskStatusComposer
  readonly trailingIsSend: boolean
  readonly stopRef?: RefObject<HTMLButtonElement | null> | undefined
  readonly onStop?: (() => void) | undefined
  readonly onUnavailable?: ((label: string) => void) | undefined
}) {
  if (composer.stopMode === 'stopping') {
    return (
      <button
        ref={stopRef}
        type="button"
        className="hd-composer__send"
        aria-disabled="true"
        aria-describedby={TASK_STOP_UNAVAILABLE_ID}
        aria-label="Stopping…"
        title="Stopping…"
        onClick={(event) => {
          event.preventDefault()
        }}
      >
        <Icon name="stop" />
      </button>
    )
  }
  if (trailingIsSend) {
    // Enabled-looking (Design running-composer-draft); still unwired in the mock.
    // Keep the control focusable so Cancel on Stop confirmation can return here.
    return (
      <button
        ref={stopRef}
        type="submit"
        className="hd-composer__send"
        aria-label="Send"
        title="Send"
        onClick={(event) => {
          event.preventDefault()
          onUnavailable?.('Send')
        }}
      >
        <Icon name="arrow-up" />
      </button>
    )
  }
  return (
    <button
      ref={stopRef}
      type="button"
      className="hd-composer__send"
      aria-label="Stop task"
      title="Stop task"
      onClick={(event) => {
        event.preventDefault()
        onStop?.()
      }}
    >
      <Icon name="stop" />
    </button>
  )
}
