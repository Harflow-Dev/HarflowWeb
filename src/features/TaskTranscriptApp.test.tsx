import { act, cleanup, render, screen } from '@testing-library/react'
import { idleObservation } from '../adapters/mock/mockObservation'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import {
  createLoadContextUseCase,
  createLoadHarnessesUseCase,
  createLoadNeedsYouUseCase,
  createLoadSettingsGeneralUseCase,
  createLoadParallelGroupUseCase,
  createLoadMessagingCapabilityUseCase,
  createLoadPendingLaunchCapabilityUseCase,
  createLoadPendingLaunchInventoryUseCase,
  createLoadPendingLaunchStatusUseCase,
  createLoadResourcesUseCase,
  createLoadRuntimeGateUseCase,
  createLoadStatisticsUseCase,
  createLoadTaskChangesUseCase,
  createLoadTaskEventsUseCase,
  createLoadTaskUseCase,
  createLoadWorkflowEditorUseCase,
  createLoadWorkflowExecutionUseCase,
  createLoadWorkflowRunUseCase,
  createLoadWorkflowsUseCase,
  createStartTaskUseCase,
  createAnswerWorkflowAttentionCheckpointUseCase,
  createPerformRuntimeGateActionUseCase,
  createRefreshTaskApprovalUseCase,
  createRefreshWorkflowAttentionCheckpointUseCase,
  createRespondTaskApprovalUseCase,
  createRetryRecentWorkOlderUseCase,
  createRetryWorkRefreshUseCase,

  type EnginePort,
} from '../application'
import {
  asObservationId,
  type ObservationHandle,
  type TaskId,
} from '../model'
import { populatedComposer, populatedSidebar } from '../adapters/mock/fixtures'
import { stubCapabilityPorts } from '../adapters/mock/stubCapabilityPorts'
import { populatedHarnessesLoad } from '../adapters/mock/harnessFixtures'
import { emptyNeedsYouLoad } from '../adapters/mock/needsYouFixtures'
import { populatedResourcesLoad } from '../adapters/mock/resourceFixtures'
import { statisticsLoadFor } from '../adapters/mock/statisticsFixtures'
import {
  TRANSCRIPT_TASK_IDS,
  transcriptTaskLoad,
} from '../adapters/mock/transcriptFixtures'
import { taskChangesLoadFor } from '../adapters/mock/taskChangesFixtures'
import { taskEventsLoadFor } from '../adapters/mock/taskEventsFixtures'
import { POPULATED_WORKFLOWS } from '../adapters/mock/workflowFixtures'
import {
  resolveScenarioRoute,
  TRANSCRIPT_BASES,
} from '../adapters/mock/scenarioRoute'
import { scenarioById } from '../adapters/mock/scenarios'
import { applyNewTaskSeed } from '../composition/applyNewTaskSeed'
import { createAppPresenter } from '../presentation'
import { AppFeature } from './AppFeature'

