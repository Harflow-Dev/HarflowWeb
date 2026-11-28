/**
 * Sidebar Recent work history scenarios (Design 70d94ef sidebar/history-*).
 */
import { RETRY_BUDGET_DONE_TASK_ID } from './taskFixtures'
import { accepted, base, readyContext } from './scenarioBase'
import type { ScenarioDefinition } from './scenarios'
import {
  historyEmptySidebar,
  historyErrorSidebar,
  historyOlderSidebar,
  historyReconnectingSidebar,
  historyRetainedSidebar,
} from './sidebarHistoryFixtures'

function historyScenario(
  id: ScenarioDefinition['id'],
  label: string,
  description: string,
  sidebar: ReturnType<typeof historyEmptySidebar>,
  openTask: boolean,
): ScenarioDefinition {
  return base({
    id,
    label,
    description,
    context: readyContext(sidebar),
    startOutcome: accepted,
    holdStart: false,
    ...(openTask
      ? {
          seed: {
            openTaskId: RETRY_BUDGET_DONE_TASK_ID,
            eventsPaneOpen: true,
          },
        }
      : {}),
  })
}

export const SIDEBAR_HISTORY_SCENARIOS: readonly ScenarioDefinition[] = [
  historyScenario(
    'sidebar-history-empty',
    'Sidebar history empty',
    'Approved sidebar/history-empty (Design 70d94ef). No running work; no recent rows; empty notes; new-task main.',
    historyEmptySidebar(),
    false,
  ),
  historyScenario(
    'sidebar-history-older',
    'Sidebar history older',
    'Approved sidebar/history-older (Design 70d94ef). Loaded rows kept; Loading older work…; task/done for retry-budget.',
    historyOlderSidebar(),
    true,
  ),
  historyScenario(
    'sidebar-history-error',
    'Sidebar history error',
    'Approved sidebar/history-error (Design 70d94ef). Loaded rows kept; Retry older work; task/done for retry-budget.',
    historyErrorSidebar(),
    true,
  ),
  historyScenario(
    'sidebar-history-reconnecting',
    'Sidebar history reconnecting',
    'Approved sidebar/history-reconnecting (Design 70d94ef). Loaded rows kept; reconnect note; task/done for retry-budget.',
    historyReconnectingSidebar(),
    true,
  ),
  historyScenario(
    'sidebar-history-retained',
    'Sidebar history retained',
    'Approved sidebar/history-retained (Design 70d94ef). Retained page is events-reader; retry-budget stays selected off-page.',
    historyRetainedSidebar(),
    true,
  ),
]
