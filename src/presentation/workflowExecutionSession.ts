import type {
  LoadMessagingCapabilityUseCase,
  LoadWorkflowExecutionUseCase,
} from '../application'
import type {
  WorkflowNodeId,
  WorkflowRunId,
  WorkflowRunLoad,
} from '../model'
import { SuspendableObservation } from './suspendableObservation'
import { workflowRunGoalFormAllowed, type WorkflowRunGoalForm } from './workflowRunGoal'
import { MessagingCapabilityWatch } from './taskMessagingCapabilityWatch'
import {
  effectiveWorkflowRunViewMode,
  workflowRunHasParallel,
  type WorkflowRunViewMode,
} from './workflowRunParallel'
import {
  initialWorkflowExecutionState,
  type WorkflowExecutionScreenState,
  type WorkflowRunPaneChange,
} from './workflowExecutionState'

export type WorkflowExecutionListener = (state: WorkflowExecutionScreenState) => void

/**
 * Read-only run observation.
 * A callback applies only for the open run id and observation generation.
 */
export class WorkflowExecutionSession {
  private state = initialWorkflowExecutionState()
  private readonly watch = new SuspendableObservation()
  private readonly listeners = new Set<WorkflowExecutionListener>()
  private readonly loadRun: LoadWorkflowExecutionUseCase
  private readonly capability: MessagingCapabilityWatch | null

  /**
   * Without a capability source the capability stays loading, which never
   * locks a composer.
   */
  constructor(
    loadRun: LoadWorkflowExecutionUseCase,
    loadMessagingCapability: LoadMessagingCapabilityUseCase | null = null,
  ) {
    this.loadRun = loadRun
    this.capability = loadMessagingCapability
      ? new MessagingCapabilityWatch(loadMessagingCapability, (load) =>
          this.publish({ ...this.state, messagingCapability: load }),
        )
      : null
  }

  subscribe(listener: WorkflowExecutionListener): () => void {
    this.listeners.add(listener)
    listener(this.state)
    return () => {
      this.listeners.delete(listener)
    }
  }

  getState(): WorkflowExecutionScreenState {
    return this.state
  }

  start(): void {
    this.watch.reopen()
    this.capability?.start()
    const id = this.state.runId
    if (id === null) return
    this.begin(id)
  }

  /** Gate leave: cancel run reads; keep run identity for resume. */
  suspend(): void {
    if (!this.watch.suspend()) return
    this.capability?.stop()
    if (this.state.runId !== null) {
      this.publish({
        ...this.state,
        load: { kind: 'loading', title: knownWorkflowRunTitle(this.state.load, this.state.runId) },
      })
    }
  }

  /**
   * Suspended → reopen reads. Never started or disposed → start().
   * Already running and not suspended → no-op.
   */
  resume(): void {
    if (this.watch.isDisposed) {
      this.start()
      return
    }
    if (!this.watch.isSuspended) {
      if (this.watch.generation === 0) this.start()
      return
    }
    this.watch.resume()
    this.capability?.start()
    const id = this.state.runId
    if (id === null) return
    this.begin(id)
  }

  dispose(): void {
    this.capability?.stop()
    this.watch.dispose()
  }

  open(id: WorkflowRunId): void {
    // Record selection while suspended; resume() opens the read.
    if (this.watch.isSuspended) {
      this.publish({ ...this.fresh(), runId: id })
      return
    }
    const gen = this.watch.begin()
    this.publish({ ...this.fresh(), runId: id })
    if (!this.watch.accepts(gen)) return
    this.watchRun(id, gen)
  }

  close(): void {
    this.watch.begin()
    this.publish(this.fresh())
  }

  /** The initial run state, keeping the engine-wide messaging capability. */
  private fresh(): WorkflowExecutionScreenState {
    return { ...initialWorkflowExecutionState(), messagingCapability: this.state.messagingCapability }
  }

  /** Remember a node choice. Does not write the observation's selected node. */
  selectNode(nodeId: WorkflowNodeId | null): void {
    const current = this.state
    if (current.runId === null || current.load.kind !== 'ready') return
    if (current.load.run.runId !== current.runId) return
    this.publish({ ...current, selectedNodeId: nodeId, orchestratorSelected: false })
  }

  /** Select or clear the orchestrator card. Selecting it clears a node choice. */
  selectOrchestrator(selected: boolean): void {
    const current = this.state
    if (current.runId === null || current.load.kind !== 'ready') return
    if (current.load.run.runId !== current.runId) return
    if (selected && current.load.run.orchestrator.conversation === null) return
    this.publish({
      ...current,
      selectedNodeId: selected ? null : current.selectedNodeId,
      orchestratorSelected: selected,
    })
  }

