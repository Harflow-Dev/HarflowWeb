import { IDLE_ARTIFACTS } from './taskArtifactsState'
import type { TaskChangesEntryRef, TaskId } from '../model'
import { changesEntriesEqual } from './taskSessionChanges'
import {
  IDLE_EVENTS_EARLIER,
  type TaskChangesChrome,
  type TaskScreenState,
} from './taskState'

export {
  PaneMemory,
  beginPaneChangesObservation,
  loadingTaskScreenState,
  toggledExpandedRepos,
  type ChangesPaneHost,
  type RememberedPane,
} from './taskSessionPaneMemory'

export function seededChangesChromeState(
  state: TaskScreenState,
  taskId: TaskId,
  chrome: TaskChangesChrome,
): TaskScreenState | null {
  if (state.selectedTaskId !== taskId) return null
  if (!state.changesPaneOpen) return null
  return {
    ...state,
    changesQueryEntry:
      chrome.selectedEntry !== undefined
        ? chrome.selectedEntry
        : state.changesQueryEntry,
    selectedChangeEntry:
      chrome.selectedEntry !== undefined
        ? chrome.selectedEntry
        : state.selectedChangeEntry,
    changesTurnTaskId:
      chrome.turnTaskId !== undefined
        ? chrome.turnTaskId
        : state.changesTurnTaskId,
    expandedRepos:
      chrome.expandedRepos !== undefined
        ? chrome.expandedRepos
        : state.expandedRepos,
    changesTurns: chrome.turns ?? state.changesTurns,
    changesTextPanels: chrome.textPanels ?? state.changesTextPanels,
    changesLoad: { kind: 'loading' },
  }
}

export function selectedEntryState(
  state: TaskScreenState,
  entry: TaskChangesEntryRef,
  hasObservation: boolean,
): TaskScreenState | null {
  if (!state.changesPaneOpen) return null
  // Inline disclosure: activating the open row collapses it. Drop that entry's
  // loaded text so a quick re-expand is not blocked by the ready early-return,
  // without forcing a full Changes list reload.
  if (changesEntriesEqual(entry, state.selectedChangeEntry)) {
    const changesLoad =
      state.changesLoad.kind === 'ready' &&
      changesEntriesEqual(
        state.changesLoad.observation.text?.entry ?? null,
        entry,
      )
        ? {
            kind: 'ready' as const,
            observation: { ...state.changesLoad.observation, text: null },
          }
        : state.changesLoad
    return {
      ...state,
      changesQueryEntry: null,
      selectedChangeEntry: null,
      changesLoad,
    }
  }
  if (
    state.changesLoad.kind === 'ready' &&
    changesEntriesEqual(state.changesLoad.observation.text?.entry ?? null, entry) &&
    hasObservation &&
    (changesEntriesEqual(state.changesQueryEntry, entry) ||
      state.changesQueryEntry === null)
  ) {
    return null
  }
  if (
    changesEntriesEqual(entry, state.changesQueryEntry) &&
    hasObservation &&
    state.changesLoad.kind !== 'loading'
  ) {
    return null
  }
  return {
    ...state,
    changesQueryEntry: entry,
    selectedChangeEntry: entry,
    changesLoad: { kind: 'loading' },
  }
}

export function selectedTurnState(
  state: TaskScreenState,
  turnTaskId: TaskId,
): TaskScreenState | null {
  if (!state.changesPaneOpen) return null
  if (turnTaskId === state.changesTurnTaskId) return null
  const opened = state.selectedTaskId
  const nextTurn = turnTaskId === opened ? null : turnTaskId
  return {
    ...state,
    changesTurnTaskId: nextTurn,
    changesQueryEntry: null,
    selectedChangeEntry: null,
    changesList: null,
    changesLoad: { kind: 'loading' },
    // Each turn is its own capture: expansion restarts from that turn's defaults.
    expandedRepos: [],
  }
}

export function closedChangesPaneState(state: TaskScreenState): TaskScreenState {
  return {
    ...state,
    changesPaneOpen: false,
    // paneTab and paneOpenedOnce stay so reopen keeps the person's choice.
    eventsFactsReveal: null,
    eventsFactsRevealFocus: true,
    changesQueryEntry: null,
    selectedChangeEntry: null,
    changesList: null,
    changesLoad: { kind: 'loading' },
    changesTurnTaskId: null,
    expandedRepos: [],
    changesTurns: null,
    changesTextPanels: null,
    eventsList: null,
    eventsLoad: { kind: 'loading' },
    eventsEarlier: IDLE_EVENTS_EARLIER,
    artifacts: IDLE_ARTIFACTS,
  }
}

/**
 * Pane opened with a tab. `decided` records that the tab is final: either
 * chosen explicitly or resolved against a known status. An open during load
 * stays undecided until the status arrives.
 */
export function openedChangesPaneState(
  state: TaskScreenState,
  paneTab: 'changes' | 'events' | 'artifacts',
  decided: boolean,
): {
  readonly next: TaskScreenState
  readonly observeChanges: boolean
  readonly observeEvents: boolean
} {
  const transcriptEvents =
    state.load.kind === 'ready' && state.load.observation.detailsPane === 'events'
  const eventsTab = paneTab === 'events'
  // Changes stays observed on every pane tab so the Changes count remains accurate
  // while Events is selected (design paneHtml uses CHANGES[…].count independently).
  return {
    observeChanges: !transcriptEvents,
    observeEvents: !transcriptEvents && eventsTab,
    next: {
      ...state,
      changesPaneOpen: true,
      paneTab,
      paneOpenedOnce: decided,
      changesQueryEntry: null,
      selectedChangeEntry: null,
      changesList: null,
      changesLoad: { kind: 'loading' },
      changesTurnTaskId: null,
      expandedRepos: [],
      changesTurns: null,
      changesTextPanels: null,
      eventsList: null,
      eventsLoad: { kind: 'loading' },
      eventsEarlier: IDLE_EVENTS_EARLIER,
      artifacts: IDLE_ARTIFACTS,
    },
  }
}
