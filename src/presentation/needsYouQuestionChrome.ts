/**
 * Session chrome for workflow questions: unsent drafts and Try again results.
 * Neither is sent to the engine.
 */
import type { NeedsYouItem } from '../model'
import { isNeedsYouWorkflowQuestion } from '../model'
import type { NeedsYouChrome } from './needsYouChrome'

export type NeedsYouSeedQuestionDraft = {
  readonly itemId: string
  readonly text: string
}

export function withQuestionDraft(
  chrome: NeedsYouChrome,
  itemId: string,
  text: string,
): NeedsYouChrome {
  return {
    ...chrome,
    questionDrafts: { ...chrome.questionDrafts, [itemId]: text },
  }
}

export function withQuestionDrafts(
  chrome: NeedsYouChrome,
  drafts: readonly NeedsYouSeedQuestionDraft[],
): NeedsYouChrome {
  return drafts.reduce(
    (next, entry) => withQuestionDraft(next, entry.itemId, entry.text),
    chrome,
  )
}

export function withQuestionReread(
  chrome: NeedsYouChrome,
  itemId: string,
): NeedsYouChrome {
  if (chrome.questionRereads.includes(itemId)) return chrome
  return { ...chrome, questionRereads: [...chrome.questionRereads, itemId] }
}

/** Drop Try again results for items that are no longer unavailable. */
export function pruneQuestionRereads(
  chrome: NeedsYouChrome,
  items: readonly NeedsYouItem[],
): NeedsYouChrome {
  if (chrome.questionRereads.length === 0) return chrome
  const kept = chrome.questionRereads.filter((id) =>
    items.some(
      (item) =>
        item.id === id &&
        isNeedsYouWorkflowQuestion(item) &&
        item.standing.kind === 'unavailable',
    ),
  )
  if (kept.length === chrome.questionRereads.length) return chrome
  return { ...chrome, questionRereads: kept }
}
