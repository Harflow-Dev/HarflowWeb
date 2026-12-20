# Mock scenario instructions

Open the development preview:

```bash
npm run dev
# visit http://localhost:5173/preview
```

Scenario controls live only on `/preview`. The main route (`/`) uses the
populated fixture and shows a single “Mock engine” badge.

| Scenario | What it shows |
| --- | --- |
| Populated | Design-aligned new-task (centered grow-to-cap composer and + task options) ≈ `new-task/centered-empty` + workflows + resources + statistics + mapped running-task fixtures |
| Empty sidebar | Ready composer; empty Running/Recent |
| Context loading | Legacy id for `new-task/loading`. Prefer **New task loading** |
| New task loading | Approved `new-task/loading` skeleton (Design `9d19fd7`). Deferred context and Needs you; greeting and composer frame stay real |
| Sidebar loading | Approved `sidebar/loading` (Design `9d19fd7`). Composer operable; Running/Recent and Needs you count placeholders |
| Task loading | Approved `task/loading` (Design `9d19fd7`) mirroring `task/running-stop`. Deferred task opened before the work listing is read: the title shimmers with the sidebar; opens mapped Slot release row |
| Task loading · title known | Approved `task/loading-known-title` (Design `9709483`, owner 2026-12-17). The listing is read: the top bar shows the title and the loaded sidebar selects the row; status, meta, transcript and Stop are placeholders |
| Workflows loading | Approved `workflows/loading` skeleton (Design `9d19fd7`). Deferred workflows list; opens Workflows |
| Workflow editor loading | Approved `workflow-editor/loading` (Design `9d19fd7`). Deferred editor for Release checklist, opened before the Workflows list is read: the name shimmers |
| Workflow editor loading · name known | Approved `workflow-editor/loading-known-title` (Design `6af0eaa`, owner 2026-12-17). Opened from its Workflows row: the top bar shows Release checklist; meta, graph, standalone nodes and inspector are placeholders |
| Workflow run loading | Approved `workflow-run/loading` (Design `9d19fd7`) mirroring on-demand. Deferred Nightly execution; the name is unread, so it shimmers |
| Workflow run loading · name known | Approved `workflow-run/loading-known-title` (Design `6af0eaa`, owner 2026-12-17). The deferred run publishes its workflow name: the top bar shows Nightly dependency audit; the node pane title stays a placeholder |
| Workflow run loading · Parallel | Approved `workflow-run/loading-parallel` (Design `9d19fd7`). Same deferred run with Parallel preference |
| Workflow run loading · Parallel · name known | Approved `workflow-run/loading-parallel-known-title` (Design `6af0eaa`, owner 2026-12-17). As above on Parallel; badge, meta and lanes are placeholders |
| Parallel group loading · title known | Approved `parallel-group/loading-known-title` (Design `9709483`, owner 2026-12-17; replaces the retired `parallel-group/loading`). Deferred Review preload bridge group; the group name shows in the top bar |
| Parallel group loading · two lanes · title known | Approved `parallel-group/loading-two-known-title` (Design `9709483`, owner 2026-12-17; replaces the retired `parallel-group/loading-two`). Deferred group with unknown member count (`memberCount: null`); the group name and two skeleton frames |
| Parallel group · lanes titled | Approved `parallel-group/lanes-titled` (Design `2153ab1`). Task titles; Harness · model captions |
| Parallel group · lane menu open | Approved `parallel-group/lane-menu-open`. Open task only |
| Parallel group · prompt shown | Approved `parallel-group/prompt-shown`. View prompt pressed |
| Parallel group · Cancel all confirm | Approved `parallel-group/cancel-all-confirm`. Dialog open; confirm unavailable |
| Parallel group · settled | Approved `parallel-group/lanes-settled`. Badge “3 done”; no Cancel all |
| Parallel group · lane failed | Approved `parallel-group/lane-failed` |
| Parallel group · lane cancelled | Approved `parallel-group/lane-cancelled` |
| Parallel group · lane taken over | Approved `parallel-group/lane-taken-over` |
| Parallel group · activity unavailable | Approved `parallel-group/lane-activity-unavailable` |
| Parallel group · history boundary | Approved `parallel-group/lane-history-boundary` (Design `4ff7d83`) |
| Parallel group · Messages queued | Approved `parallel-group/lane-messages-queued` (Design `2153ab1`) |
| Parallel group · Message delivering | Approved `parallel-group/lane-message-delivering` (Design `2153ab1`) |
| Parallel group · Message uncertain | Approved `parallel-group/lane-message-uncertain` (Design `2153ab1`) |
| Parallel group · Message cancelled | Approved `parallel-group/lane-message-cancelled` (Design `2153ab1`); outcome seeded |
| Parallel group · empty | Approved `parallel-group/group-empty` |
| Parallel group · two lanes | Approved `parallel-group/two-lanes` |
| Parallel group · lanes titled · minimum | Approved `lanes-titled-minimum` at 1000×620 |
| Parallel group · lane menu · minimum | Approved `lane-menu-open-minimum` |
| Parallel group · prompt · minimum | Approved `prompt-shown-minimum` |
| Parallel group · Cancel confirm · minimum | Approved `cancel-all-confirm-minimum` |
| Parallel group · settled · minimum | Approved `lanes-settled-minimum` |
| Parallel group · cancelled · minimum | Approved `lane-cancelled-minimum` |
| Parallel group · failed · minimum | Approved `lane-failed-minimum` |
| Parallel group · empty · minimum | Approved `group-empty-minimum` |
| Pending launches · Inventory | Approved `task/pending-inventory` (Design `83d820f`). Capability on; opens inventory |
| Pending launches · Loading | Approved `task/pending-loading`. Deferred inventory; disabled Check again under the skeleton. Sidebar history is not skeletonized (see review notes) |
| Pending launches · Empty | Approved `task/pending-empty` |
| Pending launches · Failed | Approved `task/pending-failed` |
| Pending launches · Incomplete | Approved `task/pending-incomplete`. Entries kept + coverage warning |
| Pending launches · Waiting | Approved `task/pending-waiting` |
| Pending launches · Preparing | Approved `task/pending-preparing` |
| Pending launches · Preparing handshake | Approved `task/pending-preparing-handshake`. No Stop control; heading and lead explain |
| Pending launches · Granted | Approved `task/pending-granted` |
| Pending launches · Not started | Approved `task/pending-not-started` |
| Pending launches · Unavailable | Approved `task/pending-unavailable`. Neutral title; only Selected ID |
| Pending launches · Missing | Approved `task/pending-missing`. Neutral title; only Selected ID |
| Pending launches · Recorded | Approved `task/pending-recorded`. Neutral title; only Selected ID; Check task status unavailable |
| Pending launches · Handoff failed | Approved `task/pending-handoff-failed`. Neutral title; only Selected ID |
| Pending launches · Stop confirm | Approved `task/pending-stop-confirm`. Sheet open; Request Stop unavailable |
| Pending launches · Stop requested | Approved `task/pending-stop-requested`. Waiting status plus seeded `pendingLaunchStopOutcome: 'requested'` |
| Pending launches · Stop uncertain | Approved `task/pending-stop-uncertain`. Waiting status plus seeded `pendingLaunchStopOutcome: 'uncertain'` |
| Pending launches · Stop refused | Approved `task/pending-stop-refused`. Waiting status plus seeded `pendingLaunchStopOutcome: 'refused'` |
| Pending launches · Waiting · 1000×620 | Approved `task/pending-waiting-minimum` |
| Pending launches · Stop confirm · 1000×620 | Approved `task/pending-stop-confirm-minimum` |
| Pending launches · Stop requested · 1000×620 | Approved `task/pending-stop-requested-minimum`. Seeded stop outcome `requested` |
| Resources loading | Approved `resources/loading` (Design `9d19fd7`). Deferred resources; opens Resources |
| Statistics loading | Approved `statistics/loading` (Design `9d19fd7`). Deferred statistics; opens Statistics |
| Settings loading · General | Approved `settings/loading-general` (Design `9d19fd7`). Deferred settings-general observation; opens Settings · General |
| Settings loading · Harnesses | Approved `settings/loading-harnesses` (Design `9d19fd7`). Deferred harnesses; opens Settings · Harnesses |
| Settings loading · MCP approvals | Approved `settings/loading-mcp-approvals` (Design `9d19fd7`). Deferred harnesses with Claude Code's MCP approvals seeded expanded (`settingsExpandedHarnessId`) |
| Context unavailable | Proposal status (not design-approved) |
| Partial sidebar | Incomplete coverage note (proposal) |
| Submit accepted | Outcome ≈ `ctl-launch-run-accepted` |
| Submit refused | Outcome ≈ `ctl-launch-run-refused`; draft kept |
| Submit unknown | Outcome ≈ `ctl-launch-run-unknown`; draft kept; Start and selections locked; no second launch; Review Recent work focuses the sidebar Recent work section |
| Stale response | Holds start; remount/dispose, then “Resolve held start” — late accept ignored |
| Composer loading | Design `new-task/centered-loading` — observation `qualification: checking` |
| Composer unqualified | Design `new-task/centered-unqualified` — `qualification: unqualified` |
| Composer invalid | Design `new-task/centered-invalid` — turns `0`, Task options open |
| Composer starting | Design `new-task/centered-starting-plain` (76ad937) — no visible status row; Start named Starting task; StatusRegion announces Starting task…; Resolve held start |
| Task Changes loading | Design `task/changes-loading` (M05) — deferred Changes on `task-changes-loading`; pane open |
| Task Events loading | Design `task/events-loading` (M05) — deferred Events read; M05 Events tab open |
| Composer refused | Design `new-task/centered-refused` — refuse code+reason; draft kept |
| Composer options closed | Design `new-task/centered-options-closed` — effort high, options collapsed |
| Composer harness open | Design `new-task/centered-harness-open` — Unavailable harness selected+disabled; Model combo Default-only (listing `not_read`); hint in menu |
| New task centered ready | Approved `new-task/centered-ready` (Design `be78fa4` / `9d64bfd`). Draft entered; Start enabled |
| New task centered growing | Approved `new-task/centered-growing` (Design `be78fa4` / `9d64bfd`). Longer draft; prompt grows |
| New task centered capped | Approved `new-task/centered-capped` (Design `be78fa4` / `9d64bfd`). Cap draft; prompt scrolls internally |
| New task centered unknown | Approved `new-task/centered-unknown` (Design `be78fa4` / `9d64bfd`). Unknown outcome locks draft; Review Recent work offered |
| New task centered options | Approved `new-task/centered-options` (Design `be78fa4` / `9d64bfd`). Task options open |
| New task centered model loading | Approved `new-task/centered-model-loading` (Design `be78fa4` / `f8d7147`). Claude listing in flight; Start with Default |
| New task centered model unavailable | Approved `new-task/centered-model-unavailable` (Design `be78fa4` / `f8d7147`). Codex `source_missing`. Other unavailable reasons covered by presentation tests |
| New task centered model not installed | Approved `new-task/centered-model-not-installed` (Design `be78fa4` / `f8d7147`). Antigravity PATH note |
| New task centered model truncated | Approved `new-task/centered-model-truncated` (Design `be78fa4` / `f8d7147`). Opencode 400 rows; suggestions open; dropped rows in note |
| New task centered model empty | Approved `new-task/centered-model-empty` (Design `be78fa4` / `f8d7147`). Codex available with no rows |
| New task centered model default | Approved `new-task/centered-model-default` (Design `be78fa4` / `f8d7147`). Cursor Auto tagged default |
| New task centered repository empty | Approved `new-task/centered-repository-empty` (Design `be78fa4` / `56b49cb`). No recents; Choose repository |
| New task centered repository recents | Approved `new-task/centered-repository-recents` (Design `be78fa4` / `56b49cb`). Five recent chips |
| New task centered repository hover | Approved `new-task/centered-repository-hover` (Design `be78fa4` / `56b49cb`). Tooltip on a long chip |
| New task centered repository focus | Approved `new-task/centered-repository-focus` (Design `be78fa4` / `56b49cb`). Focus ring on HarflowDesign chip |
| New task centered repository invalid | Approved `new-task/centered-repository-invalid` (Design `be78fa4` / `56b49cb`). Missing folder after commit |
| Sidebar collapsed | Design `sidebar/centered-collapsed` |
| Sidebar minimum | Design `sidebar/centered-minimum` — preview frame 1000×620 |
| Sidebar history empty | Approved `sidebar/history-empty` (Design `70d94ef`). No running work (count 0); no recent rows; empty notes; new-task main |
| Sidebar history older | Approved `sidebar/history-older` (Design `70d94ef`). Loaded rows kept; Loading older work…; task/done for retry-budget; New task inactive |
| Sidebar history error | Approved `sidebar/history-error` (Design `70d94ef`). Loaded rows kept; Retry older work; task/done for retry-budget; New task inactive |
| Sidebar history reconnecting | Approved `sidebar/history-reconnecting` (Design `70d94ef`). Loaded rows kept; reconnect note; task/done; New task inactive |
| Sidebar history retained | Approved `sidebar/history-retained` (Design `70d94ef`). Retained page is events-reader only; retry-budget stays selected off-page; task/done; New task inactive |
| Needs you · minimum | Design `needs-you/waiting-minimum` — 1000×620 frame; opens Needs you |
| Parallel group · minimum | Design `parallel-group/lanes-minimum` — Review preload bridge; meta drops to a focusable dot |
| Workflow run Parallel · minimum | Design `workflow-run/parallel-minimum` — Nightly Parallel at 1000×620 |
| Workflow editor · minimum | Design `workflow-editor/node-selected-minimum` — Release checklist; inspector 288 |
| Workflow editor orchestrator · minimum | Design `workflow-editor/orchestrator-minimum` — orchestrator selected after ready |
| Needs you loading · minimum | Design `needs-you/loading-minimum` — deferred Needs you at 1000×620 |
| Parallel group loading · title known · minimum | Design `parallel-group/loading-known-title-minimum` (owner 2026-12-17; replaces the retired `parallel-group/loading-minimum`) — deferred group; the group name shows; no focusable meta |
| Workflow run loading Parallel · minimum | Design `workflow-run/loading-parallel-minimum` — deferred Parallel at 1000×620 |
| Workflow editor loading · minimum | Design `workflow-editor/loading-minimum` — deferred editor at 1000×620, opened before the Workflows list is read |
| Workflow editor loading · name known · minimum | Design `workflow-editor/loading-known-title-minimum` (`6af0eaa`, owner 2026-12-17) — Release checklist in the top bar at 1000×620 |
| Workflow run loading Parallel · name known · minimum | Design `workflow-run/loading-parallel-known-title-minimum` (`6af0eaa`, owner 2026-12-17) — Nightly dependency audit in the top bar; Parallel skeleton at 1000×620 |
| Workflows list | Approved `workflows/list` definition rows |
| Workflows empty | Approved `workflows/empty` specimen |
| Resources slots | Approved `resources/slots` harness cards + waiting list |
| Resources not enabled | Approved `resources/not-enabled` (Design `be78fa4`). Opens Resources |
| Resources unsupported | Approved `resources/unsupported` (Design `be78fa4`). Names `phase-slots.v1`; opens Resources |
| Resources unavailable | Approved `resources/unavailable` (Design `be78fa4`). Retry; opens Resources |
| Resources unavailable · permission | Approved `resources/unavailable-permission` (Design `be78fa4`). Engine message; opens Resources |
| Resources empty | Approved `resources/empty` (Design `be78fa4`). Opens Resources |
| Resources stale | Approved `resources/stale` (Design `be78fa4`). Last observations + Retry; opens Resources |
| Resources over capacity | Approved `resources/over-capacity` (Design `be78fa4`). `used > capacity` on Codex; opens Resources |
| Statistics overview | Approved `statistics/overview` ranges (7 days + 30 days only; 30 days default). Design `be78fa4` retired `statistics/all-time` → overview |
| Statistics empty | Approved `statistics/empty` (Design `be78fa4`). Opens Statistics |
| Statistics error | Approved `statistics/error` (Design `be78fa4`). Retry; opens Statistics |
| Statistics stale | Approved `statistics/stale` (Design `be78fa4`). Last snapshot + Retry refresh; opens Statistics |
| Statistics partial accounting | Approved `statistics/partial-accounting` (Design `be5c743` / owner 2026-11-23). Partial cost sum `$157.20` from 148 of 284; harness partials; Unavailable only where nobody reported; opens Statistics |
| Statistics unsupported | Approved `statistics/unsupported` (Design `be78fa4`). Opens Statistics |
| Task running | Approved `task/running-stop` (M05). Legacy id — same seed as **Task · running stop** |
| Task failed | Approved `task/failed-continue` (M05). Legacy id — same seed as **Task · failed continue** |
| Task done | Opens the retry-budget task (`task-retry-budget-done`) with its summary and the read-only Changes pane open. Same single-file Changes document as **Task · Changes · one repository** |
| Task · stop requested | Approved `task/stop-requested` (M05 `6e31cd7`). Stop-requested chrome after seed |
| Task · cancelled | Approved `task/cancelled` (M05) |
| Task · timed out | Approved `task/timed-out` (M05) |
| Task · settling | Approved `task/settling` (M05) |
| Task · unknown failed | Approved `task/unknown-failed` (M05) |
| Task · unknown done | Approved `task/unknown-done` (M05) |
| Task · owner lost | Approved `task/owner-lost` (M05) |
| Task · unverified | Approved `task/unverified` (M05) |
| Task · launch unknown | Approved `task/launch-unknown` (M05). `continue-unknown` chrome after seed |
| Task · status unavailable | Approved `task/status-unavailable` (M05) |
| Task · pending | Approved `task/pending` (M05). Waiting-for-resources card; Open resource slots unavailable |
| Task · taken over | Approved `task/taken-over` (M05) |
| Task · continue starting | Approved `task/continue-starting` (M05). `continue-starting` chrome after seed |
| Task · continue started | Approved `task/continue-started` (M05). `continue-started` chrome after seed; two turns in the meta line |
| Task · running stop | Approved `task/running-stop` (M05). Alias scenario of **Task running** |
| Task · failed continue | Approved `task/failed-continue` (M05). Alias scenario of **Task failed** |
| Task · overflow running | Approved `task/overflow-running` (M05 G-OVERFLOW). More menu open |
| Task · overflow settled | Approved `task/overflow-settled` (M05). Menu open; Changes pane with single-file fixture |
| Task · overflow sub-task | Approved `task/overflow-subtask` (M05). Parent lineage and provenance line |
| Task · stop dialog | Approved `task/stop-dialog` (M05). Stop confirmation open |
| Task · stop dialog earlier turns | Approved `task/stop-dialog-earlier-turns` (M05). Client-derived won't-be-stopped list |
| Task · takeover dialog | Approved `task/takeover-dialog` (M05). Takeover confirmation open |
| Task · Changes · one repository | Approved `task/changes-single` (M05 G-DIFF). Pane open on the dedicated single-file fixture |
| Task · Changes · 8 repositories | Approved `task/changes-multi` (M05). First repository expanded |
| Task · Changes · limited repositories | Approved `task/changes-multi-limited` (M05). Tab count omitted |
| Task · Changes · same path | Approved `task/changes-same-path` (M05). Working-tree `queue.py` selected; two rows |
| Task · Changes · row states | Approved `task/changes-row-states` (M05) |
| Task · Changes · incomplete | Approved `task/changes-incomplete` (M05) |
| Task · Changes · not captured | Approved `task/changes-not-captured` (M05). Task-level reasons list with `capture.state` available |
| Task · Changes · conflicts unknown | Approved `task/changes-unmerged` (M05) |
| Task · Changes · running | Approved `task/changes-running` (M05). Running task; capture pending |
| Task · Changes · zero rows | Approved `task/changes-zero` (M05). Complete-capture caption |
| Task · Changes · no repository | Approved `task/changes-no-repository` (M05) |
| Task · Changes · reading one diff | Approved `task/changes-text` (M05). Loading, chunk, and refusal panels |
| Task · Changes · unavailable | Approved `task/changes-error` (M05) |
| Task · Changes · which turn | Approved `task/changes-turns` (M05). Turn picker on the current member |
| Task · Events · facts and records | Approved `task/events-populated` (M05). Notices 2, turns 3; pane open on Events |
| Task · Events · paged | Approved `task/events-page` (M05). Load earlier adds a bounded page |
| Task · Events · page error | Approved `task/events-page-error` (M05). Transient older-page failure; loaded records stay, Retry history read re-reads the same page |
| Task · Events · not started | Approved `task/events-not-started` (M05). Pending launch note on every tab |
| Task · Events · loading | Approved `task/events-loading` (M05). Deferred Events observation |
| Task · Events · empty | Approved `task/events-empty` (M05). Empty window does not qualify totals |
| Task · Events · unavailable | Approved `task/events-error` (M05). History unavailable is not task failure |
| Task · Running · pane closed | Approved `task/pane-running-closed` (M05 G-ADAPTIVE). Pane closed by default |
| Task · Running · pane opened | Approved `task/pane-running-open` (M05). First open lands on Events |
| Task · Failed · pane closed | Approved `task/pane-failed-closed` (M05). Pane closed by default |
| Task · Pane beside transcript | Approved `task/pane-split` (M05). Split at 1280×800 detail width |
| Task · Pane over transcript | Approved `task/pane-overlay` (M05). Overlay at 1000×620 (`seed.frame: 'minimum'`) |
| Task · Loading with pane | Approved `task/loading-pane` (M05). Loading skeleton plus pane; real tab names; opened before the listing is read, so the title shimmers |
| Task · Loading with pane · title known | Approved `task/loading-pane-known-title` (Design `9709483`, owner 2026-12-17). As Task loading · title known plus the pane; real tab names |
| Task · Top bar · chips | Approved `task/topbar-facts` (M05). Access / notices / continuity open Events facts |
| Task · Top bar · resource | Approved `task/topbar-resource` (M05). Held resource card above the transcript |
| Task · Top bar · 1000 × 620 | Approved `task/topbar-minimum` (M05). Meta drops; chip labels compact |
| Transcript observed | Design `task/transcript-observed` (Design 854caae) |
| Transcript loading | Design `task/transcript-loading` |
| Transcript partial | Design `task/transcript-partial` |
| Transcript unavailable | Design `task/transcript-unavailable` |
| Transcript integrity failed | Design `task/transcript-integrity-failed` |
| Transcript reconnecting | Design `task/transcript-reconnecting` |
| Transcript capacity | Design `task/transcript-capacity` |
| Transcript sources | Design `task/transcript-sources` — tool disclosure in the transcript; unsupported stub only in Events |
| Transcript · Events | Any of the eight with `/events` (hash `#task/transcript-*/events` or scenario id `transcript-*/events`) opens Events at load. Pinned transcript completed states omit Summary; `task/done` keeps its fixture summary. |
| Task · Running tasks (all) | Owner decision 2026-11-19 / Design `9cfcc3f`: once messaging.v1 is ready and supported, a running task shows enabled-looking (still unwired) Send now only when the trimmed draft has text; empty drafts keep the icon-only Stop trailing slot. Older running drawings that omit Send now remain accepted differences. `message-unsupported` still locks the composer |
| Task · Messages queued | Approved `task/message-queued` (Design `7de89a4`). Two Queued bubbles with Cancel; Send now only when the draft has text (Design `9cfcc3f`) |
| Task · Message delivering | Approved `task/message-delivering` (Design `7de89a4`). Queued caption, no Cancel; delivery outcome |
| Task · Message delivered | Approved `task/message-delivered` (Design `7de89a4`). No bubble; Message delivered outcome |
| Task · Message cancelled | Approved `task/message-cancelled` (Design `7de89a4`). Remaining queued bubble; cancelled outcome |
| Task · Send now refused | Approved `task/message-send-now-refused` (Design `7de89a4`). Refusal note; Cancel stays |
| Task · Delivery uncertain | Approved `task/message-uncertain` (Design `7de89a4`). Uncertain caption above live activity; no Cancel |
| Task · Messages unavailable | Approved `task/message-unsupported` (Design `7de89a4`). Locked composer; no Send now, hint, or placeholder |
| Task · Queued on a finished task | Approved `task/message-queued-settled` (Design `7de89a4`). Failed task; queued bubbles; standard composer |
| Needs you empty | Approved `needs-you/empty` specimen. Populated scenarios use `needs-you/waiting` |
| Needs you loading | Approved `needs-you/loading` main-pane skeleton (Design `9d19fd7`). Deferred Needs you read; populated context keeps live Running/Recent. Open Needs you in the preview after selecting the scenario. Full sidebar `SB` remains out of scope; use **Needs you loading · minimum** for the 1000×620 companion |
| Runtime · Checking | Approved `harness-runtime/checking` (Design `be5c743`). Sidebar gate line; no action |
| Runtime · Install required | Approved `harness-runtime/install-required` (Design `be5c743`). Install runtime |
| Runtime · Update required | Approved `harness-runtime/update-required` (Design `be5c743`). Installed 0.0.7 · required 0.0.8; Update runtime |
| Runtime · Installing | Approved `harness-runtime/installing` (Design `be5c743`). Installation in progress |
| Runtime · Failed | Approved `harness-runtime/failed` (Design `be5c743`). Retained failure; Retry setup |
| Runtime · Listing | Approved `harness-runtime/listing` (Design `be5c743`). Qualified; first list pending; nav kept, lists hidden |
| Runtime · Listing failed | First listing failure after ready (owner decision O4; 2026-11-14 accepted deviation). Selectable engine message; Retry loading work |
| Runtime · Updating | Approved `harness-runtime/updating` (Design `be5c743`). Populated sidebar; Update in progress |
| Runtime · Update failed | Approved `harness-runtime/update-failed` (Design `be5c743`). Installed runtime kept; populated sidebar; Retry setup |
| Runtime · Task link held | Approved `harness-runtime/deep-link-held` (Design `be5c743`). Install gate with held-task status; selection under the gate |

