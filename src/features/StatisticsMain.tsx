import {
  StatisticsPage,
  StatisticsRangeBar,
  TopbarConnection,
} from '../components'
import { StatisticsEmptyBody } from '../components/StatisticsCapacityChrome'
import { StatisticsLoadingBody } from '../components/skeleton'
import type { StatisticsRangeId } from '../model'
import type { StatisticsScreenState } from '../presentation'
import { statisticsScreenView } from '../presentation/statisticsView'

type Props = {
  readonly state: StatisticsScreenState
  readonly onSelectRange: (range: StatisticsRangeId) => void
  readonly onRetry: () => void
}

/**
 * Keeps the heading and range selector mounted across loading / ready /
 * unavailable so focus on a range button survives observation replacement.
 */
export function StatisticsMain({ state, onSelectRange, onRetry }: Props) {
  return (
    <>
      <div className="hd-topbar">
        <span className="hd-topbar__spacer" />
        <TopbarConnection />
      </div>
      <div className="hd-scroll">
        <div
          className="hd-page"
          style={{ maxWidth: 1000, paddingTop: 'var(--space-2)' }}
        >
          <div className="hd-page__head">
            <h1 className="hd-page__title">Statistics</h1>
            <StatisticsRangeBar
              selectedRange={state.selectedRange}
              onSelectRange={onSelectRange}
            />
          </div>
          <StatisticsBody state={state} onRetry={onRetry} />
        </div>
      </div>
    </>
  )
}

function StatisticsBody({
  state,
  onRetry,
}: {
  readonly state: StatisticsScreenState
  readonly onRetry: () => void
}) {
  const view = statisticsScreenView(state.load, state.retryInFlight)
  if (view.kind === 'loading') return <StatisticsLoadingBody />
  if (view.kind === 'empty') {
    return (
      <StatisticsEmptyBody
        title={view.title}
        text={view.text}
        failed={view.failed}
        icon={view.emptyKind === 'error' ? 'alert' : 'chart'}
        showRetry={view.showRetry}
        retryLabel={view.retryLabel}
        retryDisabled={view.retryDisabled}
        onRetry={view.showRetry ? onRetry : null}
      />
    )
  }
  return (
    <StatisticsPage
      observation={view.observation}
      staleBanner={view.staleBanner}
      showRetry={view.showRetry}
      retryLabel={view.retryLabel}
      retryDisabled={view.retryDisabled}
      onRetry={view.showRetry ? onRetry : null}
      usageAccountingLine={view.usageAccountingLine}
    />
  )
}
