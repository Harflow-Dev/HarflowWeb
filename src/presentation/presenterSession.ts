import type {
  LoadContextUseCase,
  RetryRecentWorkOlderUseCase,
  RetryWorkRefreshUseCase,
  StartTaskUseCase,
} from '../application'
import type { Appearance, ContextLoad } from '../model'
import { withNewTaskCanSubmit } from './newTaskCanSubmit'
import { RecentWorkOverlay } from './presenterRecentWorkOverlay'
import { PresenterSessionEdits } from './presenterSessionEdits'
import { submitNewTask } from './presenterSubmission'
import {
  resetWorkRefresh,
  runWorkRefreshRetry,
} from './presenterWorkRefresh'
import {
  initialScreenState,
  type NewTaskScreenState,
} from './screenState'
import { SuspendableObservation } from './suspendableObservation'

export type PresenterListener = (state: NewTaskScreenState) => void

type Deps = {
  readonly loadContext: LoadContextUseCase
  readonly startTask: StartTaskUseCase
  readonly retryRecentWorkOlder: RetryRecentWorkOlderUseCase
  readonly retryWorkRefresh: RetryWorkRefreshUseCase
}

export class PresenterSession extends PresenterSessionEdits {
  private state = initialScreenState()
  private submissionEpoch = 0
  private disposed = false
  private readonly contextWatch = new SuspendableObservation()
  private readonly workRefreshWatch = new SuspendableObservation()
  private readonly listeners = new Set<PresenterListener>()
  private readonly deps: Deps
  private readonly recentWork: RecentWorkOverlay

  constructor(deps: Deps) {
    super()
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
    this.contextWatch.reopen()
    this.workRefreshWatch.reopen()
    this.submissionEpoch += 1
    this.beginContextObservation()
  }

  /**
   * Gate leave: cancel context reads only. Keeps submissionEpoch so an
   * in-flight Start answer still applies.
   */
  suspend(): void {
    if (this.disposed || !this.contextWatch.suspend()) return
    this.recentWork.reset()
    resetWorkRefresh(this.workRefreshHost())
    this.publish(this.withCanSubmit({ context: { kind: 'loading' } }))
  }

  /**
   * Suspended → reopen reads (no submissionEpoch bump). Never started or
   * disposed → start(). Already running and not suspended → no-op.
   */
  resume(): void {
    if (this.disposed) {
      this.start()
      return
    }
    if (!this.contextWatch.isSuspended) {
      if (this.contextWatch.generation === 0) this.start()
      return
    }
    this.contextWatch.resume()
    this.workRefreshWatch.reopen()
    this.beginContextObservation()
  }

  dispose(): void {
    this.disposed = true
    this.submissionEpoch += 1
    this.recentWork.reset()
    resetWorkRefresh(this.workRefreshHost())
    this.contextWatch.dispose()
    this.workRefreshWatch.dispose()
    // Keep React subscribers; StrictMode remounts reuse the same presenter.
  }

  retryOlderRecentWork(): void {
    this.recentWork.retry()
  }

  retryWorkRefresh(): void {
    runWorkRefreshRetry(this.workRefreshHost())
  }

  clearRecentWorkUiCue(nonce?: number): void {
    this.recentWork.clearCue(nonce)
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

  protected editHost() {
    return {
      getState: () => this.state,
      optionsLocked: () =>
        this.state.submission.kind === 'pending' ||
        this.state.submission.kind === 'unknown',
      publish: (partial: Partial<NewTaskScreenState>) =>
        this.publish(this.withCanSubmit(partial)),
    }
  }

  protected publishCanSubmit(partial: Partial<NewTaskScreenState>): void {
    this.publish(this.withCanSubmit(partial))
  }

  protected getAppearance(): Appearance {
    return this.state.appearance
  }

  protected isSidebarCollapsed(): boolean {
    return this.state.sidebarCollapsed
  }

  protected focusRecentWorkSectionCue(): void {
    this.recentWork.focusSection()
  }

  private beginContextObservation(): void {
    this.recentWork.reset()
    resetWorkRefresh(this.workRefreshHost())
    const observationGen = this.contextWatch.begin()
    this.publish(this.withCanSubmit({ context: { kind: 'loading' } }))
    this.contextWatch.attach(
      this.deps.loadContext.observe((load) =>
        this.applyContext(load, observationGen),
      ),
      observationGen,
    )
  }

  private applyContext(load: ContextLoad, gen: number): void {
    this.recentWork.applyContext(load, gen, this.contextWatch.generation, {
      selectedRepositoryId: this.state.selectedRepositoryId,
      selectedHarnessId: this.state.selectedHarnessId,
      selectedModelId: this.state.selectedModelId,
      selectedAccess: this.state.selectedAccess,
    })
  }

  private workRefreshHost() {
    return {
      isDisposed: () => this.disposed,
      getState: () => this.state,
      setState: (partial: Partial<NewTaskScreenState>) => {
        this.state = this.withCanSubmit(partial)
      },
      publish: (partial: Partial<NewTaskScreenState>) =>
        this.publish(this.withCanSubmit(partial)),
      watch: this.workRefreshWatch,
      retryWorkRefresh: this.deps.retryWorkRefresh,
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
