import { describe, expect, it } from 'vitest'
import type { WorkflowRunGoalRevision } from '../model'
import { GOAL_COPY, workflowRunGoalFormAllowed, workflowRunGoalView } from './workflowRunGoal'

const GOAL = { text: 'Goal text', assessment: 'Assessment: in progress' }
const REVISABLE: WorkflowRunGoalRevision = {
  revision: 2,
  history: [],
  control: { allowed: true },
  answeredElsewhere: null,
}

describe('run goal view (Design 461e10c, Messages and goal)', () => {
  it('uses the drawn and Mac copy', () => {
    expect(GOAL_COPY.revisionLabel(3)).toBe('Goal · revision 3')
    expect(GOAL_COPY.fieldLabel).toBe('Revised workflow goal')
    expect(GOAL_COPY.sharedAnswering).toBe(
      'The original caller can also answer. Whichever answers first is used.',
    )
    expect(GOAL_COPY.failureTitle).toBe("Couldn't save the goal.")
    expect(GOAL_COPY.draftKept).toBe('Your draft is preserved.')
  })

  it('keeps the approved GOAL block, with Revise goal unavailable, when the run reports no revision facts', () => {
    expect(workflowRunGoalView(GOAL, undefined, null)).toEqual({
      kind: 'block',
      label: 'GOAL',
      text: 'Goal text',
      assessment: 'Assessment: in progress',
      history: [],
      revise: { kind: 'unobserved' },
    })
    expect(workflowRunGoalView(GOAL, undefined, { draft: 'Draft', failure: null }).kind).toBe(
      'block',
    )
  })

  it('offers Revise goal and opens the form with the revision label', () => {
    const block = workflowRunGoalView(GOAL, REVISABLE, null)
    expect(block).toMatchObject({ kind: 'block', label: 'GOAL', revise: { kind: 'open' } })
    expect(workflowRunGoalView(GOAL, REVISABLE, { draft: 'Draft', failure: null })).toEqual({
      kind: 'form',
      label: 'Goal · revision 2',
      draft: 'Draft',
      failure: null,
    })
  })

  it('labels a revised goal and lists earlier revisions newest first', () => {
    const view = workflowRunGoalView(
      GOAL,
      {
        ...REVISABLE,
        revision: 3,
        history: [
          { revision: 2, text: 'Second' },
          { revision: 1, text: 'First' },
        ],
      },
      null,
    )
    expect(view).toMatchObject({
      kind: 'block',
      label: 'Goal · revision 3',
      history: [
        { label: 'Revision 2', text: 'Second' },
        { label: 'Revision 1', text: 'First' },
      ],
    })
  })

  it('shows the refusal reason and never opens the form while refused', () => {
    const refused = { ...REVISABLE, control: { allowed: false as const, reason: 'Waiting.' } }
    expect(workflowRunGoalFormAllowed(refused)).toBe(false)
    expect(workflowRunGoalView(GOAL, refused, { draft: 'Draft', failure: null })).toMatchObject({
      kind: 'block',
      revise: { kind: 'refused', reason: 'Waiting.' },
    })
  })

  it("replaces the block with the caller's answer and the saved draft", () => {
    const answered = {
      ...REVISABLE,
      answeredElsewhere: { callerAnswer: 'Caller', savedDraft: 'Mine' },
    }
    expect(workflowRunGoalFormAllowed(answered)).toBe(false)
    expect(workflowRunGoalView(GOAL, answered, { draft: 'Mine', failure: null })).toEqual({
      kind: 'answered-elsewhere',
      callerAnswer: 'Caller',
      savedDraft: 'Mine',
    })
  })
})
