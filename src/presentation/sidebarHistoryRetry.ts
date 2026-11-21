import type { RetryRecentWorkOlderUseCase } from '../application'
import type {
  ContextLoad,
  ObservationHandle,
  RecentWorkListing,
  RecentWorkOlderLoad,
} from '../model'
import {
  applyOlderRecentWorkLoad,
  startedOlderRetryListing,
} from './sidebarHistoryView'

type Host = {
  isDisposed(): boolean
  getContext(): ContextLoad
  setContext(context: ContextLoad): void
  olderEpoch(): number
  bumpOlderEpoch(): number
  setOlderObservation(handle: ObservationHandle | null): void
  readonly retryOlder: RetryRecentWorkOlderUseCase
}

/** Patch ready context sidebar listing; no-op for non-ready context. */
export function withRecentListing(
  context: ContextLoad,
  listing: RecentWorkListing,
): ContextLoad {
  if (context.kind !== 'ready') return context
  return {
    ...context,
    sidebar: { ...context.sidebar, recentListing: listing },
  }
}

export function beginOlderRecentWorkRetry(host: Host): void {
  const context = host.getContext()
  if (context.kind !== 'ready') return
  const listing = context.sidebar.recentListing
  const started = startedOlderRetryListing(listing)
  if (started === null) return
  const cursor = started.olderCursor
  const gen = host.bumpOlderEpoch()
  host.setOlderObservation(null)
  host.setContext(withRecentListing(context, started))
  const handle = host.retryOlder.observe({ olderCursor: cursor }, (load) => {
    applyOlderAnswer(host, gen, cursor, load)
  })
  host.setOlderObservation(handle)
}

function applyOlderAnswer(
  host: Host,
  gen: number,
  cursor: string,
  load: RecentWorkOlderLoad,
): void {
  if (host.isDisposed() || gen !== host.olderEpoch()) return
  const context = host.getContext()
  if (context.kind !== 'ready') return
  const listing = context.sidebar.recentListing
  if (listing.kind !== 'older_error' || !listing.retrying) return
  if (listing.olderCursor !== cursor) return
  host.setContext(
    withRecentListing(context, applyOlderRecentWorkLoad(listing, load)),
  )
}
