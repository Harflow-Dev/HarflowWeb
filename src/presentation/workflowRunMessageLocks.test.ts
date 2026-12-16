import { describe, expect, it } from 'vitest'
import { nightlyAuditRun } from '../adapters/mock/workflowExecutionFixtures'
import type { MessagingCapabilityLoad, WorkflowRunObservation, WorkflowRunPhase } from '../model'
import {
  laneComposerLock,
  messagingUnsupported,
  NODE_MESSAGE_COPY,
  nodeComposerLock,
  nodeOffersSendNow,
  RUN_LOCK_COPY,
  workflowRunShowsOrchestratorFooter,
} from './workflowRunMessageLocks'
import { workflowRunOrchestratorPaneView } from './workflowRunOrchestratorPane'
import { workflowRunTopbarView } from './workflowRunTopbar'

const SUPPORTED: MessagingCapabilityLoad = { kind: 'ready', supported: true }
const UNSUPPORTED: MessagingCapabilityLoad = { kind: 'ready', supported: false }
const LOADING: MessagingCapabilityLoad = { kind: 'loading' }

function withPhase(phase: WorkflowRunPhase): WorkflowRunObservation {
  return { ...nightlyAuditRun(), phase }
}

describe('run message locks (Design 461e10c, run-message-locks)', () => {
  it('uses the drawn lock copy', () => {
    expect(RUN_LOCK_COPY).toEqual({
      complete: 'Messages are off — this run is complete',
      cancelling: 'Messages are off — this run is cancelling',
      cancelled: 'Messages are off — this run was cancelled',
    })
  })

  it('locks lane composers on completed, cancelling and cancelled runs', () => {
    expect(laneComposerLock(withPhase('completed'), SUPPORTED)).toEqual({
      kind: 'locked',
      reason: RUN_LOCK_COPY.complete,
    })
    expect(laneComposerLock(withPhase('cancelling'), SUPPORTED)).toEqual({
      kind: 'locked',
      reason: RUN_LOCK_COPY.cancelling,
    })
    expect(laneComposerLock(withPhase('cancelled'), SUPPORTED)).toEqual({
      kind: 'locked',
      reason: RUN_LOCK_COPY.cancelled,
    })
  })

  it('prefers the run lock over an unsupported runtime', () => {
    expect(laneComposerLock(withPhase('completed'), UNSUPPORTED).kind).toBe('locked')
  })

  it('keeps lane composers open on a running or paused run', () => {
    expect(laneComposerLock(nightlyAuditRun(), SUPPORTED)).toEqual({ kind: 'open' })
    expect(laneComposerLock(withPhase('paused'), SUPPORTED)).toEqual({ kind: 'open' })
    expect(laneComposerLock(nightlyAuditRun(), LOADING)).toEqual({ kind: 'open' })
  })

  it('uses the unsupported form only once the runtime says it cannot message', () => {
    expect(messagingUnsupported(UNSUPPORTED)).toBe(true)
    expect(messagingUnsupported(SUPPORTED)).toBe(false)
    expect(messagingUnsupported(LOADING)).toBe(false)
    expect(laneComposerLock(nightlyAuditRun(), UNSUPPORTED)).toEqual({ kind: 'unsupported' })
  })

  it('locks the node composer only on a cancelled run', () => {
    expect(nodeComposerLock(withPhase('cancelled'))).toEqual({
      kind: 'locked',
      reason: RUN_LOCK_COPY.cancelled,
    })
    expect(nodeComposerLock(nightlyAuditRun())).toEqual({ kind: 'open' })
    expect(nodeComposerLock(withPhase('cancelling'))).toEqual({ kind: 'open' })
  })

  it('locks a node that was never called, after a cancelled run and an unsupported runtime', () => {
    const run = nightlyAuditRun()
    const reviewer = run.onDemand[0]!
    const neverCalled = { ...reviewer, calls: [], call: null }
    expect(NODE_MESSAGE_COPY.notStarted).toBe(
      'This node has no issued task or child workflow to message yet.',
    )
    expect(nodeComposerLock(run, neverCalled, SUPPORTED)).toEqual({
      kind: 'locked',
      reason: NODE_MESSAGE_COPY.notStarted,
    })
    expect(nodeComposerLock(run, reviewer, SUPPORTED)).toEqual({ kind: 'open' })
    expect(nodeComposerLock(run, reviewer, UNSUPPORTED)).toEqual({ kind: 'unsupported' })
    expect(nodeComposerLock(run, neverCalled, UNSUPPORTED)).toEqual({ kind: 'unsupported' })
    expect(nodeComposerLock(withPhase('cancelled'), neverCalled, UNSUPPORTED)).toEqual({
      kind: 'locked',
      reason: RUN_LOCK_COPY.cancelled,
    })
  })

  it('offers Send now only for a queued node message behind an open composer', () => {
    const reviewer = nightlyAuditRun().onDemand[0]!
    const queued = { ...reviewer, queuedMessages: [{ id: 'q', text: 'Queued' }] }
    expect(nodeOffersSendNow(queued, { kind: 'open' })).toBe(true)
    expect(nodeOffersSendNow(reviewer, { kind: 'open' })).toBe(false)
    expect(nodeOffersSendNow(queued, { kind: 'unsupported' })).toBe(false)
    expect(nodeOffersSendNow(queued, { kind: 'locked', reason: RUN_LOCK_COPY.cancelled })).toBe(
      false,
    )
  })

  it('drops the orchestrator footer while cancelling and once settled', () => {
    expect(workflowRunShowsOrchestratorFooter(nightlyAuditRun())).toBe(true)
    expect(workflowRunShowsOrchestratorFooter(withPhase('paused'))).toBe(true)
    for (const phase of ['cancelling', 'completed', 'cancelled'] as const) {
      expect(workflowRunShowsOrchestratorFooter(withPhase(phase))).toBe(false)
    }
  })

  it('shows Done and Cancelled badges without Pause or Cancel run', () => {
    expect(workflowRunTopbarView(withPhase('completed'))).toEqual({
      badge: 'done',
      label: 'Done',
      primary: null,
      cancel: false,
      resumeReason: null,
    })
    expect(workflowRunTopbarView(withPhase('cancelled'))).toEqual({
      badge: 'cancelled',
      label: 'Cancelled',
      primary: null,
      cancel: false,
      resumeReason: null,
    })
  })

  it('locks the orchestrator pane of a cancelled run after its earlier exchange', () => {
    const live = workflowRunOrchestratorPaneView(nightlyAuditRun())
    const view = workflowRunOrchestratorPaneView(withPhase('cancelled'))
    expect(view?.lead).toEqual({ glyph: 'cancelled', text: 'The run was cancelled.', caption: null })
    expect(view?.items).toEqual(live?.items)
    expect(view?.composer.locked).toBe(true)
    expect(view?.composer.placeholder).toBe(RUN_LOCK_COPY.cancelled)
  })

  it('locks the orchestrator pane of a completed run', () => {
    const view = workflowRunOrchestratorPaneView(withPhase('completed'))
    expect(view?.lead?.glyph).toBe('done')
    expect(view?.composer).toEqual({ locked: true, placeholder: RUN_LOCK_COPY.complete, note: null })
  })
})