  /**
   * Run pane choices (Design parallel-run-pane): deselect or reselect the
   * run's step, and hide or show the pane. Only for a run with an overview.
   */
  setRunPane(change: WorkflowRunPaneChange): void {
    const current = this.state
    if (current.runId === null || current.load.kind !== 'ready') return
    if (current.load.run.runId !== current.runId) return
    if (current.load.run.overview === undefined) return
    let next = current
    if (change.stepSelected !== undefined) {
      next = {
        ...next,
        selectedNodeId: null,
        orchestratorSelected: false,
        noStepSelected: !change.stepSelected,
      }
    }
    if (change.hidden !== undefined) next = { ...next, runPaneHidden: change.hidden }
    if (next !== current) this.publish(next)
  }

  /**
   * Open, edit or close the revise goal form (Design `workflow-run/revise-goal`).
   * Presentation only: nothing is sent. Ignored unless the run allows a revision.
   */
  setGoalForm(form: WorkflowRunGoalForm | null): void {
    const current = this.state
    if (current.runId === null || current.load.kind !== 'ready') return
    if (current.load.run.runId !== current.runId) return
    if (form !== null && !workflowRunGoalFormAllowed(current.load.run.goalRevision)) return
    if (form === null && current.goalForm === null) return
    this.publish({ ...current, goalForm: form })
  }

  /** Presentation-only Graph / Parallel choice. Does not mutate the observation. */
  setViewMode(mode: WorkflowRunViewMode): void {
    const current = this.state
    if (current.runId === null) return
    if (current.load.kind === 'loading') {
      this.publish({ ...current, viewMode: mode })
      return
    }
    if (current.load.kind !== 'ready') return
    if (current.load.run.runId !== current.runId) return
    if (mode === 'parallel' && !workflowRunHasParallel(current.load.run)) return
    this.publish({ ...current, viewMode: mode })
  }

  private begin(id: WorkflowRunId): void {
    const gen = this.watch.begin()
    // A re-read keeps the name already shown: the run is still the one opened.
    this.publish({
      ...this.state,
      load: { kind: 'loading', title: knownWorkflowRunTitle(this.state.load, id) },
    })
    if (!this.watch.accepts(gen)) return
    this.watchRun(id, gen)
  }

  private watchRun(id: WorkflowRunId, gen: number): void {
    this.watch.attach(
      this.loadRun.observe(id, (load) => this.apply(id, gen, load)),
      gen,
    )
  }

  private apply(id: WorkflowRunId, gen: number, load: WorkflowRunLoad): void {
    if (!this.watch.accepts(gen) || this.state.runId !== id) return
    if (load.kind === 'ready' && load.run.runId !== id) return
    // A loading read keeps the choices, as begin() and suspend() do; ready re-checks them.
    const loading = load.kind === 'loading'
    this.publish({
      runId: id,
      load,
      selectedNodeId: loading
        ? this.state.selectedNodeId
        : selectionStillPresent(this.state.selectedNodeId, load),
      orchestratorSelected: loading
        ? this.state.orchestratorSelected
        : orchestratorStillPresent(this.state.orchestratorSelected, load),
      viewMode: effectiveWorkflowRunViewMode(this.state.viewMode, load),
      noStepSelected: this.state.noStepSelected && (loading || hasOverview(load)),
      runPaneHidden: this.state.runPaneHidden && (loading || hasOverview(load)),
      messagingCapability: this.state.messagingCapability,
      goalForm:
        loading ||
        (load.kind === 'ready' && workflowRunGoalFormAllowed(load.run.goalRevision))
          ? this.state.goalForm
          : null,
    })
  }

  private publish(next: WorkflowExecutionScreenState): void {
    if (this.watch.isDisposed) return
    this.state = next
    for (const listener of this.listeners) listener(this.state)
  }
}

/** Drop a choice the new observation no longer contains. A later return does not restore it. */
function selectionStillPresent(
  selected: WorkflowNodeId | null,
  load: WorkflowRunLoad,
): WorkflowNodeId | null {
  if (selected === null || load.kind !== 'ready') return null
  const node = load.run.nodes.some((item) => item.id === selected)
  const inspector = load.run.onDemand.some((item) => item.nodeId === selected)
  return node && inspector ? selected : null
}

function hasOverview(load: WorkflowRunLoad): boolean {
  return load.kind === 'ready' && load.run.overview !== undefined
}

/** Keep the orchestrator choice while the observation still carries its conversation. */
function orchestratorStillPresent(selected: boolean, load: WorkflowRunLoad): boolean {
  return selected && load.kind === 'ready' && load.run.orchestrator.conversation !== null
}

/** The workflow's name as far as the current load of this run knows it. */
function knownWorkflowRunTitle(
  load: WorkflowRunLoad,
  id: WorkflowRunId,
): string | null {
  if (load.kind === 'ready') return load.run.runId === id ? load.run.title : null
  if (load.kind === 'loading') return load.title ?? null
  return null
}