Needs you approval scenarios (`needs-you/approval-*`, Design `56b49cb`) live in
`src/adapters/mock/scenarioCatalogNeedsYouApprovals.ts`:

| Scenario id | Design route | Notes |
| --- | --- | --- |
| `needs-you-approval-stale` | `needs-you/approval-stale` | Seeded `not_current` on the command card; Refresh returns owner revision 2; waiting 3 |
| `needs-you-approval-expired` | `needs-you/approval-expired` | Expired unanswered ledger facts (`decision` null); waiting 2 (drawing keeps 3) |
| `needs-you-answered-elsewhere` | `needs-you/answered-elsewhere` | Seeded `already_answered` with `answered_by: caller`; waiting 2 (drawing keeps 3) |
| `needs-you-checkpoint-stale` | `needs-you/checkpoint-stale` | Seeded `attention_checkpoint_stale` on the publish card; Refresh returns a new token; waiting 3 |

Needs you workflow question scenarios (`needs-you/workflow-question*`, Design
`461e10c`, approved 2026-11-17) live in
`src/adapters/mock/scenarioCatalogNeedsYouQuestions.ts`; each has a `-minimum`
twin in the 1000 × 620 frame:

| Scenario id | Design route | Notes |
| --- | --- | --- |
| `needs-you-workflow-question` | `needs-you/workflow-question` | Free-text answer; draft is local; Send answer unavailable; waiting 3 |
| `needs-you-workflow-question-offered` | `needs-you/workflow-question-offered` | Usage-limit question; only `retry` and `switch`, both unavailable |
| `needs-you-workflow-question-answered` | `needs-you/workflow-question-answered` | Caller receipt with "Use staging" and the seeded saved draft; waiting 2 (drawing keeps 3) |
| `needs-you-workflow-question-unavailable` | `needs-you/workflow-question-unavailable` | Last known question; seeded draft and controls disabled; Try again reports the current observation |

