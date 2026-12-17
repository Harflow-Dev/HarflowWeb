import { accepted, base, readyContext } from './scenarioBase'
import { TASK_EVENTS_LOADING_SCENARIO } from './scenarioCatalogTaskEvents'
import type { ScenarioDefinition } from './scenarios'

/** Approved Design 9d19fd7 first-load skeleton preview scenarios. */
export const LOADING_SCENARIOS: readonly ScenarioDefinition[] = [
  base({
    id: 'new-task-loading',
    label: 'New task loading',
    description:
      'Approved new-task/loading skeleton (Design 9d19fd7). Deferred context; greeting and composer frame stay real.',
    context: 'defer',
    needsYou: 'defer',
    startOutcome: {
      kind: 'refused',
      code: 'unavailable',
      reason: 'Context is still loading.',
    },
    holdStart: false,
  }),
  base({
    id: 'sidebar-loading',
    label: 'Sidebar loading',
    description:
      'Approved sidebar/loading (Design 9d19fd7). Composer stays operable; Running/Recent and Needs you count are placeholders.',
    context: readyContext(undefined, { sidebarListingLoading: true }),
    needsYou: 'defer',
    startOutcome: accepted,
    holdStart: false,
  }),
  base({
    id: 'task-loading',
    label: 'Task loading',
    description:
      'Approved task/loading skeleton (Design 9d19fd7) mirroring task/running-stop: a task opened before the work listing is read, so its title is not known yet and shimmers with the sidebar. Deferred task observation.',
    context: readyContext(undefined, { sidebarListingLoading: true }),
    tasks: 'defer',
    startOutcome: accepted,
    holdStart: false,
    seed: { openTaskId: 'task-slot-release' },
  }),
  base({
    id: 'task-loading-known-title',
    label: 'Task loading · title known',
    description:
      'Approved task/loading-known-title (Design 9709483, owner 2026-12-17): the listing is read, so the top bar shows the title and the sidebar is loaded with the task selected; status, meta, transcript and Stop are placeholders. Deferred task observation.',
    context: readyContext(),
    tasks: 'defer',
    startOutcome: accepted,
    holdStart: false,
    seed: { openTaskId: 'task-slot-release' },
  }),
  base({
    id: 'workflows-loading',
    label: 'Workflows loading',
    description:
      'Approved workflows/loading skeleton (Design 9d19fd7). Deferred workflows list.',
    context: readyContext(),
    workflows: 'defer',
    startOutcome: accepted,
    holdStart: false,
    seed: { openRoute: 'workflows' },
  }),
  base({
    id: 'workflow-editor-loading',
    label: 'Workflow editor loading',
    description:
      'Approved workflow-editor/loading skeleton (Design 9d19fd7). Deferred editor for Release checklist, opened before the Workflows list is read (cold start), so the name shimmers.',
    context: readyContext(),
    workflows: 'defer',
    workflowEditors: 'defer',
    startOutcome: accepted,
    holdStart: false,
    seed: {
      openRoute: 'workflows',
      openWorkflowEditorId: 'wf-release-checklist',
    },
  }),
  base({
    id: 'workflow-run-loading',
    label: 'Workflow run loading',
    description:
      'Approved workflow-run/loading skeleton (Design 9d19fd7) mirroring on-demand.',
    context: readyContext(),
    workflowExecutions: 'defer',
    startOutcome: accepted,
    holdStart: false,
    seed: {
      openRoute: 'workflows',
      openWorkflowExecutionId: 'run-nightly-dependency-audit',
    },
  }),
  base({
    id: 'workflow-run-loading-parallel',
    label: 'Workflow run loading · Parallel',
    description:
      'Approved workflow-run/loading-parallel skeleton (Design 9d19fd7).',
    context: readyContext(),
    workflowExecutions: 'defer',
    startOutcome: accepted,
    holdStart: false,
    seed: {
      openRoute: 'workflows',
      openWorkflowExecutionId: 'run-nightly-dependency-audit',
      workflowRunView: 'parallel',
    },
  }),
  base({
    id: 'workflow-editor-loading-known-title',
    label: 'Workflow editor loading · name known',
    description:
      'Approved workflow-editor/loading-known-title (Design 6af0eaa, owner 2026-12-17): opened from its Workflows row, so the top bar shows Release checklist; meta, graph, standalone nodes and inspector are placeholders and the actions stay disabled. Deferred editor.',
    context: readyContext(),
    workflowEditors: 'defer',
    startOutcome: accepted,
    holdStart: false,
    seed: {
      openRoute: 'workflows',
      openWorkflowEditorId: 'wf-release-checklist',
    },
  }),
  base({
    id: 'workflow-run-loading-known-title',
    label: 'Workflow run loading · name known',
    description:
      'Approved workflow-run/loading-known-title (Design 6af0eaa, owner 2026-12-17): the top bar shows Nightly dependency audit; badge, meta, graph and the node pane, title included, are placeholders. The mock publishes the name with the loading run; the engine does not send it yet.',
    context: readyContext(),
    workflowExecutions: 'defer-known-title',
    startOutcome: accepted,
    holdStart: false,
    seed: {
      openRoute: 'workflows',
      openWorkflowExecutionId: 'run-nightly-dependency-audit',
    },
  }),
  base({
    id: 'workflow-run-loading-parallel-known-title',
    label: 'Workflow run loading · Parallel · name known',
    description:
      'Approved workflow-run/loading-parallel-known-title (Design 6af0eaa, owner 2026-12-17): the top bar shows Nightly dependency audit; badge, meta and lanes are placeholders. The mock publishes the name with the loading run; the engine does not send it yet.',
    context: readyContext(),
    workflowExecutions: 'defer-known-title',
    startOutcome: accepted,
    holdStart: false,
    seed: {
      openRoute: 'workflows',
      openWorkflowExecutionId: 'run-nightly-dependency-audit',
      workflowRunView: 'parallel',
    },
  }),
  base({
    id: 'parallel-group-loading-known-title',
    label: 'Parallel group loading · title known',
    description:
      'Approved parallel-group/loading-known-title (Design 9709483, owner 2026-12-17) for Review preload bridge: the group name shows in the top bar; badge, meta and lanes are placeholders. Replaces the retired parallel-group/loading.',
    context: readyContext(),
    parallelGroups: 'defer',
    startOutcome: accepted,
    holdStart: false,
    seed: { openParallelGroupId: 'parallel-group-preload-bridge' },
  }),
  base({
    id: 'parallel-group-loading-two-known-title',
    label: 'Parallel group loading · two lanes · title known',
    description:
      'Approved parallel-group/loading-two-known-title (Design 9709483, owner 2026-12-17): the group name shows and two skeleton lanes stand in while the member count is unknown (null). Replaces the retired parallel-group/loading-two.',
    context: readyContext(),
    parallelGroups: 'defer',
    startOutcome: accepted,
    holdStart: false,
    seed: { openParallelGroupId: 'parallel-group-loading-two' },
  }),
  base({
    id: 'resources-loading',
    label: 'Resources loading',
    description:
      'Approved resources/loading skeleton (Design 9d19fd7). Deferred resources observation.',
    context: readyContext(),
    resources: 'defer',
    startOutcome: accepted,
    holdStart: false,
    seed: { openRoute: 'resources' },
  }),
  base({
    id: 'statistics-loading',
    label: 'Statistics loading',
    description:
      'Approved statistics/loading skeleton (Design 9d19fd7). Deferred statistics observation.',
    context: readyContext(),
    statistics: 'defer',
    startOutcome: accepted,
    holdStart: false,
    seed: { openRoute: 'statistics' },
  }),
  base({
    id: 'settings-loading-general',
    label: 'Settings loading · General',
    description:
      'Approved settings/loading-general skeleton (Design 9d19fd7). Deferred settings-general observation.',
    context: readyContext(),
    settingsGeneral: 'defer',
    startOutcome: accepted,
    holdStart: false,
    seed: { openRoute: 'settings', settingsSection: 'general' },
  }),
  base({
    id: 'settings-loading-harnesses',
    label: 'Settings loading · Harnesses',
    description:
      'Approved settings/loading-harnesses skeleton (Design 9d19fd7). Deferred harnesses observation.',
    context: readyContext(),
    harnesses: 'defer',
    startOutcome: accepted,
    holdStart: false,
    seed: { openRoute: 'settings', settingsSection: 'harnesses' },
  }),
  base({
    id: 'settings-loading-mcp-approvals',
    label: 'Settings loading · MCP approvals',
    description:
      'Approved settings/loading-mcp-approvals skeleton (Design 9d19fd7). Deferred harnesses with an expanded harness (MCP approvals).',
    context: readyContext(),
    harnesses: 'defer',
    startOutcome: accepted,
    holdStart: false,
    seed: {
      openRoute: 'settings',
      settingsSection: 'harnesses',
      settingsExpandedHarnessId: 'claude-code',
    },
  }),
  TASK_EVENTS_LOADING_SCENARIO,
]
