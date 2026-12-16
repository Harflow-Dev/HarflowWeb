import type {
  TaskChangesEntryRef,
  TaskChangesLoad,
  TaskChangesObservation,
  TaskEventsLoad,
  TaskEventsObservation,
  TaskId,
  TaskObservation,
} from '../model'
import {
  IDLE_EVENTS_EARLIER,
  type EventsEarlierState,
  type TaskChangesTextPanel,
  type TaskChangesTurnMember,
} from '../presentation/taskState'
import { changesTabCount } from '../presentation/taskChangesCounts'
import { changesLifecycleFor } from '../presentation/taskChangesLifecycle'
import { eventsLifecycleFor } from '../presentation/taskEventsLifecycle'
import {
  IDLE_ARTIFACTS,
  type TaskArtifactsPaneState,
} from '../presentation/taskArtifactsState'
import { TaskArtifactsBody } from './TaskArtifactsBody'
import { TaskChangesBody } from './TaskChangesBody'
import { TaskEventsM05Body } from './TaskEventsM05Body'
import {
  TASK_PANE_ARTIFACTS_TAB_ID,
  TASK_PANE_ASIDE_ID,
  TASK_PANE_CHANGES_TAB_ID,
  TASK_PANE_EVENTS_TAB_ID,
  TASK_PANE_PANEL_ID,
  TaskPaneTabs,
} from './TaskPaneTabs'

export type TaskChangesPaneProps = {
  readonly load: TaskChangesLoad
  readonly list: TaskChangesObservation | null
  readonly taskObservation: TaskObservation
  readonly selectedEntry: TaskChangesEntryRef | null
  readonly expandedRepos: readonly string[]
  readonly turns: readonly TaskChangesTurnMember[] | null
  readonly textPanels: readonly TaskChangesTextPanel[] | null
  readonly onSelectEntry: (entry: TaskChangesEntryRef) => void
  readonly onSelectTurn: (taskId: TaskId) => void
  readonly onToggleRepo: (repositoryRoot: string, expanded: boolean) => void
  readonly onClosePane: () => void
  readonly onUnavailable: (label: string) => void
  readonly paneTab?: 'changes' | 'events' | 'artifacts'
  readonly eventsLoad?: TaskEventsLoad
  readonly eventsList?: TaskEventsObservation | null
  readonly eventsEarlier?: EventsEarlierState
  readonly eventsFactsReveal?:
    | 'enforcement'
    | 'notices'
    | 'continuity'
    | 'reported'
    | null
  readonly eventsFactsRevealSeq?: number
  readonly eventsFactsRevealFocus?: boolean
  readonly onSelectTab: (tab: 'changes' | 'events' | 'artifacts') => void
  readonly onLoadEarlier: () => void
  readonly artifacts?: TaskArtifactsPaneState
  readonly onReadArtifacts?: (mode: 'first' | 'more') => void
}

/**
 * Read-only Changes side pane. Recorded repository observations only —
 * not Git, downloads, edits, or authorship proof.
 * The last `list` document stays mounted while a selected text loads.
 */
export function TaskChangesPane({
  load,
  list,
  taskObservation,
  selectedEntry,
  expandedRepos,
  turns,
  textPanels,
  onSelectEntry,
  onSelectTurn,
  onToggleRepo,
  onClosePane,
  onUnavailable,
  paneTab = 'changes',
  eventsLoad = { kind: 'loading' },
  eventsList = null,
  eventsEarlier = IDLE_EVENTS_EARLIER,
  eventsFactsReveal = null,
  eventsFactsRevealSeq = 0,
  eventsFactsRevealFocus = true,
  onSelectTab,
  onLoadEarlier,
  artifacts = IDLE_ARTIFACTS,
  onReadArtifacts = () => {},
}: TaskChangesPaneProps) {
  const observation = load.kind === 'ready' ? load.observation : list
  const lifecycle = changesLifecycleFor(
    taskObservation,
    observation?.capture ?? null,
  )
  const count = lifecycle === 'capture' ? changesTabCount(observation) : null
  const life = eventsLifecycleFor(taskObservation, { kind: 'loading' })
  const artifactsEnabled = life !== 'unavailable'
  // A remembered Artifacts tab on an unread task falls back to Changes.
  const tab = paneTab === 'artifacts' && !artifactsEnabled ? 'changes' : paneTab
  const eventsOpen = tab === 'events'
  const artifactsOpen = tab === 'artifacts'
  return (
    <aside
      id={TASK_PANE_ASIDE_ID}
      className="hd-pane hd-m05-pane"
      aria-label="Task details"
    >
      <TaskPaneTabs
        changesCount={count}
        artifactsCount={
          artifacts.count === null || life === 'notStarted'
            ? null
            : String(artifacts.count)
        }
        artifactsEnabled={artifactsEnabled}
        activeTab={tab}
        onSelectTab={onSelectTab}
        onClosePane={onClosePane}
        onUnavailable={onUnavailable}
      />
      <div
        className="hd-scroll hd-m05-panescroll"
        role="tabpanel"
        id={TASK_PANE_PANEL_ID}
        aria-labelledby={
          eventsOpen
            ? TASK_PANE_EVENTS_TAB_ID
            : artifactsOpen
              ? TASK_PANE_ARTIFACTS_TAB_ID
              : TASK_PANE_CHANGES_TAB_ID
        }
      >
        {artifactsOpen ? (
          <TaskArtifactsBody
            state={artifacts}
            notStarted={life === 'notStarted'}
            onRead={onReadArtifacts}
          />
        ) : eventsOpen ? (
          <TaskEventsM05Body
            taskObservation={taskObservation}
            load={eventsLoad}
            list={eventsList}
            earlier={eventsEarlier}
            factsReveal={eventsFactsReveal}
            factsRevealSeq={eventsFactsRevealSeq}
            factsRevealFocus={eventsFactsRevealFocus}
            onLoadEarlier={onLoadEarlier}
            onUnavailable={onUnavailable}
          />
        ) : (
          <TaskChangesBody
            load={load}
            list={list}
            taskObservation={taskObservation}
            selectedEntry={selectedEntry}
            expandedRepos={expandedRepos}
            turns={turns}
            textPanels={textPanels}
            onSelectEntry={onSelectEntry}
            onSelectTurn={onSelectTurn}
            onToggleRepo={onToggleRepo}
            onUnavailable={onUnavailable}
          />
        )}
      </div>
    </aside>
  )
}
