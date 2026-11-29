import { describe, expect, it } from 'vitest'
import { idleObservation } from '../adapters/mock/mockObservation'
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
  asHarnessId,
  asModelId,
  asObservationId,
  asRepositoryId,
  asTaskId,
  asWorkflowId,
  asWorkflowNodeId,
  type ContextLoad,
  type ObservationHandle,
  type ParallelGroupId,
  type ParallelGroupLoad,
  type ResourcesLoad,
  type StartTaskOutcome,
  type StartTaskRequest,
  type WorkflowId,
  type WorkflowRunContext,
  type WorkflowRunContextLoad,
  type WorkflowRunId,
  type WorkflowRunLoad,
  type WorkflowSummary,
  type WorkflowsLoad,
  workflowPermissionFacts,
} from '../model'
import { createControllablePromise } from '../adapters/mock/controllable'
import { populatedComposer, populatedSidebar } from '../adapters/mock/fixtures'
import { populatedHarnessesLoad } from '../adapters/mock/harnessFixtures'
import { waitingNeedsYouLoad } from '../adapters/mock/needsYouFixtures'
import { workflowEditorLoadFor } from '../adapters/mock/workflowEditorFixtures'
import {
  parallelGroupLoadFor,
  PRELOAD_PARALLEL_GROUP_ID,
  preloadParallelGroup,
} from '../adapters/mock/parallelGroupFixtures'
import { stubCapabilityPorts } from '../adapters/mock/stubCapabilityPorts'
import {
  NIGHTLY_AUDIT_RUN_ID,
  nightlyAuditRun,
  workflowExecutionLoadFor,
} from '../adapters/mock/workflowExecutionFixtures'
import {
  NIGHTLY_WORKFLOW_ID,
  RELEASE_WORKFLOW_ID,
  workflowRunLoadFor,
} from '../adapters/mock/workflowRunFixtures'
import { populatedResourcesLoad } from '../adapters/mock/resourceFixtures'
import { statisticsLoadFor } from '../adapters/mock/statisticsFixtures'
import { taskChangesLoadFor } from '../adapters/mock/taskChangesFixtures'
import { taskEventsLoadFor } from '../adapters/mock/taskEventsFixtures'
import {
  PRELOAD_TASK_ID,
  SLOT_RELEASE_TASK_ID,
  taskLoadFor,
} from '../adapters/mock/taskFixtures'
import { POPULATED_WORKFLOWS } from '../adapters/mock/workflowFixtures'
import { createAppPresenter } from './appPresenter'

function readyContext(): ContextLoad {
  return {
    kind: 'ready',
    composer: populatedComposer(),
    sidebar: populatedSidebar(),
  }
}

