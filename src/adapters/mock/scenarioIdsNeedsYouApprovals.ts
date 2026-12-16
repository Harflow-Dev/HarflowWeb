import type { NeedsYouQuestionsScenarioId } from './scenarioIdsNeedsYouQuestions'

/** Scenario ids for approved needs-you/approval-* states (Design 56b49cb). */
export type NeedsYouApprovalsScenarioId =
  | 'needs-you-approval-stale'
  | 'needs-you-approval-expired'
  | 'needs-you-answered-elsewhere'
  | 'needs-you-checkpoint-stale'
  | 'needs-you-cross-surface'

/** Needs you approval and workflow question scenario ids together. */
export type NeedsYouScenarioId =
  | NeedsYouApprovalsScenarioId
  | NeedsYouQuestionsScenarioId
