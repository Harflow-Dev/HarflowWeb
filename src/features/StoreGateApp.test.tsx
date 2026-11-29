import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  createMockEngine,
  SETTINGS_STATE_ROOT,
  storeUnusableTaskStoreLoad,
} from '../adapters/mock'
import { emptyNeedsYouLoad, waitingNeedsYouLoad } from '../adapters/mock/needsYouFixtures'
import { readyContext } from '../adapters/mock/scenarioBase'
import { historyEmptySidebar } from '../adapters/mock/sidebarHistoryFixtures'
import { incompatibleTaskStoreLoad } from '../adapters/mock/taskStoreFixtures'
import { PreviewShell } from '../composition'
import { createAppUseCases } from '../composition/createAppUseCases'
import { createAppPresenter } from '../presentation'
import { flushMicrotasks } from '../test/stubEnginePort'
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

function sidebar(): HTMLElement {
  return screen.getByRole('complementary', { name: 'Sidebar' })
}

async function awaitStoreGate(): Promise<HTMLElement> {
  return screen.findByRole('heading', { name: 'Task store needs attention' })
}

describe('Store gate scenarios', () => {
  it('app-states-store-unusable draws gate, attention, rows, and Open Settings', async () => {
    await openScenario('app-states-store-unusable')
    const heading = await awaitStoreGate()
    expect(heading).toBeTruthy()
    expect(
      screen.getByText(
        'Unsupported state root: foreign store marker; inspect state or select a fresh state root',
      ),
    ).toBeTruthy()
    const details = document.querySelector('.hd-ev-details')
    expect(details?.textContent).toContain('State root')
    expect(details?.textContent).toContain(SETTINGS_STATE_ROOT)
    expect(details?.textContent).toContain('Reason')
    expect(details?.textContent).toContain('foreign_store')
    expect(document.querySelector('.hd-m04-gate__status')).toBeNull()
    expect(
      screen.getByRole('button', { name: 'Open Settings' }),
    ).toBeTruthy()
    expect(document.querySelector('.hd-m04-gate.hd-ev-gate')).not.toBeNull()
    const attention = screen.getByRole('button', {
      name: 'Task store needs attention',
    })
    expect(attention).toHaveClass('hd-ev-attention')
    expect(attention.getAttribute('title')).toContain('Open Settings')
    expect(screen.getByText('Running')).toBeTruthy()
  })

  it('app-states-store-unusable-minimum mounts with the minimum frame', async () => {
    await openScenario('app-states-store-unusable-minimum')
    await awaitStoreGate()
    expect(document.querySelector('.hw-preview__app--minimum')).not.toBeNull()
  })

  it('app-states-store-interrupted uses the Mac interrupted title', async () => {
    await openScenario('app-states-store-interrupted')
    expect(
      await screen.findByRole('heading', { name: 'Recovery was interrupted' }),
    ).toBeTruthy()
    expect(
      screen.getByText('Explicit recovery must be resumed'),
    ).toBeTruthy()
  })

  it('settings-store-incompatible opens Settings over the store gate', async () => {
    await openScenario('settings-store-incompatible')
    const store = await screen.findByRole('region', { name: 'Task store' })
    expect(store.textContent).toContain('Task store needs attention')
    expect(
      screen.getByRole('button', { name: 'Task store needs attention' }),
    ).toBeTruthy()
    const settings = screen.getByRole('button', { name: 'Settings' })
    expect(settings.getAttribute('aria-current')).toBe('page')
  })
})

