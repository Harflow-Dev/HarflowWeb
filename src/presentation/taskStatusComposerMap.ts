import type { MessagingCapabilityLoad, TaskObservation } from '../model'
import { TASK_COMPOSER } from './taskStatusCopy'
import type {
  TaskCommandChrome,
  TaskComposerStopMode,
  TaskStatusComposer,
} from './taskStatusTypes'

function settledComposer(showSendNow = false): TaskStatusComposer {
  return {
    placeholder: TASK_COMPOSER.placeholderDefault,
    locked: false,
    hint: TASK_COMPOSER.hintDefault,
    stopMode: 'hidden',
    showSendNow,
    trailingSlot: false,
  }
}

function runningComposer(
  stopMode: TaskComposerStopMode,
  showSendNow: boolean,
): TaskStatusComposer {
  return {
    placeholder: TASK_COMPOSER.placeholderDefault,
    locked: false,
    hint: TASK_COMPOSER.hintDefault,
    stopMode,
    showSendNow,
    trailingSlot: true,
  }
}

function lockedComposer(
  placeholder: string,
  stopMode: TaskComposerStopMode = 'hidden',
): TaskStatusComposer {
  return {
    placeholder,
    locked: true,
    hint: '',
    stopMode,
    showSendNow: false,
    trailingSlot: false,
  }
}

/** messaging.v1 unsupported: no placeholder, no hint, no Send now. */
function messagingLockedComposer(
  stopMode: TaskComposerStopMode,
): TaskStatusComposer {
  return {
    placeholder: '',
    locked: true,
    hint: '',
    stopMode,
    showSendNow: false,
    trailingSlot: true,
  }
}

export function composerFor(
  observation: TaskObservation,
  chrome: TaskCommandChrome,
  messaging: MessagingCapabilityLoad,
): TaskStatusComposer {
  if (observation.statusRead.kind === 'unread') {
    return lockedComposer(TASK_COMPOSER.placeholderLockedUnavailable)
  }

  if (chrome === 'continue-unknown') {
    return lockedComposer(TASK_COMPOSER.placeholderLockedUnknown)
  }

  const status = observation.statusRead.status

  if (status === 'taken_over') {
    return lockedComposer(TASK_COMPOSER.placeholderLockedTakenOver)
  }

  if (chrome === 'continue-starting') {
    return lockedComposer(TASK_COMPOSER.placeholderLockedStarting)
  }

  if (status === 'pending') {
    return {
      ...lockedComposer(TASK_COMPOSER.placeholderPending, 'stop'),
      locked: true,
    }
  }

  if (status === 'running') {
    const stopMode: TaskComposerStopMode =
      chrome === 'stop-requested' ? 'stopping' : 'stop'
    // An engine that reports no messaging.v1 locks the follow-up input. While
    // the capability is still loading the prior shell stays (no Send now), so
    // Send now never flashes in and then disappears. Once ready and supported,
    // Send now is also draft-dependent (Design 9cfcc3f; see review-notes).
    if (messaging.kind === 'ready' && !messaging.supported) {
      return messagingLockedComposer(stopMode)
    }
    if (stopMode === 'stopping') {
      return { ...runningComposer('stopping', false), locked: true }
    }
    const showSendNow = messaging.kind === 'ready' && messaging.supported
    return runningComposer(stopMode, showSendNow)
  }

  // Settled: messaging keeps the standard composer (no Send now).
  return settledComposer(false)
}
