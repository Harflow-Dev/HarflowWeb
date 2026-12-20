# Architecture map — exploratory mock slices

## Layers

| Layer | Responsibility | May depend on |
| --- | --- | --- |
| `src/model` | Pure values, ids, outcomes | nothing |
| `src/application` | `EnginePort`, use cases | model |
| `src/presentation` | Presenters + immutable screen state | application, model |
| `src/components` | Presentational React | model, presentation types |
| `src/features` | React composition + presenter lifetime | presentation, components, application interfaces |
| `src/adapters/mock` | Deterministic `EnginePort` | application interfaces, model |
| `src/composition` | Wires mock → use cases → presenter | all (sole concrete adapter construction) |

Public entry points are each layer’s `index.ts`. Deep imports across layers are
avoided; `scripts/check-architecture.mjs` fails on forbidden directions, mock
imports outside composition, and I/O/React in pure layers. Size limits: target
250 / max 400 substantive lines per file; target 50 / max 80 per function.

A green import check does **not** prove semantic architecture correctness.

## App shell

`AppPresenter` / `AppSession` owns:

- route (`new-task` | `workflows` | `resources` | `statistics` | `task` | `needs-you` | `settings`)
- new-task child session (draft, selections, appearance, sidebar collapse, launch)
- workflows child session (definition list, plus a session-local run draft per definition and a read-only run-context observation)
- workflow-editor child session (definition graph, a selection remembered per definition id, and an unsaved draft per definition that the mock validator checks; nothing is saved)
- resources child session (slot observation)
- statistics child session (selected range + range-scoped observation)
- task child session (selected task id + transcript observation + optional
  Changes-pane and Events-pane observations keyed by task; selected change
  entry and pane tab are presentation chrome)
- settings section (`general` | `harnesses`), a read-only Settings General
  observation, the expanded harness id, and a read-only harness
  observation (install, MCP registration, and qualification stay independent)
- Needs you child session (read-only approvals and questions). The sidebar
  badge is derived only from this observation. A running-row attention glyph
  is not an item and is not added to the count. Context `needsYouCount` is
  not the badge.
- Runtime gate child session (mock-only managed-runtime gate). Load kinds are
  `loading`, `ready`, `unavailable`, and `gate`. Never default to ready.
  Loading / unavailable / gate replace the main pane and drive sidebar chrome
  (`gate_line`, `nav_only`, or populated). While not ready, navigation and task
  observation do not start; a held task link opens when the gate becomes ready.
  Explicit Install / Update / Retry setup / Retry loading go through
  `performRuntimeGateAction`; never automatic.

Navigating does **not** dispose any child. In-flight launches keep applying;
returning to New task shows the current pending/accepted/refused/unknown state
without resubmitting. Statistics range selection, the selected task,
the Settings section, and appearance survive navigation. Appearance and
sidebar collapse live on the
new-task session and remain shared chrome for all routes, including the
Settings theme control. There is one appearance value.

Only sidebar rows with an explicit `mappedTaskId` call `openTask`. Unmapped rows
(and synthetic launch-accepted ids without a fixture) stay unavailable and never
fall back to another task’s transcript. Task observations carry an explicit
`status` of `running`, `failed`, or `completed`. Failed/completed observations
must not reuse running badge, working indicator, or Stop chrome. Completed
summary text is fixture-reported evidence inside the transcript — not proof of
independently verified diffs, artifacts, or authorship. Changes pane content is
a separate recorded-repository observation (not Git, not authorship proof) and
stays independent of task success. The changes observation query path (`null` =
fixture default) is kept distinct from the resolved display selection, so later
updates on the same default observation remain accepted. Switching task clears retained file rows and loaded pages; pane open state
and tab are remembered per task id for the session; selecting a file keeps the file
list mounted while clearing the prior diff under the new identity. Stale
callbacks are rejected by task, query path, and generation.

Sidebar chrome is split across `sidebarNavConfig.ts`, `sidebarNav.tsx`,
`sidebarSections.tsx`, and a thin `Sidebar.tsx` shell so navigation growth does
not pile more responsibilities onto one file. Task UI is split across
`TaskMain`, `TaskPage`, `TaskTranscript`, `TranscriptSurface`,
`TaskEventsPane`, `TaskFailureBanner`, `TaskSummarySection`,
`TaskChangesPane`, and `TaskFollowUp`. Size-limit splits stay in-layer as
cohesive sibling modules that re-export through the original public entry.

