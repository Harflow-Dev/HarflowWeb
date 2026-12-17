# Visual validation — exploratory slices

Screenshots stored outside the repository.

## Workflows — incorrect prior captures (do not use for viewport claims)

Directory: `~/.codex/workflows/screenshots/2026-11-05-harflowweb-workflows-slice/`

These four files keep `1280x800` in the filename but are **not** 1280×800 viewports.
Programmatic check (`sips -g pixelWidth -g pixelHeight`):

| File | Actual PNG dimensions |
| --- | --- |
| `01-workflows-list-light-1280x800.png` | **1150×1360** |
| `02-workflows-list-dark-1280x800.png` | **1150×1360** |
| `03-workflows-empty-light-1280x800.png` | **1150×1360** |
| `04-workflows-empty-dark-1280x800.png` | **1150×1360** |

They were not renamed or resized to imply verification. Treat them as historical
mislabeled artifacts only.

## Workflows — verified 1280×800 captures

Directory:
`~/.codex/workflows/screenshots/2026-11-05-harflowweb-workflows-slice/verified-1280x800/`

Captured via CDP `Page.captureScreenshot` with clip `{x:0,y:0,width:1280,height:800}`
against a 1280×800 layout viewport. Dimensions verified with `sips`.

| File | Scenario | Viewport / PNG | Appearance |
| --- | --- | --- | --- |
| `01-workflows-list-light.png` | workflows/list | 1280×800 | light |
| `02-workflows-list-dark.png` | workflows/list | 1280×800 | dark |
| `03-workflows-empty-light.png` | workflows/empty (preview; panel hidden) | 1280×800 | light |
| `04-workflows-empty-dark.png` | workflows/empty (preview; panel hidden) | 1280×800 | dark |

Right-edge sample (rightmost column RGB uniform with near-edge background): no
right-edge content clipping observed on these verified PNGs.

## Resources — verified 1280×800 captures

Directory:
`~/.codex/workflows/screenshots/2026-11-05-harflowweb-resources-slice/`

Same CDP clip + `sips` verification. Preview scenario panel hidden for composition.

| File | Scenario | Viewport / PNG | Appearance / chrome |
| --- | --- | --- | --- |
| `01-resources-slots-dark-expanded.png` | resources/slots | 1280×800 | dark, sidebar expanded |
| `02-resources-slots-light-expanded.png` | resources/slots | 1280×800 | light, sidebar expanded |
| `03-resources-slots-light-collapsed.png` | resources/slots | 1280×800 | light, sidebar collapsed |
| `04-resources-slots-dark-collapsed.png` | resources/slots | 1280×800 | dark, sidebar collapsed |

Right-edge sample: uniform background column; `document`/`hd-app` scrollWidth
equals clientWidth (1280) — no horizontal overflow observed at this size.

## Statistics — verified 1280×800 captures

Directory:
`~/.codex/workflows/screenshots/2026-11-05-harflowweb-statistics-slice/`

Retaken from the main product route `/` (normal `AppFeature` composition; no
preview scenario panel). CDP clip `{x:0,y:0,width:1280,height:800}` after
`Emulation.setDeviceMetricsOverride` to 1280×800. Dimensions verified with
`sips`. Main-pane pixel diversity checked (not only right-edge uniformity):
each file has hundreds of distinct colors in the content region and shows
heading, range selector, headline tiles, chart bars, and harness table chrome.

| File | Scenario | Viewport / PNG | Appearance / chrome |
| --- | --- | --- | --- |
| `01-statistics-overview-light-expanded.png` | statistics/overview | 1280×800 | light, sidebar expanded |
| `02-statistics-overview-dark-expanded.png` | statistics/overview | 1280×800 | dark, sidebar expanded |
| `03-statistics-overview-dark-collapsed.png` | statistics/overview | 1280×800 | dark, sidebar collapsed |
| `04-statistics-overview-light-collapsed.png` | statistics/overview | 1280×800 | light, sidebar collapsed |

Default range in captures is the approved 30-day overview. Page content is
taller than 800px; the first viewport shows head/tiles/chart with the harness
table continuing in `.hd-scroll` (no document-level horizontal overflow).

### Prior blank Statistics captures (invalid evidence)

Earlier files with the same names under this directory were 1280×800 but showed
an almost empty main pane. Cause: capture setup on `/preview` used
`display:none` on `.hw-preview__panel` while `.hw-preview` kept
`grid-template-columns: 280px 1fr`, so the app occupied only the first 280px
track and the CDP full-viewport clip was mostly blank body background. That was
incorrect capture setup, not an application Statistics rendering failure. Those
artifacts were overwritten by the verified `/` captures above — do not treat
edge-uniform blank PNGs as visual proof.

## Running-task transcript — verified 1280×800 captures

Directory:
`~/.codex/workflows/screenshots/2026-11-05-harflowweb-task-running-slice/`

Captured from `/` (normal `AppFeature` composition) after opening the mapped
sidebar row “Fix flaky slot release test”. CDP clip
`{x:0,y:0,width:1280,height:800}` after `Emulation.setDeviceMetricsOverride`
to 1280×800. Dimensions verified with `sips`. Content-region color diversity
is hundreds of distinct colors per file (not blank).

| File | Scenario | Viewport / PNG | Appearance / chrome |
| --- | --- | --- | --- |
| `01-task-running-light-expanded.png` | task/running | 1280×800 | light, sidebar expanded |
| `02-task-running-dark-expanded.png` | task/running | 1280×800 | dark, sidebar expanded |
| `03-task-running-dark-collapsed.png` | task/running | 1280×800 | dark, sidebar collapsed |
| `04-task-running-light-collapsed.png` | task/running | 1280×800 | light, sidebar collapsed |

Observed in captures: slim topbar (title, running badge, meta), user message,
agent copy with inline code, expandable pytest tool body (FAILED lines), edit
row, “Running tests…” working row, follow-up composer with Stop unavailable and
send disabled. Document/`hd-app` scrollWidth equals clientWidth (1280). Transcript
scroll lives in `.hd-scroll` (column-reverse anchor per specimen; no JS auto-scroll).
Tool disclosure toggles `aria-expanded` under pointer/keyboard.

## Failed-task transcript — verified 1280×800 captures

Directory:
`~/.codex/workflows/screenshots/2026-11-05-harflowweb-task-failed-slice/`

Captured from `/` after opening the mapped Recent work row “Migrate events.jsonl
reader”. Same CDP clip + `sips` verification. Content-region color diversity is
hundreds of distinct colors per file.

| File | Scenario | Viewport / PNG | Appearance / chrome |
| --- | --- | --- | --- |
| `01-task-failed-light-expanded.png` | task/failed | 1280×800 | light, sidebar expanded |
| `02-task-failed-dark-expanded.png` | task/failed | 1280×800 | dark, sidebar expanded |
| `03-task-failed-dark-collapsed.png` | task/failed | 1280×800 | dark, sidebar collapsed |
| `04-task-failed-light-collapsed.png` | task/failed | 1280×800 | light, sidebar collapsed |

Observed: failed badge (`Failed 07:48`, no running spin), diagnostic transcript,
expanded pytest failure body, failure banner with Retry / Copy resume unavailable,
follow-up composer without Stop, send disabled. No working indicator. Document
scrollWidth equals clientWidth (1280).

## Completed-task transcript — verified 1280×800 captures

Directory:
`~/.codex/workflows/screenshots/2026-11-05-harflowweb-task-done-slice/`

Captured from `/` after opening the mapped Recent work row “Add retry budget to
delivery queue”. Same CDP clip + `sips` verification. Content-region color
diversity is hundreds of distinct colors per file.

| File | Scenario | Viewport / PNG | Appearance / chrome |
| --- | --- | --- | --- |
| `01-task-done-light-expanded.png` | task/done (transcript+summary) | 1280×800 | light, sidebar expanded |
| `02-task-done-dark-expanded.png` | task/done (transcript+summary) | 1280×800 | dark, sidebar expanded |
| `03-task-done-dark-collapsed.png` | task/done (transcript+summary) | 1280×800 | dark, sidebar collapsed |
| `04-task-done-light-collapsed.png` | task/done (transcript+summary) | 1280×800 | light, sidebar collapsed |

