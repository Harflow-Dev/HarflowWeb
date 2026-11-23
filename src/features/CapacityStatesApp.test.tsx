import { act, cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import {
  resourcesUnavailableLoad,
} from '../adapters/mock/resourceCapacityFixtures'
import { PreviewShell } from '../composition'
import { createAppUseCases } from '../composition/createAppUseCases'
import type { ResourcesLoad } from '../model'
import { createAppPresenter } from '../presentation'
import {
  RESOURCES_EMPTY_TITLE,
  RESOURCES_NOT_ENABLED_TITLE,
  RESOURCES_OVERCOMMITTED_NOTE,
  RESOURCES_UNSUPPORTED_TITLE,
  RESOURCES_UNAVAILABLE_TITLE,
} from '../presentation/resourcesCopy'
import {
  STATISTICS_COST_UNAVAILABLE,
  STATISTICS_EMPTY_TITLE,
  STATISTICS_ERROR_TITLE,
  STATISTICS_RETRY_REFRESH_LABEL,
  STATISTICS_UNSUPPORTED_TITLE,
} from '../presentation/statisticsCopy'
import {
  flushMicrotasks,
  noopObservation,
  stubEnginePort,
} from '../test/stubEnginePort'
import { AppFeature } from './AppFeature'

afterEach(() => {
  cleanup()
  window.location.hash = ''
})

async function openScenario(id: string): Promise<void> {
  window.location.hash = `#${id}`
  render(<PreviewShell />)
  await screen.findByRole('complementary', { name: 'Sidebar' })
}

describe('Resources capacity scenarios', () => {
  it('resources-not-enabled shows the not-enabled empty copy', async () => {
    await openScenario('resources-not-enabled')
    expect(
      await screen.findByText(RESOURCES_NOT_ENABLED_TITLE),
    ).toBeTruthy()
    expect(
      screen.getByText('The selected runtime has not enabled phase slots.'),
    ).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Retry' })).toBeNull()
  })

  it('resources-unsupported names phase-slots.v1', async () => {
    await openScenario('resources-unsupported')
    expect(await screen.findByText(RESOURCES_UNSUPPORTED_TITLE)).toBeTruthy()
    expect(
      screen.getByText(
        'The selected runtime does not support phase-slots.v1.',
      ),
    ).toBeTruthy()
  })

  it('resources-unavailable shows Retry', async () => {
    await openScenario('resources-unavailable')
    expect(await screen.findByText(RESOURCES_UNAVAILABLE_TITLE)).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Retry' })).toBeTruthy()
  })

  it('resources-unavailable-permission keeps the engine message under unavailable', async () => {
    await openScenario('resources-unavailable-permission')
    expect(await screen.findByText(RESOURCES_UNAVAILABLE_TITLE)).toBeTruthy()
    expect(
      screen.getByText(
        'Reading resource slots requires the local user that owns the runtime.',
      ),
    ).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Retry' })).toBeTruthy()
  })

  it('resources-empty shows No resource slots', async () => {
    await openScenario('resources-empty')
    expect(await screen.findByText(RESOURCES_EMPTY_TITLE)).toBeTruthy()
  })

  it('resources-stale keeps cards and offers Retry', async () => {
    await openScenario('resources-stale')
    expect(
      await screen.findByText(
        'Showing the last successful observations. Refresh failed.',
      ),
    ).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Retry' })).toBeTruthy()
    expect(screen.getByTestId('resource-card-codex')).toBeTruthy()
  })

  it('resources-over-capacity draws above-capacity wording and the overcommit note', async () => {
    await openScenario('resources-over-capacity')
    const card = await screen.findByTestId('resource-card-codex')
    expect(
      within(card).getByText('3 of 2 in use · above capacity'),
    ).toBeTruthy()
    expect(within(card).getByText(RESOURCES_OVERCOMMITTED_NOTE)).toBeTruthy()
    expect(within(card).getByText('Regenerate API client')).toBeTruthy()
  })

  it('Retry on unavailable reaches the presenter and stays in flight until answered', async () => {
    let first = true
    let resolveRetry: ((load: ResourcesLoad) => void) | null = null
    const port = stubEnginePort({
      observeResources(onUpdate) {
        if (first) {
          first = false
          queueMicrotask(() => onUpdate(resourcesUnavailableLoad()))
          return noopObservation('res-first')
        }
        let active = true
        void new Promise<ResourcesLoad>((resolve) => {
          resolveRetry = resolve
        }).then((load) => {
          if (active) onUpdate(load)
        })
        return {
          id: noopObservation('res-retry').id,
          cancel() {
            active = false
          },
        }
      },
    })
    const presenter = createAppPresenter(createAppUseCases(port))
    render(<AppFeature presenter={presenter} />)
    await act(async () => {
      await flushMicrotasks()
    })
    act(() => {
      presenter.navigate('resources')
    })
    expect(await screen.findByText(RESOURCES_UNAVAILABLE_TITLE)).toBeTruthy()
    const retry = screen.getByRole('button', { name: 'Retry' })
    await userEvent.click(retry)
    expect(presenter.getState().resources.retryInFlight).toBe(true)
    expect(retry).toBeDisabled()
    await act(async () => {
      resolveRetry?.(resourcesUnavailableLoad())
      await flushMicrotasks()
    })
    expect(presenter.getState().resources.retryInFlight).toBe(false)
  })
})

describe('Statistics capacity scenarios', () => {
  it('statistics-empty shows the retained-history empty copy', async () => {
    await openScenario('statistics-empty')
    expect(await screen.findByText(STATISTICS_EMPTY_TITLE)).toBeTruthy()
    expect(
      screen.getByText(
        'Choose another range to look for retained finished work.',
      ),
    ).toBeTruthy()
  })

  it('statistics-error shows Retry and no totals', async () => {
    await openScenario('statistics-error')
    expect(await screen.findByText(STATISTICS_ERROR_TITLE)).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Retry' })).toBeTruthy()
  })

  it('statistics-stale keeps totals and offers Retry refresh', async () => {
    await openScenario('statistics-stale')
    expect(
      await screen.findByText(
        'Showing the last complete snapshot. Refresh failed: the history read exceeded its time budget.',
      ),
    ).toBeTruthy()
    expect(
      screen.getByRole('button', { name: STATISTICS_RETRY_REFRESH_LABEL }),
    ).toBeTruthy()
    expect(screen.getByText('Tasks run')).toBeTruthy()
  })

  it('statistics-partial-accounting shows the partial cost sum and the Partial line', async () => {
    await openScenario('statistics-partial-accounting')
    expect(
      await screen.findByText(
        'Retained history only. Usage accounting: Partial · 212 of 284 independent executions · 340 execution records.',
      ),
    ).toBeTruthy()
    expect(screen.getByText('$157.20')).toBeTruthy()
    expect(
      screen.getByText(
        "from 148 of 284 executions; Codex, Vibe and Antigravity don't report cost",
      ),
    ).toBeTruthy()
    expect(screen.getByText('$104.90')).toBeTruthy()
    expect(screen.getByText('118 of 130 executions')).toBeTruthy()
    expect(screen.getByText('$52.30')).toBeTruthy()
    expect(screen.getByText('30 of 38 executions')).toBeTruthy()
    const unavailable = screen.getAllByText(STATISTICS_COST_UNAVAILABLE)
    expect(unavailable.length).toBe(3)
    expect(screen.queryByText('$0.00')).toBeNull()
    expect(screen.queryByText('$182.40')).toBeNull()
  })

  it('statistics-unsupported shows the runtime unavailable copy', async () => {
    await openScenario('statistics-unsupported')
    expect(await screen.findByText(STATISTICS_UNSUPPORTED_TITLE)).toBeTruthy()
    expect(
      screen.getByText(
        'The installed runtime does not provide the statistics history. Update the Harflow runtime.',
      ),
    ).toBeTruthy()
  })
})
