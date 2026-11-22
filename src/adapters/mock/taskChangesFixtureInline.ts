/**
 * Design 9cfcc3f task/changes-inline specimen: 8 rows, same path in two scopes.
 */
import {
  taskChangesEntriesEqual,
  type TaskChangesEntryRef,
  type TaskChangesObservation,
  type TaskChangesTextObservation,
  type TaskId,
} from '../../model'
import {
  CONFIG_ENTRY,
  CONFIG_PY_PATH,
  HARFLOW_WEB_ROOT,
  LOGO_PNG_PATH,
  NOTES_DIR_PATH,
  OLD_ENTRY,
  OLD_PY_PATH,
  QUEUE_ENTRY,
  QUEUE_PY_PATH,
  RETRY_ENTRY,
  RETRY_PY_PATH,
  SAME_PATH_WORKING,
  TEST_ENTRY,
  TEST_QUEUE_PATH,
  committedScope,
  contentAvailable,
  contentState,
  observation,
  repoBase,
  row,
  workingScope,
} from './taskChangesFixtureBuilders'
import { parseDiffLines, textObservation } from './taskChangesFixtureSamples'
import { configChunkText, queueText } from './taskChangesFixtureText'

export function inlineDoc(taskId: TaskId): TaskChangesObservation {
  return observation({
    taskId,
    repositories: [
      repoBase({
        repositoryRoot: HARFLOW_WEB_ROOT,
        committed: committedScope({
          rowCount: 5,
          rows: [
            row({
              path: QUEUE_PY_PATH,
              status: 'modified',
              additions: 24,
              deletions: 3,
            }),
            row({
              path: CONFIG_PY_PATH,
              status: 'modified',
              additions: 2,
              deletions: 0,
            }),
            row({
              path: TEST_QUEUE_PATH,
              status: 'added',
              additions: 31,
              deletions: 0,
            }),
            row({
              path: RETRY_PY_PATH,
              status: 'modified',
              additions: 3,
              deletions: 1,
            }),
            row({
              path: OLD_PY_PATH,
              status: 'modified',
              additions: 1,
              deletions: 1,
            }),
          ],
        }),
        working: workingScope({
          rowCount: 3,
          rows: [
            row({
              path: QUEUE_PY_PATH,
              status: 'modified',
              additions: 1,
              deletions: 1,
            }),
            row({
              path: NOTES_DIR_PATH,
              status: 'untracked',
              additions: null,
              deletions: null,
              content: contentState('not_captured', 'untracked', null),
            }),
            row({
              path: LOGO_PNG_PATH,
              status: 'modified',
              additions: null,
              deletions: null,
              content: contentState('binary', null, null),
            }),
          ],
        }),
      }),
    ],
  })
}

export function inlineWorkingQueueText(): TaskChangesTextObservation {
  return textObservation({
    entry: SAME_PATH_WORKING,
    status: 'modified',
    additions: 1,
    deletions: 1,
    content: contentState('truncated', 'file_limit', 24),
    returnedBytes: 24,
    totalBytes: 24,
    lines: parseDiffLines(['@@ -1 +1 @@', '-old', '+new']),
  })
}

export function inlineRetryRefusalText(): TaskChangesTextObservation {
  return textObservation({
    entry: RETRY_ENTRY,
    status: 'modified',
    additions: 3,
    deletions: 1,
    content: contentAvailable(0),
    returnedBytes: 0,
    lines: [],
    refusal: {
      code: 'changes_entry_not_found',
      message: 'This diff could not be read.',
      reload: null,
    },
  })
}

export function inlineOldRefusalText(): TaskChangesTextObservation {
  return textObservation({
    entry: OLD_ENTRY,
    status: 'modified',
    additions: 1,
    deletions: 1,
    content: contentAvailable(0),
    returnedBytes: 0,
    lines: [],
    refusal: {
      code: 'changes_cursor_expired',
      message: 'The stored changes were replaced since this list loaded.',
      reload: 'first',
    },
  })
}

export function inlineTextForEntry(
  entry: TaskChangesEntryRef,
): TaskChangesTextObservation | null {
  if (taskChangesEntriesEqual(entry, QUEUE_ENTRY)) return queueText()
  if (taskChangesEntriesEqual(entry, CONFIG_ENTRY)) return configChunkText()
  if (taskChangesEntriesEqual(entry, RETRY_ENTRY)) return inlineRetryRefusalText()
  if (taskChangesEntriesEqual(entry, OLD_ENTRY)) return inlineOldRefusalText()
  if (taskChangesEntriesEqual(entry, SAME_PATH_WORKING)) {
    return inlineWorkingQueueText()
  }
  // test_delivery_queue.py: selected with no text → loading skeleton.
  return null
}

export {
  QUEUE_ENTRY,
  CONFIG_ENTRY,
  TEST_ENTRY,
  RETRY_ENTRY,
  OLD_ENTRY,
  SAME_PATH_WORKING,
}