Observed: done badge (`Done 21:04`), diagnostic transcript, Summary separator and
body, follow-up composer without Stop (send disabled). No failure banner, Retry,
running badge, or working indicator. Pane closed in these captures. Document
scrollWidth equals clientWidth (1280).

## Completed-task Changes pane — verified 1280×800 captures

Directory:
`~/.codex/workflows/screenshots/2026-11-05-harflowweb-task-changes-slice/`

Captured from `/` after opening the completed Recent row and toggling the right
pane open (and a closed counterpart). Same CDP clip + `sips` verification.

| File | Scenario | Viewport / PNG | Appearance / chrome |
| --- | --- | --- | --- |
| `01-task-changes-open-light-expanded.png` | task/done Changes open | 1280×800 | light, sidebar expanded |
| `02-task-changes-open-dark-expanded.png` | task/done Changes open | 1280×800 | dark, sidebar expanded |
| `03-task-changes-open-dark-collapsed.png` | task/done Changes open | 1280×800 | dark, sidebar collapsed |
| `04-task-changes-closed-light-expanded.png` | task/done Changes closed | 1280×800 | light, sidebar expanded |
| `05-task-changes-open-light-expanded-fix.png` | task/done Changes open (post-fix) | 1280×800 | light, sidebar expanded |
| `06-task-changes-config-light-expanded.png` | task/done `config.py` selected | 1280×800 | light, sidebar expanded |
| `07-task-changes-config-dark-expanded.png` | task/done `config.py` selected | 1280×800 | dark, sidebar expanded |

Observed with pane open: Changes tab with count 3, three file rows with +/−
counts, selected file caption and hunk/add/del diff lines, Artifacts and
Events tabs present. `05` shows default `queue.py`; `06`/`07` show
`harflow_web/config.py` after selection (queue diff absent). Transcript column
remains visible beside the pane; document scrollWidth equals clientWidth
(1280). Closed capture confirms toggle restores the full-width transcript.
File selection keeps the file list mounted (focus retained) while clearing the
prior diff; navigating to a running task closes the pane (no toggle, no pane)
so running/failed never leave an unclosable Changes surface.

## Settings general — verified 1280×800 captures

Directory:
`~/.codex/workflows/screenshots/2026-11-06-harflowweb-settings-general/`

Captured from `/` after opening Settings from the sidebar footer. Same CDP clip
+ `sips` verification. Appearance is the shared session theme (not persisted).

| File | Scenario | Viewport / PNG | Appearance / chrome |
| --- | --- | --- | --- |
| `01-settings-general-light-expanded.png` | settings/general | 1280×800 | light, sidebar expanded |
| `02-settings-general-dark-expanded.png` | settings/general | 1280×800 | dark, sidebar expanded |

Observed: Settings heading, General selected and Harnesses present, Appearance
theme control, behaviour rows, runtime ready row (“Harflow runtime is ready”
with MCP-registrations detail; Design `be5c743`), and task-store facts.
Document scrollWidth equals clientWidth (1280). Focus stays on the activated
theme control. Behaviour and store controls do not change saved state. Check
for updates and Show backup in Finder are removed (owner 2026-11-23).

## Settings harnesses — verified 1280×800 captures

Directory:
`~/.codex/workflows/screenshots/2026-11-06-harflowweb-settings-harnesses/`

Captured from `/` after Settings → Harnesses. Same CDP clip + `sips`
verification. Appearance is the shared session theme.

| File | Scenario | Viewport / PNG | Appearance / chrome |
| --- | --- | --- | --- |
| `01-settings-harnesses-light-expanded.png` | settings/harnesses | 1280×800 | light, sidebar expanded |
| `02-settings-harnesses-dark-expanded.png` | settings/harnesses | 1280×800 | dark, sidebar expanded |

Observed: Harnesses tab selected, fixture server path with the “not this
computer” caption, five harness rows, and the qualification section. Document
and the settings scroller have equal scroll and client sizes (no overflow).
Light capture focus is the Harnesses tab. Dark capture focus is the sidebar
Dark control; the Harnesses tab stays selected. Those captures show the
collapsed harness list. Refresh, Update, and Remove are disabled. Loading and
unavailable harness copy have no approved specimen.

## Settings MCP approvals — verified 1280×800 captures

Directory:
`~/.codex/workflows/screenshots/2026-11-06-harflowweb-mcp-approvals/`

Captured from `/` after Settings → Harnesses, then activating MCP approvals
for Claude Code. Same CDP clip + `sips` verification.

| File | Scenario | Viewport / PNG | Appearance / chrome |
| --- | --- | --- | --- |
| `01-mcp-approvals-light.png` | settings/mcp-approvals | 1280×800 | light, sidebar expanded |
| `02-mcp-approvals-dark.png` | settings/mcp-approvals | 1280×800 | dark, sidebar expanded |

Observed: Harnesses stays selected and General remains. Claude Code expands
to the specimen copy and `harflow/*`, `github/create_pull_request`, and
`linear/get_issue`. Codex does not show those entries. Add approval, Remove,
Refresh, and Update stay disabled. Focus remains on the disclosure after the
click. The settings scroller is `.hd-scroll.hd-thin-scroll` (`overflow: auto`,
`scrollbar-width: thin`). At 1280×800 its content is 944px in a 756px port;
scrolling to 188 of 188 brings Harness qualification into view. Document
scroll width equals client width (1280). The browser tool’s untrusted Enter
does not activate the disclosure; the component test covers Enter and Space.

Earlier new-task screenshots remain under
`~/.codex/workflows/screenshots/2026-11-05-harflowweb-new-task-slice/`.

## New task centered composer — verified 1280×800 captures

Directory:
`~/.codex/workflows/screenshots/2026-11-07-harflowweb-new-task/`

Captured from `/` after `Emulation.setDeviceMetricsOverride` to 1280×800 with
CDP clip `{x:0,y:0,width:1280,height:800}`. Dimensions verified with `sips`.
Design pin: HarflowDesign `9d64bfda7bed735d42c761c3149516c7f3e6ca01`
(`m04-proposal` amendment states). Preview scenario panel not used.

| File | State | Appearance |
| --- | --- | --- |
| `empty-light.png` / `empty-dark.png` | amendment-empty | light / dark |
| `growing-light.png` / `growing-dark.png` | amendment-growing | light / dark |
| `capped-light.png` / `capped-dark.png` | amendment-capped | light / dark |
| `options-light.png` / `options-dark.png` | amendment-options | light / dark |
| `unknown-light.png` / `unknown-dark.png` | amendment-unknown | light / dark |

Observed: centered greeting + composer + status + help; one-line empty prompt;
grown and six-line-capped prompts; `+` Task options open with effort / turns /
approvals; unknown status copy without a Review Recent work button. Prior
`01-new-task-light.png` / `02-new-task-dark.png` in the same directory are
earlier compact captures, not the five-state set above.

## Needs you — verified 1280×800 captures

Directory:
`~/.codex/workflows/screenshots/2026-11-06-harflowweb-needs-you/`

Waiting captures are from `/` after Needs you. Empty captures are the app
column of `/preview` scenario `needs-you-empty` (viewport 1560×800, clip
x=280 so the PNG is the 1280×800 app and omits the scenario panel). `sips`
reports 1280×800 for every file. Appearance is the shared session theme.

| File | Scenario | Viewport / PNG | Appearance / chrome |
| --- | --- | --- | --- |
| `01-needs-you-waiting-light-expanded.png` | needs-you/waiting | 1280×800 | light, sidebar expanded |
| `02-needs-you-waiting-dark-expanded.png` | needs-you/waiting | 1280×800 | dark, sidebar expanded |
| `03-needs-you-empty-light-expanded.png` | needs-you/empty | 1280×800 | light, sidebar expanded |
| `04-needs-you-empty-dark-expanded.png` | needs-you/empty | 1280×800 | dark, sidebar expanded |

