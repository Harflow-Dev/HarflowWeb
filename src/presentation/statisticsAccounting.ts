import type { AccountingCoverage } from '../model'

/**
 * True only when some, but not all, eligible executions reported accounting.
 * `available 0 / eligible > 0` is not Partial — no usage-accounting line is drawn.
 */
export function isPartialAccounting(coverage: AccountingCoverage): boolean {
  return (
    coverage.availableExecutions > 0 &&
    coverage.availableExecutions < coverage.eligibleExecutions
  )
}
