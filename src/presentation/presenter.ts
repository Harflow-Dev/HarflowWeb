import type {
  LoadContextUseCase,
  RetryRecentWorkOlderUseCase,
  RetryWorkRefreshUseCase,
  StartTaskUseCase,
} from '../application'
import type {
  AccessLevel,
  Appearance,
  HarnessId,
  ModelId,
  RepositoryId,
} from '../model'
import {
  PresenterSession,
  type PresenterListener,
} from './presenterSession'
import type { NewTaskScreenState, OpenMenu } from './screenState'
import type { ApprovalsMode, EffortLevel } from './taskOptions'

export type { PresenterListener }

export type NewTaskPresenter = {
  subscribe(listener: PresenterListener): () => void
  getState(): NewTaskScreenState
  start(): void
  dispose(): void
  setAppearance(appearance: Appearance): void
  cycleAppearance(): void
  setSidebarCollapsed(collapsed: boolean): void
  setPrompt(prompt: string): void
  setOpenMenu(menu: OpenMenu): void
  setOptionsOpen(open: boolean): void
  setEffort(effort: EffortLevel): void
  setTurns(turns: string): void
  setApprovals(approvals: ApprovalsMode): void
  selectRepository(id: RepositoryId): void
  setRepositoryPath(path: string): void
  commitRepositoryPath(): void
  selectRecentRepository(path: string): void
  selectHarness(id: HarnessId): void
  selectModel(id: ModelId): void
  setModelText(text: string): void
  setModelSuggestionsOpen(open: boolean): void
  selectDefaultModel(): void
  selectAccess(access: AccessLevel): void
  seedRepositoryChipTip(path: string | null): void
  seedRepositoryChipFocus(path: string | null): void
  submit(): void
  retryOlderRecentWork(): void
  retryWorkRefresh(): void
  clearRecentWorkUiCue(nonce?: number): void
  focusRecentWorkSection(): void
}

type Deps = {
  readonly loadContext: LoadContextUseCase
  readonly startTask: StartTaskUseCase
  readonly retryRecentWorkOlder: RetryRecentWorkOlderUseCase
  readonly retryWorkRefresh: RetryWorkRefreshUseCase
}

export function createNewTaskPresenter(deps: Deps): NewTaskPresenter {
  const session = new PresenterSession(deps)
  return {
    subscribe: (listener) => session.subscribe(listener),
    getState: () => session.getState(),
    start: () => session.start(),
    dispose: () => session.dispose(),
    setAppearance: (appearance) => session.setAppearance(appearance),
    cycleAppearance: () => session.cycleAppearance(),
    setSidebarCollapsed: (collapsed) => session.setSidebarCollapsed(collapsed),
    setPrompt: (prompt) => session.setPrompt(prompt),
    setOpenMenu: (menu) => session.setOpenMenu(menu),
    setOptionsOpen: (open) => session.setOptionsOpen(open),
    setEffort: (effort) => session.setEffort(effort),
    setTurns: (turns) => session.setTurns(turns),
    setApprovals: (approvals) => session.setApprovals(approvals),
    selectRepository: (id) => session.selectRepository(id),
    setRepositoryPath: (path) => session.setRepositoryPath(path),
    commitRepositoryPath: () => session.commitRepositoryPath(),
    selectRecentRepository: (path) => session.selectRecentRepository(path),
    selectHarness: (id) => session.selectHarness(id),
    selectModel: (id) => session.selectModel(id),
    setModelText: (text) => session.setModelText(text),
    setModelSuggestionsOpen: (open) => session.setModelSuggestionsOpen(open),
    selectDefaultModel: () => session.selectDefaultModel(),
    selectAccess: (access) => session.selectAccess(access),
    seedRepositoryChipTip: (path) => session.seedRepositoryChipTip(path),
    seedRepositoryChipFocus: (path) => session.seedRepositoryChipFocus(path),
    submit: () => session.submit(),
    retryOlderRecentWork: () => session.retryOlderRecentWork(),
    retryWorkRefresh: () => session.retryWorkRefresh(),
    clearRecentWorkUiCue: (nonce) => session.clearRecentWorkUiCue(nonce),
    focusRecentWorkSection: () => session.focusRecentWorkSection(),
  }
}