Observed waiting: heading Needs you, badge “3 waiting”, sidebar count 3, three
cards (command approval, publish approval, question). The Nightly running row
keeps its attention glyph and is not added to the count. Document and the page
scroller have equal scroll and client sizes (no overflow). Light focus is the
Light control. Dark focus is the Dark control. Approve, Reject, Send, and
reply are disabled. Those captures predate the mapped Nightly Open run. That
control now opens the run graph; unmapped Open run stays disabled. Mapped
Open task stays available.

Observed empty: heading only, no sidebar count, “Nothing needs you” plus the
approved sentence. No “3 waiting”. Document scrollWidth equals clientWidth
(1280) on the preview page; the clipped app column is 1280×800. Focus is the
activated theme control. Main-pane Needs you loading is approved at
HarflowDesign `9d19fd7` (`needs-you/loading`); this repository implements that
main-pane scope only. Full Design sidebar `SB` and `246cc97` minimum frames are
not accepted here. Unavailable and partial remain proposals without approved
specimens.

### Needs you main-pane loading — 2026-11-09

Post-fix verification: 300 tests passed; TypeScript, lint and architecture checks
passed with zero architecture warnings. Three independent reviews closed the
reported inline-style typing error before final verification.

Browser checks used `/preview?scenario=needs-you-loading` with populated context
and the Needs you route selected. The page exposes the loading group and busy
state with no interactive controls or fabricated waiting count. Known Running
and Recent work rows remain present. The badge is 69×22; the body is 512 high
with a 12px gap and hidden overflow. At the observed responsive content width
of 665px, card heights are 154.6875, 154.671875 and 142.640625, matching the
approved nominal-height/margin/flex-shrink composition. Width remains responsive.

Light and dark sheen tokens resolve to the approved values. Normal shimmer was
observed. The loaded reduced-motion media rule removes animation and the sheen;
the browser's reduced-motion preference was not forced on, so runtime behavior
under that preference remains unverified. These checks do not establish full
sidebar-skeleton or minimum-window parity.

### Starting plain + task pane loads — 2026-11-12

Design pins: starting-plain HarflowDesign
`76ad937038924ee9b7d2b37f045c458c3b5e3091` (`v2/scripts/m04-proposal.js`);
Changes/Events loading `6e31cd7f4a7b63beb329c6a4b4d79ca5eef57863`
(`v2/scripts/screens-m05-proposal.js`, `v2/scripts/m05-proposal.js`).

Target PNG directory:
`~/.codex/workflows/screenshots/2026-11-12-harflowweb-starting-pane-loads/verified-1280x800/`

Capture from `/preview?scenario=…` with the scenario panel hidden; CDP clip
`{x:0,y:0,width:1280,height:800}` after `Emulation.setDeviceMetricsOverride`
to 1280×800. Light and dark for each state below.

| Design state | Preview scenario |
| --- | --- |
| `new-task/centered-starting-plain` | `composer-starting` |
| `task/changes-loading` | `task-changes-loading` |
| `task/events-loading` | `task-events-loading` (M05 Events tab body; not the transcript Events body) |

### Parallel group lane decisions — 2026-11-13

Design pin: HarflowDesign `2153ab1d963709d8fbe77cd0bfd678292202a863`
(`v2/scripts/states-parallel-lanes.js`, `v2/styles/parallel-lanes.css`);
approval / history-boundary copy at `4ff7d83`.

Target PNG directory:
`~/.codex/workflows/screenshots/2026-11-13-harflowweb-parallel-lanes/`
with `verified-1280x800/` for normal states and `verified-1000x620/` for
minimum twins. Capture from `/preview?scenario=…` with the scenario panel
and the “Mock engine” badge hidden by injected capture CSS (the badge would
otherwise sit over Cancel all) and page overflow hidden; the preview grid is
switched to a block so the frame is not offset by the hidden panel column.
`Emulation.setDeviceMetricsOverride` at 1280×800 for normal states (clip the
whole viewport) or 1400×900 for minimum twins (clip `.hw-preview__app--minimum`
inset by its 1px border: 1000×620). Light and dark via emulated
`prefers-color-scheme`. All 13 normal states and 8 minimum twins were
recaptured on 2026-11-13 after the review fixes (full-height lanes, lanes
filling the width, full Claude lane bodies, app-level Cancel-all dialog); PNG
sizes verified with `sips` (1280×800 and 1000×620). Earlier 1000×620 captures
were misframed and are replaced.

| Design state | Preview scenario | Frame |
| --- | --- | --- |
| `parallel-group/lanes-titled` | `parallel-group-lanes-titled` | 1280×800 |
| `parallel-group/lane-menu-open` | `parallel-group-lane-menu-open` | 1280×800 |
| `parallel-group/prompt-shown` | `parallel-group-prompt-shown` | 1280×800 |
| `parallel-group/cancel-all-confirm` | `parallel-group-cancel-all-confirm` | 1280×800 |
| `parallel-group/lanes-settled` | `parallel-group-lanes-settled` | 1280×800 |
| `parallel-group/lane-failed` | `parallel-group-lane-failed` | 1280×800 |
| `parallel-group/lane-cancelled` | `parallel-group-lane-cancelled` | 1280×800 |
| `parallel-group/lane-taken-over` | `parallel-group-lane-taken-over` | 1280×800 |
| `parallel-group/lane-activity-unavailable` | `parallel-group-lane-activity-unavailable` | 1280×800 |
| `parallel-group/lane-history-boundary` | `parallel-group-lane-history-boundary` | 1280×800 |
| `parallel-group/group-empty` | `parallel-group-group-empty` | 1280×800 |
| `parallel-group/two-lanes` | `parallel-group-two-lanes` | 1280×800 |
| `parallel-group/loading-two` | `parallel-group-loading-two` | 1280×800 |
| `parallel-group/lanes-titled-minimum` | `parallel-group-lanes-titled-minimum` | 1000×620 |
| `parallel-group/lane-menu-open-minimum` | `parallel-group-lane-menu-open-minimum` | 1000×620 |
| `parallel-group/prompt-shown-minimum` | `parallel-group-prompt-shown-minimum` | 1000×620 |
| `parallel-group/cancel-all-confirm-minimum` | `parallel-group-cancel-all-confirm-minimum` | 1000×620 |
| `parallel-group/lanes-settled-minimum` | `parallel-group-lanes-settled-minimum` | 1000×620 |
| `parallel-group/lane-cancelled-minimum` | `parallel-group-lane-cancelled-minimum` | 1000×620 |
| `parallel-group/lane-failed-minimum` | `parallel-group-lane-failed-minimum` | 1000×620 |
| `parallel-group/group-empty-minimum` | `parallel-group-group-empty-minimum` | 1000×620 |

### Parallel group queued messages — 2026-11-13

Design pin: HarflowDesign `2153ab1d963709d8fbe77cd0bfd678292202a863`
(`v2/scripts/states-parallel-lanes.js` `queue` / `runningWith`; bubble styles
from `v2/styles/messages-screen.css`). Owner approval 2026-11-12.

Target PNG directory:
`~/.codex/workflows/screenshots/2026-11-13-harflowweb-lane-queued-messages/verified-1280x800/`.
Capture from `/preview?scenario=…` with the scenario panel and “Mock engine”
badge hidden; 1280×800 viewport clip; light and dark via emulated
`prefers-color-scheme`. No 1000×620 drawings for these four states.
Captured 2026-11-13: 8 PNGs at 1280×800 (`sips`-verified).
Retaken 2026-11-14 after the review fixes (lane-scoped cancelled outcome,
card layout in the lane body, `hd-m05-caption` port): the same 8 PNGs were
overwritten, and `parallel-group-prompt-shown` (1280×800) plus
`parallel-group-prompt-shown-minimum` (`verified-1000x620/`, 1000×620) were
recaptured because the caption rule restyles “Complete stored request”.
Element boxes were measured in the running app at 1280×800: queued cards at
x=346, y=434 and y=559 (262×113), Cancel at x=548, y=513; delivering card
262×85 with the outcome at y=531; cancelled outcome at x=280, y=559, 12px.

