import type { TaskScreenState } from './taskState'

/** Presentation-only seed fields on the task screen. */
export function withFollowUpDraft(
  state: TaskScreenState,
  draft: string,
): TaskScreenState {
  return { ...state, followUpDraft: draft }
}

export function withComposerEdgeScrollEnd(
  state: TaskScreenState,
  scrollEnd: boolean,
): TaskScreenState {
  return { ...state, composerEdgeScrollEnd: scrollEnd }
}
