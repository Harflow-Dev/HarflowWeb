import type {
  AccessLevel,
  Appearance,
  HarnessId,
  ModelId,
  RepositoryId,
} from '../model'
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
import type { NewTaskScreenState, OpenMenu } from './screenState'
import type { ApprovalsMode, EffortLevel } from './taskOptions'

type EditHost = {
  getState(): NewTaskScreenState
  optionsLocked(): boolean
  publish(partial: Partial<NewTaskScreenState>): void
}

/** Composer / chrome edits shared by {@link PresenterSession}. */
export abstract class PresenterSessionEdits {
  protected abstract editHost(): EditHost
  protected abstract publishCanSubmit(
    partial: Partial<NewTaskScreenState>,
  ): void
  protected abstract getAppearance(): Appearance
  protected abstract isSidebarCollapsed(): boolean
  protected abstract focusRecentWorkSectionCue(): void

  setAppearance(appearance: Appearance): void {
    this.publishCanSubmit({ appearance })
  }

  cycleAppearance(): void {
    const order: Appearance[] = ['system', 'light', 'dark']
    const i = order.indexOf(this.getAppearance())
    this.publishCanSubmit({
      appearance: order[(i + 1) % order.length] ?? 'system',
    })
  }

  setSidebarCollapsed(collapsed: boolean): void {
    this.publishCanSubmit({
      sidebarCollapsed: collapsed,
      openMenu: null,
      optionsOpen: false,
    })
  }

  focusRecentWorkSection(): void {
    if (this.isSidebarCollapsed()) {
      this.publishCanSubmit({ sidebarCollapsed: false })
    }
    this.focusRecentWorkSectionCue()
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
    this.publishCanSubmit({ repositoryChipTipPath: path })
  }

  seedRepositoryChipFocus(path: string | null): void {
    this.publishCanSubmit({ repositoryChipFocusPath: path })
  }
}