| Design state | Preview scenario | Frame |
| --- | --- | --- |
| `parallel-group/lane-messages-queued` | `parallel-group-lane-messages-queued` | 1280×800 |
| `parallel-group/lane-message-delivering` | `parallel-group-lane-message-delivering` | 1280×800 |
| `parallel-group/lane-message-uncertain` | `parallel-group-lane-message-uncertain` | 1280×800 |
| `parallel-group/lane-message-cancelled` | `parallel-group-lane-message-cancelled` | 1280×800 |

### Pending launches — 2026-11-13

Design pin: HarflowDesign `83d820f57e6ec2d82cccd3a1e335128332fdb672`
(`v2/scripts/screens-pending-launches.js`, `v2/styles/pending-launches.css`);
approval recorded in `2934681`; decision
`v2/docs/decisions/pending-launch-discovery.md`.

Target PNG directory:
`~/.codex/workflows/screenshots/2026-11-13-harflowweb-pending-launches/`
with `verified-1280x800/` for normal states and `verified-1000x620/` for the
three minimum twins. Capture from `/preview?scenario=…` with the scenario
panel and “Mock engine” badge hidden, page overflow hidden, and the same
CDP clip rules as the Parallel group captures (1280×800 viewport clip, or
1000×620 from `.hw-preview__app--minimum`). Light and dark via emulated
`prefers-color-scheme`. Captured 2026-11-13: 36 PNGs at 1280×800 and 6 at
1000×620 (`sips`-verified). Panel and Mock engine badge hidden.

All 42 captures (21 states, light and dark) were retaken after commit
`4ee982f`. The headless-Chrome script (`cap.mjs` driven by `run-pending.sh`)
lives outside this repository in the session scratchpad. Detail status loading
(a single launch ID whose read is pending) is undesigned and has no scenario or
capture.

| Design state | Preview scenario | Frame |
| --- | --- | --- |
| `task/pending-inventory` | `pending-launches-inventory` | 1280×800 |
| `task/pending-loading` | `pending-launches-loading` | 1280×800 |
| `task/pending-empty` | `pending-launches-empty` | 1280×800 |
| `task/pending-failed` | `pending-launches-failed` | 1280×800 |
| `task/pending-incomplete` | `pending-launches-incomplete` | 1280×800 |
| `task/pending-waiting` | `pending-launches-waiting` | 1280×800 |
| `task/pending-preparing` | `pending-launches-preparing` | 1280×800 |
| `task/pending-preparing-handshake` | `pending-launches-preparing-handshake` | 1280×800 |
| `task/pending-granted` | `pending-launches-granted` | 1280×800 |
| `task/pending-not-started` | `pending-launches-not-started` | 1280×800 |
| `task/pending-unavailable` | `pending-launches-unavailable` | 1280×800 |
| `task/pending-missing` | `pending-launches-missing` | 1280×800 |
| `task/pending-recorded` | `pending-launches-recorded` | 1280×800 |
| `task/pending-handoff-failed` | `pending-launches-handoff-failed` | 1280×800 |
| `task/pending-stop-confirm` | `pending-launches-stop-confirm` | 1280×800 |
| `task/pending-stop-requested` | `pending-launches-stop-requested` | 1280×800 |
| `task/pending-stop-uncertain` | `pending-launches-stop-uncertain` | 1280×800 |
| `task/pending-stop-refused` | `pending-launches-stop-refused` | 1280×800 |
| `task/pending-waiting-minimum` | `pending-launches-waiting-minimum` | 1000×620 |
| `task/pending-stop-confirm-minimum` | `pending-launches-stop-confirm-minimum` | 1000×620 |
| `task/pending-stop-requested-minimum` | `pending-launches-stop-requested-minimum` | 1000×620 |

### Minimum window 1000 × 620 — 2026-11-12

Design approval: HarflowDesign `246cc97ca47643422af67ff7b00acc494d3e1d42`.
Frame helpers last at `cd606f0e83b97fd79c807e3376b3fdbfae93ef2d`
(`v2/scripts/minimum-frame.js`, `v2/styles/minimum-frame.css`). Drawings:
`v2/scripts/screens-minimum.js` @ `246cc97…`.

Target PNG directory:
`~/.codex/workflows/screenshots/2026-11-12-harflowweb-minimum-window/verified-1000x620/`

Captured 2026-11-12 from `/preview?scenario=…` with the scenario panel hidden,
CDP clip of `.hw-preview__app--minimum` inset by its 1px border, then verified
with `sips` at **1000×620**. Light and dark for every state below (18 files:
`<scenario>-light.png` / `<scenario>-dark.png`).

| Design state | Preview scenario |
| --- | --- |
| `needs-you/waiting-minimum` | `needs-you-waiting-minimum` |
| `parallel-group/lanes-minimum` | `parallel-group-lanes-minimum` |
| `workflow-run/parallel-minimum` | `workflow-run-parallel-minimum` |
| `workflow-editor/node-selected-minimum` | `workflow-editor-node-selected-minimum` |
| `workflow-editor/orchestrator-minimum` | `workflow-editor-orchestrator-minimum` |
| `needs-you/loading-minimum` | `needs-you-loading-minimum` |
| `parallel-group/loading-minimum` | `parallel-group-loading-minimum` |
| `workflow-run/loading-parallel-minimum` | `workflow-run-loading-parallel-minimum` |
| `workflow-editor/loading-minimum` | `workflow-editor-loading-minimum` |

Out of scope (not captured): `menu-bar/*-minimum`, task-screen minima.

Review-fix round 2026-11-12: lane sizing moved to the `.hd-lane` class,
meta switching moved to the container query, Instructions stacks at the narrow
width. jsdom cannot measure layout, so widths were verified manually in a
browser (Vite dev server, `/preview?scenario=…`, scenario ids below):

- 1000 × 620 frame (main 736): loaded lanes 360 each in
  `parallel-group-lanes-minimum`, lane strip scrolls (736 / 1082);
  skeleton lanes in `parallel-group-loading-minimum` identical (360, 736 /
  1082); compact meta dot shown, wide meta hidden.
- Same screens with the frame widened to 1280 (main 1016): loaded and skeleton
  lanes both 338 and fit with no overflow; wide meta shown, dot hidden.
- `workflow-editor-node-selected-minimum`: inspector 288; Instructions label
  above a 244px textarea; canvas port scrolls (437 / 749, `overflow: auto`).
- Not browser-verified: hover/focus tooltip pixels, dark theme after the
  change, and the native 1280 × 800 window (the widened preview frame stands
  in for it).

Stale captures: `workflow-editor-node-selected-minimum-light.png` and
`-dark.png` predate the stacked Instructions field and must be recaptured the
same way. The other 16 files are unaffected by this round's pixel changes.

### Remaining first-load skeletons — 2026-11-11

Design pin: HarflowDesign `9d19fd70cc385c551004db4a8054cc85dc93fe86`. Target
viewport for acceptance captures: **1280×800** (light and dark). Intended PNG
directory when archived:
`~/.codex/workflows/screenshots/2026-11-11-harflowweb-loading-skeletons/`
(create `verified-1280x800/` under that path; do not claim files that are not
there yet).

| Design state | Preview scenario | Notes |
| --- | --- | --- |
| `new-task/loading` | `new-task-loading` | Deferred context |
| `sidebar/loading` | `sidebar-loading` | Listing placeholders only |
| `task/loading` | `task-loading` | Opens Slot release; mirrors running-stop |
| `workflows/loading` | `workflows-loading` | |
| `workflow-editor/loading` | `workflow-editor-loading` | Release checklist |
| `workflow-run/loading` | `workflow-run-loading` | Nightly on-demand |
| `workflow-run/loading-parallel` | `workflow-run-loading-parallel` | Parallel preference while deferred |
| `parallel-group/loading` | `parallel-group-loading` | Review preload bridge |
| `resources/loading` | `resources-loading` | |
| `statistics/loading` | `statistics-loading` | |
| `settings/loading-general` | `settings-loading-general` | Context flag |
| `settings/loading-harnesses` | `settings-loading-harnesses` | |
| `settings/loading-mcp-approvals` | `settings-loading-mcp-approvals` | Seed preference |