function createTestEngine(options?: {
  holdStart?: boolean
  workflows?: WorkflowsLoad
  deferWorkflowRun?: boolean
}): {
  port: EnginePort
  starts: StartTaskRequest[]
  resolveStart: (outcome: StartTaskOutcome) => void
  publishWorkflows: (load: WorkflowsLoad) => void
  workflowListenerCount: () => number
  deliverWorkflowRun: (id: WorkflowId, load: WorkflowRunContextLoad) => void
  captureWorkflowRun: (
    id: WorkflowId,
  ) => ((load: WorkflowRunContextLoad) => void) | null
  captureWorkflowExecution: (
    id: WorkflowRunId,
  ) => ((load: WorkflowRunLoad) => void) | null
  captureParallelGroup: (
    id: ParallelGroupId,
  ) => ((load: ParallelGroupLoad) => void) | null
} {
  const starts: StartTaskRequest[] = []
  const contextListeners = new Set<(load: ContextLoad) => void>()
  const workflowListeners = new Set<(load: WorkflowsLoad) => void>()
  const runListeners = new Map<
    WorkflowId,
    (load: WorkflowRunContextLoad) => void
  >()
  const executionListeners = new Map<
    WorkflowRunId,
    (load: WorkflowRunLoad) => void
  >()
  const parallelGroupListeners = new Map<
    ParallelGroupId,
    (load: ParallelGroupLoad) => void
  >()
  let held = createControllablePromise<StartTaskOutcome>()
  const initialWorkflows: WorkflowsLoad = options?.workflows ?? {
    kind: 'ready',
    workflows: POPULATED_WORKFLOWS,
  }
  const initialResources: ResourcesLoad = populatedResourcesLoad()

  const port: EnginePort = {
    observeContext(onUpdate) {
      contextListeners.add(onUpdate)
      queueMicrotask(() => onUpdate(readyContext()))
      const handle: ObservationHandle = {
        id: asObservationId('app-ctx'),
        cancel() {
          contextListeners.delete(onUpdate)
        },
      }
      return handle
    },
    observeWorkflows(onUpdate) {
      workflowListeners.add(onUpdate)
      queueMicrotask(() => onUpdate(initialWorkflows))
      const handle: ObservationHandle = {
        id: asObservationId('app-wf'),
        cancel() {
          workflowListeners.delete(onUpdate)
        },
      }
      return handle
    },
    observeWorkflowRun(workflowId, onUpdate) {
      runListeners.set(workflowId, onUpdate)
      if (!options?.deferWorkflowRun) {
        queueMicrotask(() => onUpdate(workflowRunLoadFor(workflowId)))
      }
      return {
        id: asObservationId('app-workflow-run'),
        cancel() {
          if (runListeners.get(workflowId) === onUpdate) {
            runListeners.delete(workflowId)
          }
        },
      }
    },
    observeWorkflowEditor(workflowId, onUpdate) {
      queueMicrotask(() => onUpdate(workflowEditorLoadFor(workflowId)))
      return {
        id: asObservationId('app-workflow-editor'),
        cancel() {
          /* editor lifetime is covered in its session tests */
        },
      }
    },
    observeWorkflowExecution(runId, onUpdate) {
      executionListeners.set(runId, onUpdate)
      queueMicrotask(() => onUpdate(workflowExecutionLoadFor(runId)))
      return {
        id: asObservationId('app-workflow-execution'),
        cancel() {
          if (executionListeners.get(runId) === onUpdate) {
            executionListeners.delete(runId)
          }
        },
      }
    },
    observeParallelGroup(groupId, onUpdate) {
      parallelGroupListeners.set(groupId, onUpdate)
      queueMicrotask(() => onUpdate(parallelGroupLoadFor(groupId)))
      return {
        id: asObservationId('app-parallel-group'),
        cancel() {
          if (parallelGroupListeners.get(groupId) === onUpdate) {
            parallelGroupListeners.delete(groupId)
          }
        },
      }
    },
    ...stubCapabilityPorts(),
    observeResources(onUpdate) {
      queueMicrotask(() => onUpdate(initialResources))
      return {
        id: asObservationId('app-res'),
        cancel() {
          /* no-op */
        },
      }
    },
    observeStatistics(range, onUpdate) {
      queueMicrotask(() => onUpdate(statisticsLoadFor(range)))
      return {
        id: asObservationId('app-stats'),
        cancel() {
          /* no-op */
        },
      }
    },
    observeTask(taskId, onUpdate) {
      queueMicrotask(() => onUpdate(taskLoadFor(taskId)))
      return {
        id: asObservationId('app-task'),
        cancel() {
          /* no-op */
        },
      }
    },
    observeTaskChanges(query, onUpdate) {
      queueMicrotask(() => onUpdate(taskChangesLoadFor(query)))
      return {
        id: asObservationId('app-changes'),
        cancel() {
          /* no-op */
        },
      }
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
      return {
        id: asObservationId('app-events'),
        cancel() {
          /* no-op */
        },
      }
    },
    observeHarnesses(onUpdate) {
      queueMicrotask(() => onUpdate(populatedHarnessesLoad()))
      return {
        id: asObservationId('app-harnesses'),
        cancel() {
          /* no-op */
        },
      }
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
      return {
        id: asObservationId('app-runtime-gate'),
        cancel() {
          /* no-op */
        },
      }
    },
    async performRuntimeGateAction() {
      return { kind: 'unknown' as const, message: 'stub' }
    },
    observeNeedsYou(onUpdate) {
      queueMicrotask(() => onUpdate(waitingNeedsYouLoad()))
      return {
        id: asObservationId('app-needs'),
        cancel() {
          /* no-op */
        },
      }
    },
    async startTask(request) {
      starts.push(request)
      if (options?.holdStart) {
        held = createControllablePromise<StartTaskOutcome>()
        return held.promise
      }
      return { kind: 'accepted', taskId: asTaskId('task-1') }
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

  return {
    port,
    starts,
    resolveStart(outcome) {
      held.resolve(outcome)
    },
    publishWorkflows(load) {
      for (const listener of workflowListeners) listener(load)
    },
    workflowListenerCount() {
      return workflowListeners.size
    },
    deliverWorkflowRun(id, load) {
      runListeners.get(id)?.(load)
    },
    captureWorkflowRun(id) {
      return runListeners.get(id) ?? null
    },
    captureWorkflowExecution(id) {
      return executionListeners.get(id) ?? null
    },
    captureParallelGroup(id) {
      return parallelGroupListeners.get(id) ?? null
    },
  }
}

function createPresenter(engine: EnginePort) {
  return createAppPresenter({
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
}

async function flush(): Promise<void> {
  await Promise.resolve()
  await Promise.resolve()
  await Promise.resolve()
  await Promise.resolve()
}

describe('AppPresenter workflows slice', () => {
  it('loads populated and empty workflow lists', async () => {
    const populated = createTestEngine({
      workflows: { kind: 'ready', workflows: POPULATED_WORKFLOWS },
    })
    const p1 = createPresenter(populated.port)
    p1.start()
    await flush()
    expect(p1.getState().workflows.load).toEqual({
      kind: 'ready',
      workflows: POPULATED_WORKFLOWS,
    })
    p1.dispose()

    const empty = createTestEngine({
      workflows: { kind: 'ready', workflows: [] },
    })
    const p2 = createPresenter(empty.port)
    p2.start()
    await flush()
    expect(p2.getState().workflows.load).toEqual({
      kind: 'ready',
      workflows: [],
    })
    p2.dispose()
  })

  it('preserves draft, selections, appearance, and sidebar across navigation', async () => {
    const { port } = createTestEngine()
    const presenter = createPresenter(port)
    presenter.start()
    await flush()

    presenter.setPrompt('keep this draft')
    presenter.selectRepository(asRepositoryId('repo-mac'))
    presenter.selectHarness(asHarnessId('codex'))
    presenter.selectModel(asModelId('gpt-6-astra'))
    presenter.selectAccess('publish')
    presenter.setAppearance('dark')
    presenter.setSidebarCollapsed(true)

    presenter.navigate('workflows')
    expect(presenter.getState().route).toBe('workflows')
    expect(presenter.getState().newTask.prompt).toBe('keep this draft')
    expect(presenter.getState().newTask.selectedRepositoryId).toBe(
      asRepositoryId('repo-mac'),
    )
    expect(presenter.getState().newTask.selectedHarnessId).toBe(
      asHarnessId('codex'),
    )
    expect(presenter.getState().newTask.selectedModelId).toBe(
      asModelId('gpt-6-astra'),
    )
    expect(presenter.getState().newTask.selectedAccess).toBe('publish')
    expect(presenter.getState().newTask.appearance).toBe('dark')
    expect(presenter.getState().newTask.sidebarCollapsed).toBe(true)

    presenter.navigate('new-task')
    expect(presenter.getState().route).toBe('new-task')
    expect(presenter.getState().newTask.prompt).toBe('keep this draft')
    expect(presenter.getState().newTask.appearance).toBe('dark')
    expect(presenter.getState().newTask.sidebarCollapsed).toBe(true)
    presenter.dispose()
  })

  it('keeps a held submission and shows the outcome after returning', async () => {
    const { port, starts, resolveStart } = createTestEngine({ holdStart: true })
    const presenter = createPresenter(port)
    presenter.start()
    await flush()
    presenter.setPrompt('inflight')
    presenter.submit()
    expect(presenter.getState().newTask.submission.kind).toBe('pending')
    expect(starts).toHaveLength(1)

    presenter.navigate('workflows')
    expect(presenter.getState().newTask.submission.kind).toBe('pending')

    resolveStart({ kind: 'accepted', taskId: asTaskId('survived') })
    await flush()
    expect(presenter.getState().route).toBe('workflows')
    expect(presenter.getState().newTask.submission).toEqual({
      kind: 'accepted',
      taskId: asTaskId('survived'),
    })
    expect(presenter.getState().newTask.prompt).toBe('')

    presenter.navigate('new-task')
    expect(presenter.getState().newTask.submission).toEqual({
      kind: 'accepted',
      taskId: asTaskId('survived'),
    })
    expect(starts).toHaveLength(1)
    presenter.dispose()
  })

  it('ignores stale workflow observations after dispose', async () => {
    const { port, publishWorkflows, workflowListenerCount } = createTestEngine()
    const presenter = createPresenter(port)
    presenter.start()
    await flush()
    expect(workflowListenerCount()).toBe(1)

    presenter.dispose()
    expect(workflowListenerCount()).toBe(0)

    const late: WorkflowSummary = {
      id: asWorkflowId('wf-late'),
      title: 'Should not appear',
      description: 'stale',
      nodeCount: 1,
    }
    publishWorkflows({ kind: 'ready', workflows: [late] })
    expect(presenter.getState().workflows.load).toEqual({
      kind: 'ready',
      workflows: POPULATED_WORKFLOWS,
    })
  })

  it('unavailable workflow actions do not mutate lists or launch tasks', async () => {
    const { port, starts } = createTestEngine()
    const presenter = createPresenter(port)
    presenter.start()
    await flush()
    const before = presenter.getState().workflows
    expect(presenter.getState().workflows).toEqual({
      load: before.load,
      runWorkflowId: null,
      drafts: {},
      runContext: { kind: 'loading' },
    })
    expect(starts).toHaveLength(0)
    presenter.navigate('workflows')
    expect(presenter.getState().workflows.load).toEqual(before.load)
    expect(starts).toHaveLength(0)
    presenter.dispose()
  })

  it('navigates across pages and preserves held launch plus statistics range', async () => {
    const { port, starts, resolveStart } = createTestEngine({ holdStart: true })
    const presenter = createPresenter(port)
    presenter.start()
    await flush()
    presenter.setPrompt('across pages')
    presenter.submit()
    expect(presenter.getState().newTask.submission.kind).toBe('pending')

    presenter.navigate('workflows')
    presenter.navigate('resources')
    presenter.navigate('statistics')
    expect(presenter.getState().route).toBe('statistics')
    expect(presenter.getState().statistics.load.kind).toBe('ready')
    presenter.selectStatisticsRange('7d')
    await flush()
    expect(presenter.getState().statistics.selectedRange).toBe('7d')
    expect(presenter.getState().newTask.submission.kind).toBe('pending')
    expect(presenter.getState().newTask.prompt).toBe('across pages')

    presenter.navigate('workflows')
    expect(presenter.getState().statistics.selectedRange).toBe('7d')

    resolveStart({ kind: 'accepted', taskId: asTaskId('kept') })
    await flush()
    presenter.navigate('new-task')
    expect(presenter.getState().newTask.submission).toEqual({
      kind: 'accepted',
      taskId: asTaskId('kept'),
    })
    expect(starts).toHaveLength(1)
    presenter.dispose()
  })

  it('opens mapped tasks and preserves draft, range, and held launch', async () => {
    const { port, starts, resolveStart } = createTestEngine({ holdStart: true })
    const presenter = createPresenter(port)
    presenter.start()
    await flush()
    presenter.setPrompt('keep while reading task')
    presenter.setAppearance('dark')
    presenter.selectStatisticsRange('7d')
    await flush()
    presenter.submit()
    expect(presenter.getState().newTask.submission.kind).toBe('pending')

    presenter.openTask(SLOT_RELEASE_TASK_ID)
    await flush()
    expect(presenter.getState().route).toBe('task')
    expect(presenter.getState().task.selectedTaskId).toBe(SLOT_RELEASE_TASK_ID)
    const slotLoad = presenter.getState().task.load
    expect(slotLoad.kind).toBe('ready')
    if (slotLoad.kind === 'ready') {
      expect(slotLoad.observation.title).toBe('Fix flaky slot release test')
    }
    expect(presenter.getState().newTask.prompt).toBe('keep while reading task')
    expect(presenter.getState().statistics.selectedRange).toBe('7d')
    expect(presenter.getState().newTask.appearance).toBe('dark')
    expect(starts).toHaveLength(1)

    presenter.openTask(PRELOAD_TASK_ID)
    await flush()
    expect(presenter.getState().task.selectedTaskId).toBe(PRELOAD_TASK_ID)
    const preloadLoad = presenter.getState().task.load
    expect(preloadLoad.kind).toBe('ready')
    if (preloadLoad.kind === 'ready') {
      expect(preloadLoad.observation.title).toBe('Review preload bridge')
    }

    presenter.navigate('statistics')
    expect(presenter.getState().statistics.selectedRange).toBe('7d')
    resolveStart({ kind: 'accepted', taskId: asTaskId('held-ok') })
    await flush()
    presenter.navigate('new-task')
    expect(presenter.getState().newTask.submission).toEqual({
      kind: 'accepted',
      taskId: asTaskId('held-ok'),
    })
    expect(starts).toHaveLength(1)
    presenter.dispose()
  })

  it('drops seeded command chrome when the task route is left or the same task is reopened', async () => {
    const { port } = createTestEngine()
    const presenter = createPresenter(port)
    presenter.start()
    await flush()
    presenter.openTask(SLOT_RELEASE_TASK_ID)
    await flush()
    presenter.seedTaskCommandChrome(SLOT_RELEASE_TASK_ID, 'stop-requested')
    expect(presenter.getState().task.commandChrome).toBe('stop-requested')

    // Another task id is not seedable.
    presenter.seedTaskCommandChrome(PRELOAD_TASK_ID, 'continue-started')
    expect(presenter.getState().task.commandChrome).toBe('stop-requested')

    // Leaving the route drops the chrome; the task selection stays.
    presenter.navigate('resources')
    expect(presenter.getState().task.commandChrome).toBe(null)
    expect(presenter.getState().task.selectedTaskId).toBe(SLOT_RELEASE_TASK_ID)
    presenter.openTask(SLOT_RELEASE_TASK_ID)
    await flush()
    expect(presenter.getState().task.commandChrome).toBe(null)

    // Reopening the same task from another task-route entry drops it too.
    presenter.seedTaskCommandChrome(SLOT_RELEASE_TASK_ID, 'stop-requested')
    expect(presenter.getState().task.commandChrome).toBe('stop-requested')
    presenter.openTask(SLOT_RELEASE_TASK_ID)
    expect(presenter.getState().task.commandChrome).toBe(null)
    expect(presenter.getState().task.load.kind).toBe('ready')
    presenter.dispose()
  })

  it('keeps both run drafts when the current callback receives another definition', async () => {
    const engine = createTestEngine()
    const presenter = createPresenter(engine.port)
    presenter.start()
    await flush()
    presenter.openWorkflowRun(RELEASE_WORKFLOW_ID)
    await flush()
    presenter.setWorkflowRunTask('  alpha  ')
    presenter.setWorkflowRunGoal('keep goal')
    presenter.selectWorkflowRunRepository(asRepositoryId('repo-mac'))
    presenter.openWorkflowRun(NIGHTLY_WORKFLOW_ID)
    await flush()
    presenter.setWorkflowRunTask('beta')
    presenter.setWorkflowRunGoal('nightly goal')
    const releaseDraft = {
      ...presenter.getState().workflows.drafts[RELEASE_WORKFLOW_ID],
    }
    const nightlyDraft = {
      ...presenter.getState().workflows.drafts[NIGHTLY_WORKFLOW_ID],
    }
    const context = presenter.getState().workflows.runContext
    engine.deliverWorkflowRun(
      NIGHTLY_WORKFLOW_ID,
      workflowRunLoadFor(RELEASE_WORKFLOW_ID),
    )
    expect(presenter.getState().workflows.drafts[RELEASE_WORKFLOW_ID]).toEqual(
      releaseDraft,
    )
    expect(presenter.getState().workflows.drafts[NIGHTLY_WORKFLOW_ID]).toEqual(
      nightlyDraft,
    )
    expect(presenter.getState().workflows.runContext).toEqual(context)
    expect(presenter.getState().workflows.runWorkflowId).toBe(NIGHTLY_WORKFLOW_ID)
    expect(engine.starts).toHaveLength(0)
    presenter.dispose()
  })

  it('reloads a ready run after restart without the disposed callback', async () => {
    const engine = createTestEngine({ deferWorkflowRun: true })
    const presenter = createPresenter(engine.port)
    presenter.start()
    await flush()
    presenter.openWorkflowRun(RELEASE_WORKFLOW_ID)
    engine.deliverWorkflowRun(
      RELEASE_WORKFLOW_ID,
      workflowRunLoadFor(RELEASE_WORKFLOW_ID),
    )
    presenter.setWorkflowRunTask('  alpha  ')
    presenter.setWorkflowRunGoal('keep goal')
    const draft = {
      ...presenter.getState().workflows.drafts[RELEASE_WORKFLOW_ID],
    }
    const stale = engine.captureWorkflowRun(RELEASE_WORKFLOW_ID)
    presenter.dispose()
    stale?.(workflowRunLoadFor(NIGHTLY_WORKFLOW_ID))
    expect(presenter.getState().workflows.drafts[RELEASE_WORKFLOW_ID]).toEqual(draft)
    presenter.start()
    // Confirmation restarts workflows via reconcile (sets loading on start).
    await flush()
    expect(presenter.getState().workflows.runContext.kind).toBe('loading')
    expect(presenter.getState().workflows.drafts[RELEASE_WORKFLOW_ID]).toEqual(draft)
    stale?.(workflowRunLoadFor(RELEASE_WORKFLOW_ID))
    expect(presenter.getState().workflows.runContext.kind).toBe('loading')
    expect(presenter.getState().workflows.drafts[RELEASE_WORKFLOW_ID]).toEqual(draft)
    engine.deliverWorkflowRun(
      RELEASE_WORKFLOW_ID,
      workflowRunLoadFor(RELEASE_WORKFLOW_ID),
    )
    expect(presenter.getState().workflows.runContext.kind).toBe('ready')
    expect(presenter.getState().workflows.drafts[RELEASE_WORKFLOW_ID]).toEqual(draft)
    expect(engine.starts).toHaveLength(0)
    presenter.dispose()
  })

  it('reloads a pending run after restart without the disposed callback', async () => {
    const engine = createTestEngine({ deferWorkflowRun: true })
    const presenter = createPresenter(engine.port)
    presenter.start()
    await flush()
    presenter.openWorkflowRun(RELEASE_WORKFLOW_ID)
    presenter.setWorkflowRunTask('  alpha  ')
    presenter.setWorkflowRunGoal('keep goal')
    const draft = {
      ...presenter.getState().workflows.drafts[RELEASE_WORKFLOW_ID],
    }
    expect(presenter.getState().workflows.runContext.kind).toBe('loading')
    const stale = engine.captureWorkflowRun(RELEASE_WORKFLOW_ID)
    presenter.dispose()
    presenter.start()
    // Still loading from the open run; confirmation restarts observation.
    await flush()
    expect(presenter.getState().workflows.runContext.kind).toBe('loading')
    expect(presenter.getState().workflows.drafts[RELEASE_WORKFLOW_ID]).toEqual(draft)
    stale?.(workflowRunLoadFor(RELEASE_WORKFLOW_ID))
    expect(presenter.getState().workflows.runContext.kind).toBe('loading')
    engine.deliverWorkflowRun(
      RELEASE_WORKFLOW_ID,
      workflowRunLoadFor(NIGHTLY_WORKFLOW_ID),
    )
    expect(presenter.getState().workflows.runContext.kind).toBe('loading')
    expect(presenter.getState().workflows.drafts[RELEASE_WORKFLOW_ID]).toEqual(draft)
    engine.deliverWorkflowRun(
      RELEASE_WORKFLOW_ID,
      workflowRunLoadFor(RELEASE_WORKFLOW_ID),
    )
    expect(presenter.getState().workflows.runContext.kind).toBe('ready')
    expect(presenter.getState().workflows.drafts[RELEASE_WORKFLOW_ID]).toEqual({
      ...draft,
      seeded: true,
    })
    expect(engine.starts).toHaveLength(0)
    presenter.dispose()
  })

  it('keeps an invalid repository or override and hides its permission facts', async () => {
    const engine = createTestEngine()
    const presenter = createPresenter(engine.port)
    presenter.start()
    await flush()
    presenter.openWorkflowRun(RELEASE_WORKFLOW_ID)
    await flush()
    presenter.setWorkflowRunTask('  alpha  ')
    presenter.setWorkflowRunGoal('keep goal')
    presenter.selectWorkflowRunRepository(asRepositoryId('repo-mac'))
    const ready = workflowRunLoadFor(RELEASE_WORKFLOW_ID)
    if (ready.kind !== 'ready') throw new Error('release fixture')
    const mac = asRepositoryId('repo-mac')
    engine.deliverWorkflowRun(RELEASE_WORKFLOW_ID, {
      kind: 'ready',
      context: {
        ...ready.context,
        repositories: ready.context.repositories.filter((item) => item.id !== mac),
      },
    })
    const removed = presenter.getState().workflows.drafts[RELEASE_WORKFLOW_ID]
    const removedContext = presenter.getState().workflows.runContext
    expect(removed?.task).toBe('  alpha  ')
    expect(removed?.goal).toBe('keep goal')
    expect(removed?.repositoryId).toBe(mac)
    expect(removed?.overrideId).toBe('saved')
    expect(removedContext.kind).toBe('ready')
    if (removedContext.kind === 'ready' && removed) {
      expect(
        removedContext.context.permissions.some(
          (item) => item.repositoryId === mac && item.overrideId === 'saved',
        ),
      ).toBe(true)
      expect(
        workflowPermissionFacts(
          removedContext.context,
          removed.repositoryId,
          removed.overrideId,
        ),
      ).toBeNull()
    }
    const disabled: WorkflowRunContext = {
      ...ready.context,
      overrides: ready.context.overrides.map((item) =>
        item.id === 'saved' ? { ...item, available: false } : item,
      ),
    }
    engine.deliverWorkflowRun(RELEASE_WORKFLOW_ID, {
      kind: 'ready',
      context: disabled,
    })
    const next = presenter.getState().workflows.drafts[RELEASE_WORKFLOW_ID]
    const nextContext = presenter.getState().workflows.runContext
    expect(next?.task).toBe('  alpha  ')
    expect(next?.goal).toBe('keep goal')
    expect(next?.repositoryId).toBe(mac)
    expect(next?.overrideId).toBe('saved')
    expect(nextContext.kind).toBe('ready')
    if (nextContext.kind === 'ready' && next) {
      expect(
        nextContext.context.permissions.some(
          (item) => item.repositoryId === mac && item.overrideId === 'saved',
        ),
      ).toBe(true)
      expect(
        workflowPermissionFacts(
          nextContext.context,
          next.repositoryId,
          next.overrideId,
        ),
      ).toBeNull()
    }
    expect(engine.starts).toHaveLength(0)
    presenter.dispose()
  })

  it('drops the run on Settings and shows the list on the next Workflows click', async () => {
    const engine = createTestEngine()
    const presenter = createPresenter(engine.port)
    presenter.start()
    await flush()
    presenter.openWorkflowRun(RELEASE_WORKFLOW_ID)
    await flush()
    presenter.setWorkflowRunTask('keep task')
    presenter.setWorkflowRunGoal('keep goal')
    presenter.openWorkflowEditor(RELEASE_WORKFLOW_ID)
    await flush()
    presenter.selectWorkflowNode(asWorkflowNodeId('release-review'))
    const draft = {
      ...presenter.getState().workflows.drafts[RELEASE_WORKFLOW_ID],
    }
    const editor = presenter.getState().workflowEditor
    presenter.closeWorkflowRun()
    presenter.closeWorkflowEditor()
    presenter.openWorkflowExecution(NIGHTLY_AUDIT_RUN_ID)
    await flush()
    const callback = engine.captureWorkflowExecution(NIGHTLY_AUDIT_RUN_ID)
    expect(presenter.getState().workflowExecution.runId).toBe(NIGHTLY_AUDIT_RUN_ID)
    presenter.navigate('settings')
    expect(presenter.getState().route).toBe('settings')
    expect(presenter.getState().workflowExecution.runId).toBeNull()
    callback?.({
      kind: 'ready',
      run: { ...nightlyAuditRun(), title: 'Late replacement' },
    })
    expect(presenter.getState().workflowExecution.runId).toBeNull()
    expect(presenter.getState().workflowExecution.load.kind).toBe('loading')
    presenter.navigate('workflows')
    expect(presenter.getState().route).toBe('workflows')
    expect(presenter.getState().workflowExecution.runId).toBeNull()
    expect(presenter.getState().workflows.runWorkflowId).toBeNull()
    expect(presenter.getState().workflowEditor.workflowId).toBeNull()
    expect(presenter.getState().workflows.drafts[RELEASE_WORKFLOW_ID]).toEqual(draft)
    expect(presenter.getState().workflowEditor.selections).toEqual(editor.selections)
    presenter.dispose()
  })

  it('keeps an open form and editor when the run observation is left', async () => {
    const engine = createTestEngine()
    const presenter = createPresenter(engine.port)
    presenter.start()
    await flush()
    presenter.openWorkflowRun(RELEASE_WORKFLOW_ID)
    await flush()
    presenter.setWorkflowRunTask('keep task')
    presenter.setWorkflowRunGoal('keep goal')
    presenter.openWorkflowEditor(RELEASE_WORKFLOW_ID)
    await flush()
    presenter.selectWorkflowNode(asWorkflowNodeId('release-review'))
    const draft = {
      ...presenter.getState().workflows.drafts[RELEASE_WORKFLOW_ID],
    }
    const editor = {
      workflowId: presenter.getState().workflowEditor.workflowId,
      selections: presenter.getState().workflowEditor.selections,
    }
    presenter.openWorkflowExecution(NIGHTLY_AUDIT_RUN_ID)
    await flush()
    const callback = engine.captureWorkflowExecution(NIGHTLY_AUDIT_RUN_ID)
    presenter.navigate('settings')
    callback?.({ kind: 'ready', run: nightlyAuditRun() })
    presenter.navigate('workflows')
    expect(presenter.getState().workflowExecution.runId).toBeNull()
    expect(presenter.getState().workflows.runWorkflowId).toBe(RELEASE_WORKFLOW_ID)
    expect(presenter.getState().workflows.drafts[RELEASE_WORKFLOW_ID]).toEqual(draft)
    expect(presenter.getState().workflowEditor.workflowId).toBe(editor.workflowId)
    expect(presenter.getState().workflowEditor.selections).toEqual(editor.selections)
    presenter.dispose()
  })

  it('cancels the run when a mapped task opens and ignores a late callback', async () => {
    const engine = createTestEngine()
    const presenter = createPresenter(engine.port)
    presenter.start()
    await flush()
    presenter.openWorkflowRun(RELEASE_WORKFLOW_ID)
    await flush()
    presenter.setWorkflowRunTask('keep task')
    presenter.setWorkflowRunGoal('keep goal')
    presenter.openWorkflowEditor(RELEASE_WORKFLOW_ID)
    await flush()
    presenter.selectWorkflowNode(asWorkflowNodeId('release-review'))
    const draft = {
      ...presenter.getState().workflows.drafts[RELEASE_WORKFLOW_ID],
    }
    const selections = presenter.getState().workflowEditor.selections
    presenter.openWorkflowExecution(NIGHTLY_AUDIT_RUN_ID)
    await flush()
    const callback = engine.captureWorkflowExecution(NIGHTLY_AUDIT_RUN_ID)
    expect(presenter.getState().workflowExecution.runId).toBe(NIGHTLY_AUDIT_RUN_ID)
    presenter.openTask(SLOT_RELEASE_TASK_ID)
    expect(presenter.getState().route).toBe('task')
    expect(presenter.getState().task.selectedTaskId).toBe(SLOT_RELEASE_TASK_ID)
    expect(presenter.getState().workflowExecution.runId).toBeNull()
    expect(engine.captureWorkflowExecution(NIGHTLY_AUDIT_RUN_ID)).toBeNull()
    callback?.({
      kind: 'ready',
      run: { ...nightlyAuditRun(), title: 'Late replacement' },
    })
    expect(presenter.getState().workflowExecution.runId).toBeNull()
    expect(presenter.getState().workflowExecution.load.kind).toBe('loading')
    expect(presenter.getState().workflows.drafts[RELEASE_WORKFLOW_ID]).toEqual(draft)
    expect(presenter.getState().workflowEditor.selections).toEqual(selections)
    presenter.navigate('workflows')
    expect(presenter.getState().route).toBe('workflows')
    expect(presenter.getState().workflowExecution.runId).toBeNull()
    expect(presenter.getState().workflowExecution.load.kind).toBe('loading')
    presenter.dispose()
  })

  it('keeps the inspector for a same-run update and resets it after leaving', async () => {
    const engine = createTestEngine()
    const presenter = createPresenter(engine.port)
    presenter.start()
    await flush()
    presenter.openWorkflowRun(RELEASE_WORKFLOW_ID)
    await flush()
    presenter.setWorkflowRunTask('keep task')
    presenter.setWorkflowRunGoal('keep goal')
    presenter.openWorkflowEditor(RELEASE_WORKFLOW_ID)
    await flush()
    presenter.selectWorkflowNode(asWorkflowNodeId('release-review'))
    const draft = {
      ...presenter.getState().workflows.drafts[RELEASE_WORKFLOW_ID],
    }
    const selections = presenter.getState().workflowEditor.selections
    presenter.openWorkflowExecution(NIGHTLY_AUDIT_RUN_ID)
    await flush()
    const callback = engine.captureWorkflowExecution(NIGHTLY_AUDIT_RUN_ID)
    presenter.selectWorkflowRunNode(asWorkflowNodeId('run-security-reviewer'))
    expect(presenter.getState().workflowExecution.selectedNodeId).toBe(
      'run-security-reviewer',
    )
    const ready = presenter.getState().workflowExecution.load
    expect(ready.kind).toBe('ready')
    if (ready.kind === 'ready') {
      expect(ready.run.selectedNodeId).toBe('run-open-pull-request')
    }
    callback?.({
      kind: 'ready',
      run: { ...nightlyAuditRun(), progressLabel: 'Step 2 of 4 · 07:05' },
    })
    expect(presenter.getState().workflowExecution.selectedNodeId).toBe(
      'run-security-reviewer',
    )
    const updated = presenter.getState().workflowExecution.load
    expect(updated.kind).toBe('ready')
    if (updated.kind === 'ready') {
      expect(updated.run.progressLabel).toBe('Step 2 of 4 · 07:05')
      expect(updated.run.selectedNodeId).toBe('run-open-pull-request')
      expect(updated.run.title).toBe('Nightly dependency audit')
    }
    presenter.navigate('settings')
    callback?.({
      kind: 'ready',
      run: { ...nightlyAuditRun(), title: 'Late replacement' },
    })
    expect(presenter.getState().route).toBe('settings')
    expect(presenter.getState().workflowExecution.runId).toBeNull()
    expect(presenter.getState().workflowExecution.selectedNodeId).toBeNull()
    expect(presenter.getState().workflowExecution.load.kind).toBe('loading')
    expect(presenter.getState().workflows.drafts[RELEASE_WORKFLOW_ID]).toEqual(draft)
    expect(presenter.getState().workflowEditor.selections).toEqual(selections)
    presenter.openWorkflowExecution(NIGHTLY_AUDIT_RUN_ID)
    await flush()
    expect(presenter.getState().workflowExecution.selectedNodeId).toBeNull()
    const reopened = presenter.getState().workflowExecution.load
    expect(reopened.kind).toBe('ready')
    if (reopened.kind === 'ready') {
      expect(reopened.run.title).toBe('Nightly dependency audit')
      expect(reopened.run.selectedNodeId).toBe('run-open-pull-request')
    }
    expect(presenter.getState().workflows.drafts[RELEASE_WORKFLOW_ID]).toEqual(draft)
    expect(presenter.getState().workflowEditor.selections).toEqual(selections)
    presenter.navigate('workflows')
    expect(presenter.getState().workflowExecution.runId).toBeNull()
    expect(presenter.getState().workflows.runWorkflowId).toBe(RELEASE_WORKFLOW_ID)
    expect(presenter.getState().workflows.drafts[RELEASE_WORKFLOW_ID]).toEqual(draft)
    expect(presenter.getState().workflowEditor.selections).toEqual(selections)
    presenter.dispose()
  })

  it('opens Parallel group, ignores late callbacks after leave, and resets on reopen', async () => {
    const engine = createTestEngine()
    const presenter = createPresenter(engine.port)
    presenter.start()
    await flush()
    presenter.setPrompt('draft beside parallel group')
    presenter.openParallelGroup(PRELOAD_PARALLEL_GROUP_ID)
    await flush()
    expect(presenter.getState().route).toBe('parallel-group')
    expect(presenter.getState().parallelGroup.groupId).toBe(
      PRELOAD_PARALLEL_GROUP_ID,
    )
    const load = presenter.getState().parallelGroup.load
    expect(load.kind).toBe('ready')
    if (load.kind === 'ready') {
      expect(load.group.lanes).toHaveLength(3)
    }
    const callback = engine.captureParallelGroup(PRELOAD_PARALLEL_GROUP_ID)
    presenter.navigate('new-task')
    expect(presenter.getState().route).toBe('new-task')
    expect(presenter.getState().parallelGroup.groupId).toBeNull()
    expect(presenter.getState().newTask.prompt).toBe('draft beside parallel group')
    expect(engine.captureParallelGroup(PRELOAD_PARALLEL_GROUP_ID)).toBeNull()
    callback?.({
      kind: 'ready',
      group: { ...preloadParallelGroup(), title: 'Late replacement' },
    })
    expect(presenter.getState().parallelGroup.groupId).toBeNull()
    expect(presenter.getState().parallelGroup.load.kind).toBe('loading')

    presenter.openParallelGroup(PRELOAD_PARALLEL_GROUP_ID)
    await flush()
    expect(presenter.getState().parallelGroup.groupId).toBe(
      PRELOAD_PARALLEL_GROUP_ID,
    )
    const reopened = presenter.getState().parallelGroup.load
    expect(reopened.kind).toBe('ready')
    if (reopened.kind === 'ready') {
      expect(reopened.group.title).toBe('Review preload bridge')
    }
    expect(presenter.getState().newTask.prompt).toBe('draft beside parallel group')
    presenter.dispose()
  })
})
