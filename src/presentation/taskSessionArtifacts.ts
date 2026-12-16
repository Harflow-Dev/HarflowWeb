import type { LoadTaskArtifactsUseCase } from '../application'
import type { ObservationHandle } from '../model'
import {
  applyFirstArtifactsRead,
  applyMoreArtifactsRead,
  LOADING_ARTIFACTS,
} from './taskArtifactsState'
import { eventsReadAllowed } from './taskSessionEvents'
import type { TaskScreenState } from './taskState'

/** Narrow capabilities the session lends to the Artifacts tab reads. */
export type ArtifactsPaneHost = {
  isDisposed(): boolean
  getState(): TaskScreenState
  publish(next: TaskScreenState): void
  readonly loadTaskArtifacts: LoadTaskArtifactsUseCase
  artifactsEpoch(): number
  bumpArtifactsEpoch(): number
  setArtifactsObservation(handle: ObservationHandle | null): void
}

/** First read, or the next page after the loaded rows. */
export type ArtifactsReadMode = 'first' | 'more'

/**
 * The Artifacts tab reads only while the pane shows it, for a task that has
 * started and whose status was read (task-artifacts.v1 has no wire loading
 * state; pending and unread tasks draw their lifecycle note without a read).
 */
export function artifactsReadAllowed(state: TaskScreenState): boolean {
  return (
    state.load.kind === 'ready' &&
    state.changesPaneOpen &&
    state.paneTab === 'artifacts' &&
    eventsReadAllowed(state)
  )
}

/** Start one page read. The answer is dropped if the task or epoch moved. */
export function beginPaneArtifactsRead(
  host: ArtifactsPaneHost,
  mode: ArtifactsReadMode,
): void {
  const state = host.getState()
  const taskId = state.selectedTaskId
  if (host.isDisposed() || taskId === null) return
  if (!artifactsReadAllowed(state)) return
  const cursor = mode === 'more' ? state.artifacts.nextCursor : null
  if (mode === 'more' && cursor === null) return
  const gen = host.bumpArtifactsEpoch()
  host.publish({
    ...state,
    artifacts:
      mode === 'first'
        ? LOADING_ARTIFACTS
        : { ...state.artifacts, more: 'loading' },
  })
  const handle = host.loadTaskArtifacts.read({ taskId, cursor }, (read) => {
    if (host.isDisposed() || gen !== host.artifactsEpoch()) return
    const current = host.getState()
    if (current.selectedTaskId !== taskId) return
    host.setArtifactsObservation(null)
    host.publish({
      ...current,
      artifacts:
        mode === 'first'
          ? applyFirstArtifactsRead(read)
          : applyMoreArtifactsRead(current.artifacts, read),
    })
  })
  // A synchronous answer already cleared the slot; keep only a pending read.
  const after = host.getState().artifacts
  const pending =
    gen === host.artifactsEpoch() &&
    (mode === 'first' ? after.status === 'loading' : after.more === 'loading')
  if (pending) host.setArtifactsObservation(handle)
}