Verification this slice: `npm run verify` and `npm run lint` passed; unit tests
cover deferred → ready and navigate-away mid-load for each path. Full light/dark
1280×800 PNG archive for every row above was **not** written this session.
Skipped: `task/loading-pane`, `menu-bar/loading`, minima, partials (see
`docs/review-notes.md`).

## Workflow run — verified 1280×800 captures

Directory:
`~/.codex/workflows/screenshots/2026-11-06-harflowweb-workflow-run/`

Captures are from `/` after Workflows → Run on Release checklist. `sips`
reports 1280×800. Appearance is the shared session theme. Menus are closed
and Goal is expanded, matching `workflows/run`.

| File | Scenario | Viewport / PNG | Appearance / chrome |
| --- | --- | --- | --- |
| `01-workflows-run-light-expanded.png` | workflows/run | 1280×800 | light, sidebar expanded |
| `02-workflows-run-dark-expanded.png` | workflows/run | 1280×800 | dark, sidebar expanded |

Observed: heading “Run Release checklist”, the specimen Task and Goal text,
repository HarflowMCP, “Orchestrator: saved”, and the two permission lines
plus the fixture caption. Document scrollWidth equals clientWidth (1280).
The page scroller is 1016×756 and equals its client size (no overflow).
Goal collapse removed the textarea and reopening restored the same text;
focus stayed on Goal (optional). The saved orchestrator menu item accepted
focus. Custom orchestrator was disabled. The HarflowMac repository menu item
accepted focus; the menu was closed without changing the selection. Dark
capture focus is the Dark control. The Run control stays disabled. Loading,
validation, error, and adaptive states have no approved specimen and were
not captured as specimens.

## Workflow run graph — verified 1280×800 captures

Directory:
`~/.codex/workflows/screenshots/2026-11-06-harflowweb-workflow-run-graph/`

Captured from `/` after Needs you → Open run on Nightly dependency audit.
Same CDP clip + `sips` verification.

| File | Scenario | Viewport / PNG | Appearance / chrome |
| --- | --- | --- | --- |
| `01-graph-needs-you-light.png` | workflow-run/graph-needs-you | 1280×800 | light, sidebar expanded |
| `02-graph-needs-you-dark.png` | workflow-run/graph-needs-you | 1280×800 | dark, sidebar expanded |

Observed: title “Nightly dependency audit”, Needs you badge, and
“Run started 02:00 · HarflowMCP” (Design `9cfcc3f`; older drawings said
“Step 2 of 4 · 06:31”). Graph is current. Parallel, Pause, and Cancel run
stay disabled; More actions is absent. Revise goal stays disabled. In that
capture the standalone
on-demand nodes were disabled. Security reviewer is selectable in the
on-demand capture below. Docs checker stays disabled. The canvas now also
shows a disabled zoom control labelled 70% at its bottom-right. These
captures were taken before that control.
The drawn canvas is presentational. A list names every node with its status
and selected state: Scan lockfiles Done, Draft upgrade plan Done, Open pull
request Needs you and selected, Notify Pending, Security reviewer Done, and
Docs checker Not called. At 1280×800 the canvas port client width and scroll
width are both 556; Notify’s box ends at 543 inside that port. The selected
pane shows the shared publish request: Codex · gpt-6-astra · HarflowMCP,
branch deps/audit-2026-11-03, pytest output “812 passed in 71.40s”, Publish
changes, and disabled Approve and Reject. The pane’s maximum scroll is 57px;
after scrolling, Approve’s bottom is 792, inside the 800px viewport. Document
scrollWidth equals clientWidth (1280). Light focus is the Light control. Dark
focus is the Dark control. Parallel was later enabled; see the Parallel
captures below. recovery was not captured. The graph specimen’s
`audit/2026-11-03`, Codex · gpt-6, and “on HarflowMCP” are adapted to the
Needs you request.

## Parallel group — inspection target

Design pin: HarflowDesign `17739e4` `v2/scripts/screens-parallel-group.js`
state `parallel-group/lanes`. Open `/` and select Running → Review preload
bridge. Expected: title Review preload bridge; badge `1 running · 2 done`;
enforcement meta; three lanes (Claude Code · Opus 5.5 running with working
line; Codex · gpt-6 done with three findings; Opencode · Kimi K3 done with
two findings); View prompt and Cancel all disabled. No verified 1280×800
capture folder was recorded for this slice in this commit.

## Workflow run Parallel — verified 1280×800 captures

Directory:
`~/.codex/workflows/screenshots/2026-11-07-harflowweb-workflow-run-parallel/`

Captured from `/` after Needs you → Open run on Nightly dependency audit,
then Parallel. CDP clip `{x:0,y:0,width:1280,height:800}` after
`Emulation.setDeviceMetricsOverride` to 1280×800. Dimensions verified with
`sips`. Design pin: HarflowDesign `f2a30d7e625ae448588dc844e0dec16eb980eeee`
state `workflow-run/parallel`.

| File | Scenario | Viewport / PNG | Appearance |
| --- | --- | --- | --- |
| `01-parallel-light.png` | workflow-run/parallel | 1280×800 | light |
| `02-parallel-dark.png` | workflow-run/parallel | 1280×800 | dark |

Observed: Nightly title with Needs you / Run started 02:00 · HarflowMCP
(Design `9cfcc3f`). Parallel is current. Three lanes — Scan Python
deps (done, Codex · gpt-6-astra), Scan npm deps (running), Draft upgrade PR
(pending) — stay reachable. Footer shows “Orchestrator is choosing the next
node…” and “Decision attempts: 1 / 3” from the observation. Document
scrollWidth equals clientWidth (1280). Pause, Cancel, lane actions, and
lane send stay disabled; More actions is absent.

## Workflow run on-demand — verified 1280×800 captures

Directory:
`~/.codex/workflows/screenshots/2026-11-07-harflowweb-workflow-run-on-demand/`

Captured from `/` after Needs you → Open run on Nightly dependency audit,
then Security reviewer. Appearance is the shared session theme. Headless
Chrome window 1280×800 with device scale 1; `Page.captureScreenshot` of
that viewport. PNGs are 1280×800.

The earlier folder
`~/.codex/workflows/screenshots/2026-11-06-harflowweb-workflow-run-on-demand/`
is invalid. Those PNGs are 1280×800 files whose right edge from about
x=1150 is a pixel copy of the left sidebar, so Close is hidden and the
pane is clipped. Live layout at 1280×800 has one `.hd-sidebar` (0–264)
and Close at 1242–1268. The defect was the capture method, not the app.

| File | Scenario | Viewport / PNG | Appearance / chrome |
| --- | --- | --- | --- |
| `01-on-demand-light.png` | workflow-run/on-demand | 1280×800 | light, sidebar expanded |
| `02-on-demand-dark.png` | workflow-run/on-demand | 1280×800 | dark, sidebar expanded |

Observed: one left sidebar. The graph stays visible. Security reviewer is
selected in the strip (`2 calls · one at a time`). Open pull request is
not the selected step. The pane is “Security reviewer”, caption “On
demand”, with Close visible at the pane’s top-right. The calls are
Call 2 · Done · 01:12, highlighted, then Call 1 · Done · 00:48. The shown
call is Call 2 · Codex · gpt-6-astra · HarflowMCP. The user and agent
sentences, `uv.lock`, `httpx`, `pydantic`, and
`pip-audit -r requirements.lock` with duration 0:41 are visible. The
result is Done · no advisories · 01:12. The tool row stays collapsed. The
composer is visible and disabled. A disabled zoom control labelled 70%
sits at the canvas bottom-right. Document client size is 1280×800. Close’s
box is 1242–1268 by 146–172. Docs checker stays disabled. The locked
Orchestrator card is not in the strip.

## Workflow editor — verified 1280×800 captures

Directory:
`~/.codex/workflows/screenshots/2026-11-06-harflowweb-workflow-editor/`

