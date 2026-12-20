import type { LoadWorkflowEditorUseCase } from '../application'
import type {
  ObservationHandle,
  WorkflowEditorLoad,
  WorkflowId,
  WorkflowNodeId,
} from '../model'
import { workflowEditorHasNode, type WorkflowEditorDefinition } from '../model'
import {
  applyFieldEdit,
  EMPTY_WORKFLOW_DRAFT,
  findWorkflowField,
  workflowDraftRequest,
  workflowFieldEditable,
  workflowNameMissing,
  type WorkflowEditorCommand,
  type WorkflowEditorDraftState,
} from './workflowEditorDraft'
import { dialogAllowed } from './workflowEditorMenu'
import {
  initialWorkflowEditorState,
  type WorkflowEditorScreenState,
} from './workflowEditorState'
import { adoptObservation } from './adoptObservation'

export type WorkflowEditorListener = (state: WorkflowEditorScreenState) => void

/**
 * Workflow editor: observes one definition and keeps an unsaved draft.
 * Callbacks apply only for the open definition id and observation generation;
 * validator answers only for the draft generation that asked.
 */
export class WorkflowEditorSession {
  private state = initialWorkflowEditorState()
  private epoch = 0
  /** Newest validator request per workflow; older answers are ignored. */
  private readonly checkGens = new Map<WorkflowId, number>()
  /** Last ready definition per workflow, to tell a re-publish from a change. */
  private readonly loaded = new Map<WorkflowId, string>()
  /** Workflows whose answer was lost to a disposal and must be asked again. */
  private readonly lost = new Set<WorkflowId>()
  private disposed = false
  private observation: ObservationHandle | null = null
  private readonly listeners = new Set<WorkflowEditorListener>()
  private readonly loadEditor: LoadWorkflowEditorUseCase

  constructor(loadEditor: LoadWorkflowEditorUseCase) {
    this.loadEditor = loadEditor
  }

  subscribe(listener: WorkflowEditorListener): () => void {
    this.listeners.add(listener)
    listener(this.state)
    return () => {
      this.listeners.delete(listener)
    }
  }

  getState(): WorkflowEditorScreenState {
    return this.state
  }

  start(): void {
    this.disposed = false
    const id = this.state.workflowId
    if (id === null) return
    this.begin(id)
  }

  dispose(): void {
    this.disposed = true
    this.epoch += 1
    this.observation?.cancel()
    this.observation = null
  }

  open(id: WorkflowId): void {
    this.epoch += 1
    const gen = this.epoch
    this.observation?.cancel()
    this.publish({ ...this.state, workflowId: id, load: { kind: 'loading' } })
    if (this.disposed || gen !== this.epoch) return
    this.watch(id, gen)
  }

  close(): void {
    this.epoch += 1
    this.observation?.cancel()
    this.observation = null
    this.publish({ ...this.state, workflowId: null, load: { kind: 'loading' } })
  }

  select(nodeId: WorkflowNodeId): void {
    const id = this.state.workflowId
    const load = this.state.load
    if (!id || load.kind !== 'ready' || load.definition.workflowId !== id) return
    if (!workflowEditorHasNode(load.definition, nodeId)) return
    this.publish({
      ...this.state,
      selections: { ...this.state.selections, [id]: nodeId },
    })
  }

  /** Apply one editor command to the open, loaded definition. */
  edit(command: WorkflowEditorCommand): void {
    const id = this.state.workflowId
    if (!id) return
    if (command.kind === 'retry') {
      if (this.state.load.kind === 'failed') this.begin(id)
      return
    }
    const load = this.state.load
    if (load.kind !== 'ready' || load.definition.workflowId !== id) return
    const definition = load.definition
    const draft = this.state.drafts[id] ?? EMPTY_WORKFLOW_DRAFT
    const next = this.reduce(definition, draft, command)
    if (next === draft) return
    const changed = next.edits !== draft.edits || next.name !== draft.name
    this.putDraft(id, changed ? this.recheck(id, definition, next) : next)
  }

  private reduce(
    definition: WorkflowEditorDefinition,
    draft: WorkflowEditorDraftState,
    command: Exclude<WorkflowEditorCommand, { kind: 'retry' }>,
  ): WorkflowEditorDraftState {
    switch (command.kind) {
      case 'field': {
        const found = findWorkflowField(definition, command.nodeId, command.fieldId)
        if (!found || !workflowFieldEditable(found.node, found.field)) return draft
        const kind = typeof command.value === 'boolean' ? 'switch' : 'value'
        if ((found.field.kind === 'switch') !== (kind === 'switch')) return draft
        return { ...draft, edits: applyFieldEdit(draft.edits, command.nodeId, found.field, command.value) }
      }
      case 'name':
        return definition.neverSaved === true ? { ...draft, name: command.value } : draft
      case 'dialog':
        if (command.dialog !== null && !dialogAllowed(definition, command.dialog)) return draft
        return { ...draft, dialog: command.dialog, missingMenuOpen: false, moreMenuOpen: false }
      case 'discard':
        if (definition.neverSaved === true) return draft
        return { ...EMPTY_WORKFLOW_DRAFT, nameFocusRequest: draft.nameFocusRequest }
      case 'missing-menu':
        return { ...draft, missingMenuOpen: command.open }
      case 'focus-name':
        return { ...draft, nameFocusRequest: draft.nameFocusRequest + 1 }
      case 'save-failed':
        return { ...draft, saveFailure: command.message }
      case 'more-menu':
        return { ...draft, moreMenuOpen: command.open, missingMenuOpen: false }
      case 'delete-failed':
        return definition.neverSaved === true ? draft : { ...draft, deleteFailure: command.message }
      case 'agent-request':
        return { ...draft, agentRequest: command.value }
      case 'builder-shown':
        return { ...draft, builder: command.session, dialog: null, moreMenuOpen: false, missingMenuOpen: false }
      case 'builder-return':
        return draft.builder === null ? draft : { ...draft, builder: null }
    }
  }

