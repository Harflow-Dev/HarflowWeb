import { describe, expect, it } from 'vitest'
import { idleObservation } from '../adapters/mock/mockObservation'
import {
  statisticsErrorLoad,
  statisticsStaleLoad,
} from '../adapters/mock/statisticsCapacityFixtures'
import { statisticsLoadFor } from '../adapters/mock/statisticsFixtures'
import { stubCapabilityPorts } from '../adapters/mock/stubCapabilityPorts'
import {
  createLoadStatisticsUseCase,
  type EnginePort,
} from '../application'
import {
  asObservationId,
  asTaskId,
  type ObservationHandle,
  type StartTaskRequest,
  type StatisticsLoad,
  type StatisticsRangeId,
} from '../model'
import { StatisticsSession } from './statisticsSession'

function stubPort(
  observeStatistics: (
    range: StatisticsRangeId,
    onUpdate: (load: StatisticsLoad) => void,
  ) => ObservationHandle,
): EnginePort {
  return {
    observeContext: () => noopHandle('ctx'),
    observeWorkflows: () => noopHandle('wf'),
    observeWorkflowRun: () => noopHandle('workflow-run'),
    observeWorkflowEditor: () => noopHandle('workflow-editor'),
    observeWorkflowExecution: () => noopHandle('workflow-execution'),
    observeResources: () => noopHandle('res'),
    observeParallelGroup: () => noopHandle('parallel-group'),
    ...stubCapabilityPorts(),
    observeStatistics,
    observeTask: () => noopHandle('task'),
    observeTaskChanges: () => noopHandle('changes'),
    observeTaskEventsOlder: () => idleObservation(),
    observeRecentWorkOlder: () => idleObservation(),
    observeTaskEvents: () => noopHandle('events'),
    observeHarnesses: () => noopHandle('harnesses'),
    observeSettingsGeneral: () => noopHandle('settings-general'),
    observeNeedsYou: () => noopHandle('needs'),
    async startTask(_request: StartTaskRequest) {
      return { kind: 'accepted', taskId: asTaskId('unused') }
    },
    async respondTaskApproval() {
      return { kind: 'unknown', message: 'stub' }
    },
    async refreshTaskApproval() {
      return null
    },
    async answerWorkflowAttentionCheckpoint() {
      return { kind: 'unknown' as const }
    },
    async refreshWorkflowAttentionCheckpoint() {
      return { kind: 'failed' as const }
    },
  }
}

function noopHandle(id: string): ObservationHandle {
  return { id: asObservationId(id), cancel() {} }
}

async function flush(): Promise<void> {
  await Promise.resolve()
  await Promise.resolve()
  await Promise.resolve()
  await Promise.resolve()
}

describe('StatisticsSession retry', () => {
  it('is explicit, ignored while in flight, and keeps stale data on failure', async () => {
    const stale = statisticsStaleLoad('30d')
    let first = true
    let resolveHeld: ((load: StatisticsLoad) => void) | null = null
    const port = stubPort((_range, onUpdate) => {
      if (first) {
        first = false
        queueMicrotask(() => onUpdate(stale))
        return noopHandle('stats-first')
      }
      let active = true
      void new Promise<StatisticsLoad>((resolve) => {
        resolveHeld = resolve
      }).then((load) => {
        if (active) onUpdate(load)
      })
      return {
        id: asObservationId('stats-held'),
        cancel() {
          active = false
        },
      }
    })
    const session = new StatisticsSession(createLoadStatisticsUseCase(port))
    session.start()
    await flush()
    expect(session.getState().load.kind).toBe('stale')
    if (session.getState().load.kind !== 'stale') throw new Error('stale')
    const tasksBefore = session.getState().load.observation.tasksRun

    session.retry()
    expect(session.getState().retryInFlight).toBe(true)
    session.retry()
    expect(session.getState().retryInFlight).toBe(true)

    resolveHeld?.(statisticsErrorLoad('30d'))
    await flush()
    expect(session.getState().retryInFlight).toBe(false)
    expect(session.getState().load.kind).toBe('stale')
    if (session.getState().load.kind !== 'stale') throw new Error('stale')
    expect(session.getState().load.observation.tasksRun).toBe(tasksBefore)
  })

  it('replaces error with ready after a successful Retry', async () => {
    const sequence = [statisticsErrorLoad('30d'), statisticsLoadFor('30d')]
    let index = 0
    const port = stubPort((_range, onUpdate) => {
      const load = sequence[Math.min(index, sequence.length - 1)]!
      index += 1
      queueMicrotask(() => onUpdate(load))
      return noopHandle(`stats-seq-${index}`)
    })
    const session = new StatisticsSession(createLoadStatisticsUseCase(port))
    session.start()
    await flush()
    expect(session.getState().load.kind).toBe('unavailable')
    session.retry()
    await flush()
    expect(session.getState().load.kind).toBe('ready')
    expect(session.getState().retryInFlight).toBe(false)
  })
})
