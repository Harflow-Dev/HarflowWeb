import type { RetryRecentWorkOlderUseCase } from '../application'
import type {
  ContextLoad,
  ObservationHandle,
  RecentWorkListing,
} from '../model'
import { reconcileSelections, type SelectionFields } from './reconcileSelections'
import type { NewTaskScreenState } from './screenState'
import { beginOlderRecentWorkRetry } from './sidebarHistoryRetry'
import {
  mergeRecentListing,
  type RecentWorkSessionState,
  type RecentWorkUiCue,
} from './sidebarHistorySession'

export type RecentWorkHost = {
  isDisposed(): boolean
  getState(): NewTaskScreenState
  setState(partial: Partial<NewTaskScreenState>): void
  publish(partial: Partial<NewTaskScreenState>): void
  olderEpoch(): number
  bumpOlderEpoch(): number
  cancelOlderObservation(): void
  setOlderObservation(handle: ObservationHandle | null): void
  nextUiCueNonce(): number
  readonly retryOlder: RetryRecentWorkOlderUseCase
}

/** Session bindings the new-task presenter exposes to Recent work overlay. */
export type RecentWorkHostBindings = {
  isDisposed(): boolean
  getState(): NewTaskScreenState
  setState(partial: Partial<NewTaskScreenState>): void
  publish(partial: Partial<NewTaskScreenState>): void
  olderEpoch(): number
  bumpOlderEpoch(): number
  cancelOlderObservation(): void
  setOlderObservation(handle: ObservationHandle | null): void
  nextUiCueNonce(): number
  readonly retryOlder: RetryRecentWorkOlderUseCase
}

export function bindRecentWorkHost(
  bindings: RecentWorkHostBindings,
): RecentWorkHost {
  return {
    isDisposed: () => bindings.isDisposed(),
    getState: () => bindings.getState(),
    setState: (partial) => bindings.setState(partial),
    publish: (partial) => bindings.publish(partial),
    olderEpoch: () => bindings.olderEpoch(),
    bumpOlderEpoch: () => bindings.bumpOlderEpoch(),
    cancelOlderObservation: () => bindings.cancelOlderObservation(),
    setOlderObservation: (handle) => bindings.setOlderObservation(handle),
    nextUiCueNonce: () => bindings.nextUiCueNonce(),
    retryOlder: bindings.retryOlder,
  }
}

/** Drop session overlay, bump older epoch, cancel in-flight older read. */
export function resetRecentWorkOverlay(host: RecentWorkHost): void {
  host.bumpOlderEpoch()
  host.cancelOlderObservation()
  host.setState({
    recentWorkSession: null,
    recentWorkFirstPage: null,
    recentWorkUiCue: null,
  })
}

/**
 * Cancel in-flight older reads when the first page is reconnecting, retained,
 * or empty — never reset the overlay just because row content changed.
 */
export function quietOlderOverlayForFirstPage(
  host: RecentWorkHost,
  firstPage: RecentWorkListing,
): void {
  if (
    firstPage.kind !== 'reconnecting' &&
    firstPage.kind !== 'retained' &&
    firstPage.kind !== 'empty'
  ) {
    return
  }
  const session = host.getState().recentWorkSession
  if (session === null) return
  host.bumpOlderEpoch()
  host.cancelOlderObservation()
  if (session.phase.kind === 'idle') return
  host.setState({
    recentWorkSession: { ...session, phase: { kind: 'idle' } },
  })
}

export function mergedReadyContext(
  load: Extract<ContextLoad, { kind: 'ready' }>,
  firstPage: RecentWorkListing,
  session: RecentWorkSessionState | null,
): ContextLoad {
  return {
    ...load,
    sidebar: {
      ...load.sidebar,
      recentListing: mergeRecentListing(firstPage, session),
    },
  }
}

export function republishMergedRecentWork(host: RecentWorkHost): void {
  const state = host.getState()
  const context = state.context
  const firstPage = state.recentWorkFirstPage
  if (context.kind !== 'ready' || firstPage === null) return
  host.publish({
    context: mergedReadyContext(context, firstPage, state.recentWorkSession),
  })
}

/** Apply a context observation, merging any session older-page overlay. */
export function applyRecentWorkContext(
  host: RecentWorkHost,
  load: ContextLoad,
  gen: number,
  observationEpoch: number,
  selections: SelectionFields,
): void {
  if (host.isDisposed() || gen !== observationEpoch) return
  if (load.kind !== 'ready') {
    resetRecentWorkOverlay(host)
    host.publish({ context: load, recentWorkFirstPage: null })
    return
  }
  const prior = host.getState()
  const uninitialized =
    prior.selectedRepositoryId === null && prior.selectedHarnessId === null
  const firstPage = load.sidebar.recentListing
  quietOlderOverlayForFirstPage(host, firstPage)
  const nextSelections = reconcileSelections(load.composer, selections)
  const repositoryMoved =
    nextSelections.selectedRepositoryId !== prior.selectedRepositoryId
  const pathSeed =
    uninitialized || repositoryMoved
      ? pathForRepository(load.composer, nextSelections.selectedRepositoryId)
      : undefined
  const modelMoved =
    nextSelections.selectedHarnessId !== prior.selectedHarnessId ||
    nextSelections.selectedModelId !== prior.selectedModelId
  // Keep free-text and selected id aligned when reconcile changes either.
  const modelSeed =
    uninitialized || modelMoved
      ? (nextSelections.selectedModelId ?? '')
      : undefined
  host.publish({
    recentWorkFirstPage: firstPage,
    context: mergedReadyContext(
      load,
      firstPage,
      host.getState().recentWorkSession,
    ),
    ...nextSelections,
    ...(pathSeed !== undefined
      ? { repositoryPath: pathSeed, repositoryPathInvalid: false }
      : {}),
    ...(modelSeed !== undefined ? { modelText: modelSeed } : {}),
  })
}

function pathForRepository(
  composer: import('../model').ComposerContext,
  id: import('../model').RepositoryId | null,
): string {
  if (id === null) return ''
  return composer.repositories.find((r) => r.id === id)?.path ?? ''
}

export function runOlderRecentWorkRetry(host: RecentWorkHost): void {
  beginOlderRecentWorkRetry({
    isDisposed: () => host.isDisposed(),
    getListing: () => {
      const context = host.getState().context
      return context.kind === 'ready' ? context.sidebar.recentListing : null
    },
    getSession: () => host.getState().recentWorkSession,
    setSession: (session) => host.setState({ recentWorkSession: session }),
    publishMerged: () => republishMergedRecentWork(host),
    setUiCue: (cue) =>
      host.publish({
        recentWorkUiCue: { ...cue, nonce: host.nextUiCueNonce() },
      }),
    olderEpoch: () => host.olderEpoch(),
    bumpOlderEpoch: () => host.bumpOlderEpoch(),
    setOlderObservation: (handle) => host.setOlderObservation(handle),
    retryOlder: host.retryOlder,
  })
}

export type { RecentWorkUiCue }
