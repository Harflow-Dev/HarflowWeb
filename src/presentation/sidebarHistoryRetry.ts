import type { RetryRecentWorkOlderUseCase } from '../application'
import type {
  ObservationHandle,
  RecentWorkListing,
  RecentWorkOlderLoad,
} from '../model'
import {
  emptyRecentWorkSession,
  sessionApplyOlderLoad,
  sessionStartOlderRetry,
  type RecentWorkSessionState,
  type RecentWorkUiCue,
} from './sidebarHistorySession'

export type RecentWorkRetryHost = {
  isDisposed(): boolean
  getListing(): RecentWorkListing | null
  getSession(): RecentWorkSessionState | null
  setSession(session: RecentWorkSessionState | null): void
  publishMerged(): void
  setUiCue(cue: Omit<RecentWorkUiCue, 'nonce'>): void
  olderEpoch(): number
  bumpOlderEpoch(): number
  setOlderObservation(handle: ObservationHandle | null): void
  readonly retryOlder: RetryRecentWorkOlderUseCase
}

/** Ensure a session overlay exists for this Recent work listing. */
export function ensureRecentWorkSession(
  session: RecentWorkSessionState | null,
): RecentWorkSessionState {
  return session ?? emptyRecentWorkSession()
}

export function beginOlderRecentWorkRetry(host: RecentWorkRetryHost): void {
  const listing = host.getListing()
  if (listing === null || listing.kind !== 'older_error') return
  const session = ensureRecentWorkSession(host.getSession())
  const started = sessionStartOlderRetry(session, listing)
  if (started === null) return
  const cursor = listing.olderCursor
  const gen = host.bumpOlderEpoch()
  host.setOlderObservation(null)
  host.setSession(started)
  host.publishMerged()
  host.setUiCue({ focus: 'note', announce: null })
  const handle = host.retryOlder.observe({ olderCursor: cursor }, (load) => {
    applyOlderAnswer(host, gen, cursor, load)
  })
  host.setOlderObservation(handle)
}

function applyOlderAnswer(
  host: RecentWorkRetryHost,
  gen: number,
  cursor: string,
  load: RecentWorkOlderLoad,
): void {
  if (host.isDisposed() || gen !== host.olderEpoch()) return
  const listing = host.getListing()
  if (
    listing !== null &&
    (listing.kind === 'reconnecting' ||
      listing.kind === 'retained' ||
      listing.kind === 'empty')
  ) {
    return
  }
  const session = host.getSession()
  if (session === null) return
  const applied = sessionApplyOlderLoad(session, cursor, load)
  if (applied === null) return
  host.setSession(applied.session)
  host.publishMerged()
  host.setUiCue({ focus: applied.focus, announce: applied.announce })
}
