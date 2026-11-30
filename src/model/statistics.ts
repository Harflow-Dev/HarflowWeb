import type { HarnessId } from './ids'

/** Approved range selector ids (owner 2026-11-21: 7 days and 30 days only). */
export type StatisticsRangeId = '7d' | '30d'

export const STATISTICS_RANGES: readonly {
  readonly id: StatisticsRangeId
  readonly label: string
}[] = [
  { id: '7d', label: '7 days' },
  { id: '30d', label: '30 days' },
]

/**
 * Completeness of the observed population for this range.
 * Derived metrics (success rate, median duration) are only admitted when complete.
 */
export type StatisticsCoverage =
  | { readonly kind: 'complete' }
  | { readonly kind: 'incomplete'; readonly reason: string }

/**
 * Contract `accounting_coverage` (`available_executions` / `eligible_executions`)
 * plus a derived count of execution items in the snapshot (not a contract field).
 * Presentation draws a Partial usage line when available is between 0 and eligible.
 */
export type AccountingCoverage = {
  readonly availableExecutions: number
  readonly eligibleExecutions: number
  /** Derived count of execution items in the snapshot — not a contract field. */
  readonly executionRecords: number
}

/**
 * Contract `cost_coverage` (`statistics-cost-model.v1`):
 * `eligible_executions` = task-backed non-native executions;
 * `available_executions` = those with a `cost_usd`.
 * Null `cost_usd` is unknown, never zero.
 */
export type CostCoverage = {
  readonly availableExecutions: number
  readonly eligibleExecutions: number
}

/**
 * Fixture-reported cost: observed zero is distinct from unavailable/missing.
 * `partial` carries client-derived per-harness coverage counts (grouped by
 * `requested_harness`); those counts are not engine fields.
 */
export type ReportedCost =
  | { readonly kind: 'reported'; readonly amountUsd: number }
  | {
      readonly kind: 'partial'
      readonly amountUsd: number
      readonly availableExecutions: number
      readonly eligibleExecutions: number
    }
  | { readonly kind: 'unavailable' }

/**
 * Success rate is a fixture fact for complete populations only.
 * Never compute from incomplete counts in presentation.
 */
export type SuccessRateMetric =
  | {
      readonly kind: 'reported'
      readonly percent: number
      readonly failedCount: number
      readonly caption: string
    }
  | { readonly kind: 'suppressed'; readonly reason: string }

export type AgentTimeMetric =
  | {
      readonly kind: 'reported'
      readonly display: string
      readonly caption: string
    }
  | { readonly kind: 'unknown' }

export type CostHeadline = (
  | {
      readonly kind: 'reported'
      readonly amountUsd: number
      readonly caption: string
    }
  | {
      readonly kind: 'partial'
      readonly amountUsd: number
      readonly caption: string
    }
  | { readonly kind: 'unavailable'; readonly caption: string }
) & {
  readonly captionAsProvided?: boolean
  /** Prevent rejected evidence from becoming recoverable after normalization. */
  readonly recoveryBlocked?: boolean
}

export type DailyTaskBucket = {
  readonly dateLabel: string
  readonly done: number
  readonly failed: number
}

export type MedianDuration =
  | { readonly kind: 'reported'; readonly display: string }
  | { readonly kind: 'suppressed'; readonly reason: string }

export type HarnessStatisticsRow = {
  readonly harnessId: HarnessId
  /** Fixture presentation label — not an installed/qualified backend claim. */
  readonly label: string
  readonly tasks: number
  readonly successRate: SuccessRateMetric
  readonly medianDuration: MedianDuration
  readonly cost: ReportedCost
}

export type StatisticsObservation = {
  readonly range: StatisticsRangeId
  readonly rangeLabel: string
  readonly coverage: StatisticsCoverage
  readonly accountingCoverage: AccountingCoverage
  readonly costCoverage: CostCoverage
  /** Where these mock numbers come from (design specimen / retained window). */
  readonly provenance: string
  readonly units: {
    readonly tasks: 'count'
    readonly duration: 'display-string'
    readonly cost: 'usd'
  }
  readonly tasksRun: number
  readonly tasksRunCaption: string
  readonly successRate: SuccessRateMetric
  readonly agentTime: AgentTimeMetric
  readonly reportedCost: CostHeadline
  readonly chartScaleMax: number
  readonly daily: readonly DailyTaskBucket[]
  readonly chartAxisStart: string
  readonly chartAxisMid: string
  readonly chartAxisEnd: string
  readonly byHarness: readonly HarnessStatisticsRow[]
}

/**
 * Statistics overview load (statistics-page.v1).
 * Partial accounting is observation data under ready/stale, not a load kind.
 */
export type StatisticsLoad =
  | { readonly kind: 'loading' }
  | { readonly kind: 'empty' }
  | { readonly kind: 'unsupported' }
  | { readonly kind: 'unavailable'; readonly message: string }
  | {
      readonly kind: 'ready'
      readonly observation: StatisticsObservation
    }
  | {
      readonly kind: 'stale'
      readonly observation: StatisticsObservation
      /** Fixture reason after the Mac stale prefix. */
      readonly reason: string
    }
