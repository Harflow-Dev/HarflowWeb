import { describe, expect, it } from 'vitest'
import { idleObservation } from '../adapters/mock/mockObservation'
import {
  resourcesStaleLoad,
  resourcesUnavailableLoad,
} from '../adapters/mock/resourceCapacityFixtures'
import { populatedResourcesLoad } from '../adapters/mock/resourceFixtures'
import { stubCapabilityPorts } from '../adapters/mock/stubCapabilityPorts'
import {
  createLoadResourcesUseCase,
  type EnginePort,
} from '../application'
import {
  asObservationId,
  asTaskId,
  type ObservationHandle,
  type ResourcesLoad,
  type StartTaskRequest,
} from '../model'
import { ResourcesSession } from './resourcesSession'

function stubPort(
  observeResources: (
    onUpdate: (load: ResourcesLoad) => void,
  ) => ObservationHandle,
): EnginePort {
  return {
    observeContext: () => noopHandle('ctx'),
    observeWorkflows: () => noopHandle('wf'),
    observeWorkflowRun: () => noopHandle('workflow-run'),
    observeWorkflowEditor: () => noopHandle('workflow-editor'),
    observeWorkflowExecution: () => noopHandle('workflow-execution'),
    observeResources,
    observeParallelGroup: () => noopHandle('parallel-group'),
    ...stubCapabilityPorts(),
    observeStatistics: () => noopHandle('stats'),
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

describe('ResourcesSession retry', () => {
  it('is explicit, ignored while in flight, and keeps stale data on failure', async () => {
    const stale = resourcesStaleLoad()
    let first = true
    let resolveHeld: ((load: ResourcesLoad) => void) | null = null
    const port = stubPort((onUpdate) => {
      if (first) {
        first = false
        queueMicrotask(() => onUpdate(stale))
        return noopHandle('res-first')
      }
      let active = true
      void new Promise<ResourcesLoad>((resolve) => {
        resolveHeld = resolve
      }).then((load) => {
        if (active) onUpdate(load)
      })
      return {
        id: asObservationId('res-held'),
        cancel() {
          active = false
        },
      }
    })
    const session = new ResourcesSession(createLoadResourcesUseCase(port))
    session.start()
    await flush()
    expect(session.getState().load.kind).toBe('stale')
    if (session.getState().load.kind !== 'stale') throw new Error('stale')
    const holdersBefore = session.getState().load.observation.harnesses

    session.retry()
    expect(session.getState().retryInFlight).toBe(true)
    session.retry()
    expect(session.getState().retryInFlight).toBe(true)

    resolveHeld?.(resourcesUnavailableLoad())
    await flush()
    expect(session.getState().retryInFlight).toBe(false)
    expect(session.getState().load.kind).toBe('stale')
    if (session.getState().load.kind !== 'stale') throw new Error('stale')
    expect(session.getState().load.observation.harnesses).toEqual(holdersBefore)
  })

  it('replaces unavailable with ready after a successful Retry', async () => {
    const sequence = [resourcesUnavailableLoad(), populatedResourcesLoad()]
    let index = 0
    const port = stubPort((onUpdate) => {
      const load = sequence[Math.min(index, sequence.length - 1)]!
      index += 1
      queueMicrotask(() => onUpdate(load))
      return noopHandle(`res-seq-${index}`)
    })
    const session = new ResourcesSession(createLoadResourcesUseCase(port))
    session.start()
    await flush()
    expect(session.getState().load.kind).toBe('unavailable')
    session.retry()
    await flush()
    expect(index).toBe(2)
    expect(session.getState().load.kind).toBe('ready')
    expect(session.getState().retryInFlight).toBe(false)
  })
})
