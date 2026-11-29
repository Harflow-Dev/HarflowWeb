import { ResourcesPage, TopbarConnection } from '../components'
import { ResourcesEmptyPage } from '../components/ResourcesCapacityChrome'
import { ResourcesLoadingPage } from '../components/skeleton'
import type { ResourcesScreenState } from '../presentation'
import { resourcesScreenView } from '../presentation/resourcesView'

type Props = {
  readonly state: ResourcesScreenState
  readonly onRetry: () => void
  readonly onUnavailable: (label: string) => void
}

export function ResourcesMain({ state, onRetry, onUnavailable }: Props) {
  const view = resourcesScreenView(state.load, state.retryInFlight)
  return (
    <>
      <div className="hd-topbar">
        <span className="hd-topbar__spacer" />
        <TopbarConnection />
      </div>
      <div className="hd-scroll">
        <ResourcesBody
          view={view}
          onRetry={onRetry}
          onUnavailable={onUnavailable}
        />
      </div>
    </>
  )
}

function ResourcesBody({
  view,
  onRetry,
  onUnavailable,
}: {
  readonly view: ReturnType<typeof resourcesScreenView>
  readonly onRetry: () => void
  readonly onUnavailable: (label: string) => void
}) {
  if (view.kind === 'loading') return <ResourcesLoadingPage />
  if (view.kind === 'empty') {
    return (
      <ResourcesEmptyPage
        title={view.title}
        text={view.text}
        showRetry={view.showRetry}
        retryLabel={view.retryLabel}
        retryDisabled={view.retryDisabled}
        onRetry={view.showRetry ? onRetry : null}
      />
    )
  }
  return (
    <ResourcesPage
      observation={view.observation}
      staleBanner={view.staleBanner}
      showRetry={view.showRetry}
      retryLabel={view.retryLabel}
      retryDisabled={view.retryDisabled}
      onRetry={view.showRetry ? onRetry : null}
      onUnavailable={onUnavailable}
    />
  )
}
