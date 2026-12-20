# Review notes — exploratory mock slices

## Intent

Review checkpoint after the read-only workflow editor preview (workflow run
form committed first). Does not complete W01–W05, authenticate,
connect a real engine, run workflows, administer slots, bill, submit
follow-ups, retry, apply patches, install a runtime, register MCP servers,
grant approvals, answer questions, or touch the task store.

## Known deviations

- Approved first-load skeletons at Design `9d19fd7` are implemented for every
  mirrored screen that already exists in this mock (see
  `scenarioCatalogLoading.ts`). Unavailable and partial-sidebar treatments
  remain **proposals**. Needs you loading stays main-pane only for the
  1280×800 specimen (no full Design `SB`); its 1000×620 companion is
  `needs-you/loading-minimum`.
- Approved 1000×620 minimum-window states from Design `246cc97` are
  implemented for Needs you, Parallel group, Workflow run Parallel, and
  Workflow editor (node-selected + orchestrator), plus their loading
  companions (see `scenarioCatalogMinimum.ts`). Layout rules are responsive
  (main ≤ 800px / preview minimum frame): lanes keep a 360 floor, inspector
  is 288, top-bar meta drops to a focusable named dot, canvas scrolls. Normal
  1280×800 presentation is unchanged.
- Narrow rules are one CSS container query on `.hd-main` (`max-width: 800px`);
  lane sizing (320 floor wide, 360 narrow) lives in the `.hd-lane` class shared
  by loaded and skeleton lanes. Top-bar meta renders both forms and CSS picks
  one, so there is no JS width measurement and no flash of the wide form.
  With the sidebar collapsed at a 1000px window the main column is about
  952px, so the narrow rules do not fire there (by design: the approved
  minimum drawings show the expanded sidebar). The preview minimum frame
  always shows the sidebar expanded (main about 736px).
- Narrow inspector stacks the Instructions label above a full-width textarea,
  as the `workflow-editor/node-selected-minimum` drawing does. Known
  difference at every width: the drawing shows Turn limit as a label-left row
  and the Web Review node stacks it; the editor top bar already has More
  actions. Neither was changed here.
- Known: the production bundle is above 500 kB (Vite warning). No dependency
  or code-splitting change was made for it in this slice.
- **Skipped** approved states (out of scope or missing surface):
  `menu-bar/loading` and `menu-bar/busy-minimum` / `menu-bar/loading-minimum`
  (no menu-bar surface), other task-screen minimum states beyond
  `task/topbar-minimum` and `task/pane-overlay`, `task/artifacts-loading` and
  other `task/artifacts-*` (provisional),
  `new-task/centered-loading` (separate first-load path already covered by
  `new-task-loading`). Implemented: `contract-refused`, `capability-missing`,
  `engine-call-failed`, `engine-call-timed-out`, `store-unusable` (+ `-minimum`
  twins), derived `app-states-store-interrupted`, Settings `runtime-*` /
  `store-*` row specimens, and missing harness-runtime minimum twins for
  update-failed / deep-link-held (see Engine app states and Task store gate).
  The nine approved `harness-runtime/*` main-pane gates remain (see Harness
  runtime gate). Design retired (2026-11-23): `app-states/setup` →
  `harness-runtime/install-required` (Web opens that gate); `app-states/engine-error` →
  `app-states/engine-call-failed` (Web implements `engine-call-failed` as the
  successor of that retired route).
- **Sidebar Recent work history** (Design `70d94ef`, M04): `sidebar/history-empty`,
  `history-older`, `history-error`, `history-reconnecting`, and `history-retained`
  are reachable from `/preview` (`sidebar-history-*`). Recent work uses a
  discriminated `RecentWorkListing` on `SidebarData`; note copy is
  presentation-only. Retry older work is an explicit use case through
  `EnginePort.observeRecentWorkOlder` (mock only from composition): it moves
  `older_error` → `loading_older` (the real in-flight / `sidebar/history-older`
  state), then back to `older_error` on failure or to ready with appended rows
  and `nextCursor`/`hasMore` on success. Older rows and Retry chrome live in
  one session overlay (not keyed by row content) and merge across context
  re-emits; reset only on start, dispose, scenario change, or a non-ready
  context. Merge policy: `ready` (and fixture `older_error` /
  `loading_older`) apply the overlay phase and append older rows; 
  `reconnecting` keeps its note, appends older rows, and ignores Retry /
  loading chrome (no older read starts or applies); `retained` / `empty`
  keep that page as drawn with no append. Selection stays stable when the
  retained page omits the selected row (no synthetic row). Reconnecting
  means the task-list-watch channel was lost — the Web does not claim rows
  beyond what it has read. Running empty copy is gated by `historySpecimen`
  so `empty-sidebar` stays a blank Running/Recent.
  Preview Retry on `sidebar-history-error` always fails (mock answers
  unavailable); the success branch and the appended mock row (unmapped, so
  opening it shows the existing unavailable message) are reachable only from
  tests. No search, filters, or old task-level tabs.
- **Parallel group queued messages** (Design `2153ab1`, owner approval
  2026-11-12): `lane-messages-queued`, `lane-message-delivering`,
  `lane-message-uncertain`, and `lane-message-cancelled` are reachable from
  `/preview`. Observed queue fields live on the lane (id, text, delivery,
  taskId); presentation derives caption, Cancel visibility, and the delivering
  outcome line. The cancelled outcome is seeded session chrome, fenced to the
  lane it names (the running lane), and resets on reopen. The `hd-m05-caption`
  rule is ported from `m05-proposal.css`; it also restyles the existing
  “Complete stored request” caption in the View prompt states. Cancel is shown where drawn but unavailable (no mutation). Queues
  render only when message `taskId` matches the lane `taskId`, and the
  cancelled outcome only for the lane whose id matches the seed (a lane with a
  task), even when its queue is now empty. There are no
  approved 1000 × 620 drawings for these four states; the existing narrow lane
  rules (360-point floor) still apply. Settled-lane queues and caller approvals
  remain out of scope.
- **Task screen queued messages** (Design `7de89a4`, owner approval 2026-11-15):
  eight `task/message-*` states are reachable from `/preview` (scenario id =
  design route id). The status `messages` ledger uses contract field names
  (records of another `target.task_id` are ignored; bubbles follow `seq`);
  uncertain stays `delivering` with a reason. `messaging.v1` is observed at
  engine level (`EnginePort.observeMessagingCapability`, like the pending-launch
  capability), not read from the task: available adds a disabled Send now on every
  running task; unavailable locks the
  composer (no placeholder, hint, or Send now). The mock default is available;
  `message-unsupported` seeds it unavailable. Cancel removes a queued message
  in the mock, focuses the outcome line (only in response to Cancel, never on
  remount), and announces through `StatusRegion` (the outcome paragraph is not
  a live region). Send now stays unwired in the mock (click does nothing) but
  is drawn enabled-looking with its title when eligible, matching Design
  `9cfcc3f` `task/running-composer-draft`. Shared presentation with Parallel
  lanes lives in `presentation/queuedMessages.ts`.
  Command outcomes are session chrome, not ledger facts: the send-now
  `refusal {code, message}` exists only on the send acknowledgement
  (`ctl-messaging-queued.json`), so it is held per message id and seeded for
  `message-send-now-refused`. "Message delivered." and "Queued message
  cancelled." are transient outcomes (Cancel sets the latter); the mock seeds
  them for `message-delivered` and `message-cancelled` because the contract
  offers no event-level outcome for the task screen, and retained terminal
  records (metadata only) never produce an outcome line. "Delivery is in
  progress." stays derived from a delivering record, as in Parallel lanes.
  Open contract gaps the design flags (approval does not close them):
  send-now refusal codes other than `interrupt_unsupported`
  (`workflow_checkpoint_required`, `continuation_refused`,
  `continuation_uncertain`) have no copy and draw no note; uncertain delivery
  uses neutral provisional wording; no settled-target note copy; unsupported
  has no copy. Further undesigned cases, drawn as nothing: the contract status
  `undeliverable` (superseded entries); a queued or delivering record without
  `text` (the contract makes text optional); messaging unavailable on a settled
  task (the composer there is unchanged).
- **Owner decision 2026-11-19 / amended 2026-11-21 (Design `9cfcc3f`): Send now
  on running tasks when messaging.v1 is supported and the draft has text.**
  The 2026-11-19 decision put Send now on every running task once messaging was
  ready and supported. Design `task/running-composer-empty` and
  `task/running-composer-draft` (approved 2026-11-21) make Send now also
  draft-dependent: empty or whitespace-only drafts hide it; a nonblank draft
  shows Send now beside the trailing queued Send. Both look enabled and stay
  unwired in the mock (activation calls `onUnavailable('Send')` /
  `onUnavailable('Send now')`); earlier slices greying them was a bug relative
  to the drawing.
  Older running drawings (`task/running-stop`, `pane-running-*`, `topbar-*`)
  that omit Send now remain accepted differences for those routes until
  redrawn. While the capability is loading the composer stays unchanged (no
  flash of Send now). Settled tasks keep the standard composer without Send
  now. Approval scenarios follow the same draft-dependent rule when messaging
  is ready.
- **Owner decision 2026-11-21 (Design `9cfcc3f`): running composer trailing
  slot.** Icon-only Stop occupies the trailing send slot when the draft is
  empty **and messaging is supported** (or while messaging is still loading /
  unsupported — typing a draft must not replace Stop with Send until
  `showSendNow` is true). A nonblank draft replaces Stop with queued Send only
  when messaging.v1 is ready and supported. With a non-empty draft, Stop is
  reachable only from the overflow menu; Cancel on the Stop confirmation
  returns focus to the control that opened the dialog (More, or the trailing
  Stop when the draft was empty) and keeps the draft — Web reading of the
  decision text. Pending launches keep the separate secondary Stop (not the
  trailing slot). The Stopping trailing control stays focusable via
  `aria-disabled` (not the native `disabled` attribute). The textarea locks
  while stopMode is stopping.
- **Owner decision 2026-11-21 (Design `9cfcc3f`): Events reported result and
  usage.** Settled tasks only (done / failed / cancelled). The Events tab adds
  a facts group sourced from engine-reported `usage` (`inputTokens`,
  `outputTokens`, `costUsd`) and/or `summary` prose when the activity feed has
  no Summary separator. The badge clock `elapsedSeconds` may appear as Duration
  **alongside** those fields; Duration never opens the section alone. Title is
  "Reported result and usage" when Result prose is shown, otherwise "Reported
  usage". The Reported group starts open whenever it is shown. `costUsd: null`
  draws Cost as Unavailable. No other design metrics are invented; if a drawing
  adds fields without a contract source, omit them here.
- **Owner decision 2026-11-21 (Design `9cfcc3f`): top-bar chip reveal focus.**
  Pointer reveal from any top-bar chip expands the matching Events facts group
  without moving keyboard focus; keyboard reveal expands and moves focus to the
  group summary. The decision covers the toolbar generally; Web keeps that
  behaviour.
- **Owner decision 2026-11-21 (Design `9cfcc3f`): composer edge.** Activity
  viewports above a fixed composer use a 4-point top inset and a decorative
  16-point bottom fade (`aria-hidden`, pointer-events none) while more
  content remains below; the fade clears at the end or on a short feed.
  Conversation columns and workflow lanes use `ComposerEdgeViewport`. The
  legacy `body.kind === 'transcript'` branch keeps `TranscriptSurface`'s own
  `.hd-d2b-history` scroller (request pinned; New / Rebase / Earlier /
  jump-to-latest write that element) and deliberately omits the fade — wrapping
  it broke anchoring; exposing an external scrollRef without changing that DOM
  was not a clean fit this round.
