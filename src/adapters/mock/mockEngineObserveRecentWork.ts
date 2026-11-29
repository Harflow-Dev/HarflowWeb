import type {
  RecentWorkOlderLoad,
  RecentWorkOlderQuery,
} from '../../model'
import { createOneShotObservation } from './mockObservation'
import type { MockEngineObserveOptions } from './mockEngineObserve'
import { recentWorkOlderLoadFor } from './sidebarHistoryFixtures'

/** Mock one-shot older Recent work page. */
export function mockObserveRecentWorkOlder(options: MockEngineObserveOptions) {
  const { getScenario } = options
  return {
    observeRecentWorkOlder(
      query: RecentWorkOlderQuery,
      onUpdate: (load: RecentWorkOlderLoad) => void,
    ) {
      const scenario = getScenario()
      return createOneShotObservation(onUpdate, () => {
        if (scenario.id === 'sidebar-history-error') {
          // Default scenario answer stays an error so Retry can be tested with
          // a scripted port; success is exercised in unit tests via overrides.
          return {
            kind: 'unavailable' as const,
            message: 'Older work could not be loaded.',
          }
        }
        return recentWorkOlderLoadFor(query.olderCursor)
      })
    },
  }
}
