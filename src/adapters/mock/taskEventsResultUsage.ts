import type { TaskObservation, TaskSummary } from '../../model'
import { doneConversationWithoutSummary } from './taskConversationFixtures'
import { TASK_EVENTS_RESULT_USAGE_ID } from './taskEventsFixtureIds'

const RESULT_USAGE_SUMMARY: TaskSummary = {
  heading: 'Summary',
  segments: [
    {
      kind: 'paragraph',
      runs: [
        {
          kind: 'text',
          value:
            'Updated the delivery queue to enforce a retry budget of five attempts per target in each hour. When the budget is exhausted, the delivery is marked exhausted rather than retried indefinitely.',
        },
      ],
    },
    {
      kind: 'paragraph',
      runs: [
        {
          kind: 'text',
          value:
            'Added tests covering the retry window, budget exhaustion and independent targets. The delivery queue tests passed. Existing deliveries are unchanged until their next scheduled attempt.',
        },
      ],
    },
  ],
}

/** Completed Events specimen without Summary in the activity feed. */
export function resultUsageExtra(
  notices: readonly string[],
): Partial<TaskObservation> {
  return {
    notices: [...notices],
    turnCount: 3,
    conversation: doneConversationWithoutSummary(),
    summary: RESULT_USAGE_SUMMARY,
    elapsedSeconds: 1264,
    usage: {
      inputTokens: 12430,
      outputTokens: 2104,
      costUsd: null,
    },
  }
}

export { TASK_EVENTS_RESULT_USAGE_ID }
