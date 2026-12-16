import type { AppPresenter } from './appPresenter'
import type { AppSession } from './appSession'

/** New-task draft / options / appearance bindings. */
export function bindComposerDraft(session: AppSession): Pick<
  AppPresenter,
  | 'setPrompt'
  | 'setOpenMenu'
  | 'setOptionsOpen'
  | 'setEffort'
  | 'setTurns'
  | 'setApprovals'
  | 'selectHarness'
  | 'selectModel'
  | 'setModelText'
  | 'setModelSuggestionsOpen'
  | 'selectDefaultModel'
  | 'selectAccess'
  | 'submit'
  | 'setAppearance'
  | 'cycleAppearance'
  | 'setSidebarCollapsed'
> {
  return {
    setPrompt: (prompt) => session.setPrompt(prompt),
    setOpenMenu: (menu) => session.setOpenMenu(menu),
    setOptionsOpen: (open) => session.composer().setOptionsOpen(open),
    setEffort: (effort) => session.composer().setEffort(effort),
    setTurns: (turns) => session.composer().setTurns(turns),
    setApprovals: (approvals) => session.composer().setApprovals(approvals),
    selectHarness: (id) => session.selectHarness(id),
    selectModel: (id) => session.selectModel(id),
    setModelText: (text) => session.setModelText(text),
    setModelSuggestionsOpen: (open) => session.setModelSuggestionsOpen(open),
    selectDefaultModel: () => session.selectDefaultModel(),
    selectAccess: (access) => session.selectAccess(access),
    submit: () => session.submit(),
    setAppearance: (appearance) => session.setAppearance(appearance),
    cycleAppearance: () => session.cycleAppearance(),
    setSidebarCollapsed: (collapsed) => session.setSidebarCollapsed(collapsed),
  }
}

/** Repository picker + shell chrome bindings for New task. */
export function bindComposerRepository(session: AppSession): Pick<
  AppPresenter,
  | 'selectRepository'
  | 'setRepositoryPath'
  | 'commitRepositoryPath'
  | 'selectRecentRepository'
  | 'seedRepositoryChipTip'
  | 'seedRepositoryChipFocus'
  | 'retryOlderRecentWork'
  | 'retryWorkRefresh'
  | 'clearRecentWorkUiCue'
  | 'focusRecentWorkSection'
  | 'selectStatisticsRange'
  | 'retryResources'
  | 'retryStatistics'
  | 'runRuntimeGateAction'
  | 'selectSettingsSection'
  | 'setExpandedHarness'
  | 'closeHarnessDialog'
  | 'applyHarnessesChrome'
  | 'openSettingsOverGate'
  | 'closeSettingsOverGate'
  | 'inspectTaskStore'
> {
  return {
    selectRepository: (id) => session.selectRepository(id),
    setRepositoryPath: (path) => session.setRepositoryPath(path),
    commitRepositoryPath: () => session.commitRepositoryPath(),
    selectRecentRepository: (path) => session.selectRecentRepository(path),
    seedRepositoryChipTip: (path) => session.seedRepositoryChipTip(path),
    seedRepositoryChipFocus: (path) => session.seedRepositoryChipFocus(path),
    retryOlderRecentWork: () => session.retryOlderRecentWork(),
    retryWorkRefresh: () => session.retryWorkRefresh(),
    clearRecentWorkUiCue: (nonce) => session.clearRecentWorkUiCue(nonce),
    focusRecentWorkSection: () => session.focusRecentWorkSection(),
    selectStatisticsRange: (range) => session.selectStatisticsRange(range),
    retryResources: () => session.retryResources(),
    retryStatistics: () => session.retryStatistics(),
    runRuntimeGateAction: (action) => session.runRuntimeGateAction(action),
    selectSettingsSection: (section) => session.selectSettingsSection(section),
    setExpandedHarness: (id) => session.setExpandedHarness(id),
    closeHarnessDialog: () => session.closeHarnessDialog(),
    applyHarnessesChrome: (seed) => session.applyHarnessesChrome(seed),
    openSettingsOverGate: (section) => session.openSettingsOverGate(section),
    closeSettingsOverGate: () => session.closeSettingsOverGate(),
    inspectTaskStore: () => session.inspectTaskStore(),
  }
}
