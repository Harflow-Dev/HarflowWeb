import type {
  LoadContextUseCase,
  RetryRecentWorkOlderUseCase,
  StartTaskUseCase,
} from '../application'
import type {
  AccessLevel,
  Appearance,
  ContextLoad,
  HarnessId,
  ModelId,
  ObservationHandle,
  RepositoryId,
} from '../model'
import { withNewTaskCanSubmit } from './newTaskCanSubmit'
import {
  applyAccess,
  applyApprovals,
  applyDefaultModel,
  applyEffort,
  applyHarness,
  applyModel,
  applyModelSuggestionsOpen,
  applyModelText,
  applyNewTaskPrompt,
  applyOpenMenu,
  applyOptionsOpen,
  applyRecentRepository,
  applyRepository,
  applyRepositoryPath,
  applyRepositoryPathCommit,
  applyTurns,
} from './presenterNewTaskEdits'
import { RecentWorkOverlay } from './presenterRecentWorkOverlay'
import { submitNewTask } from './presenterSubmission'
import {
  initialScreenState,
  type NewTaskScreenState,
  type OpenMenu,
} from './screenState'
import type { ApprovalsMode, EffortLevel } from './taskOptions'

export type PresenterListener = (state: NewTaskScreenState) => void

type Deps = {
  readonly loadContext: LoadContextUseCase
  readonly startTask: StartTaskUseCase
  readonly retryRecentWorkOlder: RetryRecentWorkOlderUseCase
}

export class PresenterSession {
  private state = initialScreenState()
  private observationEpoch = 0
  private submissionEpoch = 0
  private disposed = false
  private observation: ObservationHandle | null = null
  private readonly listeners = new Set<PresenterListener>()
  private readonly deps: Deps
  private readonly recentWork: RecentWorkOverlay

  constructor(deps: Deps) {
    this.deps = deps
    this.recentWork = new RecentWorkOverlay({
      isDisposed: () => this.disposed,
      getState: () => this.state,
      setState: (partial) => {
        this.state = this.withCanSubmit(partial)
      },
      publish: (partial) => this.publish(this.withCanSubmit(partial)),
      retryOlder: deps.retryRecentWorkOlder,
    })
  }

  subscribe(listener: PresenterListener): () => void {
    this.listeners.add(listener)
    listener(this.state)
    return () => {
      this.listeners.delete(listener)
    }
  }

  getState(): NewTaskScreenState {
    return this.state
  }

  start(): void {
    // Re-arm after React StrictMode cleanup dispose(); late results still
    // require matching epochs.
    this.disposed = false
    this.observationEpoch += 1
    this.submissionEpoch += 1
    this.recentWork.reset()
    const observationGen = this.observationEpoch
    this.observation?.cancel()
    this.publish(this.withCanSubmit({ context: { kind: 'loading' } }))
    this.observation = this.deps.loadContext.observe((load) =>
      this.applyContext(load, observationGen),
    )
  }

  dispose(): void {
    this.disposed = true
    this.observationEpoch += 1
    this.submissionEpoch += 1
    this.recentWork.reset()
    this.observation?.cancel()
    this.observation = null
    // Keep React subscribers; StrictMode remounts reuse the same presenter.
  }

  retryOlderRecentWork(): void {
    this.recentWork.retry()
  }

  clearRecentWorkUiCue(nonce?: number): void {
    this.recentWork.clearCue(nonce)
  }

  focusRecentWorkSection(): void {
    if (this.state.sidebarCollapsed) {
      this.publish(this.withCanSubmit({ sidebarCollapsed: false }))
    }
    this.recentWork.focusSection()
  }

  setAppearance(appearance: Appearance): void {
    this.publish(this.withCanSubmit({ appearance }))
  }

  cycleAppearance(): void {
    const order: Appearance[] = ['system', 'light', 'dark']
    const i = order.indexOf(this.state.appearance)
    this.publish(
      this.withCanSubmit({
        appearance: order[(i + 1) % order.length] ?? 'system',
      }),
    )
  }

  setSidebarCollapsed(collapsed: boolean): void {
    this.publish(
      this.withCanSubmit({
        sidebarCollapsed: collapsed,
        openMenu: null,
        optionsOpen: false,
      }),
    )
  }

  setPrompt(prompt: string): void {
    applyNewTaskPrompt(this.editHost(), prompt)
  }

  setOpenMenu(menu: OpenMenu): void {
    applyOpenMenu(this.editHost(), menu)
  }

  setOptionsOpen(open: boolean): void {
    applyOptionsOpen(this.editHost(), open)
  }

  setEffort(effort: EffortLevel): void {
    applyEffort(this.editHost(), effort)
  }

  setTurns(turns: string): void {
    applyTurns(this.editHost(), turns)
  }

  setApprovals(approvals: ApprovalsMode): void {
    applyApprovals(this.editHost(), approvals)
  }

  selectRepository(id: RepositoryId): void {
    applyRepository(this.editHost(), id)
  }

  setRepositoryPath(path: string): void {
    applyRepositoryPath(this.editHost(), path)
  }

  commitRepositoryPath(): void {
    applyRepositoryPathCommit(this.editHost())
  }

  selectRecentRepository(path: string): void {
    applyRecentRepository(this.editHost(), path)
  }

  selectHarness(id: HarnessId): void {
    applyHarness(this.editHost(), id)
  }

  selectModel(id: ModelId): void {
    applyModel(this.editHost(), id)
  }

  setModelText(text: string): void {
    applyModelText(this.editHost(), text)
  }

  setModelSuggestionsOpen(open: boolean): void {
    applyModelSuggestionsOpen(this.editHost(), open)
  }

  selectDefaultModel(): void {
    applyDefaultModel(this.editHost())
  }

  selectAccess(access: AccessLevel): void {
    applyAccess(this.editHost(), access)
  }

  seedRepositoryChipTip(path: string | null): void {
    this.publish(this.withCanSubmit({ repositoryChipTipPath: path }))
  }

  seedRepositoryChipFocus(path: string | null): void {
    this.publish(this.withCanSubmit({ repositoryChipFocusPath: path }))
  }

  submit(): void {
    submitNewTask(
      {
        isDisposed: () => this.disposed,
        getState: () => this.state,
        getSubmissionEpoch: () => this.submissionEpoch,
        setSubmissionEpoch: (value) => {
          this.submissionEpoch = value
        },
        publishPartial: (partial) => this.publish(this.withCanSubmit(partial)),
      },
      this.deps.startTask,
    )
  }

  private applyContext(load: ContextLoad, gen: number): void {
    this.recentWork.applyContext(load, gen, this.observationEpoch, {
      selectedRepositoryId: this.state.selectedRepositoryId,
      selectedHarnessId: this.state.selectedHarnessId,
      selectedModelId: this.state.selectedModelId,
      selectedAccess: this.state.selectedAccess,
      modelText: this.state.modelText,
    })
  }

  private editHost() {
    return {
      getState: () => this.state,
      optionsLocked: () =>
        this.state.submission.kind === 'pending' ||
        this.state.submission.kind === 'unknown',
      publish: (partial: Partial<NewTaskScreenState>) =>
        this.publish(this.withCanSubmit(partial)),
    }
  }

  private withCanSubmit(partial: Partial<NewTaskScreenState>): NewTaskScreenState {
    return withNewTaskCanSubmit(this.state, partial)
  }

  private publish(next: NewTaskScreenState): void {
    if (this.disposed) return
    this.state = next
    for (const listener of this.listeners) listener(this.state)
  }
}