Settings harness, qualification, MCP approval and notification scenarios
(Design `e2bfeba`, approved 2026-11-23) live in
`src/adapters/mock/scenarioCatalogSettingsHarnessStates.ts`:

| Scenario id | Design route | Notes |
| --- | --- | --- |
| `settings-harnesses-registration-failed` | `settings/harnesses-registration-failed` | Codex row: error, `setup_error`, note, Retry |
| `settings-harnesses-empty` | `settings/harnesses-empty` | No rows; qualification lines stay |
| `settings-harnesses-setup-refused` | `settings/harnesses-setup-refused` | Refusal, `incompatible_runtime`, Retry; no rows or server line |
| `settings-harnesses-remove-confirm` | `settings/harnesses-remove-confirm` | Modal; Cancel closes, Remove unavailable |
| `settings-qualification-mixed` | `settings/qualification-mixed` | Ready, failed with features, qualifying with note |
| `settings-qualification-not-checked` | `settings/qualification-not-checked` | Three cards with Check harness |
| `settings-qualification-cancelled` | `settings/qualification-cancelled` | Cancelled, binary changed, failed at runtime |
| `settings-qualification-unsupported` | `settings/qualification-unsupported` | Three cards, no action |
| `settings-qualification-discovery-failed` | `settings/qualification-discovery-failed` | One discovery card, no plain lines |
| `settings-mcp-approvals-empty` | `settings/mcp-approvals-empty` | "No global approvals yet." |
| `settings-mcp-approvals-add-confirm` | `settings/mcp-approvals-add-confirm` | Typed `github/*` and the modal |
| `settings-mcp-approvals-remove-confirm` | `settings/mcp-approvals-remove-confirm` | Modal for `linear/get_issue` |
| `settings-mcp-approvals-write-refused` | `settings/mcp-approvals-write-refused` | Refusal with `allowlist_error` |
| `settings-mcp-approvals-vibe` | `settings/mcp-approvals-vibe` | Exact names only; Vibe hint and placeholder |
| `settings-mcp-approvals-unsupported` | `settings/mcp-approvals-unsupported` | Cursor row; read-only panel |
| `settings-mcp-approvals-read-failed` | `settings/mcp-approvals-read-failed` | Failed read line; no path or detail |
| `settings-mcp-approvals-capability-missing` | `settings/mcp-approvals-capability-missing` | One sentence; mock only until `mcp-allowlist.v1` |
| `settings-mcp-approvals-human-only` | `settings/mcp-approvals-human-only` | Refusal with `human_only` |
| `settings-notifications-not-requested` | `settings/notifications-not-requested` | Permission row in Behaviour |
| `settings-notifications-denied` | `settings/notifications-denied` | Open system settings unavailable |
| `settings-notifications-allowed` | `settings/notifications-allowed` |  |
| `settings-notifications-unavailable` | `settings/notifications-unavailable` | Runtime cannot send notifications |

