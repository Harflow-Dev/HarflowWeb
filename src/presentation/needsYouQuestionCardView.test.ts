import { describe, expect, it } from 'vitest'
import {
  WORKFLOW_QUESTION_ITEM_ID,
  workflowQuestionFixture,
} from '../adapters/mock/needsYouQuestionFixtures'
import { isNeedsYouWaitingItem } from '../model'
import { EMPTY_NEEDS_YOU_CHROME, leaveNeedsYouChrome } from './needsYouChrome'
import {
  pruneQuestionRereads,
  withQuestionDraft,
  withQuestionReread,
} from './needsYouQuestionChrome'
import { needsYouQuestionCardView } from './needsYouQuestionCardView'

const ID = WORKFLOW_QUESTION_ITEM_ID

describe('needsYouQuestionCardView', () => {
  it('open free text: shared note, empty draft, no unavailable notice', () => {
    const view = needsYouQuestionCardView(
      workflowQuestionFixture('open'),
      EMPTY_NEEDS_YOU_CHROME,
    )
    expect(view.source).toBe(
      'Workflow: Nightly dependency audit · step Check dependencies',
    )
    expect(view.openLink.kind).toBe('run')
    expect(view.body).toEqual({
      kind: 'ask',
      shared: 'The caller and Harflow can both answer this question.',
      unavailable: null,
      disabled: false,
      form: { kind: 'free_text', draft: '' },
    })
  })

  it('offered: exactly the observed answers', () => {
    const view = needsYouQuestionCardView(
      workflowQuestionFixture('offered'),
      EMPTY_NEEDS_YOU_CHROME,
    )
    expect(view.body.kind === 'ask' && view.body.form).toEqual({
      kind: 'offered',
      lead: 'Choose one of the offered answers.',
      answers: ['retry', 'switch'],
    })
  })

  it('answered: receipt title by role, UTC time, draft only when non-blank', () => {
    const item = workflowQuestionFixture('answered')
    const blank = needsYouQuestionCardView(
      item,
      withQuestionDraft(EMPTY_NEEDS_YOU_CHROME, ID, '   '),
    )
    expect(blank.body).toEqual({
      kind: 'answered',
      title: 'Already answered by the caller',
      time: 'Nov 16, 2026, 9:30 AM',
      answer: 'Use staging',
      draft: null,
    })
    const drafted = needsYouQuestionCardView(
      item,
      withQuestionDraft(EMPTY_NEEDS_YOU_CHROME, ID, 'Check production first'),
    )
    expect(drafted.body.kind === 'answered' && drafted.body.draft).toBe(
      'Check production first',
    )
    const byHarflow = needsYouQuestionCardView(
      {
        ...item,
        standing: {
          kind: 'answered',
          answeredBy: 'monitor',
          answeredAt: 1794821400,
          answer: null,
        },
      },
      EMPTY_NEEDS_YOU_CHROME,
    )
    expect(byHarflow.body).toMatchObject({
      title: 'Already answered in Harflow',
      answer: null,
    })
  })

  it('unavailable: disabled, Try again result only after a re-read', () => {
    const item = workflowQuestionFixture('unavailable')
    const before = needsYouQuestionCardView(item, EMPTY_NEEDS_YOU_CHROME)
    expect(before.body).toMatchObject({
      disabled: true,
      unavailable: {
        text: 'Harflow could not read this request right now.',
        rereadResult: null,
      },
    })
    const after = needsYouQuestionCardView(
      item,
      withQuestionReread(EMPTY_NEEDS_YOU_CHROME, ID),
    )
    expect(after.body).toMatchObject({
      unavailable: { rereadResult: 'Still unavailable. Your draft is kept.' },
    })
  })

  it('unmapped run keeps Open run unavailable', () => {
    const item = workflowQuestionFixture('open')
    const view = needsYouQuestionCardView(
      { ...item, context: { ...item.context, runId: null } },
      EMPTY_NEEDS_YOU_CHROME,
    )
    expect(view.openLink).toEqual({
      kind: 'run_unavailable',
      title: 'Nightly dependency audit',
    })
  })
})

describe('workflow question chrome and waiting', () => {
  it('an answered question no longer waits; open and unavailable do', () => {
    expect(isNeedsYouWaitingItem(workflowQuestionFixture('open'))).toBe(true)
    expect(isNeedsYouWaitingItem(workflowQuestionFixture('unavailable'))).toBe(true)
    expect(isNeedsYouWaitingItem(workflowQuestionFixture('answered'))).toBe(false)
  })

  it('re-read results drop once the item is no longer unavailable', () => {
    const chrome = withQuestionReread(EMPTY_NEEDS_YOU_CHROME, ID)
    expect(
      pruneQuestionRereads(chrome, [workflowQuestionFixture('unavailable')]),
    ).toBe(chrome)
    expect(
      pruneQuestionRereads(chrome, [workflowQuestionFixture('open')])
        .questionRereads,
    ).toEqual([])
  })

  it('leaving keeps drafts and drops re-read results', () => {
    const chrome = withQuestionReread(
      withQuestionDraft(EMPTY_NEEDS_YOU_CHROME, ID, 'draft'),
      ID,
    )
    const left = leaveNeedsYouChrome(chrome)
    expect(left.questionDrafts).toEqual({ [ID]: 'draft' })
    expect(left.questionRereads).toEqual([])
  })
})
