import type {
  NeedsYouLoad,
  NeedsYouQuestionAnswerForm,
  NeedsYouQuestionStanding,
  NeedsYouWorkflowQuestion,
} from '../../model'
import {
  nightlyPublishNeedsYouApproval,
  slotReleaseNeedsYouApproval,
} from './needsYouApprovalFixtures'
import { NIGHTLY_AUDIT_RUN_ID } from './workflowExecutionFixtures'

/**
 * Approved needs-you/workflow-question* specimens (HarflowDesign 461e10c,
 * v2/scripts/states-workflow-questions.js; approved 2026-11-17 at 9093e75).
 * The question replaces only the task question card of needs-you/waiting.
 * Question prose, answer, receipt time and draft are design fixture wording.
 */
export const WORKFLOW_QUESTION_ITEM_ID = 'question-nightly-environment'
export const WORKFLOW_QUESTION_DRAFT = 'Check production first'
/** 16 Nov 2026, 09:30 UTC. */
export const WORKFLOW_QUESTION_ANSWERED_AT = 1794821400

const FREE_TEXT_PROMPT = 'Which environment should the dependency audit use?'
const USAGE_LIMIT_PROMPT =
  'The harness reached its usage limit. How should this run continue?'

function workflowQuestion(
  prompt: string,
  answerForm: NeedsYouQuestionAnswerForm,
  standing: NeedsYouQuestionStanding,
): NeedsYouWorkflowQuestion {
  return {
    kind: 'question',
    id: WORKFLOW_QUESTION_ITEM_ID,
    prompt,
    context: {
      kind: 'workflow',
      title: 'Nightly dependency audit',
      step: 'Check dependencies',
      waitingLabel: 'waiting 12m',
      runId: NIGHTLY_AUDIT_RUN_ID,
    },
    answerForm,
    standing,
  }
}

export type WorkflowQuestionFixture =
  | 'open'
  | 'offered'
  | 'answered'
  | 'unavailable'

export function workflowQuestionFixture(
  which: WorkflowQuestionFixture,
): NeedsYouWorkflowQuestion {
  if (which === 'offered') {
    // Synthetic usage-limit choices; contextual, not a universal menu.
    return workflowQuestion(
      USAGE_LIMIT_PROMPT,
      { kind: 'offered', answers: ['retry', 'switch'] },
      { kind: 'open' },
    )
  }
  if (which === 'answered') {
    return workflowQuestion(
      FREE_TEXT_PROMPT,
      { kind: 'free_text' },
      {
        kind: 'answered',
        answeredBy: 'caller',
        answeredAt: WORKFLOW_QUESTION_ANSWERED_AT,
        answer: 'Use staging',
      },
    )
  }
  return workflowQuestion(
    FREE_TEXT_PROMPT,
    { kind: 'free_text' },
    which === 'unavailable' ? { kind: 'unavailable' } : { kind: 'open' },
  )
}

/** needs-you/waiting with the workflow question in the question card's place. */
export function workflowQuestionNeedsYouLoad(
  which: WorkflowQuestionFixture,
): NeedsYouLoad {
  return {
    kind: 'ready',
    observation: {
      coverage: 'complete',
      coverageNote: null,
      items: [
        slotReleaseNeedsYouApproval(),
        nightlyPublishNeedsYouApproval(),
        workflowQuestionFixture(which),
      ],
    },
  }
}
