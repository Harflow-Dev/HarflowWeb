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
import { taskIsSettled } from './taskObservation'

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

export type ReportedResultSegment =
  | { readonly kind: 'paragraph'; readonly text: string }
  | { readonly kind: 'list'; readonly items: readonly string[] }

export type EventsReportedGroupView = {
  readonly id: 'reported'
  readonly title: string
  /** Summary prose when the transcript does not already show Summary. */
  readonly resultSegments: readonly ReportedResultSegment[] | null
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

function summarySegments(
  summary: TaskSummary,
): readonly ReportedResultSegment[] {
  return summary.segments.map((segment) => {
    if (segment.kind === 'paragraph') {
      return {
        kind: 'paragraph' as const,
        text: segment.runs.map((run) => run.value).join(''),
      }
    }
    return {
      kind: 'list' as const,
      items: segment.items.map((item) =>
        item.map((run) => run.value).join(''),
      ),
    }
  })
}

/** Engine-reported usage or cost fields (not the badge clock). */
function hasEngineReportedUsage(usage: TaskUsage | undefined): boolean {
  if (usage === undefined) return false
  return (
    usage.inputTokens !== undefined ||
    usage.outputTokens !== undefined ||
    'costUsd' in usage
  )
}

function usageTiles(
  observation: TaskObservation,
  includeDuration: boolean,
): readonly ReportedUsageTile[] {
  const tiles: ReportedUsageTile[] = []
  if (includeDuration && observation.elapsedSeconds !== undefined) {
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
 * Reported result and usage for the Events tab. Settled tasks only. Omits the
 * Result body when the activity feed already carries Summary (events-usage).
 * Duration is the badge clock and never opens the section on its own.
 */
export function eventsReportedGroup(
  observation: TaskObservation,
): EventsReportedGroupView | null {
  if (!taskIsSettled(observation)) return null
  const summaryShown = activityAlreadyHasSummary(observation)
  const resultSegments =
    !summaryShown && observation.summary
      ? summarySegments(observation.summary)
      : null
  const hasUsage = hasEngineReportedUsage(observation.usage)
  if (!hasUsage && resultSegments === null) return null
  const tiles = usageTiles(observation, hasUsage || resultSegments !== null)
  return {
    id: 'reported',
    title:
      resultSegments !== null ? EVENTS_FACTS_RESULT_USAGE : EVENTS_FACTS_USAGE,
    resultSegments,
    caption: EVENTS_REPORTED_CAPTION,
    tiles,
  }
}