describe('Store gate Settings overlay', () => {
  it('Open Settings, attention, footer and rail open General over the gate', async () => {
    await openScenario('app-states-store-unusable')
    await awaitStoreGate()
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Open Settings' }))
      await flushMicrotasks()
    })
    expect(
      await screen.findByRole('region', { name: 'Task store' }),
    ).toBeTruthy()
    expect(
      screen.getByRole('button', { name: 'Settings' }).getAttribute(
        'aria-current',
      ),
    ).toBe('page')

    await act(async () => {
      fireEvent.click(within(sidebar()).getByRole('button', { name: /^New task/ }))
      await flushMicrotasks()
    })
    expect(
      await screen.findByRole('heading', { name: 'Task store needs attention' }),
    ).toBeTruthy()
    expect(document.activeElement).toBe(
      screen.getByRole('heading', { name: 'Task store needs attention' }),
    )

    await act(async () => {
      fireEvent.click(
        screen.getByRole('button', { name: 'Task store needs attention' }),
      )
      await flushMicrotasks()
    })
    expect(
      await screen.findByRole('region', { name: 'Task store' }),
    ).toBeTruthy()

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Statistics' }))
      await flushMicrotasks()
    })
    await awaitStoreGate()

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Settings' }))
      await flushMicrotasks()
    })
    expect(
      await screen.findByRole('region', { name: 'Task store' }),
    ).toBeTruthy()

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Collapse sidebar' }))
      await flushMicrotasks()
    })
    const rail = screen.getByRole('complementary', { name: 'Sidebar' })
    expect(rail).toHaveClass('hd-rail')
    expect(
      within(rail).queryByRole('button', {
        name: 'Task store needs attention',
      }),
    ).toBeNull()
    await act(async () => {
      fireEvent.click(within(rail).getByRole('button', { name: 'Settings' }))
      await flushMicrotasks()
    })
    expect(
      await screen.findByRole('region', { name: 'Task store' }),
    ).toBeTruthy()
  })

  it('under the store gate without overlay Settings stays enabled; New task is disabled', async () => {
    await openScenario('app-states-store-unusable')
    await awaitStoreGate()
    const settings = screen.getByRole('button', { name: 'Settings' })
    expect(settings.getAttribute('aria-disabled')).toBeNull()
    const newTask = within(sidebar()).getByRole('button', { name: /^New task/ })
    expect(newTask.getAttribute('aria-disabled')).toBe('true')
    await act(async () => {
      fireEvent.click(newTask)
      await flushMicrotasks()
    })
    expect(
      screen.getByRole('heading', { name: 'Task store needs attention' }),
    ).toBeTruthy()
  })
})

describe('Store gate overlay dismissal and focus', () => {
  it('a parallel-group sidebar row only closes the overlay', async () => {
    const mock = createMockEngine('populated')
    const presenter = createAppPresenter(createAppUseCases(mock.engine))
    render(<AppFeature presenter={presenter} />)
    await act(async () => {
      await flushMicrotasks()
      mock.publishTaskStore(storeUnusableTaskStoreLoad())
      await flushMicrotasks()
      presenter.openSettingsOverGate('general')
      await flushMicrotasks()
    })
    expect(presenter.getState().settingsOverGate).toBe(true)
    const route = presenter.getState().route
    for (const name of [/Review preload bridge/, /Nightly dependency audit/]) {
      await act(async () => {
        presenter.openSettingsOverGate('general')
        await flushMicrotasks()
      })
      expect(presenter.getState().settingsOverGate).toBe(true)
      const row = within(sidebar()).getByRole('button', { name })
      await act(async () => {
        fireEvent.click(row)
        await flushMicrotasks()
      })
      expect(presenter.getState().settingsOverGate).toBe(false)
      expect(presenter.getState().route).toBe(route)
    }
    presenter.dispose()
  })

  it('Open Settings focuses the Settings title', async () => {
    await openScenario('app-states-store-unusable')
    await awaitStoreGate()
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Open Settings' }))
      await flushMicrotasks()
    })
    await act(async () => {
      await flushMicrotasks()
    })
    expect(document.activeElement).toBe(
      screen.getByRole('heading', { name: 'Settings' }),
    )
    // Close back onto the gate: the title is focused once.
    await act(async () => {
      fireEvent.click(within(sidebar()).getByRole('button', { name: /^New task/ }))
      await flushMicrotasks()
    })
    const title = await awaitStoreGate()
    expect(document.activeElement).toBe(title)
  })

  it('a gate remount does not steal focus', async () => {
    const mock = createMockEngine('app-states-store-unusable')
    const presenter = createAppPresenter(createAppUseCases(mock.engine))
    render(<AppFeature presenter={presenter} />)
    await awaitStoreGate()
    // Open and close the overlay so a focus request is raised and consumed.
    await act(async () => {
      presenter.openSettingsOverGate('general')
      await flushMicrotasks()
    })
    await act(async () => {
      presenter.closeSettingsOverGate()
      await flushMicrotasks()
    })
    expect(document.activeElement).toBe(await awaitStoreGate())
    // A runtime gate replaces the store gate, then ready brings it back.
    await act(async () => {
      mock.publishRuntimeGate({
        kind: 'gate',
        state: { kind: 'install_required' },
      })
      await flushMicrotasks()
    })
    expect(
      screen.queryByRole('heading', { name: 'Task store needs attention' }),
    ).toBeNull()
    const collapse = screen.getByRole('button', { name: 'Collapse sidebar' })
    collapse.focus()
    await act(async () => {
      mock.publishRuntimeGate({ kind: 'ready' })
      await flushMicrotasks()
    })
    const remounted = await awaitStoreGate()
    await act(async () => {
      await flushMicrotasks()
    })
    expect(document.activeElement).toBe(collapse)
    expect(document.activeElement).not.toBe(remounted)
    presenter.dispose()
  })
})