  /** Ask the validator about the new draft; a blank new name or no edits asks nothing. */
  private recheck(
    id: WorkflowId,
    definition: WorkflowEditorDefinition,
    draft: WorkflowEditorDraftState,
  ): WorkflowEditorDraftState {
    const gen = (this.checkGens.get(id) ?? 0) + 1
    this.checkGens.set(id, gen)
    const empty = Object.keys(draft.edits).length === 0 && definition.neverSaved !== true
    if (empty || workflowNameMissing(definition, draft)) {
      return { ...draft, check: { kind: 'idle' }, missingMenuOpen: false }
    }
    void this.loadEditor
      .validate({ workflowId: id, draft: workflowDraftRequest(definition, draft) })
      .then((validation) => {
        if (gen !== this.checkGens.get(id)) return
        if (this.disposed) {
          this.lost.add(id)
          return
        }
        const current = this.state.drafts[id] ?? EMPTY_WORKFLOW_DRAFT
        this.putDraft(id, { ...current, check: { kind: 'answered', validation } })
      })
    return { ...draft, check: { kind: 'checking' }, missingMenuOpen: false }
  }

  private putDraft(id: WorkflowId, draft: WorkflowEditorDraftState): void {
    this.publish({ ...this.state, drafts: { ...this.state.drafts, [id]: draft } })
  }

  private begin(id: WorkflowId): void {
    this.epoch += 1
    const gen = this.epoch
    this.observation?.cancel()
    // A re-read keeps the name already shown: the workflow is still the one opened.
    this.publish({
      ...this.state,
      load: { kind: 'loading', title: knownWorkflowEditorTitle(this.state.load, id) },
    })
    this.watch(id, gen)
  }

  private watch(id: WorkflowId, gen: number): void {
    adoptObservation(
      this.loadEditor.observe(id, (load) => this.apply(id, gen, load)),
      () => !this.disposed && gen === this.epoch,
      (handle) => {
        this.observation = handle
      },
    )
  }

  private apply(id: WorkflowId, gen: number, load: WorkflowEditorLoad): void {
    if (this.disposed || gen !== this.epoch || this.state.workflowId !== id) return
    if (load.kind === 'ready' && load.definition.workflowId !== id) return
    const selections = this.seedSelection(id, load)
    const drafts =
      load.kind === 'ready' ? this.recheckRetained(id, load.definition) : this.state.drafts
    this.publish({ ...this.state, selections, load, drafts })
  }

  /**
   * A changed definition (or a lost answer) invalidates the retained check;
   * a re-publish of the same definition does not. Returns the drafts to
   * publish together with the new load.
   */
  private recheckRetained(
    id: WorkflowId,
    definition: WorkflowEditorDefinition,
  ): WorkflowEditorScreenState['drafts'] {
    const key = JSON.stringify(definition)
    const previous = this.loaded.get(id)
    this.loaded.set(id, key)
    const lost = this.lost.delete(id)
    const stale = lost || (previous !== undefined && previous !== key)
    const draft = this.state.drafts[id]
    if (!stale || draft === undefined) return this.state.drafts
    return { ...this.state.drafts, [id]: this.recheck(id, definition, draft) }
  }

  private seedSelection(
    id: WorkflowId,
    load: WorkflowEditorLoad,
  ): WorkflowEditorScreenState['selections'] {
    if (load.kind !== 'ready' || this.state.selections[id] !== undefined) {
      return this.state.selections
    }
    const preferred = load.definition.defaultSelectedId
    const selected =
      preferred && workflowEditorHasNode(load.definition, preferred) ? preferred : null
    return { ...this.state.selections, [id]: selected }
  }

  private publish(next: WorkflowEditorScreenState): void {
    if (this.disposed) return
    this.state = next
    for (const listener of this.listeners) listener(this.state)
  }
}

/** The workflow's name as far as the current load knows it. */
function knownWorkflowEditorTitle(
  load: WorkflowEditorLoad,
  id: WorkflowId,
): string | null {
  if (load.kind === 'ready') {
    return load.definition.workflowId === id ? load.definition.title : null
  }
  if (load.kind === 'loading') return load.title ?? null
  return null
}
