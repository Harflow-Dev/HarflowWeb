/**
 * Approved needs-you/workflow-question* scenarios (HarflowDesign 461e10c,
 * v2/scripts/states-workflow-questions.js; approved 2026-11-17 at 9093e75),
 * each with its 1000 × 620 twin.
 */
import {
  WORKFLOW_QUESTION_DRAFT,
  WORKFLOW_QUESTION_ITEM_ID,
  workflowQuestionNeedsYouLoad,
  type WorkflowQuestionFixture,
} from './needsYouQuestionFixtures'
import { accepted, base, readyContext } from './scenarioBase'
import type { ScenarioDefinition } from './scenarios'
import type { NeedsYouQuestionsScenarioId } from './scenarioIdsNeedsYouQuestions'

type QuestionState = {
  readonly id: NeedsYouQuestionsScenarioId
  readonly fixture: WorkflowQuestionFixture
  readonly label: string
  readonly design: string
  readonly note: string
  /** The design keeps an unsent local draft in these states. */
  readonly draft: boolean
}

const STATES: readonly QuestionState[] = [
  {
    id: 'needs-you-workflow-question',
    fixture: 'open',
    label: 'Workflow question',
    design: 'workflow-question',
    note: 'Free-text answer; Send answer stays unavailable.',
    draft: false,
  },
  {
    id: 'needs-you-workflow-question-offered',
    fixture: 'offered',
    label: 'Workflow question · offered answers',
    design: 'workflow-question-offered',
    note: 'Usage-limit question with only the offered answers, unavailable.',
    draft: false,
  },
  {
    id: 'needs-you-workflow-question-answered',
    fixture: 'answered',
    label: 'Workflow question · answered elsewhere',
    design: 'workflow-question-answered',
    note: 'Caller receipt and the unsent local draft; no answer controls.',
    draft: true,
  },
  {
    id: 'needs-you-workflow-question-unavailable',
    fixture: 'unavailable',
    label: 'Workflow question · source unavailable',
    design: 'workflow-question-unavailable',
    note: 'Last known question; draft and controls disabled; Try again reports the current observation.',
    draft: true,
  },
]

function scenario(state: QuestionState, minimum: boolean): ScenarioDefinition {
  const suffix = minimum ? '-minimum' : ''
  return base({
    id: `${state.id}${suffix}` as NeedsYouQuestionsScenarioId,
    label: `Needs you · ${state.label}${minimum ? ' · minimum' : ''}`,
    description: `Approved needs-you/${state.design}${suffix} (Design 461e10c). ${state.note}`,
    context: readyContext(),
    needsYou: workflowQuestionNeedsYouLoad(state.fixture),
    startOutcome: accepted,
    holdStart: false,
    seed: {
      openRoute: 'needs-you',
      ...(minimum ? { frame: 'minimum' as const } : {}),
      ...(state.draft
        ? {
            needsYouQuestionDrafts: [
              { itemId: WORKFLOW_QUESTION_ITEM_ID, text: WORKFLOW_QUESTION_DRAFT },
            ],
          }
        : {}),
    },
  })
}

/** Eight approved workflow question states (four plus 1000 × 620 twins). */
export const NEEDS_YOU_QUESTION_SCENARIOS: readonly ScenarioDefinition[] =
  STATES.flatMap((state) => [scenario(state, false), scenario(state, true)])