describe('Store gate session behaviour', () => {
  it('stops route surfaces under the gate but keeps listing and Needs you live', async () => {
    const mock = createMockEngine('populated')
    const observeStatistics = vi.spyOn(mock.engine, 'observeStatistics')
    const observeWorkflows = vi.spyOn(mock.engine, 'observeWorkflows')
    const presenter = createAppPresenter(createAppUseCases(mock.engine))
    render(<AppFeature presenter={presenter} />)
    await act(async () => {
      await flushMicrotasks()
    })
    // Positive control: with no gate, opening Statistics reads statistics.
    await act(async () => {
      presenter.navigate('statistics')
      await flushMicrotasks()
    })
    expect(observeStatistics.mock.calls.length).toBeGreaterThanOrEqual(1)
    await act(async () => {
      mock.publishTaskStore(storeUnusableTaskStoreLoad())
      await flushMicrotasks()
    })
    await awaitStoreGate()
    const statsAfter = observeStatistics.mock.calls.length
    const workflowsAfter = observeWorkflows.mock.calls.length
    await act(async () => {
      presenter.navigate('statistics')
      mock.publishTaskStore(storeUnusableTaskStoreLoad())
      await flushMicrotasks()
    })
    expect(observeStatistics.mock.calls.length).toBe(statsAfter)
    expect(observeWorkflows.mock.calls.length).toBe(workflowsAfter)

    // Sidebar listing and Needs you keep updating under the gate.
    expect(
      within(sidebar()).getByText('Fix flaky slot release test'),
    ).toBeTruthy()
    await act(async () => {
      mock.publishContext(readyContext(historyEmptySidebar()))
      mock.publishNeedsYou(emptyNeedsYouLoad())
      await flushMicrotasks()
    })
    const nav = within(sidebar()).getByRole('navigation', { name: 'Main' })
    const needsYou = within(nav).getByRole('button', { name: /^Needs you/ })
    const before = needsYou.textContent
    await act(async () => {
      mock.publishNeedsYou(waitingNeedsYouLoad())
      await flushMicrotasks()
    })
    expect(
      within(nav).getByRole('button', { name: /^Needs you/ }).textContent,
    ).not.toBe(before)
    expect(
      within(sidebar()).queryByText('Fix flaky slot release test'),
    ).toBeNull()
    presenter.dispose()
  })

  it('Inspect keeps the gate while inspecting then restores the fact', async () => {
    // The mock answers on a microtask, so the in-flight state is observed
    // through the presenter rather than through a DOM snapshot.
    const mock = createMockEngine('settings-store-incompatible')
    const presenter = createAppPresenter(createAppUseCases(mock.engine))
    const seen: { fact: string; gate: boolean }[] = []
    presenter.subscribe((state) => {
      const load = state.taskStore.load
      seen.push({
        fact: load.kind === 'ready' ? load.fact.kind : 'loading',
        gate: state.taskStore.retainedRefusal !== null,
      })
    })
    render(<AppFeature presenter={presenter} />)
    await act(async () => {
      await flushMicrotasks()
    })
    await act(async () => {
      presenter.openSettingsOverGate('general')
      await flushMicrotasks()
    })
    const store = await screen.findByRole('region', { name: 'Task store' })
    seen.length = 0
    await act(async () => {
      fireEvent.click(
        within(store).getByRole('button', { name: 'Inspect task store' }),
      )
      await flushMicrotasks()
    })
    const facts = seen.map((entry) => entry.fact)
    expect(facts).toContain('inspecting')
    expect(facts[facts.length - 1]).toBe('incompatible')
    expect(seen.every((entry) => entry.gate)).toBe(true)
    expect(
      screen.getByRole('button', { name: 'Task store needs attention' }),
    ).toBeTruthy()
    expect(store.textContent).toContain('Unmarked state root contains data')
    presenter.dispose()
  })

  it('announces the store gate once, not again through Inspect', async () => {
    const mock = createMockEngine('app-states-store-unusable')
    const presenter = createAppPresenter(createAppUseCases(mock.engine))
    render(<AppFeature presenter={presenter} />)
    const texts: string[] = []
    const region = (): HTMLElement => screen.getByRole('status')
    const observer = new MutationObserver(() => {
      texts.push(region().textContent ?? '')
    })
    await awaitStoreGate()
    observer.observe(region(), {
      childList: true,
      characterData: true,
      subtree: true,
    })
    await act(async () => {
      await flushMicrotasks()
      presenter.openSettingsOverGate('general')
      await flushMicrotasks()
    })
    await act(async () => {
      presenter.inspectTaskStore()
      await flushMicrotasks()
    })
    observer.disconnect()
    expect(region().textContent).toContain('Task store needs attention')
    expect(
      texts.filter((text) => text.includes('Task store needs attention')),
    ).toHaveLength(0)
    presenter.dispose()
  })

  it('keeps the runtime announcement when a runtime gate replaces the store gate', async () => {
    const mock = createMockEngine('app-states-store-unusable')
    const presenter = createAppPresenter(createAppUseCases(mock.engine))
    render(<AppFeature presenter={presenter} />)
    await awaitStoreGate()
    await act(async () => {
      mock.publishRuntimeGate({
        kind: 'gate',
        state: { kind: 'install_required' },
      })
      await flushMicrotasks()
    })
    await act(async () => {
      await flushMicrotasks()
    })
    const text = screen.getByRole('status').textContent ?? ''
    expect(text).not.toContain('Task store needs attention')
    expect(text.length).toBeGreaterThan(0)
    presenter.dispose()
  })

  it('shows the connection dot before the store fact and hides it under the gate', async () => {
    const mock = createMockEngine('app-states-engine-call-failed')
    const presenter = createAppPresenter(createAppUseCases(mock.engine))
    render(<AppFeature presenter={presenter} connectionTipOpen />)
    await act(async () => {
      await flushMicrotasks()
    })
    expect(document.querySelector('.hd-ev-dot')).not.toBeNull()
    await act(async () => {
      mock.publishTaskStore(storeUnusableTaskStoreLoad())
      await flushMicrotasks()
    })
    await awaitStoreGate()
    expect(document.querySelector('.hd-ev-dot')).toBeNull()
    presenter.dispose()
  })
})

describe('Store gate chrome policy', () => {
  it('settingsNavigationDisabled stays false under the store gate', async () => {
    const mock = createMockEngine('populated')
    const presenter = createAppPresenter(createAppUseCases(mock.engine))
    render(<AppFeature presenter={presenter} />)
    await act(async () => {
      await flushMicrotasks()
      mock.publishTaskStore(incompatibleTaskStoreLoad())
      await flushMicrotasks()
    })
    await awaitStoreGate()
    expect(
      screen.getByRole('button', { name: 'Settings' }).getAttribute(
        'aria-disabled',
      ),
    ).toBeNull()
    presenter.dispose()
  })
})
