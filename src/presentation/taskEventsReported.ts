import type { TaskObservation, TaskSummary, TaskUsage } from '../model'
import {
  EVENTS_FACTS_RESULT_USAGE,
  EVENTS_FACTS_USAGE,
  EVENTS_REPORTED_CAPTION,
  EVENTS_USAGE_COST,
  EVENTS_USAGE_DURATION,
  EVENTS_USAGE_INPUT,
  EVENTS_USAGE_OUTPUT,
  EVENTS_USAGE_UNAVAILABLE,
} from './taskEventsCopy'

/** True when the activity feed already carries a Summary separator. */
function activityAlreadyHasSummary(observation: TaskObservation): boolean {
  return (
    observation.conversation?.items.some(
      (item) => item.kind === 'separator' && item.label === 'Summary',
    ) ?? false
  )
}

export type ReportedUsageTile = {
  readonly label: string
  readonly value: string
}

export type EventsReportedGroupView = {
  readonly id: 'reported'
  readonly title: string
  /** Summary prose when the transcript does not already show Summary. */
  readonly resultParagraphs: readonly string[] | null
  readonly caption: string
  readonly tiles: readonly ReportedUsageTile[]
}

/** Format settled duration as drawn (e.g. 21m 04s). */
export function formatUsageDuration(seconds: number): string {
  const whole = Math.max(0, Math.floor(seconds))
  const m = Math.floor(whole / 60)
  const s = whole % 60
  return `${m}m ${String(s).padStart(2, '0')}s`
}

export function formatTokenCount(value: number): string {
  return value.toLocaleString('en-US')
}

function summaryParagraphs(summary: TaskSummary): readonly string[] {
  return summary.segments.flatMap((segment) => {
    if (segment.kind === 'paragraph') {
      return [segment.runs.map((run) => run.value).join('')]
    }
    return segment.items.map((item) => item.map((run) => run.value).join(''))
  })
}

function usageTiles(
  observation: TaskObservation,
): readonly ReportedUsageTile[] {
  const tiles: ReportedUsageTile[] = []
  if (observation.elapsedSeconds !== undefined) {
    tiles.push({
      label: EVENTS_USAGE_DURATION,
      value: formatUsageDuration(observation.elapsedSeconds),
    })
  }
  const usage: TaskUsage | undefined = observation.usage
  if (usage?.inputTokens !== undefined) {
    tiles.push({
      label: EVENTS_USAGE_INPUT,
      value: formatTokenCount(usage.inputTokens),
    })
  }
  if (usage?.outputTokens !== undefined) {
    tiles.push({
      label: EVENTS_USAGE_OUTPUT,
      value: formatTokenCount(usage.outputTokens),
    })
  }
  if (usage && 'costUsd' in usage) {
    tiles.push({
      label: EVENTS_USAGE_COST,
      value:
        usage.costUsd === null || usage.costUsd === undefined
          ? EVENTS_USAGE_UNAVAILABLE
          : `$${usage.costUsd.toFixed(4)}`,
    })
  }
  return tiles
}

/**
 * Reported result and usage for the Events tab. Omits the Result body when
 * the activity feed already carries Summary (events-usage). Uses only modeled
 * status fields; invents nothing.
 */
export function eventsReportedGroup(
  observation: TaskObservation,
): EventsReportedGroupView | null {
  const tiles = usageTiles(observation)
  const summaryShown = activityAlreadyHasSummary(observation)
  const resultParagraphs =
    !summaryShown && observation.summary
      ? summaryParagraphs(observation.summary)
      : null
  if (tiles.length === 0 && resultParagraphs === null) return null
  return {
    id: 'reported',
    title: summaryShown ? EVENTS_FACTS_USAGE : EVENTS_FACTS_RESULT_USAGE,
    resultParagraphs,
    caption: EVENTS_REPORTED_CAPTION,
    tiles,
  }
}