Workflow editing part 1, validate and save (Design `e2bfeba`, approved
2026-11-15 and 2026-11-17), live in
`src/adapters/mock/scenarioCatalogWorkflowEditing.ts`. Every scenario opens
Release checklist; validator answers and saved-version facts are mock facts:

| Scenario id | Design route | Notes |
| --- | --- | --- |
| `workflow-editor-checking` | `workflow-editor/checking` | Turn limit edited; the validator never answers; Save and Run off |
| `workflow-editor-invalid` | `workflow-editor/invalid` | Validator problem in the status row; Save off |
| `workflow-editor-validate-unavailable` | `workflow-editor/validate-unavailable` | No validator answer |
| `workflow-editor-name-required` | `workflow-editor/name-required` | Drawn with the approved name field (2026-11-17) |
| `workflow-editor-missing-child` | `workflow-editor/missing-child` | Two Run workflow nodes point to an unavailable workflow |
| `workflow-editor-missing-child-paths` | `workflow-editor/missing-child-paths` | Review missing workflows menu open |
| `workflow-editor-missing-child-replace` | `workflow-editor/missing-child-replace` | Replace all confirmation; Replace all unavailable |
| `workflow-editor-conflict` | `workflow-editor/conflict` | Saved workflow changed; Save copy and reload unavailable |
| `workflow-editor-conflict-unreadable` | `workflow-editor/conflict-unreadable` | Saved workflow could not be read |
| `workflow-editor-save-failed` | `workflow-editor/save-failed` | Seeded refused save; the draft stays |
| `workflow-editor-load-failed` | `workflow-editor/load-failed` | Retry reads again (the mock fails again) |
| `workflow-editor-discard-confirm` | `workflow-editor/discard-confirm` | Discard returns to Revision 7 |
| `workflow-editor-name-entry-empty` | `workflow-editor/name-entry-empty` | New unsaved workflow; Save off |
| `workflow-editor-name-entry-empty-minimum` | `workflow-editor/name-entry-empty-minimum` | Same at 1000×620 |
| `workflow-editor-name-entry-focused` | `workflow-editor/name-entry-focused` | New unsaved workflow; Save off |
| `workflow-editor-name-entry-focused-minimum` | `workflow-editor/name-entry-focused-minimum` | Same at 1000×620 |
| `workflow-editor-name-entry-named` | `workflow-editor/name-entry-named` | New unsaved workflow; Save off |
| `workflow-editor-name-entry-named-minimum` | `workflow-editor/name-entry-named-minimum` | Same at 1000×620 |
| `workflow-editor-name-entry-long` | `workflow-editor/name-entry-long` | New unsaved workflow; Save off |
| `workflow-editor-name-entry-long-minimum` | `workflow-editor/name-entry-long-minimum` | Same at 1000×620 |