Captures are from `/` after Workflows → Edit on Release checklist, with Review
selected. `sips` reports 1280×800. Appearance is the shared session theme.

| File | Scenario | Viewport / PNG | Appearance / chrome |
| --- | --- | --- | --- |
| `01-workflow-editor-light-expanded.png` | earlier capture, End clipped | 1280×800 | light, sidebar expanded |
| `02-workflow-editor-dark-expanded.png` | earlier capture, End clipped | 1280×800 | dark, sidebar expanded |
| `03-release-routed-light-end.png` | Release scrolled to End | 1280×800 | light, sidebar expanded |
| `04-nightly-routed-light-loop.png` | Nightly dashed loop | 1280×800 | light, sidebar expanded |
| `05-nightly-routed-dark-loop.png` | Nightly dashed loop | 1280×800 | dark, sidebar expanded |
| `06-release-routed-dark-end.png` | Release scrolled to End | 1280×800 | dark, sidebar expanded |
| `07-orchestrator-light-agent.png` | Orchestrator Agent and Instructions | 1280×800 | light, sidebar expanded |
| `08-orchestrator-light-limits.png` | Orchestrator Limits scrolled into view | 1280×800 | light, sidebar expanded |
| `09-orchestrator-dark-limits.png` | Orchestrator Limits scrolled into view | 1280×800 | dark, sidebar expanded |
| `10-orchestrator-dark-agent.png` | Orchestrator Agent and Instructions | 1280×800 | dark, sidebar expanded |

`01` and `02` remain as the captures from before the canvas scrollport. Use
`03`–`06` for reachability.

Observed on `03` and `06`: title “Release checklist”, meta “Revision 7”,
standalone Orchestrator (locked), Security reviewer, and Docs checker. The
canvas is scrolled so End, Review, both Checks nodes, Implement changelog,
and Run tests are visible, with open chevrons. Start is off the left of the
scrollport in these End captures and comes back into view at scroll position
0. Release has no dashed loop. The inspector shows Review after the scroll,
including the instructions sentence, Claude Code, Opus 5.5, High, and a
disabled Optional switch. The footer reads “8 path nodes · 2 on demand”.
Document scrollWidth equals clientWidth (1280) and scrollHeight equals
clientHeight (800). The scrollport is 665×626, `overflow: auto`,
`scrollbar-width: thin`. At the end of the range, `scrollLeft` is 73 of 84.
End’s box is inside the port (right edge about 923, port right 940). The
computed scrollbar color is tertiary at 72% opacity: light
`color(srgb 0.373 0.376 0.396 / 0.72)`, dark
`color(srgb 0.678 0.678 0.702 / 0.72)`. The inspector body uses the same
class, `overflow: auto`, and the same color. Review stays selected.

Observed on `04` and `05`: Nightly dependency audit, Revision 2. Start, Audit
lockfiles, and End are all inside the port (content size equals the port).
The dashed loop under Audit lockfiles has `stroke-dasharray: 6, 4` and its
path numbers stay non-negative (minimum 99). Selecting End moves the
inspector to End and leaves focus on that node. The footer reads
“3 path nodes · 1 on demand”.

Observed on `07`–`10`: Release checklist with the locked Orchestrator
selected. The inspector title is Orchestrator, with the preface “Every
workflow has one. It can't be removed.” and no delete control. Agent shows
Claude Code, Opus 5.5, High, an empty turn limit, caller approvals off, and
the expanded fallback Codex · gpt-6-astra. Instructions match the specimen.
At scroll position 0 the Limits heading is at the bottom of the inspector.
Scrolling the inspector body to 255 of 255 brings Decision attempts 3,
Inspections 20, On-demand calls per decision 5, Parallel agents 4,
Transition limit 100, and the closing caption fully inside the body. The
orchestrator stays on the standalone strip. The canvas still has eight
connectors and no orchestrator node. The inspector scrollbar in dark is
tertiary at 72% opacity. Edit with agent, Discard, Save, and Run stay
disabled. The existing Mock engine badge overlaps Run.

The canvas port accepts focus. A synthetic Left key from the browser tool
did not move `scrollLeft`; that tool dispatches an untrusted DOM event, so
it does not exercise the browser’s native arrow-key scrolling. The port
does not intercept keys. The existing Mock engine badge overlaps the
disabled Run control. Loading, error, and adaptive editor states have no
approved specimen and were not captured as specimens.

## Design provenance for this inspection

- HarflowDesign commit `3643d083700be4032c93237813b573d04bab6ab1`
- Workflows: `v2/scripts/screens-workflows.js` (`workflows/list`, `workflows/empty`)
- Resources: `v2/scripts/screens-resources.js` (`resources/slots` light/dark)
- Statistics: `v2/scripts/screens-statistics.js` (`statistics/overview` light/dark)
- Task: `v2/scripts/screens-task.js` (`task/running`, `task/failed`, and
  `task/done` transcript+summary+Changes light/dark)
- Settings: `v2/scripts/screens-settings.js` (`settings/general`,
  `settings/harnesses`, and `settings/mcp-approvals` light/dark)
- Needs you: `v2/scripts/screens-needs-you.js` (`needs-you/waiting` and
  `needs-you/empty` light/dark); loading main-pane pin HarflowDesign `9d19fd7`
  `v2/scripts/screens-loading-more.js` + `skeleton-specs.js` spec `needs-you`
  (implemented main-pane only; full `SB` / minimum not accepted)
- First-load skeletons (same pin): `v2/scripts/screens-loading-work.js`,
  `screens-loading-more.js`, `skeleton-specs.js` — see the 2026-11-11 table
  above for preview scenario ids
- Workflow run: `v2/scripts/screens-workflows.js` (`workflows/run` light/dark)
- Workflow run graph: `v2/scripts/screens-workflow-run.js`
  (`workflow-run/graph-needs-you`, `workflow-run/on-demand`, and
  `workflow-run/parallel` light/dark)
- Parallel group: `v2/scripts/screens-parallel-group.js`
  (`parallel-group/lanes` at HarflowDesign `17739e4`)
- Workflow editor: `v2/scripts/screens-workflow-editor.js`
  (`workflow-editor/node-selected` light/dark)
- Observed in the running Vite app (not substituted from hosted design)

## Checks performed

- Keyboard: New task / Needs you / Workflows / Resources / Statistics / Settings
  are buttons;
  unmapped task destinations and Install announce unavailable in accessible names.
  Statistics period segment is a keyboard-operable button group (`aria-pressed`).
  Mapped running task rows open the transcript; the Parallel group Running row
  is keyboard-reachable and opens `parallel-group/lanes`; tool heads on task
  transcripts toggle with Enter/Space; Parallel group tool heads stay collapsed
  and disabled.
- Focus: theme, nav, tool disclosures, and range controls remain operable after
  route changes.
- Overflow: recent work scrolls in the sidebar; resources, statistics, and task
  pages fit 1280×800 without document-level horizontal overflow.
- Product search omitted per accepted coverage ledger; statistics range retained;
  task-level tabs / right pane omitted for this running-task slice.
- Empty workflows specimen copy verified (`No workflows yet` + create CTAs).
- Resources shows populated, full-with-waiters, zero-holder, and not-installed
  cards plus the waiting list from the approved specimen.
- Statistics chart exposes `role="img"` summary text plus an `.hd-sr` daily data
  table; harness table is visible.
- Running-task follow-up send stays disabled; Stop reports unavailable without
  mutation.
- Failed-task omits Stop and running chrome; Retry / Copy resume / follow-up
  send report unavailable without mutation or generated shell commands.
- Completed-task omits Stop, failure banner, and Retry; follow-up send stays
  disabled; right pane is not present (out of scope for this assignment).

## Centered composer + sidebar redraw (Design 854caae) — inspection checklist

Pinned commit: HarflowDesign `854caae4d474536f84e6e911ff96d48c4ada008b`
(app frames identical to `19365d9`; Unavailable harness always disabled in
`centered-harness-open`). Preview scenarios under `/preview` (mock-only). Check
each state in light and dark. Compare against a local HTTP server serving that
commit’s `v2/index.html` (do not use a later Design HEAD).

