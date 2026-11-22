import type {
  CostHeadline,
  StatisticsObservation,
  SuccessRateMetric,
} from '../model'
import {
  statisticsCostValue,
  statisticsCostValueIsUnavailable,
} from '../presentation/statisticsView'
import { StatisticsChart } from './StatisticsChart'
import { StatisticsStaleBanner } from './StatisticsCapacityChrome'
import { StatisticsTable } from './StatisticsTable'

type Props = {
  readonly observation: StatisticsObservation
  readonly staleBanner: string | null
  readonly showRetry: boolean
  readonly retryLabel: string
  readonly retryDisabled: boolean
  readonly onRetry: (() => void) | null
  readonly usageAccountingLine: string | null
}

/** Ready/stale body only — heading/range live in StatisticsMain. */
export function StatisticsPage({
  observation,
  staleBanner,
  showRetry,
  retryLabel,
  retryDisabled,
  onRetry,
  usageAccountingLine,
}: Props) {
  return (
    <>
      {staleBanner !== null ? (
        <StatisticsStaleBanner
          text={staleBanner}
          showRetry={showRetry}
          retryLabel={retryLabel}
          retryDisabled={retryDisabled}
          onRetry={onRetry}
        />
      ) : null}
      {observation.coverage.kind === 'incomplete' ? (
        <p
          className="caption hd-faint"
          role="status"
          style={{ marginBottom: 'var(--space-3)' }}
        >
          Incomplete coverage: {observation.coverage.reason}
        </p>
      ) : null}
      <div className="hd-grid hd-grid--4">
        <StatTile
          label="Tasks run"
          value={String(observation.tasksRun)}
          delta={observation.tasksRunCaption}
        />
        <StatTile
          label="Success rate"
          value={successValue(observation.successRate)}
          delta={successDelta(observation.successRate)}
        />
        <StatTile
          label="Agent time"
          value={
            observation.agentTime.kind === 'reported'
              ? observation.agentTime.display
              : '—'
          }
          delta={
            observation.agentTime.kind === 'reported'
              ? observation.agentTime.caption
              : 'Unknown for this range'
          }
        />
        <StatTile
          label="Reported cost"
          value={statisticsCostValue(observation.reportedCost)}
          delta={costDelta(observation.reportedCost)}
          unavailable={statisticsCostValueIsUnavailable(
            observation.reportedCost,
          )}
        />
      </div>
      {usageAccountingLine !== null ? (
        <p className="caption hd-faint hd-gap-stat-note">{usageAccountingLine}</p>
      ) : null}
      <StatisticsChart observation={observation} />
      <StatisticsTable observation={observation} />
    </>
  )
}

function StatTile({
  label,
  value,
  delta,
  unavailable = false,
}: {
  readonly label: string
  readonly value: string
  readonly delta: string
  readonly unavailable?: boolean
}) {
  const valueClass = unavailable
    ? 'hd-stat__value hd-gap-stat-value--unavailable'
    : 'hd-stat__value'
  return (
    <div className="hd-stat">
      <span className="hd-stat__label">{label}</span>
      <span className={valueClass}>{value}</span>
      <span className="hd-stat__delta">{delta}</span>
    </div>
  )
}

function successValue(metric: SuccessRateMetric): string {
  if (metric.kind === 'suppressed') return '—'
  return `${metric.percent}%`
}

function successDelta(metric: SuccessRateMetric): string {
  if (metric.kind === 'suppressed') return metric.reason
  return metric.caption
}

function costDelta(cost: CostHeadline): string {
  return cost.caption
}
