import type { TaskChangesContent, TaskChangesRowStatus } from '../model'
import { changesPathIsBytes } from './taskChangesPaths'

const STATUS_LETTER: Record<TaskChangesRowStatus, string> = {
  modified: 'M',
  added: 'A',
  deleted: 'D',
  typechange: 'T',
  unmerged: 'U',
  submodule: 'S',
  untracked: '?',
  unknown: '·',
}

export function changesStatusLetter(status: TaskChangesRowStatus): string {
  return STATUS_LETTER[status]
}

/**
 * Content-state label drawn on the row, matching design rowStates / single.
 */
export function changesRowStateLabel(args: {
  readonly content: TaskChangesContent
  readonly pathTruncated: boolean
  readonly status: TaskChangesRowStatus
  readonly path: string | null
  readonly pathBytesB64: string | null
}): string | null {
  if (args.pathTruncated || args.content.reason === 'path_too_long') {
    return 'Path cut · no text'
  }
  return (
    contentStateLabel(args) ??
    (changesPathIsBytes(args) ? 'Bytes, not UTF-8' : null)
  )
}

function nameOnlyLabel(path: string): string {
  return path.endsWith('/') ? 'Directory · name only' : 'name only'
}

/** Recorded-state labels for reasons with no other designed copy yet. */
function notCapturedReasonLabel(reason: string): string | null {
  if (reason === 'patch_failed') return 'No text · patch failed'
  if (reason === 'patch_alignment_failed') {
    return 'No text · patch alignment failed'
  }
  if (reason === 'capture_timeout') return 'No text · capture timeout'
  if (reason === 'output_ceiling') return 'No text · output ceiling'
  return null
}

function contentStateLabel(args: {
  readonly content: TaskChangesContent
  readonly status: TaskChangesRowStatus
  readonly path: string | null
}): string | null {
  const path = args.path ?? ''
  const { state, reason } = args.content
  if (args.status === 'untracked') {
    return nameOnlyLabel(path)
  }
  if (state === 'available') {
    return null
  }
  if (state === 'binary') return 'Binary'
  if (state === 'truncated') {
    if (reason === 'file_limit') return 'Truncated · over 64 KiB'
    if (reason === 'task_limit') return 'Partial text · task limit'
    if (reason === 'capture_timeout') return 'Truncated · time limit'
    return 'Truncated'
  }
  if (state === 'omitted_size') return 'Text omitted · task limit'
  if (state === 'not_captured') {
    if (reason === 'submodule') return 'Submodule · no text'
    if (reason === 'unmerged') return 'Unmerged · no text'
    if (reason === 'untracked') return nameOnlyLabel(path)
    if (reason === 'path_too_long') return 'Path cut · no text'
    if (reason !== null) return notCapturedReasonLabel(reason)
    return null
  }
  return null
}

/** Rows that cannot open a diff stay disabled and dimmed. */
export function changesRowIsDisabled(args: {
  readonly content: TaskChangesContent
  readonly pathTruncated: boolean
}): boolean {
  if (args.pathTruncated) return true
  if (args.content.reason === 'path_too_long') return true
  return false
}

/**
 * Whether the row can expand an inline stored diff (Design changes-inline).
 * Name-only, binary, omitted, and path-cut rows stay non-disclosable.
 */
export function changesRowIsDisclosable(args: {
  readonly content: TaskChangesContent
  readonly pathTruncated: boolean
  readonly binary: boolean
  readonly status: TaskChangesRowStatus
}): boolean {
  if (changesRowIsDisabled(args)) return false
  if (args.binary || args.content.state === 'binary') return false
  if (args.content.state === 'omitted_size') return false
  if (args.content.state === 'not_captured') return false
  return (
    args.content.state === 'available' || args.content.state === 'truncated'
  )
}