| Design route | Preview scenario | What to confirm |
| --- | --- | --- |
| `new-task/centered-empty` | Populated | Centered greeting/composer/status; empty draft; Start disabled |
| `new-task/centered-loading` | Composer loading | Status “Choose a qualified harness and model.”; Start disabled |
| `new-task/centered-unqualified` | Composer unqualified | Same qualification copy; Start disabled |
| `new-task/centered-invalid` | Composer invalid | Options open; turns `0`; validation covers greeting at minimum |
| `new-task/centered-starting-plain` | Composer starting | No visible status row; Start named “Starting task”; StatusRegion announces “Starting task…”; Resolve held start |
| `new-task/centered-refused` | Composer refused | Refuse shows code+reason; draft preserved |
| `new-task/centered-options-closed` | Composer options closed | Customized dot; options collapsed |
| `new-task/centered-harness-open` | Composer harness open | Labelled Harness/Model selects; Unavailable selected+always disabled; `aria-describedby` hint; Escape leaves picker open |
| `sidebar/centered-collapsed` | Sidebar collapsed | Rail only; expand + route aria-current |
| `sidebar/centered-minimum` | Sidebar minimum | 1000×620 preview frame; single sidebar scroll body |

Hosted `https://design.harflow.dev/v2` may be newer than `854caae`; citations
remain the immutable commit above.

## Task transcript + Events redraw (Design 854caae) — inspection checklist

Pinned commit: HarflowDesign `854caae4d474536f84e6e911ff96d48c4ada008b`.
Sources: `v2/scripts/screens-transcript.js`, `v2/scripts/transcript-screen.js`,
`v2/scripts/d2b-proposal.js`. Serve that commit’s `v2/index.html` locally.
Check each state in light and dark, Events closed and open (`/events`).

| Design route | Preview scenario | What to confirm |
| --- | --- | --- |
| `task/transcript-observed` | Transcript observed | Request provenance; caught-up boundary; qualified tool totals |
| `task/transcript-loading` | Transcript loading | Independent loading placeholders; no zero totals |
| `task/transcript-partial` | Transcript partial | Truncated request; capture-gap copy; stub + ordering in Events |
| `task/transcript-unavailable` | Transcript unavailable | Read refusal; Done/Running status unchanged; no request text |
| `task/transcript-integrity-failed` | Transcript integrity failed | Withheld request absent from DOM; task facts remain |
| `task/transcript-reconnecting` | Transcript reconnecting | Cached rows kept; Retry; Load current activity for source change |
| `task/transcript-capacity` | Transcript capacity | Limit notice; rows/position kept; qualified totals may remain |
| `task/transcript-sources` | Transcript sources | Tool disclosure in transcript; stub, ordering, Recovered message in Events |
| `…/events` (all eight) | scenario id `transcript-*/events` | Pane open at load via route suffix; Changes/Artifacts disabled with explanation |

Honesty: Copy record copies exact normalized JSON (mocked clipboard in tests);
never claim success without a copy. Live region (`aria-live=polite`) announces
history actions. Restore-anchor misses announce the warning, not success.
Pinned transcript states omit Summary; `task/done` still shows its fixture summary.
Earlier/fresh rows are per-observation prototypes; reading windows merge across
later observations without discarding loaded rows.

## M05 task status screen — verified 1280×800 captures

Directory:
`~/.codex/workflows/screenshots/2026-11-14-harflowweb-task-statuses/verified-1280x800/`

Capture script (outside repo):
`~/.codex/workflows/screenshots/2026-11-14-harflowweb-task-statuses/capture-task-statuses.mjs`

Runs `vite preview` on the built app, opens `/preview#<scenario>` with Playwright,
hides `.hw-preview__panel` and `.hw-mock-badge`, clamps `.hw-preview__app` to
1280×800 without document scrollbars, and screenshots the app frame. Light and
dark use `prefers-color-scheme` emulation. Dimensions verified with `sips` after
capture.

### Retake (2026-11-14, after the review fixes)

The first set was drawn on the older transcript surface (speaker labels,
history header, full-width body, notices below the transcript) and was
replaced. The retake draws the M05 column from Design `6e31cd7` and was checked
against the design in headless Chrome:

- Main-column `innerText` (excluding `.hd-pane` and `.hd-sr`) compared with the
  design `.hd-m05-column` for all 16 states: identical, and the composer
  placeholders match. The top-bar title, badge and meta text match too; the
  design's chips are out of scope.
- Boxes at 1280×800 for `task-running-stop` and `task-stop-requested`: column
  x 264, transcript 760 wide centred, request y 68, notice y 120 (54 high),
  first row y 120 and 190, banner and composer boxes match within the design
  window's 1 px border (the composer is 88 px high at y 696 against 694).
- `task-loading`: skeleton rows sit at the design's coordinates (transcript
  pinned to 447 px, `--content-width`, no full-width body). The composer frame
  has the design's hint line and arrow send. The fixed `StatusRegion` bar
  ("Loading task") overlays the lower edge of the composer in captures; this
  predates the retake and is the app's live-region text, not hidden.
- Previously approved screens: a pixel comparison of all 113 scenarios shared
  with `103f624` shows no change except the three migration recaptures
  (`task-running`, `task-failed`, `task-loading`) and the D2B task screens
  (`transcript-*`, `transcript-*/events`, `task-changes-loading`,
  and, at that time, `task-events-loading`, which since the Events slice is the
  M05 Events tab loading body and no longer evidence for the transcript Events
  loading body), whose follow-up composer now has the design's
  `Queue a message…` copy (earlier in this slice) and 88 px geometry. Those 18
  scenarios are recaptured under `previously-approved-recaptures/`
  (`transcript-*__events-<appearance>.png` for the Events variants). Removing
  the global `.hd-btn[aria-disabled]` dimming leaves `NeedsYouCard`,
  `PendingLaunchesView` and every other screen as at `103f624`.

### Checklist (per scenario)

- [x] Badge label matches Design specimen (elapsed suffix where drawn)
- [x] Notice title/body when the state maps a notice (stop-requested, settling,
      continued, reconstructed, status unavailable), between the request head
      and the first row
- [x] Banner title/body/actions when mapped (failed, cancelled, timed out,
      supervision, launch-unknown), after the last row; caption after the
      banner box
- [x] Composer placeholder/Stop mode matches running vs locked states
- [x] No scenario panel or Mock engine badge visible in the clip
- [x] PNG is exactly 1280×800 (`sips -g pixelWidth -g pixelHeight`)
- [x] Every light capture opened and compared with the drawing; remaining
      differences are listed in `docs/review-notes.md` (settling pane, top-bar
      chips, send-button state)

### Files (16 M05 states + 3 migration recaptures × light/dark)

| Scenario id | Design route (M05) |
| --- | --- |
| `task-running-stop` | `task/running-stop` |
| `task-stop-requested` | `task/stop-requested` |
| `task-cancelled` | `task/cancelled` |
| `task-timed-out` | `task/timed-out` |
| `task-settling` | `task/settling` |
| `task-unknown-failed` | `task/unknown-failed` |
| `task-unknown-done` | `task/unknown-done` |
| `task-owner-lost` | `task/owner-lost` |
| `task-unverified` | `task/unverified` |
| `task-launch-unknown` | `task/launch-unknown` |
| `task-status-unavailable` | `task/status-unavailable` |
| `task-pending` | `task/pending` |
| `task-taken-over` | `task/taken-over` |
| `task-continue-starting` | `task/continue-starting` |
| `task-continue-started` | `task/continue-started` |
| `task-failed-continue` | `task/failed-continue` |
| `task-running` | legacy alias of `task-running-stop` |
| `task-failed` | legacy alias of `task-failed-continue` |
| `task-loading` | `task/loading` skeleton (Design `9d19fd7`) |

Filename pattern: `<scenario-id>-light.png` / `<scenario-id>-dark.png`.

## M05 G-OVERFLOW — verified 1280×800 captures

Directory:
`~/.codex/workflows/screenshots/2026-11-14-harflowweb-task-overflow-dialogs/`

