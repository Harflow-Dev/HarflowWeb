import type {
  EngineTaskStatus,
  TaskCancelObservation,
  TaskCancelObservedItem,
  TaskCancelResult,
  TaskCascadeRef,
  TaskContinuationStop,
  TaskObservation,
} from '../model'
import { TASK_CANCEL_COPY, TASK_REFUSED_COPY } from './taskCancelCopy'
import type {
  TaskStatusBanner,
  TaskStatusBannerBody,
  TaskStatusBannerListItem,
} from './taskStatusTypes'

/** Local "HH:MM" of an ISO instant; the raw text when it does not parse. */
export function clockOf(iso: string): string {
  const at = new Date(iso)
  if (Number.isNaN(at.getTime())) return iso
  const hh = String(at.getHours()).padStart(2, '0')
  const mm = String(at.getMinutes()).padStart(2, '0')
  return `${hh}:${mm}`
}

function refTitle(ref: TaskCascadeRef): string {
  return ref.title ?? ref.taskId
}

function refsLine(
  label: string,
  refs: readonly TaskCascadeRef[],
  suffix = '',
): TaskStatusBannerListItem | null {
  if (refs.length === 0) return null
  return { label, value: `${refs.map(refTitle).join(', ')}${suffix}` }
}

function unsettledRows(
  result: TaskCancelResult,
): readonly TaskCancelObservedItem[] {
  const observation = result.observation
  if (observation === undefined || observation.coverage === 'unknown') return []
  return observation.items.filter((item) => item.state !== 'stopped')
}

/**
 * True when the cancel result reports anything still outstanding: a report
 * line, an incomplete cascade, or an observed row that is not stopped.
 * Incomplete or unknown coverage alone is not outstanding.
 */
export function cancelResultOutstanding(result: TaskCancelResult): boolean {
  return (
    reportItems(result).length > 0 ||
    unsettledRows(result).length > 0
  )
}

function reportItems(
  result: TaskCancelResult,
): readonly TaskStatusBannerListItem[] {
  const c = TASK_CANCEL_COPY
  const unconvergedSuffix = result.cascadeIncomplete ? c.cascadeIncomplete : ''
  const lines = [
    refsLine(c.notSignalled, result.notSignalled),
    refsLine(c.ownerStillSettling, result.ownerStillSettling),
    refsLine(c.notRecorded, result.notRecorded),
    refsLine(c.sigkillSurvivors, result.sigkillSurvivors),
    refsLine(c.unconverged, result.unconverged, unconvergedSuffix),
    result.cascadeIncomplete && result.unconverged.length === 0
      ? { label: c.cascadeLabel, value: c.cascadeValue }
      : null,
    result.unrecordedPhaseWrites
      ? { label: c.phaseWrites, value: c.phaseWritesValue }
      : null,
    result.historyIncomplete
      ? { label: c.historyIncomplete, value: c.historyIncompleteValue }
      : null,
  ]
  return lines.filter((line): line is TaskStatusBannerListItem => line !== null)
}

const STATUS_WORDS: Record<EngineTaskStatus, string> = {
  running: 'Running',
  completed: 'Completed',
  failed: 'Failed',
  timed_out: 'Timed out',
  cancelled: 'Cancelled',
  pending: 'Pending',
  taken_over: 'Taken over',
}

function observedItem(
  item: TaskCancelObservedItem,
  selfId: string,
): TaskStatusBannerListItem {
  const c = TASK_CANCEL_COPY
  const name = item.taskId === selfId ? c.thisTask : refTitle(item)
  const status =
    item.status === null ? '' : ` · ${c.statusReads} ${STATUS_WORDS[item.status]}`
  return {
    label: `${c.states[item.state]} · ${c.bases[item.basis]}`,
    value: `${name}${status}`,
  }
}

function coverageText(observation: TaskCancelObservation): string {
  const c = TASK_CANCEL_COPY
  const at = clockOf(observation.observedAt)
  if (observation.coverage === 'unknown') {
    return `${c.coverageUnknown(at)} ${c.scope}`
  }
  if (observation.coverage === 'complete') {
    return `${c.coverageComplete(at)} ${c.scope}`
  }
  const head = c.coverageIncomplete(at, observation.truncated)
  return `${head} ${c.scope}`
}

function observationBody(
  observation: TaskCancelObservation | undefined,
  selfId: string,
): readonly TaskStatusBannerBody[] {
  if (observation === undefined) {
    return [{ kind: 'text', value: TASK_CANCEL_COPY.scope }]
  }
  const rows =
    observation.coverage === 'unknown'
      ? []
      : observation.items.map((item) => observedItem(item, selfId))
  const list: readonly TaskStatusBannerBody[] =
    rows.length > 0
      ? [{ kind: 'list', intro: TASK_CANCEL_COPY.observedIntro, items: rows }]
      : []
  return [...list, { kind: 'text', value: coverageText(observation) }]
}

/** Approved state-cancel-partial (and its coverage variants). */
export function cancelPartialBanner(
  observation: TaskObservation,
  result: TaskCancelResult,
): TaskStatusBanner {
  const first =
    [
      ...result.notSignalled,
      ...result.ownerStillSettling,
      ...result.notRecorded,
      ...result.sigkillSurvivors,
      ...result.unconverged,
    ][0] ??
    unsettledRows(result).find((row) => row.taskId !== observation.taskId)
  const report = reportItems(result)
  return {
    tone: 'warning',
    title: TASK_CANCEL_COPY.title,
    body: [
      ...(report.length > 0
        ? [
            {
              kind: 'list' as const,
              intro: TASK_CANCEL_COPY.reportIntro,
              items: report,
            },
          ]
        : []),
      ...observationBody(result.observation, observation.taskId),
    ],
    actions: [
      ...(first
        ? [
            {
              kind: 'openTask' as const,
              label: `Open ${refTitle(first)}`,
              variant: 'secondary' as const,
            },
          ]
        : []),
      { kind: 'refresh', label: 'Refresh', variant: 'ghost' },
    ],
  }
}

function markerLine(stop: TaskContinuationStop | undefined): string | null {
  const r = TASK_REFUSED_COPY
  if (stop === undefined) return null
  switch (stop.state) {
    case 'absent':
      return r.markerAbsent
    case 'unknown':
      return r.markerUnknown
    case 'not_stopped':
      return r.markerNotStopped
    case 'stopped':
      return stop.cancelledTask === null
        ? r.markerUnattributed
        : r.markerStopped(refTitle(stop.cancelledTask), clockOf(stop.observedAt))
    default: {
      const unreachable: never = stop
      return unreachable
    }
  }
}

/**
 * Approved task/continue-refused with its chain-stop marker variants. The
 * engine's display text is shown verbatim and never parsed; the refusal
 * stands on its own whatever the marker says.
 */
export function continueRefusedBanner(
  observation: TaskObservation,
): TaskStatusBanner {
  const r = TASK_REFUSED_COPY
  const marker = markerLine(observation.continuationStop)
  return {
    tone: 'warning',
    title: r.title,
    body: [
      { kind: 'lastError', intro: r.intro, error: r.engineMessage },
      ...(marker === null ? [] : [{ kind: 'text' as const, value: marker }]),
    ],
    actions: [
      { kind: 'newTask', label: r.newTask, variant: 'secondary' },
      { kind: 'copyResume', label: 'Copy resume command', variant: 'ghost' },
    ],
  }
}