## EnginePort (slice-sized)

- `observeContext(onUpdate) → ObservationHandle` — composer + sidebar load
- `observeWorkflows(onUpdate) → ObservationHandle` — workflow definition summaries
- `observeWorkflowRun(workflowId, onUpdate) → ObservationHandle` — read-only
  run-form context for that definition. An unmapped id is unavailable and is
  never filled with another definition. Permission lines are fixture facts.
- `observeWorkflowEditor(workflowId, onUpdate) → ObservationHandle` — the
  graph for that definition. An unmapped id is unavailable and is never filled
  with another definition. Node selection is presentation state and is kept
  only while that node remains in the current definition.
  A ready load may carry `savedVersion` (current, changed, unreadable) and a
  load can fail with a title and message (Retry reads again).
- `validateWorkflowDraft(request) → Promise<WorkflowValidation>` — mock-only.
  Checks an unsaved draft (field edits keyed by node and field, plus the name
  of a never-saved workflow): valid, invalid, unavailable or missing child
  workflows. A throw reads as "validator did not respond". The draft lives in
  `WorkflowEditorSession`; only the answer for the newest draft is kept.
  There is no save, delete or generate operation.
- `observeWorkflowExecution(runId, onUpdate) → ObservationHandle` — read-only
  running graph for that run id. A workflow definition id is not a run id.
  An unmapped or mismatched payload is unavailable and is never filled from
  another run. Pause, cancel, and approval stay disabled.
- `observeResources(onUpdate) → ObservationHandle` — harness slot usage observation
- `observeStatistics(range, onUpdate) → ObservationHandle` — range-scoped overview
- `observeTask(taskId, onUpdate) → ObservationHandle` — running-task transcript
- `observeTaskChanges(query, onUpdate) → ObservationHandle` — recorded changes
  for an explicit task + selected path
- `observeTaskEvents(query, onUpdate) → ObservationHandle` — public normalized
  events for an explicit task (bounded newest window; refusal for a pending launch)
- `observeTaskEventsOlder(query, onUpdate) → ObservationHandle` — one older page
  before an `older_cursor`, or an expired/invalid-cursor refusal (reload newest)
- `readTaskArtifacts(query, onUpdate) → ObservationHandle` — one page of a
  task's registered artifact references (`task-artifacts.v1`): page, unsupported,
  preparing, unavailable or a refused cursor
- `observeHarnesses(onUpdate) → ObservationHandle` — fixture installation,
  MCP registration, qualification, and per-harness approval facts. None is
  derived from another. Unknown stays unknown. Missing approvals are not an
  empty list.
- `observeSettingsGeneral(onUpdate) → ObservationHandle` — runtime readiness
  and task store compatibility facts for Settings General. Unknown stays
  unknown. Loading keeps the page structure; the theme control never remounts.
- `observeRuntimeGate(onUpdate) → ObservationHandle` — mock-only managed-runtime
  gate (checking, install/update required, progress, failure, listing,
  deep-link held). `ready` means no gate. Not a public ctl claim.
- `performRuntimeGateAction(action) → Promise<…>` — explicit Install / Update /
  Retry setup / Retry loading. Never automatic. Mock-only — not a ctl or
  harflow-setup operation for the Web.
- `observeNeedsYou(onUpdate) → ObservationHandle` — approvals and questions
  only. Complete coverage with zero items is the empty state. Unknown or
  unavailable coverage is not zero and is not “nothing needs you.” Partial
  coverage stays explicit.
- `startTask(request) → Promise<StartTaskOutcome>` — accepted | refused | unknown
- `ObservationHandle.cancel()` — dispose outstanding observations

