/**
 * Workflow question card view (Design needs-you/workflow-question*).
 * Display only: answers are never sent; Try again is a read, not a send.
 */
import type { NeedsYouWorkflowQuestion } from '../model'
import type { NeedsYouChrome } from './needsYouChrome'
import type { NeedsYouCheckpointOpenLink } from './needsYouCheckpointCardView'
import { WORKFLOW_QUESTION_COPY as COPY } from './needsYouQuestionCopy'
import { formatApprovalTimeUtc } from './taskApprovalTime'

export type NeedsYouQuestionForm =
  | { readonly kind: 'free_text'; readonly draft: string }
  | {
      readonly kind: 'offered'
      readonly lead: string
      readonly answers: readonly string[]
    }

export type NeedsYouQuestionBody =
  | {
      readonly kind: 'answered'
      readonly title: string
      readonly time: string
      readonly answer: string | null
      /** Unsent local draft; null when there is none. */
      readonly draft: string | null
    }
  | {
      readonly kind: 'ask'
      readonly shared: string
      /** Withdrawn last-known question: controls disabled, Try again shown. */
      readonly unavailable: {
        readonly text: string
        readonly rereadResult: string | null
      } | null
      readonly disabled: boolean
      readonly form: NeedsYouQuestionForm
    }

export type NeedsYouQuestionCardView = {
  readonly head: string
  readonly source: string
  readonly prompt: string
  readonly body: NeedsYouQuestionBody
  readonly openLink: NeedsYouCheckpointOpenLink
}

/** Design source line: workflow and step, without a waiting age. */
export function workflowQuestionSource(item: NeedsYouWorkflowQuestion): string {
  const step = item.context.step ? ` · step ${item.context.step}` : ''
  return `Workflow: ${item.context.title}${step}`
}

function draftFor(item: NeedsYouWorkflowQuestion, chrome: NeedsYouChrome): string {
  return chrome.questionDrafts[item.id] ?? ''
}

function bodyFor(
  item: NeedsYouWorkflowQuestion,
  chrome: NeedsYouChrome,
): NeedsYouQuestionBody {
  const draft = draftFor(item, chrome)
  const standing = item.standing
  if (standing.kind === 'answered') {
    return {
      kind: 'answered',
      title:
        standing.answeredBy === 'caller'
          ? COPY.answeredByCaller
          : COPY.answeredByMonitor,
      time: formatApprovalTimeUtc(standing.answeredAt),
      answer: standing.answer,
      draft: draft.trim() === '' ? null : draft,
    }
  }
  const unavailable = standing.kind === 'unavailable'
  const form: NeedsYouQuestionForm =
    item.answerForm.kind === 'offered'
      ? {
          kind: 'offered',
          lead: COPY.offeredLead,
          answers: item.answerForm.answers,
        }
      : { kind: 'free_text', draft }
  return {
    kind: 'ask',
    shared: COPY.shared,
    unavailable: unavailable
      ? {
          text: COPY.unavailable,
          rereadResult: chrome.questionRereads.includes(item.id)
            ? COPY.stillUnavailable
            : null,
        }
      : null,
    disabled: unavailable,
    form,
  }
}

export function needsYouQuestionCardView(
  item: NeedsYouWorkflowQuestion,
  chrome: NeedsYouChrome,
): NeedsYouQuestionCardView {
  const runId = item.context.runId
  return {
    head: COPY.head,
    source: workflowQuestionSource(item),
    prompt: item.prompt,
    body: bodyFor(item, chrome),
    openLink:
      runId === null
        ? { kind: 'run_unavailable', title: item.context.title }
        : { kind: 'run', runId, title: item.context.title },
  }
}
