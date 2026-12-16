import { isNeedsYouTaskApproval } from '../model'
import {
  type NeedsYouSeedCheckpointStale,
  type NeedsYouSeedRefusal,
} from './needsYouChrome'
import { refusalEntry } from './taskApprovalChrome'
import {
  withQuestionDrafts,
  type NeedsYouSeedQuestionDraft,
} from './needsYouQuestionChrome'
import type { NeedsYouScreenState } from './needsYouState'
import type { TaskApprovalRegistry } from './taskApprovalRegistry'

export type NeedsYouApprovalSeed = {
  readonly refusals?: readonly NeedsYouSeedRefusal[]
  readonly checkpointStale?: NeedsYouSeedCheckpointStale
  /** Unsent local drafts for workflow questions (preview seed). */
  readonly questionDrafts?: readonly NeedsYouSeedQuestionDraft[]
}

/** Apply preview-seeded refusal / checkpoint_stale chrome onto Needs you state. */
export function applyNeedsYouApprovalSeed(
  state: NeedsYouScreenState,
  seed: NeedsYouApprovalSeed,
  registry: TaskApprovalRegistry,
): NeedsYouScreenState {
  let chrome = state.chrome
  const refusals = seed.refusals ?? []
  if (refusals.length > 0) {
    const entries = refusals.map((entry) => {
      const item = state.displayItems.find(
        (row) =>
          isNeedsYouTaskApproval(row) && row.requestId === entry.requestId,
      )
      const revision =
        item !== undefined && isNeedsYouTaskApproval(item)
          ? item.ownerRevision
          : 0
      return refusalEntry(
        entry.taskId,
        entry.requestId,
        revision,
        entry.refusal,
      )
    })
    registry.mergeSeedEntries(entries)
    chrome = {
      ...chrome,
      taskApprovals: {
        ...registry.asChrome(),
        focusResultSeq: chrome.taskApprovals.focusResultSeq,
      },
    }
  }
  if (seed.checkpointStale !== undefined) {
    const { runId, attentionCheckpointId } = seed.checkpointStale
    chrome = {
      ...chrome,
      checkpoints: [
        ...chrome.checkpoints.filter(
          (e) =>
            !(
              e.runId === runId &&
              e.attentionCheckpointId === attentionCheckpointId
            ),
        ),
        {
          runId,
          attentionCheckpointId,
          entry: { kind: 'checkpoint_stale' },
        },
      ],
    }
  }
  if (seed.questionDrafts !== undefined) {
    chrome = withQuestionDrafts(chrome, seed.questionDrafts)
  }
  return { ...state, chrome }
}
