import type { TaskArtifact } from '../model'
import type { TaskArtifactsPaneState } from '../presentation/taskArtifactsState'
import {
  TASK_ARTIFACTS_COPY as COPY,
  artifactAvailabilityTag,
  artifactFileName,
  artifactKindLine,
  artifactObservedLine,
  artifactsAllLoaded,
  artifactsCaption,
} from '../presentation/taskArtifactsCopy'
import { clockOf } from '../presentation/taskCancelBannerMap'
import { NOT_STARTED_NOTE } from '../presentation/taskChangesCopy'
import { ChangesPaneNote, ChangesPaneSkelLines } from './TaskChangesChrome'
import { Icon } from './Icon'

type ReadMode = 'first' | 'more'

type Props = {
  readonly state: TaskArtifactsPaneState
  /** A pending task draws the shared not-started note without a read. */
  readonly notStarted: boolean
  readonly onRead: (mode: ReadMode) => void
}

/**
 * Artifacts tab body (task-artifacts.v1): one-shot metadata pages. Rows are
 * a stat-only observation; nothing here opens or downloads a file.
 */
export function TaskArtifactsBody({ state, notStarted, onRead }: Props) {
  if (notStarted) {
    return (
      <div className="hd-m05-panebody">
        <ChangesPaneNote
          tone="info"
          title={NOT_STARTED_NOTE.title}
          body={NOT_STARTED_NOTE.body}
        />
      </div>
    )
  }
  switch (state.status) {
    case 'idle':
    case 'loading':
      return (
        <div
          className="hd-m05-panebody"
          role="status"
          aria-label={COPY.loading}
        >
          <ChangesPaneNote tone="info" title={COPY.loading} />
          <ChangesPaneSkelLines count={3} />
        </div>
      )
    case 'unsupported':
      return <ArtifactsNote tone="warn" note={COPY.unsupported} />
    case 'unavailable':
      return (
        <ArtifactsNote
          tone="warn"
          note={COPY.error}
          action={() => onRead('first')}
        />
      )
    case 'preparing':
      return (
        <ArtifactsNote
          tone="warn"
          note={COPY.preparing}
          action={() => onRead('first')}
        />
      )
    case 'ready':
      return state.items.length === 0 ? (
        <ArtifactsNote tone="info" note={COPY.empty} />
      ) : (
        <ArtifactsList state={state} onRead={onRead} />
      )
    default: {
      const unreachable: never = state.status
      return unreachable
    }
  }
}

function ArtifactsNote({
  tone,
  note,
  action,
}: {
  readonly tone: 'info' | 'warn'
  readonly note: {
    readonly title: string
    readonly body: string
    readonly action?: string
  }
  readonly action?: () => void
}) {
  return (
    <div className="hd-m05-panebody">
      <ChangesPaneNote tone={tone} title={note.title} body={note.body}>
        {note.action !== undefined && action !== undefined ? (
          <ReadButton label={note.action} onClick={action} />
        ) : null}
      </ChangesPaneNote>
    </div>
  )
}

function ReadButton({
  label,
  onClick,
}: {
  readonly label: string
  readonly onClick: () => void
}) {
  return (
    <button
      type="button"
      className="hd-btn hd-btn--secondary hd-btn--sm"
      onClick={onClick}
    >
      {label}
    </button>
  )
}

function ArtifactsList({
  state,
  onRead,
}: {
  readonly state: TaskArtifactsPaneState
  readonly onRead: (mode: ReadMode) => void
}) {
  const first = state.items[0]
  const count = state.count ?? state.items.length
  return (
    <div className="hd-m05-panebody">
      {first ? (
        <p className="hd-m05-caption">
          {artifactsCaption(count, first.observedAt)}
        </p>
      ) : null}
      {state.items.map((artifact) => (
        <ArtifactRow key={artifact.artifactId} artifact={artifact} />
      ))}
      <ArtifactsMore state={state} count={count} onRead={onRead} />
    </div>
  )
}

function ArtifactsMore({
  state,
  count,
  onRead,
}: {
  readonly state: TaskArtifactsPaneState
  readonly count: number
  readonly onRead: (mode: ReadMode) => void
}) {
  if (state.more === 'refused') {
    return (
      <ChangesPaneNote tone="warn" title={COPY.pageError.title} body={COPY.pageError.body}>
        <ReadButton label={COPY.pageError.action} onClick={() => onRead('first')} />
      </ChangesPaneNote>
    )
  }
  if (state.more === 'preparing') {
    return (
      <ChangesPaneNote tone="warn" title={COPY.preparing.title} body={COPY.preparing.body}>
        <ReadButton label={COPY.preparing.action} onClick={() => onRead('more')} />
      </ChangesPaneNote>
    )
  }
  if (!state.hasMore) {
    return (
      <div className="hd-m05-more">
        <span className="caption hd-faint">{artifactsAllLoaded(count)}</span>
      </div>
    )
  }
  const loading = state.more === 'loading'
  return (
    <div className="hd-m05-more">
      <button
        type="button"
        className="hd-btn hd-btn--secondary hd-btn--sm"
        aria-disabled={loading ? 'true' : undefined}
        onClick={() => {
          if (!loading) onRead('more')
        }}
      >
        {COPY.loadMore}
      </button>
    </div>
  )
}

function ArtifactRow({ artifact }: { readonly artifact: TaskArtifact }) {
  const tag = artifactAvailabilityTag(artifact.availability)
  return (
    <details className="hd-m05-artifact">
      <summary>
        <Icon name="file" />
        <span className="hd-file__path">{artifactFileName(artifact.path)}</span>
        <span className="caption hd-faint">{artifactKindLine(artifact)}</span>
        <span className={`hd-m05-tag hd-m05-tag--${tag.tone}`}>{tag.label}</span>
      </summary>
      <div className="hd-m05-artifact__body">
        <dl>
          <dt>{COPY.rowLabels.note}</dt>
          <dd>{artifact.note}</dd>
          <dt>{COPY.rowLabels.path}</dt>
          <dd className="hd-mono">{artifact.path}</dd>
          <dt>{COPY.rowLabels.registrar}</dt>
          <dd>{artifact.provenance}</dd>
          <dt>{COPY.rowLabels.registered}</dt>
          <dd>{clockOf(artifact.registeredAt)}</dd>
          <dt>{COPY.rowLabels.observed}</dt>
          <dd>{artifactObservedLine(artifact)}</dd>
        </dl>
      </div>
    </details>
  )
}