Workflow editing part 2, More actions, delete and Edit with agent (Design
`e2bfeba`, gap states approved 2026-11-15; `workflow-editor/edit-with-agent`
approved in the screen registry), live in the same catalog. Builder runs and
the delete failure are seeded outcomes; nothing on web deletes a workflow or
starts the builder:

| Scenario id | Design route | Notes |
| --- | --- | --- |
| `workflow-editor-edit-with-agent` | `workflow-editor/edit-with-agent` | Proposal on the canvas; Apply proposal unavailable |
| `workflow-editor-agent-request` | `workflow-editor/agent-request` | Request sheet filled in; Propose changes unavailable |
| `workflow-editor-agent-starting` | `workflow-editor/agent-starting` | Composer locked; current workflow on the canvas |
| `workflow-editor-agent-working` | `workflow-editor/agent-working` | Pause and Cancel run unavailable |
| `workflow-editor-agent-failed` | `workflow-editor/agent-failed` | Seeded failure reason; no Apply |
| `workflow-editor-agent-cancelled` | `workflow-editor/agent-cancelled` | Composer locked; no Apply |
| `workflow-editor-agent-canvas-changed` | `workflow-editor/agent-canvas-changed` | Warning that the canvas changed after the request |
| `workflow-editor-more-actions` | `workflow-editor/more-actions` | Generate with agent unavailable; Delete… opens the confirmation |
| `workflow-editor-more-actions-unsaved` | `workflow-editor/more-actions-unsaved` | Never-saved workflow; Delete… unavailable |
| `workflow-editor-delete-confirm` | `workflow-editor/delete-confirm` | Unsaved changes line; Delete unavailable |
| `workflow-editor-delete-confirm-saved` | `workflow-editor/delete-confirm-saved` | No unsaved changes line |
| `workflow-editor-delete-failed` | `workflow-editor/delete-failed` | Seeded refused delete; the workflow stays open |

