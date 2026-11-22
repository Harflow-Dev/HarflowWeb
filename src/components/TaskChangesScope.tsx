import {
  taskChangesRowEntry,
  type TaskChangesEntryRef,
  type TaskChangesRepository,
  type TaskChangesRow,
  type TaskChangesScope,
  type TaskChangesScopeId,
  type TaskChangesTextObservation,
  type TaskId,
} from '../model'
import {
  CLEAN_BILL_NOTE,
  ZERO_SCOPE_NOTE,
  scopeReasonNote,
  workingTreeCaption,
} from '../presentation/taskChangesCopy'
import {
  changesDisplayPath,
  changesRowKey,
} from '../presentation/taskChangesPaths'
import { scopeUnmergedUnknown } from '../presentation/taskChangesScopes'
import { formatScopeCount } from '../presentation/taskChangesCounts'
import {
  changesRowIsDisabled,
  changesRowIsDisclosable,
  changesRowStateLabel,
  changesStatusLetter,
} from '../presentation/taskChangesRowLabels'
import { scopeTag } from '../presentation/taskChangesTags'
import {
  changesEntriesEqual,
  scopeTitle,
} from '../presentation/taskChangesFormat'
import { shortTaskId } from '../presentation/taskId'
import { ChangesAction, ChangesTagView } from './TaskChangesChrome'
import { TaskChangesInlineDiff } from './TaskChangesInlineDiff'
import { Icon } from './Icon'

type Props = {
  readonly taskId: TaskId
  readonly repo: TaskChangesRepository
  readonly scopeId: TaskChangesScopeId
  readonly scope: TaskChangesScope
  readonly selectedEntry: TaskChangesEntryRef | null
  readonly text: TaskChangesTextObservation | null
  readonly loadingText: boolean
  readonly onSelectEntry: (entry: TaskChangesEntryRef) => void
  readonly onUnavailable: (label: string) => void
}

export function TaskChangesScope({
  taskId,
  repo,
  scopeId,
  scope,
  selectedEntry,
  text,
  loadingText,
  onSelectEntry,
  onUnavailable,
}: Props) {
  const tag = scopeTag(scope)
  const note = scopeNote(repo, scopeId, scope)
  const showMore =
    !scope.rowsTruncated &&
    scope.state === 'available' &&
    scope.rows.length > 0 &&
    scope.rows.length < scope.rowCount
  return (
    <div className="hd-m05-scope">
      <div className="hd-m05-scope__head">
        <span>{scopeTitle(scopeId)}</span>
        <span className="hd-tab__count">{formatScopeCount(scope)}</span>
        {tag ? <ChangesTagView tag={tag} /> : null}
      </div>
      {note ? <p className="hd-m05-caption">{note}</p> : null}
      {scope.rows.map((row) => (
        <FileRow
          key={`${scopeId}:${changesRowKey(row)}`}
          taskId={taskId}
          repo={repo}
          scopeId={scopeId}
          row={row}
          selected={changesEntriesEqual(
            selectedEntry,
            taskChangesRowEntry(repo.repositoryRoot, scopeId, row),
          )}
          text={text}
          loadingText={loadingText}
          onSelectEntry={onSelectEntry}
          onUnavailable={onUnavailable}
        />
      ))}
      {showMore ? (
        <div className="hd-m05-more">
          <span className="caption hd-faint">
            Showing {scope.rows.length} of {scope.rowCount} rows
          </span>
          <ChangesAction label="Load more rows" onUnavailable={onUnavailable} />
        </div>
      ) : null}
    </div>
  )
}

function FileRow({
  taskId,
  repo,
  scopeId,
  row,
  selected,
  text,
  loadingText,
  onSelectEntry,
  onUnavailable,
}: {
  readonly taskId: TaskId
  readonly repo: TaskChangesRepository
  readonly scopeId: TaskChangesScopeId
  readonly row: TaskChangesRow
  readonly selected: boolean
  readonly text: TaskChangesTextObservation | null
  readonly loadingText: boolean
  readonly onSelectEntry: (entry: TaskChangesEntryRef) => void
  readonly onUnavailable: (label: string) => void
}) {
  const entry = taskChangesRowEntry(repo.repositoryRoot, scopeId, row)
  const disclosable = changesRowIsDisclosable(row)
  const disabled = changesRowIsDisabled(row)
  const state = changesRowStateLabel(row)
  const identity = rowIdentity(taskId, repo, scopeId, row)
  const dimClass = disabled ? ' hd-m05-file--dim' : ''

  if (!disclosable) {
    return (
      <div
        className={`hd-file hd-m05-file${dimClass}`}
        data-row-identity={identity}
      >
        <RowGlyph row={row} />
        <span className="hd-file__path">{changesDisplayPath(row)}</span>
        {state ? <span className="hd-m05-rowstate">{state}</span> : null}
        <RowCounts row={row} />
      </div>
    )
  }

  const diffId = `changes-diff-${identity.replace(/\|/g, '-')}`
  return (
    <div className="hd-m05-inline" data-row-identity={identity}>
      <button
        type="button"
        className={`hd-file hd-m05-file${selected ? ' is-selected' : ''}`}
        aria-expanded={selected}
        aria-controls={diffId}
        onClick={() => onSelectEntry(entry)}
      >
        <Icon name="chevron-right" size="sm" />
        <RowGlyph row={row} />
        <span className="hd-file__path">{changesDisplayPath(row)}</span>
        <RowCounts row={row} />
      </button>
      <div
        className="hd-m05-inline__diff"
        id={diffId}
        hidden={!selected}
      >
        {selected ? (
          <TaskChangesInlineDiff
            entry={entry}
            text={
              text !== null && changesEntriesEqual(text.entry, entry)
                ? text
                : null
            }
            loadingText={loadingText}
            onUnavailable={onUnavailable}
          />
        ) : null}
      </div>
    </div>
  )
}

function RowGlyph({ row }: { readonly row: TaskChangesRow }) {
  return (
    <span
      className={`hd-m05-status hd-m05-status--${row.status}`}
      title={row.status}
    >
      {changesStatusLetter(row.status)}
      <span className="hd-sr"> {row.status}</span>
    </span>
  )
}

function RowCounts({ row }: { readonly row: TaskChangesRow }) {
  if (row.additions === null) return null
  return (
    <>
      <span className="hd-file__add">+{row.additions}</span>
      <span className="hd-file__del">{`\u2212${row.deletions ?? 0}`}</span>
    </>
  )
}

function rowIdentity(
  taskId: TaskId,
  repo: TaskChangesRepository,
  scopeId: TaskChangesScopeId,
  row: TaskChangesRow,
): string {
  const path = changesDisplayPath(row)
  return [shortTaskId(taskId), repo.repositoryRoot, scopeTitle(scopeId), path].join(
    '|',
  )
}

function scopeNote(
  repo: TaskChangesRepository,
  scopeId: TaskChangesScopeId,
  scope: TaskChangesScope,
): string | null {
  if (scope.state === 'not_captured') {
    return scopeReasonNote(scope.reason)
  }
  if (scope.rowCount === 0 && scopeUnmergedUnknown(scope)) return CLEAN_BILL_NOTE
  if (scope.rowCount === 0 && scope.state === 'available') return ZERO_SCOPE_NOTE
  if (scopeId !== 'working_tree') return null
  return workingTreeCaption(repo.baselineDirty)
}