- **Task screen approval states** (Design `56b49cb`, owner approval 2026-11-15):
  six `task/approval-*` scenarios are reachable from `/preview`. The ledger row
  uses contract field names; respond refusals (`not_current`, `already_answered`,
  `settled`, …) live in session chrome keyed by request id, never on the row.
  One model-level `isAwaitingDecision` (disposition and delivery pending, no
  decision, no system rejection) backs the card, the mock and the fixtures.
  Topbar Needs you badge and sidebar attention glyph follow
  `approval_summary.awaiting_decision_count` honestly (exact/stale = 1; the
  other four = 0). The drawings keep the Needs you badge on all six because
  only the card was replaced — that badge-count difference is intentional.
  The sidebar attention glyph of the open running task now follows the observed
  `awaitingDecisionCount` (the same fact as the topbar badge), so both clear
  together after an Approve or Reject. The scenario catalog no longer hard-codes
  the glyph. Applying an accepted or refreshed row replaces only the drawn row,
  and only when its request id is the currently observed one; the per-task count
  stays with the observation feed.
  Engineering decisions (owner-level, not design):
  - **D1. Channel.** The Web answers approvals through Monitor, like the Mac
    app. The mock's accepted response records `responder: monitor`,
    `decided_by: caller`, disposition pending, delivery reserved (the
    `ctl-approval-respond-monitor` shape). `responder` is a channel and never
    identifies a person.
  - **D2. “By you”.** “Approved by you” and “Rejected by you” come only from
    this browser session's own accepted acknowledgement, held in the approval
    chrome keyed by request id. They are never inferred from ledger fields; a
    decision found on the ledger alone (any responder) is drawn as facts.
  - **D3. Uncertain outcomes.** A respond that throws or times out (`unknown`),
    or a refusal with a missing or unknown reason, is non-actionable: the card
    shows the untyped line plus Refresh and never offers the decision buttons.
    The request id at that owner revision stays read-only for the life of the
    session chrome (it survives task switches), even after a successful re-read.
    A re-read returning a different owner revision or request id is decidable
    again. A failed or absent re-read keeps the existing refusal or
    non-actionable entry and shows nothing new. In-flight respond calls are
    keyed by task id + request id in the command object, so leaving and
    returning mid-call cannot submit twice, and Refresh is disabled and ignored
    while a respond is in flight.
  Open gaps (undrawn in Design `56b49cb`):
  - **Own-answer post-states.** After a successful Approve once the card head
    reads “Approved by you” (components/approval-card) with no lines. **Reject**
    (“Rejected by you”, with an `x` head icon) and the engine rows that follow
    an accepted answer, **reserved** (the mock's accepted state) and
    **sending**, have no approved route. Reserved and sending rows seen without
    a session answer draw the fact lines only (see below).
  - **Own-answer heads hide the source label.** “Approved by you” and
    “Rejected by you” omit the “Claude · Bash” source shown on the hand head;
    this is an undrawn choice. When the engine's effective decision differs
    from the recorded one, the head is followed by the fact lines.
  - **Refresh gives no feedback when it finds nothing or fails.** The card
    stays as it was; there is no design copy for that outcome.
  - **Fact-only rows.** Any non-awaiting row without a refusal or session
    answer (reserved, sending, sent-rejected, cancelled, invalidated,
    system-rejected) draws a result block of facts only (who/when when
    `decided_by` is `caller`, `Recorded decision`, `Delivery`, `Observed
    execution`) with no invented sentence and no Refresh. Refusal copy is never
    drawn without a refusal.
  - **Other typed refusal copy.** `expired`, `ownership_lost`, `unauthorized`,
    `unsupported`, `caller_undecidable`, `incomplete` and the untyped /
    unknown-reason / transport-uncertain state have no design copy. They use the
    HarflowMac lines verbatim (D4), from
    `HarflowMac/macos/HfFeatures/MainWindowFeature/Sources/MainWindowFeature/TaskDetail/CallerApprovalPresentation.swift`
    `refusalMessage`. Refresh is offered for every refusal except
    `already_answered`, `settled` and `expired` (Mac `canRefresh`).
    `ownership_lost` does not claim the ledger is unchanged.
  - **Answered elsewhere names only the channel.** The contract reports
    caller or monitor only — not surface, device, or person (design gap). The
    who/when line is drawn only for a human decision (`decided_by: caller`) and
    omits the channel when `responder` is absent (older rows).
- **Pending launches** (Design `83d820f` / approval `2934681`): all 21 approved
  `task/pending-*` states are reachable from `/preview`. The “Pending launches”
  nav item appears only when the mock engine reports capability
  `task-pending-launch.v1` (`pendingLaunchCapability: true` on those scenarios).
  Existing scenarios leave capability unsupported, so their sidebars stay
  unchanged. Sparse sidebar history in the drawings is specimen content only;
  this app does not truncate Running/Recent. Request Stop never mutates; stop
  outcomes are separate scenarios. Check again / Check next page / Check task
  status stay on the current fixture. Provisional queued-message and approval
  pending states, and `task/launch-unknown`, stay out of scope. Inventory rows
  follow the drawing (`title` / harness · repository · status / full ID); created
  time and resource names appear on the locked detail facts when qualified.
  Known drawing difference: `task/pending-stop-confirm` shortens the waiting
  card lead under the sheet to “Waiting for Claude slots and Shared checkout.”;
  this mock keeps the approved waiting sentence from the decision table while
  the sheet is open.
  Further deviations and gaps:
  - `task/pending-loading` skeletonizes the sidebar history rows too; Web keeps
    the real Running/Recent sidebar because it is a separate observation.
  - Design gap: the drawings have no state for a single launch ID whose status
    read is pending. This app shows the neutral top-bar title “Pending launch”,
    an aria-busy skeleton with no claim-bearing copy, and announces “Checking
    launch status” through the status region. Needs a Design state before it is
    treated as approved.
  - Unknown, missing, recorded, and handoff-failed details show only the
    “Selected ID” fact and the neutral title; a Stop outcome is presentation
    state seeded by the Stop scenarios; the preparing handshake renders no Stop
    control (the heading and lead carry the explanation).
  - A scenario's status fixture applies only to the launch ID it seeds; other
    IDs keep their own default status and an unknown ID reads as not found.
    The session rejects any ready status whose launch ID differs from the
    requested one.
  - Created time is formatted in UTC from a structured timestamp so previews are
    stable across viewer time zones.
  - Open item: the Created time is UTC with no zone label so the mock renders
    match the drawing. Before a real adapter, it must switch to the viewer's
    local time or show a zone label.
  - No invented copy: a waiting status without named resources and a
    not-started status without a stored reason render as “Launch status
    unavailable”.
- **Follow-up (D21):** workflow-run Parallel view lanes were covered by the
  Design approval for lane decisions, but this Web slice does not change
  workflow-run Parallel; it keeps the existing `workflow-run/parallel`
  drawing. Apply titled lanes / Open task / Send-only there in a later pass.
- Parallel group titled family (Design `2153ab1` / `4ff7d83`): View prompt,
  lane menu, and the Cancel-all trigger are interactive; Cancel-all confirm,
  Send, Copy original request, and Load current activity stay unavailable (no
  mock mutation). Prompt disclosures reuse the task screen’s
  `hd-d2b-request` (Design drawing uses `hd-m05-request`). Legacy
  `parallel-group/lanes` keeps harness titles, findings end rows, and the
  shared 320pt wide floor; titled lanes use the drawing’s `flex: 1 0 360px`
  (`.hd-pl--titled`) so two lanes fill the width at 1280×800, and the
  `hd-main` container rule (`0 0 360px`, ≤ 800px) wins at narrow widths.
  The model carries no layout field: presentation derives the legacy layout
  from lanes without stored prompts (`parallelGroupTopBar`). This is an
  inference: a later `prompt: string | null` model, or retiring the legacy
  specimen, would remove the heuristic.
- Cancel all is shown only while a lane is running. A group with only pending
  lanes was not drawn, so whether it offers Cancel all is an open design
  question. The session also clears the Cancel-all dialog when a ready update
  leaves no running lane, so it cannot reopen later. `loading-two` is the
  two-lanes content under its own group id; loading reports an unknown count.
- Parallel group presentation derivations (review round 2026-11-13): badge
  tone, Cancel all, and View prompt availability are derived from lane
  statuses and prompts in `presentation/parallelGroupChrome.ts`; the empty
  copy lives there too (a ready group with zero lanes is the empty state).
  View prompt is unavailable, with an accessible explanation, for a group
  without stored prompts (legacy specimen, empty group). Open task is
  unavailable with an explanation on lanes with no mapped task. A loading
  observation carries `memberCount: number | null`; null (unknown) shows two
  skeleton lanes, and the `loading-two` scenario opens a group whose member
  count the mock deliberately reports as null. There is no non-deferred
  loading path.
- Cancel-all dialog (review round 2026-11-13): rendered by `AppFeature` inside
  `.hd-app` (scrim over the whole window, as in the drawing). The sidebar and
  main pane are `inert` while it is open; the lanes region is no longer
  separately inert. The trap uses focusable controls only (one control keeps
  focus on it for Tab and Shift+Tab). Focus returns to the Cancel all trigger
  in a `ParallelGroupView` effect after the commit that removes `inert`.
  Lane menu effect depends only on `menuOpen` (callbacks held in a ref) so a
  parent render never re-steals focus. Running lanes append the working row;
  settled, failed, cancelled, and taken-over Claude lanes use the full body
  from the drawing (opening, Read 6 files, finding, `rg` tool) without it.
- `new-task/centered-starting` is retired for
  `new-task/centered-starting-plain` (Design 76ad937): no visible status row
  under the composer while starting; Start’s accessible name is
  “Starting task”; “Starting task…” is announced once through `StatusRegion`.
- `task/changes-loading` and `task/events-loading` replace the former
  proposal “Loading changes…” copy. Busy regions use `role="group"` /
  `aria-busy` (not a second live region); Design’s pane `role="status"` is
  not mirrored. Changes "unavailable" and "empty" messages are plain text
  (no `role="status"`). Each loading phrase is exposed once: the group label,
  or the visible text, without a duplicate hidden `SkelStatus`. The diff-switch
  skeleton drops the `changes-text` designer caption. The Events full-pane
  skeleton keys on `history === 'loading'` only; a loading summary shows its
  own loading line beside available records.
- Submit no longer blurs the active element: Enter on an empty prompt or
  while Start is blocked keeps focus in the prompt (tests cover both). The
  `.hw-compose-status:empty` rule added with the starting state was removed;
  the row is omitted in JSX while pending and otherwise keeps its reserved
  height. Screenshots under `2026-11-12-harflowweb-starting-pane-loads/
  verified-1280x800/` show full-pane loading and the starting composer, which
  this round does not change visually (the removed caption only appeared in
  the diff-switch skeleton, which is not captured), so they are not stale.
- `settings/loading-general` is driven by a dedicated settings-general
  observation (`observeSettingsGeneral`: runtime readiness and task store
  compatibility, `'defer'` scenario value). The skeleton keeps the loaded
  page's sections, gaps and dividers, and the Appearance theme control is the
  same element in both states (no remount).
- **Deviation:** `settings/loading-mcp-approvals` draws the approvals
  placeholder under one expanded harness (the first row), not under every row
  as the Design drawing does, so it matches the loaded page where exactly one
  harness is expanded. The skeleton assumes the expanded harness is the first
  row, because placeholder rows are anonymous before data arrives. The
  expanded harness id is session state
  (`harnesses.expandedId`); the preview seeds it and it persists into ready.
- Task loading keeps the task title visible in the top bar when the sidebar
  row maps to it (owner decision); only the badge, meta and transcript shimmer.
- The Needs you sidebar count placeholder follows the Needs you observation's
  own load state, not the composer context. `sidebar-loading` and
  `new-task-loading` defer that observation to show the Design count slot.
- Loading skeletons mirror the loaded Web chrome where it differs from the
  Design drawing: workflow run top bar (segmented Graph/Parallel, Pause with
  icon, Cancel run — no More actions per Design `workflow-run/topbar-no-more`
  / `9cfcc3f`), workflow editor top bar (More actions, icons, working Back),
  task top bar (disabled Toggle right pane), and five Resources cards (the
  loaded mock renders five harnesses).
- **Owner decision 2026-11-20 / Design `9cfcc3f`: workflow run top bar.** The
  run meta line is `Run started {time} · {repo}` (not `Step N of M`). Pause and
  Cancel run remain; More actions is removed from the run top bar and its
  loading skeleton. The Running sidebar row for a live workflow shows elapsed
  time (e.g. `06:31`) instead of a step fraction (`2/4`).
- Busy skeleton groups carry a visually hidden loading label (plain text, not
  a live region). `StatusRegion` stays the single polite live region and
  announces the main screen's first-load label ("Loading workflows", …) from
  `features/mainLoadingLabel.ts`; its text changes when the screen enters and
  leaves first load.
- Settings General marks `aria-busy` only on the sections still loading
  (Behaviour, Harflow runtime, Task store); the Theme control stays usable.
- Specimen copy “Choices are remembered per repository” is not implemented;
  selection is one global set for the mock session.
- New task follows the owner-approved centered composer amendment
  (HarflowDesign `9d64bfd`): compact growing prompt, centered group, and `+`
  Task options. Effort, turn limit, and approvals are presentation-only; they
  gate Start with the specimen rules and are not sent on `startTask`.
- Narrow-width layout for the approved minimum-window screens follows Design
  `246cc97` / `cd606f0`. Other desktop specimens remain approved at 1280×800.
- Settings General is live (Design `be5c743` / owner 2026-11-23). Appearance
  is the same session System/Light/Dark value as the sidebar and collapsed
  rail; it is not persisted. Behaviour switches are disabled specimen values
  with an accessible explanation; they are not saved preferences or
  notification settings. The ready row reads “Harflow runtime is ready” with
  detail “MCP registrations are managed separately in Harnesses.” (version
  remains on the runtime fact but is not drawn). “Task store is compatible”
  stays; Inspect task store calls the mock port (publishes inspecting, then
  the fact). Check for updates and Show
  backup in Finder are removed from the drawing and from this mock.
  Settings → Harnesses shows fixture install, MCP registration, and
  qualification independently. Unknown does not become “not installed”,
  “not registered”, or “Ready”. Qualification (amended): Claude Code, Codex,
  and Mistral Vibe Ready; Opencode “No native qualification for this harness”
  with no glyph; Antigravity not-found unchanged; no sign-in state. Refresh,
  Update, and Remove stay disabled. MCP approvals expands and collapses that
  harness’s explicit fixture list, with config path
  (`~/.claude/settings.json`), engine detail, a disabled Refresh beside Add
  approval, and placeholder `server/tool or server/*`. Add and per-entry
  Remove stay disabled and explained. Unknown or missing approvals do not
  render as an empty approved list. Specimen paths and readiness sentences
  are not this computer. New harness-settings states
  (`harnesses-runtime-not-ready`, `registration-failed`, and the rest) are
  out of scope for this catch-up.
  No install, store, notification, credential, PATH, or OS settings.
- Needs you waiting shows the two fixture approvals and the question. Task
  approval cards reuse the task-screen respond/refresh stack (Monitor channel,
  D1–D4). The workflow publish card uses `Approve` (Design `56b49cb` specimen)
  and answers through `attention_checkpoint_id`. Question Send/reply stay
  unavailable. Four approved states are reachable from `/preview`:
  `needs-you/approval-stale`, `approval-expired`, `answered-elsewhere`,
  `checkpoint-stale`. Header and sidebar counts come from observation waiting
  items only (`isAwaitingDecision` for task rows; questions and workflow
  checkpoints count while present). **Count difference vs drawings:**
  `approval-expired` and `answered-elsewhere` show **2 waiting** while the
  drawings keep **3** (only the card was replaced). Settled or refused cards
  stay in place until the person leaves Needs you; leave keeps shared
  non_actionable / answered task entries and checkpoint non_actionable /
  answered / refused entries, and drops typed refusals and checkpoint_stale.
  Menu-bar approval states
  (`menu-bar/approval-stale`, `menu-bar/answered-elsewhere`,
  `menu-bar/busy-approve-once`, `menu-bar/busy-approve-once-minimum`) are
  skipped — the Web has no menu bar surface (same as other menu-bar skips in
  provenance). The Nightly publish card’s Open run opens the mapped run screen
  and does not approve it. That card and the run detail share one snapshot:
  branch `deps/audit-2026-11-03`, Codex · gpt-6-astra, HarflowMCP, and the same
  publish action. The graph specimen’s branch, model, and “on HarflowMCP”
  wording are adapted to that request. Leaving the run cancels its
  observation. The next Workflows click returns to an editor or launch form
  that was already open, and shows the list only when neither is open.
  Editor and form drafts stay. Every graph node’s status and selected state
  are in a list. Unmapped Open task stays disabled. Mapped Open task
  navigates to that task and does not start one. Graph / Parallel toggles the
  Nightly Parallel lanes from the same observation (Design `f2a30d7`
  `workflow-run/parallel`). Topbar stays Needs you rather than the Parallel
  specimen’s Running chrome. Lane model `Codex · gpt-6` is adapted to
  `Codex · gpt-6-astra`. Lane actions and composers stay disabled. recovery is
  not built. The empty state is complete coverage with zero items.
  Main-pane loading uses the approved Design `9d19fd7` skeleton (title real;
  badge and cards placeholders; no proposal “Loading requests…” copy). It does
  not claim full sidebar `SB` or minimum-window acceptance. Unavailable remains
  a proposal. Loading and unavailable do not say nothing needs you and do not
  show a zero badge. Partial coverage shows known items with an incomplete
  mark. The Nightly row’s attention glyph is not counted. Question replies
  and Needs you minimum-window variants of these approval states stay out of
  scope.
  Checkpoint Refresh rebuilds the card from the matching `pending_attention`
  row (node id + path), not the root token; a new token arrives with new
  step (`node_title`) and title (`workflow_name`) from the contract row.
  `reason` is not an action, so it is drawn in the meta slot and the command
  slot stays empty; the card is read-only (Refresh only, short neutral line
  `CHECKPOINT_PROSE_PENDING`, undrawn in Design) until the Needs you
  observation delivers an item carrying the new token with its full action.
  Only then is it decidable, from that observation item, so the person always
  sees the full action before approving. The meta line (access / model) is
  not rebuilt because the contract row does not carry it, and the action
  label stays fixture card copy. There is no automatic replay of the earlier
  answer.
  Typed checkpoint refusals other than `attention_checkpoint_stale`:
  `interaction_already_answered` (non-actionable, no Refresh; when the refusal
  carries the winner it is drawn in the task-side style from the present
  fields only — channel, answer and time — which is undrawn on Needs you),
  `attention_checkpoint_unavailable` and `attention_checkpoint_required`
  (non-actionable with Refresh) use a neutral undrawn read-only line
  (`CHECKPOINT_REFUSAL_NEUTRAL`) — Design has no copy. Own-answer checkpoint
  heads use “Approved by you” / “Rejected by you” (undrawn on Needs you;
  same session-answer copy as the task card). Task-screen
  `already_answered` with `answeredBy: caller` also uses DECIDED.answeredCaller
  (`raceCaller`) — matches design tables; recorded here.
  Mock note: the default scenarios deliberately show the slot-release task as
  awaiting in the inbox while its task screen shows no approval; the
  cross-surface state is opt-in via `crossSurfaceApprovals`.
  Copy gap (recorded): Needs you `answered-elsewhere` uses the design’s caller
  race title (`Already answered by the caller`); the contract still names only
  the channel.
- Sidebar destinations outside New task, Workflows, Resources, Statistics,
  Settings, Needs you, and explicitly mapped running-task rows stay unavailable.
- Workflow list Run opens the selected definition’s run form. The form shows
  that definition’s title, a required Task, an optional Goal disclosure,
  repository selection, the saved orchestrator, and a permissions preview.
  Drafts are session-local and isolated per definition. Final Run stays
  disabled and explained. Unmapped ids show unavailable and no borrowed form.
  Custom orchestrator stays unavailable. Permission lines are fixture facts;
  a visible caption says they are not installed or qualified backends and do
  not claim enforcement. “Sandboxed” remains the specimen limit label.
  “Task is required.” is a proposal shown only for a seeded blank task.
  First-load list skeleton is approved at Design `9d19fd7`; error copy remains
  a proposal. No execution, save, delete, provider, engine, or filesystem
  action.
- Workflow list Edit opens the mapped definition’s read-only graph,
  standalone strip, and inspector. Release checklist selects Review.
  Nightly dependency audit selects Audit lockfiles. Its dashed loop returns
  to Audit lockfiles; Start has no input, so the loop is not attached there.
  Routes are orthogonal, with 10-point corners clamped to the segment, open
  chevrons, and no negative trunk. The canvas scrolls at 65% so End is
  reachable. The canvas and inspector use the 6px tertiary scrollbar.
  The orchestrator is locked, disconnected, and has no delete control.
  Selecting it shows the approved Agent, Instructions, and Limits sections
  with fixture values and disabled controls. Release uses the specimen
  values. Nightly uses a separate fixture. Selecting
  another node updates the inspector. A removed or unknown node stays
  unavailable and is not replaced by a similarly titled node. Unmapped
  definitions show unavailable and no borrowed graph. Save, Discard, Delete
  node, Run, Edit with agent, More actions, zoom, add-node, and inspector
  fields stay disabled and explained. The specimen phrases “Unsaved changes”
  and “Ready to save” are omitted. The footer counts path nodes and on-demand
  nodes. Opening the editor does not clear run drafts or other session state.
  First-load editor skeleton is approved at Design `9d19fd7`; error and
  adaptive editor states remain proposals.
- New workflow on the empty list, “Describe one to an agent”, Resources task links,
  Install, follow-up send, Stop (running only), Retry, and Copy resume command
  are visible per design and explicitly unavailable in this slice — no
  admin or steering screens, no generated shell commands, and no
  mutation from those controls.
- Workflows list shows definition title, description, and node count only — no
  invented run status (matches screen-inventory note).
- Resources shows slot usage, holders, and waiters. Approved capacity states
  (Design `be78fa4`, decision "Workflow and capacity states") are reachable from
  `/preview`: `resources/not-enabled`, `unsupported`, `unavailable`,
  `unavailable-permission`, `empty`, `stale`, and `over-capacity`. Permission
  refusals stay folded into unavailable with the engine message (owner decision
  12). Over-capacity is derived from installed `used > capacity` (value suffix,
  outlined over cell, "Phase capacity is overcommitted"). Retry on unavailable
  and stale is an explicit `LoadResources` re-observe (disabled while in
  flight); stale keeps last-good data on failure. Release, repair, install, and
  configuration stay unavailable.
- Statistics shows fixture overview totals for typed ranges only. Success rate
  and median duration are fixture facts when coverage is complete. Incomplete
  coverage is sanitized in presentation so reported success/median cannot reach
  the UI. Approved capacity states (Design `be78fa4`, partial-accounting cost
  amended `be5c743` / owner 2026-11-23) are reachable from `/preview`:
  `statistics/empty`, `error`, `stale`, `partial-accounting`, and
  `unsupported`. Partial accounting draws Reported cost as the partial sum
  (`$157.20` from 148 of 284; harness partials with “N of M executions”) when
  `cost_coverage.available_executions` > 0; **Unavailable** only where nobody
  reported (never `$0` for unknown/`null` `cost_usd`). The usage-accounting
  line from contract `accounting_coverage` counts is unchanged. Observation
  carries contract `cost_coverage`. Per-harness N of M counts are
  client-derived (grouped by `requested_harness`), not engine fields. Retry /
  Retry refresh re-observe the selected range; stale keeps the last complete
  snapshot on failure. There is no live public ctl statistics adapter in this
  slice. The unavailable cost headline reads **Unavailable** (not `—`) when
  drawn, matching the per-harness table. On a failed stale retry, the Resources
  banner appends the engine's message (decision 12), while Statistics drops a
  message equal to its error title.
- **Owner decision 2026-11-21 (Design `be78fa4`): Statistics period amendment.**
  The Period selector offers only **7 days** and **30 days**, with **30 days**
  selected by default. `All time` is removed from the Web model
  (`StatisticsRangeId`), fixtures, scenarios, and tests. Design route
  `statistics/all-time` is retired and opens `statistics/overview`.
  Incomplete-coverage sanitization remains for success/median on incomplete
  populations; partial-cost display follows the 2026-11-23 cost amendment.
- **Owner decision 2026-11-23 (Design `be5c743`): Partial Statistics cost.**
  Supersedes the earlier “Unavailable, never $0” total for partial accounting.
  See Partial Statistics cost in HarflowDesign `v2/docs/decisions/README.md`.
- **Retired Design routes (2026-11-23):**
  `app-states/setup` now opens `harness-runtime/install-required` (implemented
  as the install-required gate scenario); `app-states/engine-error` opens
  `app-states/engine-call-failed` (implemented as the work-refresh failure
  chrome: sidebar note + topbar connection tip). Later slices should use the
  new routes.
- **Selected workflow inspector approvals** (Design `cc96337`, owner decision
  recorded at `be78fa4`): expandable `hd-root-approval` cards share the
  inspector scroll with goal/call/activity content; the task header and
  composer stay anchored. Mock Approve once / Reject replace the acted-on
  controls with `Answered in Harflow · {decision}` and focus the result.
  Expanding one card does not collapse another (`open` is seeded from
  `defaultOpen` and toggled per card). On-demand states insert cards
  immediately after the Call 2 caption (Design `states-inspector-approvals.js`);
  call activity follows the cards; the Done row is omitted. Long commands use
  `overflow-wrap` / no inner scroller. Queued replies use the shared
  `QueuedMessageBubbles` (Cancel unavailable). Composer edge fade clears at
  end **or** while keyboard focus is inside the feed. Blank node composer has
  no Send now. Scenarios:
  `workflow-run-inspector-approvals-single`, `…-approvals`, `…-expanded`,
  `…-settled`. **Out of scope:** `workflow-run/inspector-approvals-steering`
  — Web does not render the orchestrator steering pane (see Known deviations
  on steering). Reuses `APPROVAL_COPY` / `hd-approval*` styling; mock fields
  stay within the drawn request surface (no invented checkpoint wire fields).
  The settled inspector card's third line ("This request already has an answer.
  This response did not change it.") follows the drawing's answered-elsewhere
  specimen, not an actual refusal; the semantic question belongs in Design.
- Running-task view implements `task/running`: slim header, transcript,
  expandable tools, working indication, follow-up composer shell with Stop.
- Failed-task view implements `task/failed`: failed badge, diagnostic transcript,
  failure explanation banner; no running badge, working indicator, or Stop.
  Retry / Copy resume / follow-up send stay unavailable.
- Completed-task view implements `task/done` transcript + summary + **read-only
  Changes pane**: done badge, diagnostic transcript, Summary separator/body,
  follow-up send unavailable; no Stop, failure banner, or Retry. Toggle opens
  the Changes pane with fixture file rows, counts, selected path, and literal
  diff lines. File selection keeps the list mounted and clears the prior diff
  while the new observation loads. Navigating to another task closes the pane
  immediately (no unclosable open pane on running/failed). Artifacts and Events
  tabs announce unavailable. No Git, patch apply, edit, download, or external
  links.
- Summary, tool outcomes, and Changes diffs are fixture-reported / recorded
  observations only; they do not claim independently verified authorship or
  working-tree proof. Change evidence is independent of task success.
- No task-level Summary/Prompt tabs, product search, or artifact browser.
  Needs you shows approval and question cards only. The workflow run form is
  a mock draft screen; its Run control does not start a run.
  More-actions chrome remains omitted.
- Only rows with `mappedTaskId` open a transcript. Synthetic launch-accepted ids
  remain unmapped unless an explicit fixture exists.
- Product search is deliberately omitted (coverage ledger: remove product search /
  sidebar harness filter). Statistics range selection is retained. Task-level
  Summary/Prompt tabs remain removed (prompt is the first transcript message).
- Accepted submission reports a synthetic task id in the status region only.
- Hosted design site may include material newer than pinned commit `3643d083…`.
- `migration-coverage.md` missing at the pinned design commit.
- Prior Workflows screenshots named `*-1280x800.png` under
  `~/.codex/workflows/screenshots/2026-11-05-harflowweb-workflows-slice/` are
  actually **1150×1360**; verified 1280×800 captures live in that directory’s
  `verified-1280x800/` subdirectory (see `docs/visual-validation.md`).

- **M05 task status screen (mock-only).** Sixteen approved `task/*` states at
  Design `6e31cd7` render through `taskStatusView` + `TaskPage`. The 16 fixtures
  carry an observed `conversation` (stored request plus the design's
  `transcript(...)` rows), so `TaskPage` draws the M05 column (`columnHtml`):
  collapsed Original request, resource card, notice, rows and banner inside one
  scroller, centred at `--content-width`, with no speaker labels, history header
  or live strip. Notices sit between the request head and the first row; banners
  close the transcript content. The older transcript surface (Design `854caae`)
  remains for the D2B `task/transcript-*` scenarios and for tasks without a
  conversation. `StatusRegion` is still the only live region (the outcome banner
  is a labelled group). The meta line and `· N turns` come from presentation
  (`turnCount` > 1; hidden while pending); the badge clock is formatted from
  observed `elapsedSeconds`; launch-unknown is command chrome
  (`continue-unknown`, the outcome of a Continue command), not a task fact.
  The pending card is an observed `launchWait` fact mapped in presentation.
  Settling and unknown-done draw the design's done rows with its one-paragraph
  Summary; the old long `task/done` summary stays only on the Changes-pane
  fixture.
- **M05 G-OVERFLOW (mock-only).** Six approved overflow/dialog states at Design
  `6e31cd7` (`overflow-running`, `overflow-settled`, `overflow-subtask`,
  `cancel-dialog`, `cancel-dialog-lineage`, `takeover-dialog`) seed through
  composition. The M05 task top bar shows More actions; the approved
  transcript screens (`transcript-*`, with or without the Events pane) do not,
  because the design draws no More anchor there
  (identity `menu: false`). That is screen identity, not an engine
  observation: composition seeds `TaskScreenState.overflowAnchorOmitted` from
  the transcript scenarios, so the model carries no such flag. Without a
  recorded repository only the repository group (separator, label, Open in
  Finder, Copy path) is left out; nothing is invented. Menu items follow the
  observed-status availability map, including the stop-requested ("stopping")
  composer state (no Stop, no Take over, Open in terminal unavailable).
  Take over is offered only when the access level is observed
  (`accessLevel`); presentation maps it to the dialog label and nothing is
  defaulted, so an observation without it gets no Take over item and no
  dialog. Composer and banner Stop open the same Stop dialog; confirms stay
  unavailable. A dialog or open menu is dropped when the load leaves ready or
  the status no longer admits it, and the background is inert only while a
  dialog is actually drawn. Sub-task provenance is a transcript head line.
  The More button changes the previously approved M05 status screens, not the
  transcript screens (checked pixel-identical to the pre-slice build);
  recaptures live under
  `~/.codex/workflows/screenshots/2026-11-14-harflowweb-task-overflow-dialogs/`.
- **M05 G-DIFF (mock-only).** Fifteen approved Changes states at Design
  `6e31cd7` (`changes-single` … `changes-turns`) seed through composition.
  The pane follows repository → scope → rows with the engine attribution
  sentence, Provenance disclosure, tab-count rule, lifecycle overrides
  (pending / unread / running / inferred / settling / stored capture), and
  turn picker. Artifacts stays in the tab bar but is unavailable: that is a
  scope choice, not a contract gap (HarflowMCP has `task-artifacts.v1`,
  `docs/task-artifacts.md` and `ctl-task-artifacts-*` fixtures; the content
  design is provisional). Events is now an enabled tab (see M05 Events
  below). Confirms for Retry / Load more / Reload stay unavailable.
  Screenshots under
  `~/.codex/workflows/screenshots/2026-11-14-harflowweb-task-changes/`;
  tab-bar recaptures with Events enabled live under the Events slice folder.
  Transcript screens checked pixel-identical to `b60b2fc` / later `f1da745`.
  - **Model follows `task-changes.v1`.** Repository identity is its root (the
    name is derived in presentation); `observed_at` is stored as an instant
    and formatted in presentation; `unmerged_unknown`, `reported_conflicts`
    and `counts_and_patch_separate` exist on the working-tree scope only. A
    path that is not valid UTF-8 arrives as `path_bytes_b64` (path null);
    presentation draws the `\xNN` escape and the "Bytes, not UTF-8" label
    while the row content stays normal. The engine invents no repository
    reasons such as `reported_conflict`: the "Reported conflict" tag and the
    advisory caption come from the working-tree scope's conflict names, and a
    repository with a captured committed range and an uncaptured working tree
    is `available`.
  - **UI state is not observation.** No row is selected by default; the
    design's selected rows (single, row-states, turns, same-path, and the
    `task-done` / `task-overflow-settled` recaptures) are seeded chrome. So
    are the turn lineage (not a `task-changes.v1` fact), the stacked text-mode
    specimen panels, and the alternates repository drawn open in
    `changes-not-captured`. Display wording (scope label, "Read N of M
    stored", short task id `7be02d91`) is computed in presentation.
  - **Summary layout** starts at four repositories
    (`CHANGES_SUMMARY_LAYOUT_MIN_REPOSITORIES`). As the design draws it, it
    shows the attribution sentence once at pane level and hides each
    repository's Provenance disclosure, so Provenance is not reachable in the
    8-repository states; below four, attribution and Provenance sit inside
    each repository that has scopes. The tab-count caption shows only when a
    tab count is drawn. A repository count is not drawn under the
    complete-zero caption. A scope count gets "+" only for truncated rows.
  - **Incomplete fixture.** The design draws the working tree of
    `changes-incomplete` as available, zero rows, "Conflicts unknown". The
    fixture carries `unmerged_unknown: true` there. The contract's
    `ctl-task-changes-incomplete.json` has that scope `available` with
    `unmerged_unknown: false` (index read), so the design's tag is a state
    HarflowMCP's own fixture does not exercise; the contract allows it (a scope
    cut short before the conflict step) but no fixture covers it.
  - **Undesigned copy.** The unavailable-document body is chosen by
    `capture.reason` (`capture_too_large` is the drawn text; `capture_error` and
    `changes_document_invalid` are derived from the drawn reasons list and
    have no designed body; the older-engine usage error stays only in the
    drawn reasons list, because no model path produces it before the
    capability handshake exists). A
    `not_captured` capture with no repositories draws the not-observed note
    above the drawn reasons list; `capture_missing` wording is undesigned.
  - **Tabs.** The Changes pane tablist is a roving tablist over all three
    tabs (Left/Right wrap, Home/End; arrows move focus only) with a labelled
    `tabpanel`. Artifacts is enabled since 2026-12-16 (still `aria-disabled` for a task
    whose status was not read). Events is enabled and
    switches the panel (see M05 Events).
  - **Intended deviation: `changes-row-states` selection.** Web seeds
    `src/big_module.py` as the selected row (the design draws no selection but
    does draw that file's diff text), because Web needs a selection to show
    text. Row-states text compares equal to the design at the text level
    because the design also draws that diff.
- **M05 remaining deviations (honest list).**
  - Settling Changes copy is drawn when the lifecycle maps to settling (or
    the dedicated incomplete/settling capture); status fixtures that leave
    `detailsPane` null still have no default pane open.
  - Out of scope top-bar facts: the "Can edit this repo" enforcement chip,
    notice and continuity chips (facts groups live in the Events tab; chips
    remain a later slice).
  - Cancel-partial, continue-refused and Artifacts content are built since
    2026-12-16 (see "Task contract-closure states" below). The
    status-unavailable Artifacts pane is still provisional, so Artifacts stays
    unavailable for a task whose status was not read.
  - "Copy original request", "Open resource slots", Continue, Copy resume
    command, Refresh, Check for a new task, Open Events and Retry read are
    `aria-disabled` with explanation ids and mutate nothing. Overflow confirms,
    Open in terminal, Open in Finder, and Copy resume stay unavailable. Stop
    opens the confirmation dialog; "Stopping…" and "Starting…" remain dimmed.
    "Open resource slots" is a button here, not a link.
  - Tool rows with output are native `<details open>` (collapsible); rows
    without output are static. The design draws inert buttons.
  - Badge clock beyond 59:59 (`h:mm:ss`) and the turn count below two are
    undesigned choices.
  - The task/loading skeleton pins its transcript box to 447 px, the
    running-stop transcript height, as the design does. The visible
    `StatusRegion` bar ("Loading task") overlays the composer in captures.
  - The D2B follow-up composer now follows the M05 composer at 854caae
    (placeholder "Queue a message…", the hint text, 88 px height). The earlier
    D2B captures used the retired `screens-task.js` placeholders; the
    recaptures are in `previously-approved-recaptures/`.
  - The send button is a disabled grey because it is unavailable in this mock;
    the design shows it active.
  - `task-done` opens the retry-budget task with the G-DIFF Changes pane
    (same capture as `task-changes-single`); recaptured with this slice.
  - Pixel fidelity to native is not claimed.
- **M05 Events tab (mock-only).** Seven approved Events states at Design
  `6e31cd7` (`events-populated` … `events-error`) seed through composition
  (`paneTab: 'events'`; `eventsLoadEarlier` asks for the older page once the
  read is ready). Lifecycle follows design `paneHtml`: pending (or the
  engine's `task_pending_launch` refusal) → notStarted; unread status →
  unavailable; otherwise the Events observation (or loading). notStarted and
  unavailable start no Events read. Facts groups are presentation disclosures
  over observed task facts; open/closed chrome and top-bar reveal chips stay
  out of scope.
  - Model uses contract names: `log.state`, `hasOlder`/`olderCursor`, record
    `seq` + `kind` + JSON text, and the enforcement block (`os_enforced`,
    `writes_confined`, `local_commit`, `publish_attempts_allowed`,
    `network_access`). Presentation maps kind to the record title (unknown
    kinds are public stubs) and enforcement values to the design labels.
    `mechanism` is engine free text shown as given; the specimen string
    stands in for it in the mock. Freedoms use the app's existing access
    labels (Read-only, Can edit this repo, Can publish, Full access). Labels
    for event kinds the design does not draw (e.g. Tool call) are undesigned
    wording.
  - Load earlier is a real older-page read ({task, `before` cursor} →
    page | `event_cursor_expired` | `event_cursor_invalid`), fenced by the
    Events epoch, task id and cursor. The session keeps `eventsEarlier`
    (idle | loading | loaded | error) with the older records read. "Reached
    its beginning" appears only after a read whose `hasOlder` is false; Load
    earlier stays while `hasOlder` is true. The page-error state is reached
    through a seeded transient (unavailable) older-page answer. A transient
    failure leaves the rows shown and offers a working Retry history read that
    re-issues the same cursor (fenced the same way); a cursor refusal
    (`failure: cursor`) never offers it and keeps the pre-design Reload from
    newest note (an unavailable command; undesigned). The reading position is
    kept with the transcript anchor helper.
  - Every approved task fixture answers Events from its status (running,
    owner lost, settling, unobserved exit and terminal states differ only in
    `log.state`; the display does not). Task fixtures with `detailsPane: null`
    still draw no right-pane toggle, so their Events body is reachable only
    through the session; a sweep test asserts notStarted / unavailable /
    ready for all 16 task-status fixtures.
  - Undesigned: an enforcement block with `recorded: false` shows only
    Requested and the engine's note as the caption; an absent `local_commit`
    omits its row. Continuity keeps the nullable `at` and the previous/current
    server fields in the model; no scenario shows them and no display is
    invented.
  - Task ID shows the 8-character prefix of the task id. The seven Events
    fixtures have distinct full ids that share the design specimen's prefix
    `7be02d91` (a single-specimen mock choice; ambiguous as a real lookup
    prefix), so the expanded-facts text matches the design with no
    normalisation.
  - Follow-up for the real adapter: when the newest page moves, poll
    `newer_cursor` instead of resetting older pages already read.
  - The page-error note sits inside the paging row as in the design; Events
    headings inherit the pane line height.
  Changes stays observed while Events is selected so the Changes tab count
  remains correct. Transcript `TaskEventsPane` bodies (including `/events`)
  stay byte-identical to `f1da745`; M05 Events CSS is scoped under
  `.hd-m05-events`. `TASK_OPEN_EVENTS_UNAVAILABLE_ID` remains for the
  failure-banner Open Events action. Screenshots under
  `~/.codex/workflows/screenshots/2026-11-15-harflowweb-task-events/`.
  Pane `innerText` matches design for all 7 Events (collapsed and with every
  disclosure open) and all 15 Changes states at 1280×800 light.
- Prior running / failed / loading sidebar captures were retaken: the 16 M05
  states plus `task-running`, `task-failed` and `task-loading` live under
  `docs/visual-validation.md`.
- **M05 G-ADAPTIVE + top bar (mock-only).** Nine approved states at Design
  `40b8a19`: `pane-running-closed`, `pane-running-open`, `pane-failed-closed`,
  `pane-split`, `pane-overlay`, `loading-pane`, `topbar-facts`,
  `topbar-resource`, `topbar-minimum`. Default pane open is a pure function of
  observed status (settling and a completed task with an observed exit open on
  Changes; running, failed, cancelled, timed out, inferred done and transcript
  Events routes stay closed). First open while running selects Events (an open during
  load resolves when the status arrives); later closes keep the tab. Pane open
  state and tab are remembered per task id for the session; a task never
  visited uses the status default. Split vs overlay uses the measured
  `.hd-main` detail width (>=900 split), measured synchronously. Structure
  mirrors the design: `main.hd-main.hd-m05-main` holds a full-width 44px bar
  (Option C grid, centred title group; chips, toggle, More at the right), then
  `.hd-m05-body` with the column and the pane as siblings. Only the column is
  `inert` while the overlay is open. Overlay Escape closes and returns focus to
  the opener (chip or toggle); it ignores defaultPrevented events and does
  nothing while a dialog or the More menu is open. Chips open Events, expand
  the matching facts group (re-clicking re-expands) and focus its summary.
  Turn count stays in meta and in Facts. At narrow detail widths (<=835, the
  design's frame < 1100 with the 264 sidebar) the bar drops the meta visually
  (kept once as hidden text, no dot) and chips compact; this breakpoint is
  independent of the 900 split rule. Held resource card reads the engine
  `resources` fields (`names`, `reservationId`, `state`, `grantedAt`); "Since
  Nm ago" is computed from `grantedAt` and `observedAt` (the adapter's read time of the status, not an engine field), and the
  line is omitted when either is unknown. The card shows `names[0]` only, as
  the design specimen does. The pane toggle keeps the design's Show/Hide labels
  with `aria-expanded`; it is not rendered when no pane can render
  (unavailable task). `loading-pane` keeps the real title when the listing
  knows it, as the approved `task/loading-pane-known-title` draws it (owner,
  2026-12-17; see "Loading states with a known title"), and otherwise follows
  the design.
  Events older-page failures: a transient read failure shows the design
  copy and a working "Retry history read" that re-reads the same cursor,
  keeps the rows and position; a cursor refusal (expired/invalid) follows the
  contract (reload from the newest page, never a same-cursor retry) and is an
  undesigned state that needs a design (its note and dead action are the
  pre-design copy). Screenshots under
  `~/.codex/workflows/screenshots/2026-11-15-harflowweb-task-pane-topbar/`.

## Loading states with a known title (2026-12-17)

Approved states (HarflowDesign `9709483`, `v2/scripts/states-titled-loading.js`;
the owner approved all five on 2026-12-17, decision "Loading states with a
known title", recorded on HarflowDesign branch `approve-known-title-loading`).
The approval names no platform, so it covers web.

- `task-loading-known-title` and `loading-pane-known-title`: once the work
  listing is read, the task's title (from its sidebar row) shows in the top
  bar and the loaded sidebar selects the row. The status badge, meta, chip,
  transcript, Stop and the pane body stay placeholders.
- `task-loading` and `loading-pane` now open before the listing is read, so
  the title shimmers with the sidebar, as `task/loading` draws it for a title
  that is not known yet. Before this change they showed the known title, which
  the earlier notes listed as a deviation; that deviation is gone.
- `parallel-group-loading-known-title`, `-known-title-minimum` and
  `parallel-group-loading-two-known-title`: the group's name shows in the top
  bar as the loaded group draws it; the badge, meta and lanes stay
  placeholders. They replace the scenarios of the retired
  `parallel-group/loading`, `loading-minimum` and `loading-two`, whose ids are
  gone.

Deviations:

- The group name comes with the mock's deferred group observation
  (`ParallelGroupLoad` `loading.title`); a re-read keeps it. Between opening a
  group and that first answer (one microtask in the mock) the title is still
  a placeholder. A real engine would need to publish the name with the group
  read; nothing in HarflowEngine was changed.
- The group loading scenarios keep the loaded sidebar, as every web loading
  screen does once the listing is read. The drawings show the cold-start
  sidebar, which web draws only while the listing itself is unread.
- Not pixel-checked against the drawings in this pass; tests check structure.
- The workflow editor and run loading states were answered separately; see
  "Loading states with a known workflow name".

## Loading states with a known workflow name (2026-12-17)

Approved states (HarflowDesign `6af0eaa`, `v2/scripts/states-titled-loading.js`;
the owner answered "Yes" on 2026-12-17 to showing the workflow's name while
the editor and run screens load, decision "Loading states with a known
workflow name", recorded on HarflowDesign branch
`approve-known-workflow-name-loading`). The answer names no platform, so it
covers web.

- `workflow-editor-loading-known-title` and `-known-title-minimum`: the
  editor opens from its Workflows row, so the name shows in the top bar. The
  meta, graph, standalone nodes and inspector stay placeholders and the
  toolbar actions stay disabled.
- `workflow-run-loading-known-title`, `workflow-run-loading-parallel-known-title`
  and `-parallel-known-title-minimum`: the name shows in the top bar; the
  badge, meta, graph, node pane (its title too, a node's name) and lanes stay
  placeholders.
- `workflow-editor-loading` and `-minimum` now open before the Workflows list
  is read (`workflows: 'defer'`), so the name shimmers as the earlier drawings
  show for a name not yet read. The run scenarios without the name are
  unchanged.

Deviations:

- Runs: the name comes with the mock's deferred run observation
  (`WorkflowRunLoad` `loading.title`). The engine does not send it, and web
  does not yet carry the name over from the Needs you row that opens a run,
  so against a real engine a run's title shimmers until the run is read. A
  re-read keeps a name already shown. Nothing in HarflowEngine was changed.
- Editor: the name comes from the Workflows list row, which is real data, or
  from the load's own `title` when an engine sends one.
- The scenarios keep the loaded sidebar, as every web loading screen does once
  the listing is read; the drawings show the cold-start sidebar.
- Not pixel-checked against the drawings; tests check structure.

## Workflow editing part 3: New workflow menu and Generate (2026-12-17)

Approved states (HarflowDesign `e2bfeba`,
`v2/scripts/states-workflow-gaps.js` group "New workflow" and the four
`workflow-editor/generate-*` states, approved 2026-11-15): 9 scenarios. The
approvals name no platform, so they cover web. With this part, all 41
approved workflow editing states are on web as mock presentation.

- New workflow on the Workflows list opens a menu with Blank workflow
  (unavailable) and Generate with agent…. Escape or a click outside closes it.
- Generate with agent… opens "Generate a workflow" in place of the list, with
  a Workflows back button. Workflow name and Describe the workflow are
  editable. The Builder pill opens Builder options: the builder and each
  fallback with Harness, Model, Effort, Turn limit and the Caller approvals
  switch, the Fallback harnesses disclosure, Add fallback and the hint.
- A seeded refusal shows under the form; a seeded interrupted request shows
  the warning above it.
- A Generate run replaces the Workflows page: title, Generating, Draft saved
  or Failed badge, "New workflow" meta, Return to workflows, the standalone
  strip with only the locked orchestrator, the canvas labelled "Workflow
  draft" and the Workflow builder pane without its intro or Close button.

Deviations:

- Blank workflow stays unavailable: HarflowEngine has no workflow create
  operation, so the blank canvas it leads to is not drawn.
- Generate, the repository pill, Harness, Model and Effort, Remove fallback,
  Add fallback, Pause, Cancel run, Open generated draft and the builder's
  Send stay unavailable: there is no harness catalog, create or builder
  operation. Move up and Move down are off, as drawn for one fallback.
- Opened from the menu, the Builder pill reads "Builder: Default" with no
  fallbacks, because web has no harness catalog. The scenarios seed Claude
  Code · Opus 5.5 with a Codex · gpt-6-astra fallback, as drawn.
- Turn limit and Caller approvals change the form only; nothing reads them.
- The empty Workflows page's New workflow and "Describe one to an agent"
  stay unavailable; no empty-list menu is drawn.
- Before a draft exists, the standalone strip shows only its label, since
  the orchestrator comes from the draft.
- The saved draft is the Release checklist graph without on-demand nodes,
  as in the drawing.

## Workflow editing part 2: More actions, delete and Edit with agent (2026-12-17)

Approved editor states (HarflowDesign `e2bfeba`,
`v2/scripts/states-workflow-gaps.js` groups "Edit with agent" and "More
actions", approved 2026-11-15) plus the approved base screen
`workflow-editor/edit-with-agent` (`v2/scripts/screens-workflow-editor.js`),
which was not yet on web: 12 scenarios. The approvals name no platform, so
they cover web. Part 3 (New workflow menu and Generate, 9 states) follows on
its own branch.

- More actions in the editor top bar opens a menu with Generate with agent…
  (unavailable) and Delete…. Delete… is unavailable for a workflow that was
  never saved. Escape or a click outside closes the menu.
- Delete… opens the approved confirmation, "Delete workflow ‘…’?", with the
  "Unsaved changes will be lost." line only when the draft has edits.
  Delete stays unavailable. A refused delete shows its banner under the top
  bar and the workflow stays open.
- Edit with agent opens the request sheet. The request text is kept in the
  draft; Propose changes stays unavailable.
- The builder view replaces the editor: top bar with the phase badge, a
  non-interactive standalone strip, the canvas and the Workflow builder pane
  (transcript, status rows, composer). Return to canvas goes back to the
  editor with the draft as it was.
- In the proposal phase the canvas is labelled "Proposed workflow": the added
  node carries an "Added" badge, added connections are drawn solid and the
  removed one dashed, with the notes under the added node.

Deviations:

- Propose changes, Apply proposal, Pause, Cancel run, the builder's Send and
  Generate with agent… stay unavailable: HarflowEngine has no workflow
  builder or proposal apply operation. Delete stays unavailable: there is no
  workflow delete operation. Builder runs and the delete failure are seeded
  mock outcomes.
- Builder tool rows do not expand.
- The proposal notes are stacked under the added node; the drawing places
  "Removed: Review to End" separately, beside the removed connection.
- The removed connection is routed around the new node by the canvas
  router, not drawn straight as in the specimen.
- The standalone strip in the builder view does not select nodes.
- The builder composer's Send is always unavailable; typed text stays in the
  field.

## Workflow editing part 1: validate and save (2026-12-17)

Approved editor states (HarflowDesign `e2bfeba`,
`v2/scripts/states-workflow-gaps.js` "Validation and saving", approved
2026-11-15, and `v2/docs/decisions/workflow-first-save-name.md`, approved
2026-11-17): 12 editor states and 8 name-entry states (4 plus minimum). The
approvals name no platform, so they cover web. Workflow editing is split into
three branches; this is part 1. Part 2 (More actions, delete, Edit with agent,
11 states) and part 3 (New workflow menu and Generate, 9 states) are built
(see their sections above). Renaming a saved workflow is not approved and not
built.

- The editor keeps an unsaved draft per workflow in
  `WorkflowEditorSession`: text fields, switches and steppers on every node
  but Start and End. An edit back to the loaded value drops it. Node titles
  on the canvas follow an edited, nonblank Node name.
- Each draft change asks `EnginePort.validateWorkflowDraft`, a new mock-only
  method; only the newest draft's answer is kept. A never-saved workflow with
  a blank name asks nothing and shows "Enter a workflow name."
- The status row shows Checking, the validator's problem, missing child
  workflows (with the Review missing workflows menu) or "Ready to save". A
  saved-version conflict takes the row over.
- Discard opens the approved confirmation and returns the draft to the saved
  revision. Replace all matching nodes opens its confirmation; Replace all
  stays unavailable.
- Load failure shows the message and Retry, which reads again.

Deviations:

- Save, Run, Save copy and reload, Replace all, choice fields (harness,
  model, effort, role, child workflow), Delete node, add and connect nodes
  stay unavailable: HarflowEngine has no workflow validate, save, delete or
  generate operation. The validator itself is a mock.
- save-failed is a seeded outcome: the failure banner shows, but nothing on
  web saves, so Save stays off.
- name-required is drawn with the approved name field from 2026-11-17, not
  the older drawing without it.
- The status row counts path nodes other than Start and End and on-demand
  nodes: Release checklist reads "6 nodes · 2 on demand"; the specimen says
  "1 on demand". A clean draft keeps the earlier "N path nodes · M on
  demand" line.
- The Replace all list numbers nodes by path order (Security sweep, nodes 3
  and 4), not the drawing's numbers.
- Edit with agent and More actions were unavailable until parts 2 and 3, which
  are now built.

## Settings harness, qualification, MCP and notification states (2026-12-16)

Approved Settings routes (HarflowDesign `e2bfeba`:
`v2/docs/decisions/harness-settings.md`, 19 routes, and
`v2/docs/decisions/menu-bar-and-notifications.md`, the four
`settings/notifications-*` states of one row; both approved by the owner
2026-11-23): 23 routes, 22 new scenarios plus
`settings/harnesses-runtime-not-ready`, already on web. The
approvals name no platform, so they cover web. Mock-only; no engine or
contract change. Drawings: `v2/scripts/states-harness-settings.js`,
`v2/scripts/states-menu-bar-notifications.js`; CSS from
`v2/styles/harness-settings.css`.

- Engine answers are observation facts: `setupRefusal` (message and code),
  an empty harness list, a row `note`, qualification entries (cards with
  state, message, feature rows, action and note, or plain lines), the
  approvals kinds `listed` (now with `wildcards`), `unsupported`,
  `read-failed` and `capability-missing`, and the General
  `notifications` permission fact.
- Command outcomes are session chrome seeded by the preview: a failed row
  action (error, code, note, Retry in place of the row's actions), the typed
  approval value, a refused approval change (`allowlist_error`,
  `human_only`) and the three confirmations (remove harness, add approval,
  remove approval). Chrome tied to a harness the ready observation no longer
  lists is dropped; the typed value and refusal belong to the open panel.
- Confirmations are app-level modals like the task Stop dialog: sidebar and
  main inert, focus on Cancel, Escape closes, the confirm button stays
  unavailable.
- Refusals put the message in the main line and the code on a "Code" detail
  line (owner answer 6 of the engine and runtime states).
- Every harness, qualification, approval and notification action stays
  unavailable on web, described by the existing explanation.

Deviations:

- Wording reworded for web at the owner's request (2026-12-16): the
  drawings name macOS, so "No harnesses found on this Mac." reads "No
  harnesses found on the computer running Harflow.", "macOS asks…" reads
  "Your system asks…", "in System Settings" reads "in your system settings"
  and the button "Open System Settings" reads "Open system settings". The
  rest of the copy is verbatim. The row reports the fact the engine
  would read.
- `settings/harnesses-runtime-not-ready` is the existing
  `settings-harnesses-over-runtime-gate` scenario: on web a non-ready
  runtime always raises the gate.
- `settings/mcp-approvals-capability-missing` depends on `mcp-allowlist.v1`,
  a future contract item; it is a mock-only fact until the engine
  advertises it.
- The empty and setup-refused scenarios carry the specimen qualification
  lines as entries (they are read with `harflow-ctl backends`, not the setup
  tool), so their identity column is the cards' 190px, not the page's 180px.
- The notification switches were already disabled on web, so the
  "denied" and "unavailable" rows change no switch state.
- Install and update confirmations (same shape, other wording) are not
  drawn in the design and not built.

## Task contract-closure states (2026-12-16)

Approved contract-closure routes (HarflowDesign `e2bfeba`,
`v2/scripts/m05-proposal.js`; decision
`v2/docs/decisions/m05-contract-closure-approval-2026-11-29.md`, approved by
the owner 2026-11-29 "with qualifier change"; contracts `task-cancel-cascade.v1`,
`task-artifacts.v1` and `task-continuation-stop.v1` from HarflowMCP 0.0.14).
The approval names no platform, so it covers web. Mock-only; no engine or
contract change.

- Cancel partial: `TaskObservation.cancelResult` carries the cascade report
  (not signalled, owner still settling, not recorded, SIGKILL survivors,
  unconverged, cascade/history incomplete, unrecorded phase writes) and the
  read-only observation. A cancelled task with anything outstanding draws the
  "Cancelled, but sub-tasks are outstanding" banner: the
  report list, then one row per observed task as "State · basis" and "This
  task" or its title with "status reads <Status>" (the qualifier change),
  then the coverage line (complete, incomplete with truncation and read time,
  or unknown with no rows) and the scope sentence. Complete and unknown
  coverage variants are separate scenarios.
- Continue refused: a `continue-refused` command chrome draws "Continue was
  refused", the engine's display text verbatim, and, when the status read
  carries `continuationStop`, one marker line (stopped with or without the
  cancelled task, unknown, not stopped, absent). With no marker field the
  banner is the refusal alone (`task/continue-refused`).
- Artifacts tab: enabled for a task whose status was read. One-shot page
  reads through a new `EnginePort.readTaskArtifacts` and
  `LoadTaskArtifactsUseCase`; the session reads the first page when the
  pane shows Artifacts and keeps rows across Load more. Seven states: first
  page with Load more and the all-loaded caption, next cursor refused (rows
  kept, Reload artifacts reads from the first page), ownership preparing
  (rows and cursor kept, Retry the same request), empty (count 0), loading,
  unreadable manifest (Retry read, no count) and unsupported (no retry). A
  pending task draws the shared not-started note without a read.

Deviations:

- The refusal's display text is a copy constant matching the mock fixture;
  a real adapter must pass the engine's own message through. The refusal is
  seeded as command chrome, not produced by pressing Continue.
- New task, Open <task>, Refresh and Copy resume command are drawn but use
  the mock's generic unavailable explanation; New task does not navigate to
  the New task screen as the drawing's link does.
- The Artifacts tab count appears only after a page was read; the drawing
  shows it on every tab.
- `task/continue-refused` itself sits under the 2026-11-07 task screen
  approval, where the review notes had held it on fixtures (owner decision
  question 5). It is built here as the base of the approved marker variants.
- Not built: the status-unavailable Artifacts pane (provisional in the
  design), so Artifacts stays unavailable while the status is unread.

## Needs you workflow questions (2026-12-16)

Approved workflow question cards (HarflowDesign `461e10c`,
`v2/scripts/states-workflow-questions.js` and `v2/styles/workflow-questions.css`,
approved 2026-11-17 at `9093e75`; decision
`v2/docs/decisions/workflow-questions.md`): `needs-you/workflow-question`,
`workflow-question-offered`, `workflow-question-answered`,
`workflow-question-unavailable` and their `-minimum` twins. As drawn, the
workflow question replaces only the task question card of `needs-you/waiting`;
the command and publish approvals are unchanged. Mock-only; no engine or
contract change.

- Model: `NeedsYouQuestion` is now a task question (unchanged) or a
  `NeedsYouWorkflowQuestion` with a workflow context, an answer form
  (free text, or the offered answers of a usage-limit decision) and a
  standing: open, unavailable (withdrawn last known, still waiting) or
  answered (winning receipt: role, time, optional answer excerpt). An
  answered question no longer counts as waiting.
- Card: source line "Workflow: … · step …" without a waiting age, the shared
  answering sentence, then a multiline Your answer with Send answer, or the
  offered answers only. Answered shows the receipt and the unsent local draft
  and no answer controls. Unavailable disables the fieldset (draft kept) and
  shows Try again. Open run opens the Nightly run.
- The draft is session presentation state (`NeedsYouChrome.questionDrafts`),
  kept when leaving Needs you so an answered receipt can show it; scenarios
  seed it for the answered and unavailable states.
- Try again reports the current live Needs you observation (it issues no new
  read); "Still unavailable. Your draft is kept." shows only while that
  observation still reports the item unavailable. No send, no recovery of an
  unknown send.

Deviations:

- Send answer and the offered answers stay disabled, described by the page's
  "Unavailable. Question replies are not available in this slice."; the
  drawing enables Send answer once the draft has non-whitespace and makes the
  buttons no-op demonstrations. Nothing is sent to the engine.
- The receipt time uses the app's approval format ("Nov 16, 2026, 9:30 AM",
  UTC) instead of the drawing's "16 Nov 2026, 09:30".
- The header count is derived: the answered state reads "2 waiting"; the
  drawing keeps the waiting screen's "3 waiting" as sample context.
- The minimum twins use the existing 1000 × 620 preview frame; the card's
  header wraps there via the card's own rule, not the design's
  `.hf-question-app--minimum` page class.
- The decision record notes that the owner's approval was given for the
  native Mac cards; this web port follows the same approved drawings.
- Still open (as in the design record): generic question stale refusals and
  transport-unknown outcomes are undesigned.

## Node messages and Revise goal (2026-12-16)

Approved node message and goal states (HarflowDesign `461e10c`,
`v2/scripts/states-run-actions.js`, group "Messages and goal", approved
2026-11-15; decision record "Workflow and capacity states"):
`node-message-queued`, `node-message-refused`, `node-message-unavailable`,
`messages-unsupported`, `revise-goal`, `goal-revised`,
`revise-goal-unavailable`, `revise-goal-answered-elsewhere`,
`revise-goal-failed`. The design draws them at full size only, so there are no
minimum twins. Mock-only; no engine or contract change.

- Model: `WorkflowRunOnDemand.queuedMessages` (messages queued to the node's
  issued task, with the engine's interrupt refusal), `call: null` for a node
  that was never called, and `WorkflowRunObservation.goalRevision` (current
  revision, earlier texts newest first, the `revise_goal` control with the
  engine's refusal reason, and the caller's answer when it answered first).
- Node pane: a queued message sits below the call, captioned Queued with
  Cancel, and the composer shows Send now before Send. A refused Send now keeps
  the message queued with the drawn refusal. A node with no call shows
  "Not called yet." and a locked composer ("This node has no issued task or
  child workflow to message yet."). A runtime without `messaging.v1` gives the
  unsupported form (no placeholder or hint, Send disabled). Lock order: run
  cancelled, then runtime unsupported, then node never called.
- Goal block (step pane and run pane): Revise goal… opens the form when the run
  allows a revision (draft prefilled with the goal, focus moves to it); Cancel
  closes it and returns focus to Revise goal…. A refused control shows the
  link disabled with the engine's reason under it. A revised goal reads
  "Goal · revision N" with a collapsed Revision history. When the caller
  answered first, the block becomes the settled card with the caller's excerpt
  and the saved draft. The form state is session presentation state and is
  dropped when the run stops allowing a revision.
- Send, Send now, Cancel and Save goal stay disabled: nothing reaches the
  engine. The failed save is a seeded form state, the outcome of the revise
  command in the drawing.
- `workflow-run/composer-edge-graph` now keeps the queued node message and
  Send now, since the design derives it from `node-message-queued`.

Deviations:

- The goal block reads "GOAL" unless the run reports earlier revisions; the
  drawing labels the open form "Goal · revision 2" and the revised block
  "Goal · revision 3", which the web follows, but labels the plain and
  refused blocks "GOAL".
- The enabled Revise goal… is a button styled `.hd-gap-link`; the drawing uses
  a link to the form state.
- The step pane and run pane share one form state; the drawings show the goal
  states only in the step pane.
- The inspector approvals queued reply still has no Send now, as its own
  drawing shows.

## Run message locks (2026-12-15)

Approved run message locks (HarflowDesign `461e10c`,
`v2/scripts/states-run-questions.js`, decision
`v2/docs/decisions/run-message-locks.md`, approved 2026-11-20): Parallel
`lanes-completed`, `lanes-cancelling`, `lanes-unsupported`, Graph
`cancelled-node-locked`, `cancelled-orchestrator-locked`, each with its
1000×620 twin.

- A completed run shows the Done badge, a cancelled run the stop glyph and
  "Cancelled"; neither has Pause or Cancel run. Cancelling, completed and
  cancelled runs drop the orchestrator footer under the lanes.
- Lane composers lock with the drawn copy on completed, cancelling and
  cancelled runs; the on-demand node composer locks on a cancelled run; the
  orchestrator pane locks on cancelling, cancelled and completed runs. A failed
  run stays open, as the decision says. A locked composer carries its reason as
  the placeholder and no mock-unavailable description.
- The unsupported form (no placeholder, no hint, Send disabled) comes from the
  existing engine messaging capability (`messaging.v1`), observed by the run
  session; no new run field or contract. While the capability loads, lanes keep
  their usual mock composer.
- Lanes get an end row ("Done · 02:51") and queued messages as observation
  facts; the queued bubble's Cancel stays unavailable in the mock.

Deviations:

- The sidebar row is not moved to Recent work for a completed run, as with the
  paused states; the sidebar stays the shared populated fixture.
- The completed orchestrator pane lead "The run is complete." is Web wording in
  the form of the drawn cancelled lead; no completed orchestrator drawing.
- The Parallel lock scenarios start with the run pane hidden to match the
  drawings; its toggle still shows the pane.
- The node pane's unsupported form (`workflow-run/messages-unsupported`) was
  left for node messages and Revise goal; it landed on 2026-12-16.
- The graph canvas is not redrawn for a settled run, as in the drawings. The
  orchestrator card is plain (no attention cue) while the run is cancelling,
  cancelled or completed; paused runs keep the cue.

## Run pane (2026-12-15)

- Implements the approved run pane states in `states-run-questions.js`
  (`parallel-run-pane`, `parallel-run-pane-collapsed`, `graph-no-selection`,
  each with its `-minimum` twin; decision `parallel-run-pane`, approved
  2026-11-20) at HarflowDesign `461e10c`. Mock-only; no engine or contract
  change.
- Model: `WorkflowRunObservation.overview` (original request, goal and
  assessment, run plan rows with done, running, needs-you or pending, and the
  technical plan). The mock fixture is the drawings' fixture text.
- The run pane is 288 wide with "Run" and "Overview" and no close: Original
  request (collapsed, "Complete stored request"), the GOAL block shared with
  the step pane (Revise goal disabled), RUN PLAN, and Technical plan
  (collapsed), in the Mac order.
- Parallel shows the run pane beside the lanes. The top bar's panel toggle
  ("Hide right pane" / "Show right pane", `aria-expanded`) hides it and gives
  the lanes the full width. At the minimum window the lanes keep their 360
  floor and scroll beside the pane.
- Graph: the run's selected path step is now a toggle (`aria-pressed`).
  Pressing it deselects the step and shows the run pane; pressing again
  brings back the step pane. Closing the orchestrator or an on-demand
  inspector while deselected returns to the run pane. At the minimum window
  the canvas keeps 400 and the pane narrows from 288 to no less than 220.
- Deviations:
  - The toggle is drawn only where the run pane is the right pane (Parallel,
    and Graph with no step selected). Graph with a step, an on-demand node or
    the orchestrator selected keeps its approved top bar without it.
  - The run carries one plan. The default fixture lists the graph's four
    steps; only the Parallel run pane scenarios use the lane plan the drawing
    shows, so the default Parallel view lists the graph plan.
  - The original request is plain text. Its loading and unavailable forms,
    the child-run banner, Open owning orchestrator, child links and caller
    approvals are not drawn, as the decision leaves them out.
  - The selected path step's accessible name is "{title}, {status}" with
    `aria-pressed`; other path nodes stay hidden from assistive technology,
    as before.
- Visual capture not taken (cloud workspace, no browser); checked with
  presentation, session and app-level tests.

## Orchestrator attention cue (2026-12-15)

- Implements HarflowDesign `e4e91f0` (owner approval of 2026-12-08 of the
  drawing `dbb933a`, `v2/scripts/states-orchestrator-attention.js`,
  `v2/styles/orchestrator-attention.css`; decision record
  `v2/docs/decisions/README.md#orchestrator-attention-cue`). Mock-only; no
  engine or contract change.
- The graph run's Standalone strip now starts with the locked orchestrator
  card, as every approved run drawing shows it: lock icon and "Always
  present", "Orchestrator", running glyph and "Choosing the next node"
  (`WorkflowRunObservation.orchestrator`, fixture fact). Before this change
  the Web left the card out of the run strip (see the on-demand capture notes
  in `visual-validation.md`).
- `workflow-run/orchestrator-attention`: while a worker waits for the person,
  the card takes the attention border and tint and adds a "Run needs you" line
  with the hand icon under the running line. The worker keeps its own Needs
  you state and approval; the orchestrator keeps its running metadata. Its
  name reads "Orchestrator, locked, run needs you" (otherwise "Orchestrator,
  locked"), as drawn.
- `workflow-run/orchestrator-attention-minimum`: the same at 1000 × 620. At a
  main pane of 800 or less the run canvas keeps 400 and the run pane narrows
  to what is left, no narrower than 220 (Design `run-questions.css` graph
  minimum rules), and strip cards keep 200. The top bar meta drop to the dot
  was already in place.
- Preview: `workflow-run-orchestrator-attention`,
  `workflow-run-orchestrator-attention-minimum`. The existing
  `workflow-run-topbar-no-more` (which Design now redirects to the cue) shows
  the same run.
- Deviations:
  - The cue is derived: it shows whenever any worker node on the run is in
    Needs you. The Web run model does not tell an approval from a question on
    a node; every Needs you worker in the fixtures is an approval, which is
    the drawn case.
  - The card is a disabled button described by "Unavailable. The orchestrator
    conversation does not open here." (Web wording, screen-reader only). The
    drawing's card is a live button that opens the orchestrator pane, which the
    Web does not render. Superseded by "Orchestrator conversation" below: the
    card is live whenever the run carries a conversation.
  - The card is not drawn in the Parallel view footer (no approved drawing);
    the footer is unchanged.
  - Paused and other orchestrator states have no run-strip drawing; the model
    carries only `running`.
- Not ported here: `workflow-run/orchestrator-attention-waiting`. Ported with
  the orchestrator conversation pane (next section).
- Visual capture not taken for this slice (cloud workspace, no browser);
  checked with component tests and the stylesheet rules only.

## Orchestrator conversation (2026-12-15)

- Implements the approved orchestrator pane states: `states-run-actions.js`
  (`orchestrator-selected`, `-steering-open`, `-unavailable`, `-cancelling`,
  `-unknown`; approved 2026-11-15, Dismiss added by the owner 2026-11-20),
  `states-run-questions.js` (`-steering-stale`, `-expired`,
  `-command-refused`, `-dismissing`, `-dismissed`; record
  `orchestrator-steering-held`, approved 2026-11-20) and
  `states-orchestrator-attention.js` `orchestrator-attention-waiting`
  (approved 2026-12-08), at HarflowDesign `461e10c`. Mock-only; no engine or
  contract change.
- Model: `WorkflowRunOrchestrator.conversation` (earlier exchanges, the
  current episode with its engine state, and the `steering_question_pending`
  refusal); `WorkflowRunObservation.phase` (`cancelling`, `paused`) and
  `resumeUnavailableReason`. Episode state names follow the engine states the
  drawings cite. The mock fixture is the drawings' fixture text.
- The orchestrator card is a toggle (`aria-pressed`) when the run carries a
  conversation; selecting it replaces the run pane with "Selected
  orchestrator", and selecting a node clears it. Close and a second press
  deselect. A run without a conversation keeps the inert card.
- The waiting state shows "Needs you" on the card in place of the running
  metadata, as the attention redraw draws it.
- Top bar: Cancelling (running-style badge, no Pause or Cancel run) and
  Paused (warning badge, Resume disabled and described by the engine reason,
  Cancel run) follow the drawings. The top bar moved to
  `WorkflowRunTopbar.tsx`.
- Deviations:
  - Send, the composer and Dismiss are disabled, described by "Unavailable.
    Messages and Dismiss do not reach the orchestrator in this mock." (Web
    wording). Open Needs you navigates to Needs you, not to the
    `needs-you/waiting` state.
  - The derived "Run needs you" line also shows on the selected card while a
    worker needs the person (the 2026-11 drawings predate the cue).
  - The dismissed run's sidebar row keeps its glyph; the drawing switches it
    to the paused glyph.
  - `workflow-run/cancelled-orchestrator-locked` belongs to the run message
    locks and is not in this slice; `inspector-approvals-steering` is not
    ported.
- Visual capture not taken (cloud workspace, no browser); checked with
  component and session tests.

## Settings over the listing, updating and update-failed gates (2026-12-15)

- Follows Design `461e10c`, decision record
  `v2/docs/decisions/settings-over-runtime-gate.md`, "Decisions in the
  drawing": these gates keep their navigation, which is the way back, and use
  approved rows; no new state is drawn.
- Rows: updating uses `settings/runtime-updating` (busy, no action); update
  failed uses `settings/runtime-update-failed` with "Retry update", which runs
  the gate's own Retry (`retry_setup`); both listing phases use the ready row
  of `settings/general` with no button.
- Mock gate port change (HarflowWeb only, no engine change): the `updating`
  and `update_failed` gate states now carry `installedVersion` and
  `requiredVersion`, like `update_required`. The mock Update and Retry keep
  the versions of the state they start from. A real adapter must supply them.
  `RuntimeFact` ready `version` may be null (the listing gate carries none;
  the ready row does not show it).
- Sidebar: no "Back to runtime setup" under these gates. While Settings is
  open over them, nav items and task rows are enabled and only close
  Settings, so the gate shows again (same as Settings over the store gate).
  Settings stays enabled in the footer and the rail.
- Nothing behind the gate is read: the settings and harnesses children stay
  stopped and the row comes from the gate state alone.
- Recorded deviations: under listing the store row is the disabled waiting
  row, not the compatible row of `settings/general`, because the store is not
  read there (owner decision, store gate notes); under update failed the store
  row waits as drawn (the record calls this an existing inconsistency).
  Listing pending is not named in the record; it gets the same ready row as
  failed listing because the record's reason (navigation kept, runtime ready)
  holds for both. Harnesses over these gates keeps the runtime-not-ready note
  and Open setup, which reads oddly under listing, where setup is finished.

## Settings over a runtime gate (2026-12-13)

- Implements Design `461e10c` (owner approval of the `settings-over-gate`
  drawing `1b40c25`, answers (a) to (e)). Settings opens over the runtime gate
  without changing the route and without reading anything behind the gate: the
  settings, harnesses and task store children stay stopped.
- Gates with an approved runtime row: loading / unconfirmed and checking
  (checking row), install_required and deep_link_held (install row),
  update_required, installing and failed. Footer, rail and gear Settings open
  the overlay; the runtime row's button runs the gate's own action (Install,
  Update, Retry setup) and is disabled while it runs.
- (a) The expanded sidebar shows "Back to runtime setup" above the setup line
  while the overlay is open; it closes the overlay and focuses the gate title.
- (b) The collapsed rail shows the setup line as a static alert item that
  becomes the back link while the overlay is open; rail Settings stays
  available under these gates.
- (c) contract_refused and capability_missing keep Settings unreachable, and a
  runtime gate without an approved row clears an open overlay.
- (d) No new runtime-* sidebars; the settings/runtime-* states stay row-only.
- (e) No 1000 × 620 Settings drawing was added.
- Harnesses over the gate shows "Finish runtime setup to register Harflow with
  your harnesses." with Open setup and a disabled Refresh; no live harness list.
- Leaving the gate: ready turns the overlay into ordinary Settings (a held task
  link still wins); a store gate that follows keeps the overlay.
- Recorded deviations: the install row omits the required version because the
  gate state carries none; the Harnesses note omits the server label; the
  store row shows the waiting state because the store is not read; the
  Harnesses tab stays usable from the collapsed rail (the drawing leaves it
  inert only for lack of a specimen).
- Not wired, follow-up: unavailable (no drawn row). Listing, updating and
  update_failed followed on 2026-12-15 (see "Settings over the listing,
  updating and update-failed gates"). A runtime gate that arrives while
  ordinary Settings is open still replaces the pane; Settings is one click
  away.
- The Design `e4e91f0` orchestrator attention cue was not ported in this
  slice; see "Orchestrator attention cue (2026-12-15)".
- Preview: `settings-over-runtime-gate`, `settings-harnesses-over-runtime-gate`,
  `settings-over-runtime-gate-rail`, `harness-runtime-install-required-rail`.

## Engine app states and Settings runtime/store rows (2026-11-29)

- Design `be5c743` (`v2/docs/decisions/engine-and-runtime.md`,
  `states-engine-runtime.js`, `engine-runtime.css`). Mock-only; no engine
  operations for any of this.
- **Gates:** `app-states-contract-refused` and `app-states-capability-missing`
  (+ `-minimum`). Retry is a view-level `recheck` → `RuntimeGateSession.recheck()`
  / reobserve. Both `gate_line`, block work, hold task links. Capability-missing
  draws a Code detail row before status. `hd-ev-gate` is set for
  `update_failed`, `deep_link_held`, `contract_refused`, and
  `capability_missing` (corrects prior drift on the first two). Recheck bumps
  `recheckGeneration` so an identical refusal still re-announces; announce text
  for status and the title/body fallback both strip backtick code-span marks.
- **Work refresh failure (not a gate):** `app-states-engine-call-failed` /
  `engine-call-timed-out` (+ twins). Sidebar note "Couldn't refresh your work"
  + Retry above Running; topbar connection tip with the failure message; last
  known rows kept. Note shows only where lists show (ready and
  updating/update_failed). Dot hidden under any gate. Collapsed rail does not
  draw the note (dot still can). StatusRegion announces the note once when
  failure appears. Focus recovery only when the disappearing Retry still has
  focus: after commit, gate heading if present else first enabled main nav
  item (so a simultaneous ready transition does not chase a removed heading).
  Task screen: one dot on the main task topbar only (not the Changes/Events
  pane chrome). Loading skeletons (task / workflow editor / workflow run /
  parallel group) also show the dot so a retained failure stays visible while
  those screens load — inferred placement, same as other main-pane topbars.
  The trigger is `role="img"`, so the inner `role="tooltip"` may be
  presentational to assistive tech; the message still reaches users through
  `aria-describedby` (accepted).
- **Settings specimens:** `settings-runtime-*` (7) and `settings-store-*` (5)
  open Settings → General with the runtime ready. `settings-store-incompatible`
  and `settings-store-interrupted` raise the store gate with Settings open over
  it. Other enabled row buttons report unavailable through StatusRegion;
  Inspect task store calls the port.
- **Deviations:** no `role=status` on gate status or the sidebar note
  (StatusRegion is the sole live region); Settings glyphs use `aria-hidden`
  instead of the design's role-less `aria-label="In progress"`; connection-dot
  placement on screens other than Needs you waiting is inferred (mechanical
  last child of every main-pane topbar, including loading skeletons; task pane
  chrome deliberately omits a second dot); collapsed rail omits the refresh
  note; the Settings runtime row is a preview specimen with the gate ready and
  the store row comes from TaskStoreSession; `hd-ev-gate`
  added to update_failed and deep_link_held.
- CSS port of `engine-runtime.css` with documented exceptions (scroll nest,
  status selector, attention nav (button appearance reset only), `.hd-ev-tip[hidden]{display:none}`
  so hd-bundle `.hd-tooltip{display:inline-flex}` cannot override UA hidden).

## Task store gate (2026-11-29)

- Design `09fd1d6` `app-states/store-unusable` (+ twin); Mac evidence
  `143a8cb4`. Owner decisions the same day: "Yes, follow the Mac" (store gate,
  Settings reachable under gates) and, after plan review, "Yes, both" — ship the
  store gate and Settings under the store gate now; Settings under a runtime
  gate waits for the provisional HarflowDesign drawing `1b40c25` ("Settings
  over a runtime gate") and owner approval.
- **Precedence:** any non-ready runtime load (loading, unavailable, every gate
  state including listing pending/failed, updating, update_failed,
  deep_link_held, contract_refused, capability_missing) → no store gate, no
  attention link, store not read. Ready → store gate from the retained refusal.
  Recorded deviation from the Mac: the Mac checks the store before the contract
  gate because its store state is passive; the Web reads the store only when
  the runtime is ready.
- **Stricter-order consequence:** a broken store that makes the first work
  listing fail shows "listing failed", not the store gate (owner declined a
  store read when the first listing fails).
- **Sticky gate:** while the gate shows, `inspecting` and `inspect_failed` keep
  it with the last refusal (TaskStoreSession `retainedRefusal`); it clears only
  on `compatible`, `missing`, or `unknown`. Recorded deviation from the Mac
  (whose classify drops the gate while inspecting / after a failed inspection);
  otherwise Inspect would briefly release the gate and start route surfaces.
- **Settings over the store gate:** gate button, attention button, footer
  Settings and rail Settings open Settings → General (or leave the section for
  gear/rail) without changing the underlying route. While the overlay is open,
  nav / footer / rail drop `aria-disabled` and a click closes the overlay
  without opening the destination; Settings is `aria-current`. Closing focuses
  the gate title. Under the store gate without the overlay, footer and rail
  Settings stay enabled; other nav stays disabled. No rail attention item.
  Connection dot hidden whenever any gate shows, including the store gate.
- **Runtime-gate Settings:** approved at Design `461e10c` (drawing `1b40c25`);
  see "Settings over a runtime gate (2026-12-13)".
- **Non-reentrant reconciliation:** one emit loop per session; an emit that
  arrives mid-pass only marks it dirty and the outermost call repeats with fresh
  policy until a pass is clean. TaskStoreSession starts first; held / incoming
  task links are held before work children start and opened once, only when the
  final policy is unblocked. Dispose ends the loop.
- **Derived interrupted state:** `app-states-store-interrupted` is labelled
  derived (undrawn) in its scenario description; title "Recovery was interrupted"
  from the Mac StoreAttention, not a Design specimen.

## Harness runtime gate (2026-11-24)


- Approved Design `be5c743` `harness-runtime/*` states plus loading /
  unavailable session kinds and `harness-runtime-listing-failed` (O4) are
  reachable from `/preview`. The gate replaces the main pane. Initial load is
  `loading` (checking UI); never default to ready. Unknown observation is
  `unavailable`, not ready. Sidebar chrome follows the drawing: setup line for
  checking / install / update / installing / failed / deep-link-held /
  unavailable; nav-only for listing; populated lists for updating and
  update-failed. Collapsed rail hides nav and the Running count in `gate_line`.
  Actions are explicit (Install, Update, Retry setup, Retry loading, Retry) and
  disabled while in flight; never automatic. Gate status is drawn in the main
  pane as selectable text and is not fed through `mainLoadingLabel` /
  `loadingNote`. The gate itself is not a live region (one-live-region rule).
  After an action, focus moves to the gate heading (`tabIndex={-1}`).
- Owner rule: while any gate other than ready shows, nothing reads from or acts
  on the runtime behind it. The only exceptions are the reads the drawings show
  behind the gate: the sidebar's populated Recent work and Running lists on
  updating and update-failed (the installed runtime was kept), and their Needs
  you count — including Retry older recent work there. For every other gate
  (loading, install_required, update_required, installing, failed, listing,
  unavailable), even those wait. Child sessions reconcile on every confirmed
  gate transition: leaving ready stops route-surface children (task +
  messaging, workflows, resources, statistics, harnesses, settings, pending
  launches, workflow run/editor, parallel group); listing + Needs you stop for
  every gate except updating / update-failed; confirmed ready restarts what is
  needed and reopens the current selection through the single opener. Gates
  stop reads, not action outcomes — children that track in-flight actions
  (new-task Start, pending-launch Stop, Needs you / task approvals,
  workflow-execution identity) suspend observations without bumping action
  epochs, so late answers still apply; `dispose()` stays for real presenter
  teardown only. That keeps docs/architecture.md's promise: in-flight launches
  keep applying. Kept ready visuals after dispose/start do not authorize reads
  until observation is confirmed (no kept-ready re-arm).   Transitions announce
  once via the ephemeral StatusRegion (loading silent; every real gate is
  announced, including after ready). Announce text for status and the
  title/body fallback both strip backtick code-span marks so the live region
  never speaks the delimiters. An incoming task link
  (`harflow://task/<id>` or seed `openTaskId`) is retained across every
  non-ready state; newest pending link wins over an older hold and opens once
  ready. Sidebar clicks under a gate are ignored (aria-disabled). deep_link_held
  keeps an explicit held selection without observeTask until ready. Retained
  action failures keep the state's own action only — never inject Retry into
  progress states (installing / updating / checking / listing-pending).
  `retry_listing` treats listing-pending as its own progress so a later failure
  or rejection is retained.
- Listing failure keeps the runtime qualified (`listing` phase `failed`) and
  shows the engine message as status with Retry loading work (accepted
  deviation 2026-11-14 / O4). Preview: `harness-runtime-listing-failed`.
- **Unavailable copy:** no approved drawing; neutral title/body
  (`Runtime unavailable` / retry when ready) with the observation message as
  status and Retry. Recorded here as undesigned wording.
- deep-link-held sets the held task selection under the gate and draws the
  design status line; the app shows no separate deep-link chrome beyond that.
- **Contract gap:** the Web has no runtime-management engine API today
  (`observeRuntimeGate` / `performRuntimeGateAction` are mock-only). Runtime
  install and update are not a ctl operation for the Web; the real deployment
  will need its own decision (self-hosted server + managed runtime, or another
  path). Do not invent engine fields. No "Check for updates" (S4). First run
  is this harness-runtime pane (O2); no qualification step in first run (O3).
  Only task links are held (L2). The runtime is pinned to the app version.

## Centered New task states (2026-11-23)

- Approved amendment / model picker / repository picker routes
  (`new-task/centered-ready` … `centered-repository-invalid`) are reachable
  from `/preview` as `new-task-centered-*` (Design `be78fa4`, decisions
  `9d64bfd` / `f8d7147` / `56b49cb`). Scenarios live in
  `scenarioCatalogCenteredStates.ts`, `scenarioCatalogCenteredModel.ts`, and
  `scenarioCatalogCenteredRepository.ts`.
- Model field is the editable combo of the 2026-11-15 amendment; listing
  fields use `backend-models.v1` names (`state`, `reason`, `source`,
  `truncated`, `dropped_count`, `models[].default`). Copy lives in
  `presentation/modelListingNote.ts`. A typed model is never blocked by the
  listing. `Try again` is drawn for `unavailable` and stays unwired in this
  mock (like Send now).
- `centered-model-unavailable` seeds Codex `source_missing` /
  `harness_cache`. Other unavailable reasons are covered by presentation
  tests, not separate preview scenarios.
- Repository picker uses fixture paths only (no filesystem). Path check runs
  on field commit (blur/Return) and again at Start. Chips use middle
  truncation (`presentation/repositoryPath.ts`). Choose folder… picks the
  last existing fixture path (HarflowWeb).
- Unknown start outcome locks the draft and settings, blocks retry, and
  offers **Review Recent work**, which expands a collapsed sidebar then
  publishes a Recent work UI cue with focus `section`. The Recent work
  section keeps `tabIndex={-1}` permanently so clearing the cue does not
  drop programmatic focus (design navigates to a history fixture; Web has
  no separate history route).
- Prompt grow-to-cap sets `data-prompt-grow` (`one` | `growing` | `capped`)
  from scrollHeight arithmetic; jsdom does not load app CSS, so feature
  tests stub `scrollHeight` when asserting growing/capped.
- **Gap:** Web repository ids remain mock server-repo labels with optional
  fixture `path` for the picker. There is no public ctl repository-path
  contract; existence is fixture-only. Start still sends `repositoryId` only
  — a typed path is never sent as a repository id. Specimen copy “Choices
  are remembered per repository” remains unimplemented (one global selection
  set).
- **Gap:** Listing retry does not re-observe `backend-models.v1` through
  EnginePort in this slice (no dedicated observe method yet). `Try again` is
  drawn disabled until that exists.
- **Gap (design not implemented):** Escape does not return focus to the
  Suggested models button after closing the list; click-outside does not
  close suggestions. Both remain open for a later slice.

## Unresolved questions

- Exact public ctl projection for repositories, workflow definitions,
  resource/slot observation, statistics aggregates, and task transcripts on a
  future server.
- Whether harness fixture labels should track live backend qualification names or
  remain design specimen copy.
- First-load skeletons are approved at `9d19fd7`; adaptive/error browser
  states still need owner-approved specimens before claiming fidelity.
- Pixel-level light/dark captures at 1280×800 for every new loading scenario
  were not archived this slice; unit tests and `/preview` reachability cover
  behaviour. Re-capture under `docs/visual-validation.md` when storing PNGs.
- Whether not-installed Install should remain visible-but-unavailable or wait for
  an approved install flow before appearing in product Web.
- Accepted engine semantics for success rate, median duration, and reported cost
  once a public statistics contract exists.
- Whether a later slice should restore specimen right-pane toggles as unavailable
  chrome or wait for an approved Changes/Artifacts design.
- Settings persistence, behaviour preferences, runtime updates, and task-store
  actions remain out of this slice.
- Changes rows with `not_captured` reasons `patch_failed`,
  `patch_alignment_failed`, `capture_timeout`, and `output_ceiling` had no
  existing designed copy in this repository; Web uses interim
  `No text · patch failed`, `No text · patch alignment failed`,
  `No text · time limit` (aligned with Truncated · time limit), and
  `No text · output ceiling`. These labels need a Design follow-up before
  claiming specimen fidelity.

## Review corrections (2026-12-20)

- Cancel banner: a cancelled task whose observation has a row that is not
  stopped, or whose cascade is incomplete with empty lists, now draws the
  outstanding-work banner. The report section is left out when it has no
  lines, and a cascade-incomplete result with no unconverged tasks shows
  "Cascade: incomplete". Open <task> falls back to the first non-stopped
  observed task other than the cancelled one.
- Orchestrator selected: the canvas no longer shows the run's fallback step as
  selected. The orchestrator card carries no attention cue while the run is
  cancelling, cancelled or completed.
- Workflow editor: a validator answer is kept per workflow, also while the
  editor is closed. A retained draft is checked again when the saved
  definition changed, or when its answer was lost to a disposal. A re-publish
  of the same definition does not check again. The accessible Save name "fix
  the problem first" applies only to an invalid draft.
- Run session: a loading observation keeps the open step, orchestrator, goal
  form and pane choices, as a re-read and a gate suspend do; ready re-checks
  them.
- Artifacts: a failed next-page read keeps the loaded rows and offers reload
  from the first page, reusing the approved artifacts-page-error state. Its
  body text speaks of a cursor that no longer applies, which is not accurate
  for a read that failed; no other copy is drawn.
- Focus: the workflow menus focus the first item on open, rove with arrows,
  and return focus to their trigger on Escape (an outside click leaves focus
  alone); the Builder options popover returns focus on Escape. Editor dialogs
  return focus to their opener, or to More actions when the opener is gone.
  Install, Update and Retry in Settings over a gate move focus to the Settings
  title.
- Accessible explanations: every aria-describedby resolves once. Delete… (off),
  missing references without a node, Move fallback and the orchestrator Send
  reuse the existing explanation text; the missing-reference and Move fallback
  wording is general rather than specific to the reason.
- Wording: Try again on a Needs you question reports the current observation
  and issues no new read.

Open owner questions:

- Should incomplete or unknown cancel coverage alone change the Cancelled
  banner? Today only listed refs, an incomplete cascade or a non-stopped
  observed row do. Two cases may make the "sub-tasks are outstanding" title
  overstate: the only non-stopped row is the cancelled task itself, and a
  settled cancel whose legacy cascade block reports `cascade_incomplete` and
  `history_incomplete` true (HarflowMCP
  `contracts/v1/ctl-task-cancel-intent-recorded-after-settlement.json`).
- Copy: the artifacts page-error body ("The cursor no longer applies…") is
  inaccurate for a failed next-page read; which text should that case draw?
- What does the orchestrator pane show for an open conversation once the run
  is cancelling or settled? The pane locks its composer; the card shows no cue.

## What this does not claim

Production readiness, authentication, real engine compatibility, workflow
execution/editing, slot administration, billing accuracy, follow-up/retry
execution, Linux runtime support, or migration-gate completion.