Workflow editing part 3, New workflow menu and Generate (Design `e2bfeba`,
gap states approved 2026-11-15), live in
`src/adapters/mock/scenarioCatalogWorkflowGenerate.ts`. Builder agents, the
refusal, the interrupted request and every builder run are seeded; nothing on
web creates a workflow or starts the builder:

| Scenario id | Design route | Notes |
| --- | --- | --- |
| `workflows-new-menu` | `workflows/new-menu` | Blank workflow unavailable; Generate with agent… opens the Generate page |
| `workflows-generate` | `workflows/generate` | Name and description editable; Generate and the repository unavailable |
| `workflows-generate-refused` | `workflows/generate-refused` | Seeded refusal under the form |
| `workflows-generate-uncertain` | `workflows/generate-uncertain` | Warning that an earlier request may have started a run |
| `workflows-generate-builder-options` | `workflows/generate-builder-options` | Builder options popover; turn limit and switches editable, harness choices unavailable |
| `workflow-editor-generate-starting` | `workflow-editor/generate-starting` | Canvas waits for the draft; composer locked |
| `workflow-editor-generate-working` | `workflow-editor/generate-working` | Pause and Cancel run unavailable |
| `workflow-editor-generate-ready` | `workflow-editor/generate-ready` | Saved draft on the canvas; Open generated draft unavailable |
| `workflow-editor-generate-failed` | `workflow-editor/generate-failed` | Composer open; Send unavailable |

Task contract-closure scenarios (Design `e2bfeba`, approved 2026-11-29) live in
`src/adapters/mock/scenarioCatalogTaskClosure.ts` and
`src/adapters/mock/scenarioCatalogTaskArtifacts.ts`:

| Scenario id | Design route | Notes |
| --- | --- | --- |
| `task-cancelled-partial` | `task/cancelled-partial` | Full cascade report; coverage incomplete, truncated |
| `task-cancelled-partial-complete` | `task/cancelled-partial-complete` | Phase writes only; coverage complete |
| `task-cancelled-partial-unknown` | `task/cancelled-partial-unknown` | Coverage unknown; no observation rows |
| `task-continue-refused` | `task/continue-refused` | Refusal alone (2026-11-07 approval) |
| `task-continue-refused-marker-stopped` | `task/continue-refused-marker-stopped` | Chain stopped by a named task |
| `task-continue-refused-marker-unattributed` | `task/continue-refused-marker-unattributed` | Chain stopped, no cancelled task |
| `task-continue-refused-marker-unknown` | `task/continue-refused-marker-unknown` | Marker unknown |
| `task-continue-refused-marker-not-stopped` | `task/continue-refused-marker-not-stopped` | Marker reads not stopped |
| `task-continue-refused-marker-absent` | `task/continue-refused-marker-absent` | Marker absent from the status read |
| `task-artifacts-populated` | `artifacts-populated` | Three rows; Load more reads two more |
| `task-artifacts-page-error` | `artifacts-page-error` | Load more answers a stale cursor; Reload reads from the first page |
| `task-artifacts-empty` | `artifacts-empty` | Count 0 |
| `task-artifacts-loading` | `artifacts-loading` | The read never answers |
| `task-artifacts-error` | `artifacts-error` | Unreadable manifest; Retry read answers the same |
| `task-artifacts-preparing` | `artifacts-preparing` | Load more answers ownership preparing; rows and cursor kept |
| `task-artifacts-unsupported` | `artifacts-unsupported` | No retry |

Centered New task amendment, model picker, and repository picker states
(`new-task-centered-*`, Design `be78fa4` / `9d64bfd` / `f8d7147` / `56b49cb`) live in
`scenarioCatalogCenteredStates.ts`, `scenarioCatalogCenteredModel.ts`, and
`scenarioCatalogCenteredRepository.ts`.
First-load skeleton scenarios live in `src/adapters/mock/scenarioCatalogLoading.ts`.
Resources and Statistics capacity states (`resources-*` / `statistics-*` gap
routes, Design `be78fa4`) live in
`src/adapters/mock/scenarioCatalogCapacity.ts`.
M05 G-DIFF Changes scenarios (including `task-changes-loading`) live in
`src/adapters/mock/scenarioCatalogTaskChanges.ts`.
M05 Events tab scenarios live in `src/adapters/mock/scenarioCatalogTaskEvents.ts`.
Owner-approved Design `9cfcc3f` companions live in
`src/adapters/mock/scenarioCatalogDesignApproved.ts`:

| Scenario id | Design route | Notes |
| --- | --- | --- |
| `task-running-composer-empty` | `task/running-composer-empty` | Icon-only Stop in the trailing slot |
| `task-running-composer-draft` | `task/running-composer-draft` | Queued Send + draft-dependent Send now |
| `task-changes-inline` | `task/changes-inline` | File rows expand stored diffs inline |
| `task-events-result-usage` | `task/events-result-usage` | Reported result and usage in Events |
| `task-events-usage` | `task/events-usage` | Reported usage when activity already has Summary |
| `task-composer-edge` | `task/composer-edge` | Activity fade while more content remains below |
| `task-composer-edge-end` | `task/composer-edge-end` | Fade clears at the last message |
| `task-composer-edge-short` | `task/composer-edge-short` | Short feed; composer anchored; no fade |
| `task-composer-edge-embedded` | `task/composer-edge-embedded` | Shared conversation boundary |
| `parallel-group-composer-edge` | `parallel-group/composer-edge` | Lane activity above its fixed composer |
| `workflow-run-composer-edge-parallel` | `workflow-run/composer-edge-parallel` | Task lane composer edge |
| `workflow-run-composer-edge-graph` | `workflow-run/composer-edge-graph` | On-demand worker composer edge |
| `workflow-run-topbar-no-more` | `workflow-run/topbar-no-more` | Run started line; no More actions; sidebar elapsed |

Selected workflow inspector approval scenarios (Design `cc96337` / owner
decision recorded at `be78fa4`) live in
`src/adapters/mock/scenarioCatalogInspectorApprovals.ts`:

| Scenario id | Design route | Notes |
| --- | --- | --- |
| `workflow-run-inspector-approvals-single` | `workflow-run/inspector-approvals-single` | One expandable request on Open pull request; shared scroll; no composer |
| `workflow-run-inspector-approvals` | `workflow-run/inspector-approvals` | Five requests (first open), queued reply + Cancel, blank composer (no Send now) |
| `workflow-run-inspector-approvals-expanded` | `workflow-run/inspector-approvals-expanded` | Several cards open; long commands wrap with no inner scroller |
| `workflow-run-inspector-approvals-settled` | `workflow-run/inspector-approvals-settled` | First card answered elsewhere (`Answered in Harflow · approve`) |

`workflow-run/inspector-approvals-steering` is not ported yet: it combines the
inspector approvals with the orchestrator pane and has no scenario.

Orchestrator conversation scenarios (`scenarioCatalogOrchestratorConversation.ts`)
open the Nightly run with the orchestrator card selected (seed
`openWorkflowExecutionOrchestrator`). Messages, Send and Dismiss stay disabled.