No shell commands, generic RPC, or “call operation” methods. The workflow list
is definitions (title, description, node count) — not run status. The run form
edits a session-local draft for one definition id. It does not execute, save,
delete, or edit the definition. Final Run stays disabled. The editor
preview renders one mapped definition’s nodes and edges. It does not save,
delete, connect, drag, add, or run. Opening it does not clear run drafts.
A loading observation clears the previous graph. A ready payload whose
definition id does not match the requested id is rejected before publish.
A selected node that disappears stays selected as missing; another node is
not substituted. Replacing or disposing the observation rejects a captured
callback. Text fields, switches and steppers edit an unsaved draft; save,
delete, generate, choice fields, and adding or connecting nodes stay disabled.
Connector geometry is a pure
presentation router: it reads the current node frames and already routed
edges, and it does not mutate the definition. An edge whose source has no
output or whose target has no input is reported unavailable. The canvas and
inspector scroll with the shared thin scrollbar; scrolling does not change
selection. The locked orchestrator inspector is read-only fixture data for
that definition. It has no delete control and no edge.
Resources are read-only slot observation (usage, holders, waiters) — not
administration, install, release, repair, or configuration. Load kinds cover
loading, not enabled, unsupported, unavailable (engine message; permission
refusals stay here), empty, ready, and stale (last-good observation + reason).
Over-capacity is derived when installed `used > capacity`. Explicit Retry
re-observes through `LoadResourcesUseCase` and is disabled while in flight.
Statistics are read-only overview observations for an explicit typed range —
not billing, filesystem, or invented engine metrics. Load kinds cover loading,
empty, unsupported, unavailable (error), ready, and stale; partial accounting
is observation `accountingCoverage` under ready/stale, and
`cost_coverage` is observation `costCoverage` (Unavailable cost only when
`available_executions` is 0; partial sums otherwise). Explicit Retry /
Retry refresh re-observe through `LoadStatisticsUseCase`. Task transcripts are mock presentation
evidence for an explicit task id — not a public ctl transcript protocol, and
not follow-up / cancel / retry / copy-resume / approval / steering commands.
Task changes are mock recorded-repository observations — not Git, patch apply,
downloads, or a public ctl diff protocol. Task events are mock public
normalized-record observations for the Events tab — not a live log tail and not
authorship proof. Harness settings are mock fixture
facts — not a host PATH/filesystem probe, not install/register/remove, and not
approval edits. MCP approvals only expands the selected harness’s explicit
fixture list. Unknown or missing approvals stay unavailable. A loading or
unavailable harness observation replaces
the previous ready facts. Replacing or disposing the observation rejects a
captured callback. Needs you is the same shape: loading replaces a previous
ready or empty claim, and a captured callback after replacement or disposal
cannot restore it. Approve, reject, and answer stay disabled. Mapped Open
task calls the existing `openTask` navigation and does not start a task.
Unmapped Open task stays disabled. The Nightly Needs you item’s Open run
opens that mapped run id and does not approve the publish. The Needs you
card and the run detail read one publish snapshot for the branch, requester
and model, repository, and publish action. Leaving the workflows route, choosing Workflows again, or opening a mapped
task cancels that run observation and rejects a late callback. Editor and run-form drafts stay as they were. The graph exposes
every node’s status and selected state in a list; the drawn canvas is
presentational.

Opening a workflow Run from the list sets `runWorkflowId` and observes that
id. The previous context is cleared to loading before the next result arrives.
A callback is applied only when it matches that definition id and observation
generation. A ready payload is also rejected when `context.workflowId` is a
different definition, before any draft is seeded. Disposal rejects a captured
callback. Restarting the session reobserves the retained run, clears that
context to loading, and keeps the draft text and choices. Drafts stay keyed by
definition id, so switching definitions does not copy task, goal, repository,
or override. Collapsing Goal keeps its text. Task validation checks trimmed
length and does not write the trimmed string back. An unsupported override
is ignored. Permission facts are returned only when the selected repository
is still in the context and the selected override is currently available.
A removed repository, a disabled override, or a missing permission tuple shows
unavailable permissions and does not replace the draft's choice.

Each page observation uses an independent epoch so disposed or replaced
callbacks cannot mutate presentation state after cancel/replace. Changing the
statistics range, selected task, or selected change file cancels the prior
observation, clears into `loading` immediately, and rejects late responses for
any other key. Switching task A → B never keeps A’s transcript or diff under
B’s title.

## Future production path (not implemented)

Browser → authenticated Web server → public `harflow-ctl`. The browser never
invokes ctl, agent MCP, or engine SQLite/private files directly.