function transcriptEngine(): EnginePort {
  return {
    observeContext(onUpdate) {
      queueMicrotask(() =>
        onUpdate({
          kind: 'ready',
          composer: populatedComposer(),
          sidebar: populatedSidebar(),
        }),
      )
      return handle('ctx')
    },
    observeWorkflows(onUpdate) {
      queueMicrotask(() =>
        onUpdate({ kind: 'ready', workflows: POPULATED_WORKFLOWS }),
      )
      return handle('wf')
    },
    observeWorkflowRun(_id, onUpdate) {
      queueMicrotask(() =>
        onUpdate({ kind: 'unavailable', message: 'unused' }),
      )
      return handle('wfr')
    },
    observeWorkflowEditor(_id, onUpdate) {
      queueMicrotask(() =>
        onUpdate({ kind: 'unavailable', message: 'unused' }),
      )
      return handle('wfe')
    },
    observeWorkflowExecution(_id, onUpdate) {
      queueMicrotask(() =>
        onUpdate({ kind: 'unavailable', message: 'unused' }),
      )
      return handle('wfx')
    },
    observeParallelGroup(_id, onUpdate) {
      queueMicrotask(() =>
        onUpdate({ kind: 'unavailable', message: 'unused' }),
      )
      return handle('pg')
    },
    ...stubCapabilityPorts(),
    observeResources(onUpdate) {
      queueMicrotask(() => onUpdate(populatedResourcesLoad()))
      return handle('res')
    },
    observeStatistics(range, onUpdate) {
      queueMicrotask(() => onUpdate(statisticsLoadFor(range)))
      return handle('stats')
    },
    observeTask(taskId, onUpdate) {
      const mount = mountFor(taskId)
      queueMicrotask(() =>
        onUpdate(
          mount
            ? transcriptTaskLoad(mount)
            : { kind: 'unavailable', message: 'unmapped' },
        ),
      )
      return handle('task')
    },
    observeTaskChanges(query, onUpdate) {
      queueMicrotask(() => onUpdate(taskChangesLoadFor(query)))
      return handle('changes')
    },
    observeTaskEventsOlder() {
      return idleObservation()
    },
    observeRecentWorkOlder() {
      return idleObservation()
    },
    observeWorkRefresh() {
      return idleObservation()
    },
    observeTaskEvents(query, onUpdate) {
      queueMicrotask(() => onUpdate(taskEventsLoadFor(query)))
      return handle('events')
    },
    observeHarnesses(onUpdate) {
      queueMicrotask(() => onUpdate(populatedHarnessesLoad()))
      return handle('harnesses')
    },
    observeSettingsGeneral() {
      return {
        id: asObservationId('unused-settings-general'),
        cancel() {
          /* no-op */
        },
      }
    },
    observeRuntimeGate(onUpdate) {
      queueMicrotask(() => onUpdate({ kind: 'ready' }))
      return handle('runtime-gate')
    },
    async performRuntimeGateAction() {
      return { kind: 'unknown' as const, message: 'stub' }
    },
    observeNeedsYou(onUpdate) {
      queueMicrotask(() => onUpdate(emptyNeedsYouLoad()))
      return handle('needs')
    },
    async startTask(_request) {
      return { kind: 'accepted', taskId: TRANSCRIPT_TASK_IDS.observed }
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

function mountFor(taskId: TaskId) {
  const entry = (
    Object.entries(TRANSCRIPT_TASK_IDS) as [
      keyof typeof TRANSCRIPT_TASK_IDS,
      TaskId,
    ][]
  ).find(([, id]) => id === taskId)
  return entry?.[0]
}

function handle(id: string): ObservationHandle {
  return {
    id: asObservationId(id),
    cancel() {
      /* no-op */
    },
  }
}

function renderApp(engine: EnginePort) {
  const presenter = createAppPresenter({
    loadContext: createLoadContextUseCase(engine),
    startTask: createStartTaskUseCase(engine),
    loadWorkflows: createLoadWorkflowsUseCase(engine),
    loadResources: createLoadResourcesUseCase(engine),
    loadStatistics: createLoadStatisticsUseCase(engine),
    loadTask: createLoadTaskUseCase(engine),
    loadTaskChanges: createLoadTaskChangesUseCase(engine),
    loadTaskEvents: createLoadTaskEventsUseCase(engine),
    respondTaskApproval: createRespondTaskApprovalUseCase(engine),
    refreshTaskApproval: createRefreshTaskApprovalUseCase(engine),
    answerWorkflowAttentionCheckpoint:
      createAnswerWorkflowAttentionCheckpointUseCase(engine),
    refreshWorkflowAttentionCheckpoint:
      createRefreshWorkflowAttentionCheckpointUseCase(engine),
    loadHarnesses: createLoadHarnessesUseCase(engine),
    loadNeedsYou: createLoadNeedsYouUseCase(engine),
    loadSettingsGeneral: createLoadSettingsGeneralUseCase(engine),
    loadWorkflowRun: createLoadWorkflowRunUseCase(engine),
    loadWorkflowEditor: createLoadWorkflowEditorUseCase(engine),
    loadWorkflowExecution: createLoadWorkflowExecutionUseCase(engine),
    loadParallelGroup: createLoadParallelGroupUseCase(engine),
    loadMessagingCapability: createLoadMessagingCapabilityUseCase(engine),
    loadPendingLaunchCapability:
      createLoadPendingLaunchCapabilityUseCase(engine),
    loadPendingLaunchInventory: createLoadPendingLaunchInventoryUseCase(engine),
    loadPendingLaunchStatus: createLoadPendingLaunchStatusUseCase(engine),
    loadRuntimeGate: createLoadRuntimeGateUseCase(engine),
    performRuntimeGateAction: createPerformRuntimeGateActionUseCase(engine),
    retryRecentWorkOlder: createRetryRecentWorkOlderUseCase(engine),
    retryWorkRefresh: createRetryWorkRefreshUseCase(engine),
  })
  render(<AppFeature presenter={presenter} />)
  return presenter
}

async function flush(): Promise<void> {
  await Promise.resolve()
  await Promise.resolve()
  await Promise.resolve()
  await Promise.resolve()
}

afterEach(() => {
  cleanup()
})

describe('Task transcript app integration', () => {
  it('opens a transcript task and toggles the Events pane', async () => {
    const user = userEvent.setup()
    const presenter = renderApp(transcriptEngine())
    await act(async () => {
      await flush()
    })
    act(() => {
      presenter.openTask(TRANSCRIPT_TASK_IDS.observed)
    })
    await act(async () => {
      await flush()
    })
    expect(screen.getByText('Original request')).toBeInTheDocument()
    expect(screen.queryByText('Captured activity facts')).toBeNull()

    const toggle = screen.getByRole('button', { name: /Show right pane|Hide right pane/ })
    await user.click(toggle)
    expect(screen.getByText('Captured activity facts')).toBeInTheDocument()
  })

  it.each([...TRANSCRIPT_BASES])(
    'opens Events at load from /events route for %s',
    async (baseId) => {
      const route = resolveScenarioRoute(`task/${baseId}/events`)
      expect(route?.eventsPaneOpen).toBe(true)
      const definition = scenarioById(`${baseId}/events`)
      expect(definition.seed?.eventsPaneOpen).toBe(true)

      const presenter = renderApp(transcriptEngine())
      await act(async () => {
        await flush()
      })
      act(() => {
        applyNewTaskSeed(presenter, definition.seed)
      })
      await act(async () => {
        await flush()
        await flush()
      })
      expect(screen.getByText('Captured activity facts')).toBeInTheDocument()
      expect(screen.getByRole('tab', { name: 'Events' })).toHaveAttribute(
        'aria-selected',
        'true',
      )
    },
  )

  it('keeps unavailable observation from changing the Done badge', async () => {
    const presenter = renderApp(transcriptEngine())
    await act(async () => {
      await flush()
    })
    act(() => {
      presenter.openTask(TRANSCRIPT_TASK_IDS.unavailable)
    })
    await act(async () => {
      await flush()
    })
    expect(screen.getByText('Done')).toBeInTheDocument()
    expect(screen.getByText('Original request unavailable')).toBeInTheDocument()
  })
})