| Scenario id | Design route | Notes |
| --- | --- | --- |
| `workflow-run-orchestrator-selected` | `workflow-run/orchestrator-selected` | Decision line, one earlier exchange, open composer |
| `workflow-run-orchestrator-steering-open` | `workflow-run/orchestrator-steering-open` | `in_flight`: waiting status, Dismiss, locked composer |
| `workflow-run-orchestrator-steering-unavailable` | `workflow-run/orchestrator-steering-unavailable` | `steering_question_pending`: locked composer, Open Needs you |
| `workflow-run-orchestrator-steering-cancelling` | `workflow-run/orchestrator-steering-cancelling` | Cancelling badge, no Pause or Cancel run |
| `workflow-run-orchestrator-steering-unknown` | `workflow-run/orchestrator-steering-unknown` | `delivery_unknown`: queued-bubble styles, Dismiss |
| `workflow-run-orchestrator-attention-waiting` | `workflow-run/orchestrator-attention-waiting` | `awaiting_caller`: card shows Needs you; question and reply composer |
| `workflow-run-orchestrator-steering-stale` | `workflow-run/orchestrator-steering-stale` | Held note with Dismiss; next message starts a new conversation |
| `workflow-run-orchestrator-steering-expired` | `workflow-run/orchestrator-steering-expired` | Held note (30 minutes) with Dismiss |
| `workflow-run-orchestrator-steering-command-refused` | `workflow-run/orchestrator-steering-command-refused` | Held note with reason line and Dismiss |
| `workflow-run-orchestrator-steering-dismissing` | `workflow-run/orchestrator-steering-dismissing` | `dismiss_pending_settlement`: locked composer |
| `workflow-run-orchestrator-steering-dismissed` | `workflow-run/orchestrator-steering-dismissed` | Paused badge, Resume disabled with the engine reason |

Run pane scenarios (`scenarioCatalogRunPane.ts`, Design `461e10c`, decision
`parallel-run-pane`) open the Nightly run. The Parallel scenarios draw the lane
plan; Graph with no step selected draws the graph plan. Revise goal stays
disabled.

| Scenario id | Design route | Notes |
| --- | --- | --- |
| `workflow-run-parallel-run-pane` | `workflow-run/parallel-run-pane` | Run pane (288) beside the lanes; Hide right pane |
| `workflow-run-parallel-run-pane-minimum` | `workflow-run/parallel-run-pane-minimum` | Same at 1000×620; lanes scroll beside the pane |
| `workflow-run-parallel-run-pane-collapsed` | `workflow-run/parallel-run-pane-collapsed` | Seed `workflowRunPaneHidden`; Show right pane, full-width lanes |
| `workflow-run-parallel-run-pane-collapsed-minimum` | `workflow-run/parallel-run-pane-collapsed-minimum` | Same at 1000×620 |
| `workflow-run-graph-no-selection` | `workflow-run/graph-no-selection` | Seed `workflowRunNoStepSelected`; run pane in place of the step pane |
| `workflow-run-graph-no-selection-minimum` | `workflow-run/graph-no-selection-minimum` | Same at 1000×620; pane narrows to no less than 220 |

Run message lock scenarios (`scenarioCatalogRunMessageLocks.ts`, Design
`461e10c`, decision `run-message-locks`) open the Nightly run with the overlays
in `runMessageLockFixtures.ts`. Each has a `-minimum` twin at 1000×620.

| Scenario id | Design route | Notes |
| --- | --- | --- |
| `workflow-run-lanes-completed` | `workflow-run/lanes-completed` | Phase completed; npm and PR lanes end Done; lanes locked "this run is complete"; run pane hidden |
| `workflow-run-lanes-cancelling` | `workflow-run/lanes-cancelling` | Phase cancelling; queued message on the npm lane; lanes locked "this run is cancelling" |
| `workflow-run-cancelled-node-locked` | `workflow-run/cancelled-node-locked` | Phase cancelled; Graph with Security reviewer open; node composer locked |
| `workflow-run-cancelled-orchestrator-locked` | `workflow-run/cancelled-orchestrator-locked` | Phase cancelled; orchestrator pane "The run was cancelled."; composer locked |
| `workflow-run-lanes-unsupported` | `workflow-run/lanes-unsupported` | `messagingCapability: false`; lane composers empty and disabled |

Node message and goal scenarios (`scenarioCatalogRunActions.ts`, Design
`461e10c`, group "Messages and goal") open the Nightly run in Graph with the
overlays in `runActionFixtures.ts`. The design draws no minimum twins.

| Scenario id | Design route | Notes |
| --- | --- | --- |
| `workflow-run-node-message-queued` | `workflow-run/node-message-queued` | Security reviewer open; queued message with Cancel; Send now before Send |
| `workflow-run-node-message-refused` | `workflow-run/node-message-refused` | Same with the Send now refusal under the queued message |
| `workflow-run-node-message-unavailable` | `workflow-run/node-message-unavailable` | Docs checker open, never called: "Not called yet."; composer locked |
| `workflow-run-messages-unsupported` | `workflow-run/messages-unsupported` | `messagingCapability: false`; node composer empty and disabled |
| `workflow-run-revise-goal` | `workflow-run/revise-goal` | Seed `workflowRunGoalForm` (draft = goal); form with Cancel and disabled Save goal |
| `workflow-run-goal-revised` | `workflow-run/goal-revised` | Goal · revision 3 with Revision history |
| `workflow-run-revise-goal-unavailable` | `workflow-run/revise-goal-unavailable` | Revise goal… disabled with "Waiting for workers to finish." |
| `workflow-run-revise-goal-answered-elsewhere` | `workflow-run/revise-goal-answered-elsewhere` | Settled card with the caller's excerpt and the saved draft |
| `workflow-run-revise-goal-failed` | `workflow-run/revise-goal-failed` | Seed `workflowRunGoalForm` with the refusal; draft kept |

Sidebar Recent work history scenarios (`sidebar-history-*`, Design `70d94ef`) live in
`src/adapters/mock/scenarioCatalogSidebarHistory.ts`.
M05 G-ADAPTIVE pane layout and top-bar content scenarios live in
`src/adapters/mock/scenarioCatalogTaskPaneTopbar.ts`.
Task-screen queued-message scenarios (`task/message-*`) live in
`src/adapters/mock/scenarioCatalogTaskMessages.ts` (Design `7de89a4`).
Harness-runtime gate scenarios (`harness-runtime-*`, Design `be5c743`, plus
`harness-runtime-listing-failed` for O4) live in
`src/adapters/mock/scenarioCatalogRuntimeGate.ts`.

Task-screen approval scenarios (`task/approval-*`) live in
`src/adapters/mock/scenarioCatalogTaskApprovals.ts` (Design `56b49cb`):

| Scenario id | Design route | Notes |
| --- | --- | --- |
| `approval-exact` | `task/approval-exact` | Pending exact_action_once; Approve once + Reject (accepted via Monitor: pending/reserved row); awaiting 1, clears after an answer |
| `approval-stale` | `task/approval-stale` | Seeded `not_current` refusal + Refresh; Refresh returns owner revision 2 as a decidable card; awaiting 1 |
| `approval-expired` | `task/approval-expired` | Expired override ledger facts; awaiting 0 |
| `approval-answered-elsewhere` | `task/approval-answered-elsewhere` | Seeded `already_answered` (monitor); ledger row is decided via monitor, delivery reserved; awaiting 0 |
| `approval-refused` | `task/approval-refused` | Seeded `settled` refusal; ledger row is decided/sent; awaiting 0 |
| `approval-uncertain` | `task/approval-uncertain` | `delivery_unknown` ledger facts; awaiting 0 |