- `verified-1280x800/` — six overflow/dialog scenarios × light/dark (12 PNGs)
- `previously-approved-recaptures/` — ready M05 task status screens that
  gained the More button (19 scenarios × light/dark = 38 PNGs). The
  `transcript-*` screens (closed and `/events`) draw no More anchor, as in the
  design, and were compared pixel-for-pixel against a build of the pre-slice
  commit `5aba2fb` (`transcript-comparison/`); they are unchanged.

Capture script (outside repo):
`~/.codex/workflows/screenshots/2026-11-14-harflowweb-task-overflow-dialogs/capture-overflow.mjs`

Same method as the M05 task-status captures (Playwright, 1280×800 app frame,
panel and mock badge hidden). Dimensions verified with `sips`.

| Scenario id | Design route (M05) |
| --- | --- |
| `task-overflow-running` | `task/overflow-running` |
| `task-overflow-settled` | `task/overflow-settled` |
| `task-overflow-subtask` | `task/overflow-subtask` |
| `task-stop-dialog` | `task/stop-dialog` |
| `task-stop-dialog-earlier-turns` | `task/stop-dialog-earlier-turns` |
| `task-takeover-dialog` | `task/takeover-dialog` |

## M05 G-DIFF Changes — verified 1280×800 captures

Directory:
`~/.codex/workflows/screenshots/2026-11-14-harflowweb-task-changes/`

Design pin `6e31cd7`. Light and dark under `verified-1280x800/` for the fifteen
G-DIFF scenarios. Recaptures of `task-done` and `task-overflow-settled` under
`previously-approved-recaptures/`. Transcript screens under
`transcript-comparison/` are byte-identical to `b60b2fc` baselines.
Tab-bar recaptures after Events became enabled live in the Events slice folder
below.

| Scenario id | Design route (M05) |
| --- | --- |
| `task-changes-single` | `task/changes-single` |
| `task-changes-multi` | `task/changes-multi` |
| `task-changes-multi-limited` | `task/changes-multi-limited` |
| `task-changes-same-path` | `task/changes-same-path` |
| `task-changes-row-states` | `task/changes-row-states` |
| `task-changes-incomplete` | `task/changes-incomplete` |
| `task-changes-not-captured` | `task/changes-not-captured` |
| `task-changes-unmerged` | `task/changes-unmerged` |
| `task-changes-running` | `task/changes-running` |
| `task-changes-zero` | `task/changes-zero` |
| `task-changes-no-repository` | `task/changes-no-repository` |
| `task-changes-text` | `task/changes-text` |
| `task-changes-loading` | `task/changes-loading` |
| `task-changes-error` | `task/changes-error` |
| `task-changes-turns` | `task/changes-turns` |

## M05 Events tab — verified 1280×800 captures

Directory:
`~/.codex/workflows/screenshots/2026-11-15-harflowweb-task-events/`

Design pin `6e31cd7`. Capture script: `capture-events.mjs`. Text compare:
`compare-text.mjs` (`COMPARE_MODE=events` / `changes`). Light and dark under
`verified-1280x800/` for the seven Events scenarios. Recaptures of `task-done`,
`task-overflow-settled`, and all fifteen `task-changes-*` scenarios (enabled
Events tab) under `previously-approved-recaptures/`. Transcript closed and
`/events` captures under `transcript-comparison/` are byte-identical to
`f1da745` (`current/` vs `baseline-f1da745/`, 32 PNGs).

| Scenario id | Design route (M05) |
| --- | --- |
| `task-events-populated` | `task/events-populated` |
| `task-events-page` | `task/events-page` |
| `task-events-page-error` | `task/events-page-error` |
| `task-events-not-started` | `task/events-not-started` |
| `task-events-loading` | `task/events-loading` |
| `task-events-empty` | `task/events-empty` |
| `task-events-error` | `task/events-error` |

## Limitations

- Pixel fidelity to native materials is not claimed.
- Workflows/resources/statistics/task unavailable and partial treatments, and
  Needs you unavailable/partial, are proposals, not approved specimens. First-load
  skeletons for those families (and Settings) are approved at `9d19fd7` and
  implemented where the mirrored loaded screen exists; Needs you loading stays
  main-pane only. Workflow run / editor **validation, error, and adaptive**
  states remain proposals. MCP approvals Add and Remove stay disabled, so the
  expanded list is a read-only fixture view.
  recovery stays outside this slice. Parallel is the Nightly lanes capture
  above. Parallel group is the Review preload bridge capture target above.
  The on-demand inspector is the Security reviewer state above. The
  locked Orchestrator strip card is a later design commit and is not on this
  screen.
  At 1280×800 the scaled
  Release checklist board is wider than the visible canvas. The inner
  scrollport reaches End; `01` and `02` still show the earlier clipped frame.
  The Nightly orchestrator uses the same inspector sections with separate
  fixture instructions and limits. Those values are not a second design
  specimen.
- Empty workflows and resources screenshots used `/preview` with the scenario
  panel hidden. Statistics and running-task verification use `/` to avoid the
  preview-grid capture trap described above.
- Approved Resources/Statistics capacity states (Design `be78fa4`) are reachable
  from `/preview` (`resources-*` / `statistics-*` gap routes). Over-capacity,
  unsupported, unavailable (including permission message), empty, and stale are
  drawn; release/repair/configuration stay unavailable.
- Statistics All time was retired (Design `be78fa4`); the Period control offers
  only 7 days and 30 days (30 days default).
- No public ctl statistics or transcript contract; success rate / median / cost
  and transcript blocks are fixture facts with explicit coverage gates.
- Running-, failed-, and completed-task captures omit specimen right-pane /
  more-actions chrome (out of scope). Completed captures therefore do **not**
  claim full `task/done` specimen coverage.
- Completed summary / tool results are fixture-reported evidence only.

## Task pane layout and top bar — 2026-11-15

Design pin: HarflowDesign `40b8a19`. Captures:
`~/.codex/workflows/screenshots/2026-11-15-harflowweb-task-pane-topbar/verified/`
(18 PNGs: nine states × light/dark). Design references in
`design-reference/`. Recaptures of prior panes in
`previously-approved-recaptures/`.

| Design state | Preview scenario | Frame |
| --- | --- | --- |
| `task/pane-running-closed` | `pane-running-closed` | 1280×800 |
| `task/pane-running-open` | `pane-running-open` | 1280×800 |
| `task/pane-failed-closed` | `pane-failed-closed` | 1280×800 |
| `task/pane-split` | `pane-split` | 1280×800 |
| `task/pane-overlay` | `pane-overlay` | 1000×620 |
| `task/loading-pane` | `loading-pane` | 1280×800 |
| `task/topbar-facts` | `topbar-facts` | 1280×800 |
| `task/topbar-resource` | `topbar-resource` | 1280×800 |
| `task/topbar-minimum` | `topbar-minimum` | 1000×620 |

Measured at capture: `pane-overlay` `.hd-main` is 736px with
`hd-m05-body--overlay` and absolute pane. `npm run verify` warnings 14;
`npm run lint` clean. See `docs/review-notes.md` for deliberate deviations.

## Loading states with a known title (2026-12-17)

Not captured. The five approved states (Design `9709483`) are checked by
`src/features/KnownTitleLoading.test.tsx` for structure only. The rows above
for `parallel-group/loading`, `loading-minimum` and `loading-two` record the
retired designs; their scenarios are now `parallel-group-loading-known-title`,
`parallel-group-loading-known-title-minimum` and
`parallel-group-loading-two-known-title`. The `task-loading` rows above were
captured with the title known; that scenario now opens before the listing is
read, and `task-loading-known-title` is the state those captures show.

## Loading states with a known workflow name (2026-12-17)

Not captured. The five approved states (Design `6af0eaa`) are checked by
`src/features/WorkflowKnownNameLoading.test.tsx` for structure only. The
`workflow-editor-loading` and `workflow-editor-loading-minimum` rows above were
captured with the Workflows list read; both scenarios now open before the list
is read, which matches their drawings, and `workflow-editor-loading-known-title`
is the state with the name.

