import { IDLE_ARTIFACTS } from './taskArtifactsState'
import type { LoadTaskChangesUseCase } from '../application'
import type {
  MessagingCapabilityLoad,
  ObservationHandle,
  TaskId,
} from '../model'
import {
  applyTaskChangesLoad,
  beginTaskChangesObservation,
} from './taskSessionChanges'
import { EMPTY_TASK_APPROVAL } from './taskApprovalChrome'
import { EMPTY_TASK_MESSAGING } from './taskQueuedMessages'
import {
  IDLE_EVENTS_EARLIER,
  type TaskScreenState,
} from './taskState'

export type ChangesPaneHost = {
  isDisposed(): boolean
  getState(): TaskScreenState
  readonly loadTaskChanges: LoadTaskChangesUseCase
  changesEpoch(): number
  bumpChangesEpoch(): number
  setChangesObservation(handle: ObservationHandle | null): void
  publish(next: TaskScreenState): void
}

/** Pane choices kept per task for the session. */
export type RememberedPane = {
  readonly open: boolean
  readonly tab: 'changes' | 'events' | 'artifacts'
  readonly decided: boolean
}

/** Pane choices per task id, kept for the session. */
export class PaneMemory {
  private readonly byTask = new Map<TaskId, RememberedPane>()

  get(taskId: TaskId): RememberedPane | null {
    return this.byTask.get(taskId) ?? null
  }

  /** Keep the open state and tab so returning to this task restores them. */
  remember(state: TaskScreenState): void {
    const { selectedTaskId, changesPaneOpen, paneTab, paneOpenedOnce } = state
    if (selectedTaskId === null) return
    this.byTask.set(selectedTaskId, {
      open: changesPaneOpen,
      tab: paneTab,
      decided: paneOpenedOnce,
    })
  }
}

export function loadingTaskScreenState(
  taskId: TaskId,
  remembered: RememberedPane | null = null,
  messagingCapability: MessagingCapabilityLoad = { kind: 'loading' },
): TaskScreenState {
  return {
    selectedTaskId: taskId,
    load: { kind: 'loading' },
    commandChrome: null,
    overflowMenuOpen: false,
    overflowAnchorOmitted: false,
    dialog: null,
    dialogOpener: null,
    changesPaneOpen: false,
    changesQueryEntry: null,
    selectedChangeEntry: null,
    changesList: null,
    changesLoad: { kind: 'loading' },
    changesTurnTaskId: null,
    expandedRepos: [],
    changesTurns: null,
    changesTextPanels: null,
    paneTab: remembered?.tab ?? 'changes',
    paneOpenedOnce: remembered?.decided ?? false,
    eventsFactsReveal: null,
    eventsFactsRevealSeq: 0,
    eventsFactsRevealFocus: true,
    eventsList: null,
    eventsLoad: { kind: 'loading' },
    eventsEarlier: IDLE_EVENTS_EARLIER,
    artifacts: IDLE_ARTIFACTS,
    messagingChrome: EMPTY_TASK_MESSAGING,
    approvalChrome: EMPTY_TASK_APPROVAL,
    messagingCapability,
    followUpDraft: '',
    composerEdgeScrollEnd: false,
  }
}

export function toggledExpandedRepos(
  expandedRepos: readonly string[],
  repositoryRoot: string,
  expanded: boolean,
): readonly string[] | null {
  const has = expandedRepos.includes(repositoryRoot)
  if (expanded === has) return null
  return expanded
    ? [...expandedRepos, repositoryRoot]
    : expandedRepos.filter((root) => root !== repositoryRoot)
}

export function beginPaneChangesObservation(host: ChangesPaneHost): void {
  const state = host.getState()
  if (!state.selectedTaskId || !state.changesPaneOpen) return
  host.setChangesObservation(null)
  beginTaskChangesObservation({
    state,
    loadTaskChanges: host.loadTaskChanges,
    bumpEpoch: () => host.bumpChangesEpoch(),
    setHandle: (handle) => host.setChangesObservation(handle),
    isCurrent: (gen) => !host.isDisposed() && gen === host.changesEpoch(),
    apply: (load, gen, expectedTask, expectedEntry, expectedTurn) =>
      applyTaskChangesLoad({
        state: host.getState(),
        disposed: host.isDisposed(),
        epoch: host.changesEpoch(),
        gen,
        expectedTask,
        expectedEntry,
        expectedTurn,
        load,
        publish: (next) => host.publish(next),
      }),
  })
}