The awaiting count is derived from each fixture's ledger row (disposition and
delivery pending, no decision, no system rejection), not hard-coded. The
sidebar attention glyph of the open task follows that observed count.

Minimum-window scenarios (loaded and loading) live in
`src/adapters/mock/scenarioCatalogMinimum.ts` and reuse `seed.frame: 'minimum'`
(same `hw-preview__app--minimum` chrome as Sidebar minimum). They keep the
mirrored chrome real and shimmer only the measured data regions.
Resolve a deferred observation from the preview controls (or remount) to replace
the skeleton with the loaded screen without a layout jump.

Sidebar navigation between **New task**, **Workflows**, **Resources**,
**Statistics**, **Settings**, and **Needs you** is live. Explicitly mapped
Running / Recent task rows open the matching task transcript. The Running row
**Review preload bridge** (parallel glyph, meta `1/3`) opens the Parallel
group screen through `observeParallelGroup(groupId, …)` — legacy
`parallel-group/lanes` (HarflowDesign `17739e4`) on the sidebar mapping.
Titled-lane preview scenarios use Design `2153ab1` fixtures. An unmapped
group id stays unavailable; a ready empty group shows the approved empty
message. Leaving cancels the observation. View prompt, lane menu (Open task),
and Cancel-all dialog open/close work; Send, Cancel-all confirm, and Load
current activity stay unavailable. On New task the composer matches the M04 centered
amendment and the 854caae redraw: one-line prompt that grows to six lines,
visual status line (live announcements stay in `StatusRegion`), and a `+` Task
options control for effort, turn limit, and approvals. Escape returns focus to
`+` for options only — it does not close repository/harness/access pickers.
Outside click closes options without that focus move. Qualification
(`checking` / `unqualified`) and invalid options outrank a prior accepted or
refused message. Refused copy is `Start was refused (${code}): ${reason}`.
Those options gate Start in the mock and are not added to the start request.
The expanded sidebar scrolls nav + Running + Recent as one body. Draft text, selections, pending launch outcomes, the
selected statistics range, theme, and sidebar collapse are preserved across
pages; navigation never starts or repeats a task. Changing the statistics range
requests that range through `observeStatistics(range, …)` and cancels the prior
observation — it does not relabel unchanged totals. Opening another mapped task
requests `observeTask(taskId, …)` and cancels the prior task observation.
Opening the Changes pane on the completed fixture observes
`observeTaskChanges({ taskId, selectedPath }, …)`; selecting a file re-keys that
observation and clears the prior diff immediately. Settings → Harnesses observes
`observeHarnesses(…)`. Install, MCP registration, and qualification are separate
fixture fields. Approval entries belong to that harness id. A later loading
or unavailable result drops the previous ready rows. Refresh, update, remove,
Add approval, and Remove approval stay disabled and do not re-observe or edit
the list. The MCP approvals control only expands the selected harness. The
expanded harness is session state, so it persists across navigation and
through loading; a ready observation that does not list it collapses it.
Needs you observes `observeNeedsYou(…)`. The sidebar count is that
observation: three waiting items on the populated fixture, no count on the
empty scenario, and no zero when the observation is loading or unavailable.
Approve, reject, and Send stay disabled. The Nightly card’s Open run opens
`observeWorkflowExecution(runId, …)` for `run-nightly-dependency-audit`.
That id is not the workflow definition id. An unmapped run id shows
unavailable and does not borrow the Nightly graph. Leaving that run, including by a mapped sidebar task, cancels its
observation, so a late callback cannot restore it. The next Workflows
click returns to an editor or launch form that was already open, and shows
the list only when neither is open. The Nightly publish card and the run detail share one
snapshot: branch `deps/audit-2026-11-03`, Codex · gpt-6-astra, repository
HarflowMCP, and the same push-and-open-a-pull-request action. The graph
specimen’s `audit/2026-11-03`, Codex · gpt-6, and “on HarflowMCP” are adapted
to that request. Graph node roles stay the graph specimen. Security reviewer
opens a read-only call inspector for that node. The choice is presentation
state: a later observation for the same run keeps it, and closing or opening
the run returns to Open pull request. An unknown or mismatched node id shows
that default detail and does not use another node's calls. The strip keeps
“2 calls · one at a time”; the on-demand specimen's “2 calls” is recorded in
`docs/provenance.md`. Docs checker, call rows, Open task, the node
composer, and the canvas zoom control stay unavailable. The zoom label reads 70%,
and its buttons use their own explanation rather than the Pause and Cancel text.
The Graph / Parallel control toggles the Nightly run’s Parallel lanes and
orchestrator footer from the same observation; missing or empty lanes fall back
to Graph and disable Parallel with a Parallel-specific explanation. recovery
stays unavailable. Lane composers and lane actions stay disabled. Mapped Open
task only navigates. A workflow-list Run button opens that definition’s run form through
`observeWorkflowRun(workflowId, …)`. The draft is session-local and kept per
definition id. Switching definitions clears the previous permissions into
loading and does not reuse the other draft. An unmapped id shows unavailable
and no form. The form’s Run control stays disabled. Goal collapse keeps the
goal text. Custom orchestrator stays unavailable. Permission lines are fixture
facts with an explicit non-enforcement caption. A workflow-list Edit
button opens that definition’s read-only editor through
`observeWorkflowEditor(workflowId, …)`. Release checklist and Nightly
dependency audit have graphs. Another id shows unavailable and no borrowed
graph. Selection is kept per definition while the node is still present.
A removed node stays missing. Save, Discard, Delete, Run, Edit with agent,
zoom, and inspector fields stay disabled. The locked orchestrator opens
Agent, Instructions, and Limits from its own fixture and stays off the
graph. Opening the editor does not clear
run drafts.

New workflow, “Describe one to an agent”, Resources task links,
Install, unmapped sidebar rows, follow-up send, Retry, Copy resume command,
Artifacts, Events, and Inspect task store remain visible where the design
shows them and report unavailable in this slice — no mutation, no admin, no
engine calls, and no generated shell commands. Check for updates and Show
backup in Finder were removed from Settings General (owner 2026-11-23 /
Design `be5c743`). Composer and banner Stop open the mock Stop confirmation;
its confirm stays unavailable. Settings behaviour switches and harness
mutation controls stay disabled specimen controls with an accessible
explanation. MCP approvals only expands the selected harness’s fixture list
(config path, engine detail, Refresh, and the amended placeholder). Settings
appearance is the shared session theme only. General and Harnesses share that
theme. Tool-row expand/collapse, MCP approvals, and Changes file selection
are local UI only (selection re-observes fixture content).

Valid zero task counts and observed zero cost remain distinct from unavailable
observation data. Unknown or unavailable facts are not coerced to zero.

Tests use controllable promises (`src/adapters/mock/controllable.ts`) rather than
sleeps or randomness.

Seeded message outcomes (delivered, cancelled, send-now refusals) reset when the same task is reopened from the sidebar; the mock resets, as in the design.
