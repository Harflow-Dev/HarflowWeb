import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createMockEngine } from '../adapters/mock'
import {
  RUNTIME_GATE_HELD_TASK_ID,
  RUNTIME_GATE_LISTING_FAILURE,
  runtimeGateReadyLoad,
} from '../adapters/mock/runtimeGateFixtures'
import { PreviewShell } from '../composition'
import { createAppUseCases } from '../composition/createAppUseCases'
import { AppFeature } from './AppFeature'
import { createAppPresenter } from '../presentation'
import {
  RUNTIME_GATE_ACTION_INSTALL,
  RUNTIME_GATE_ACTION_RETRY_LISTING,
  RUNTIME_GATE_ACTION_RETRY_SETUP,
  RUNTIME_GATE_ACTION_UPDATE,
  RUNTIME_GATE_BODY,
  RUNTIME_GATE_PACKAGE_FAILURE,
  RUNTIME_GATE_SIDEBAR_LINE,
  RUNTIME_GATE_STATUS,
  RUNTIME_GATE_TITLE,
} from '../presentation/runtimeGateCopy'
import { flushMicrotasks } from '../test/stubEnginePort'

afterEach(() => {
  cleanup()
  window.location.hash = ''
})

async function openScenario(id: string): Promise<void> {
  window.location.hash = `#${id}`
  render(<PreviewShell />)
  await screen.findByRole('complementary', { name: 'Sidebar' })
}

describe('Harness runtime gate scenarios', () => {
  it('harness-runtime-checking draws checking copy and no action', async () => {
    await openScenario('harness-runtime-checking')
    expect(
      await screen.findByRole('heading', { name: RUNTIME_GATE_TITLE.checking }),
    ).toBeTruthy()
    expect(screen.getByText(RUNTIME_GATE_BODY.checking)).toBeTruthy()
    expect(screen.getByText(RUNTIME_GATE_SIDEBAR_LINE)).toBeTruthy()
    expect(
      screen.queryByRole('button', { name: RUNTIME_GATE_ACTION_INSTALL }),
    ).toBeNull()
  })

  it('harness-runtime-install-required offers Install runtime', async () => {
    await openScenario('harness-runtime-install-required')
    expect(
      await screen.findByRole('heading', {
        name: RUNTIME_GATE_TITLE.install_required,
      }),
    ).toBeTruthy()
    expect(screen.getByText(RUNTIME_GATE_BODY.install_required)).toBeTruthy()
    expect(
      screen.getByRole('button', { name: RUNTIME_GATE_ACTION_INSTALL }),
    ).toBeTruthy()
    expect(screen.getByText(RUNTIME_GATE_SIDEBAR_LINE)).toBeTruthy()
  })

  it('harness-runtime-update-required offers Update runtime', async () => {
    await openScenario('harness-runtime-update-required')
    expect(
      await screen.findByRole('heading', {
        name: RUNTIME_GATE_TITLE.update_required,
      }),
    ).toBeTruthy()
    expect(screen.getByText('Installed 0.0.7 · required 0.0.8')).toBeTruthy()
    expect(
      screen.getByRole('button', { name: RUNTIME_GATE_ACTION_UPDATE }),
    ).toBeTruthy()
  })

  it('harness-runtime-installing shows Installation in progress', async () => {
    await openScenario('harness-runtime-installing')
    expect(
      await screen.findByRole('heading', {
        name: RUNTIME_GATE_TITLE.installing,
      }),
    ).toBeTruthy()
    expect(screen.getByText(RUNTIME_GATE_BODY.installing)).toBeTruthy()
    expect(
      screen.getByTestId('runtime-gate-status'),
    ).toHaveTextContent(RUNTIME_GATE_STATUS.installing)
    expect(
      screen.queryByRole('button', { name: RUNTIME_GATE_ACTION_INSTALL }),
    ).toBeNull()
  })

  it('harness-runtime-failed retains the failure and Retry setup', async () => {
    await openScenario('harness-runtime-failed')
    expect(
      await screen.findByRole('heading', { name: RUNTIME_GATE_TITLE.failed }),
    ).toBeTruthy()
    expect(screen.getByText(RUNTIME_GATE_BODY.failed)).toBeTruthy()
    expect(screen.getByTestId('runtime-gate-error')).toHaveTextContent(
      RUNTIME_GATE_PACKAGE_FAILURE,
    )
    expect(
      screen.getByRole('button', { name: RUNTIME_GATE_ACTION_RETRY_SETUP }),
    ).toBeTruthy()
  })

  it('harness-runtime-listing shows first-list pending with nav kept', async () => {
    await openScenario('harness-runtime-listing')
    expect(
      await screen.findByRole('heading', { name: RUNTIME_GATE_TITLE.listing }),
    ).toBeTruthy()
    expect(screen.getByText(RUNTIME_GATE_BODY.listing_pending)).toBeTruthy()
    expect(screen.queryByText(RUNTIME_GATE_SIDEBAR_LINE)).toBeNull()
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeTruthy()
    expect(
      screen.queryByRole('button', { name: RUNTIME_GATE_ACTION_RETRY_LISTING }),
    ).toBeNull()
  })

  it('harness-runtime-updating keeps populated lists', async () => {
    await openScenario('harness-runtime-updating')
    expect(
      await screen.findByRole('heading', { name: RUNTIME_GATE_TITLE.updating }),
    ).toBeTruthy()
    expect(
      screen.getByTestId('runtime-gate-status'),
    ).toHaveTextContent(RUNTIME_GATE_STATUS.updating)
    expect(screen.queryByText(RUNTIME_GATE_SIDEBAR_LINE)).toBeNull()
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeTruthy()
    expect(screen.getByText('Running')).toBeTruthy()
  })

  it('harness-runtime-update-failed keeps lists and offers Retry setup', async () => {
    await openScenario('harness-runtime-update-failed')
    expect(
      await screen.findByRole('heading', {
        name: RUNTIME_GATE_TITLE.update_failed,
      }),
    ).toBeTruthy()
    expect(screen.getByText(RUNTIME_GATE_BODY.update_failed)).toBeTruthy()
    expect(screen.getByTestId('runtime-gate-error')).toHaveTextContent(
      RUNTIME_GATE_PACKAGE_FAILURE,
    )
    expect(
      screen.getByRole('button', { name: RUNTIME_GATE_ACTION_RETRY_SETUP }),
    ).toBeTruthy()
    expect(screen.getByText('Running')).toBeTruthy()
  })

  it('harness-runtime-update-failed leaves no persistent StatusRegion strip', async () => {
    await openScenario('harness-runtime-update-failed')
    expect(
      await screen.findByRole('heading', {
        name: RUNTIME_GATE_TITLE.update_failed,
      }),
    ).toBeTruthy()
    const live = screen.getByRole('status')
    expect(live).toHaveTextContent('')
    expect(live.classList.contains('hw-status--empty')).toBe(true)
  })

  it('harness-runtime-listing-failed shows the engine message and Retry loading work', async () => {
    await openScenario('harness-runtime-listing-failed')
    expect(
      await screen.findByRole('heading', { name: RUNTIME_GATE_TITLE.listing }),
    ).toBeTruthy()
    expect(screen.getByText(RUNTIME_GATE_BODY.listing_failed)).toBeTruthy()
    expect(screen.getByTestId('runtime-gate-error')).toHaveTextContent(
      RUNTIME_GATE_LISTING_FAILURE,
    )
    expect(
      screen.getByRole('button', { name: RUNTIME_GATE_ACTION_RETRY_LISTING }),
    ).toBeTruthy()
  })

  it('harness-runtime-deep-link-held keeps selection under the gate without task content', async () => {
    const mock = createMockEngine('harness-runtime-deep-link-held')
    const observeTask = vi.spyOn(mock.engine, 'observeTask')
    const presenter = createAppPresenter(createAppUseCases(mock.engine))
    render(<AppFeature presenter={presenter} />)
    await act(async () => {
      await flushMicrotasks()
      presenter.openTask(RUNTIME_GATE_HELD_TASK_ID)
      await flushMicrotasks()
    })
    expect(
      await screen.findByRole('heading', {
        name: RUNTIME_GATE_TITLE.deep_link_held,
      }),
    ).toBeTruthy()
    expect(
      screen.getByTestId('runtime-gate-status'),
    ).toHaveTextContent(RUNTIME_GATE_STATUS.deep_link_held)
    expect(presenter.getState().task.selectedTaskId).toBe(
      RUNTIME_GATE_HELD_TASK_ID,
    )
    expect(presenter.getState().runtimeGate.load.kind).toBe('gate')
    expect(presenter.getState().task.load.kind).toBe('loading')
    expect(observeTask).not.toHaveBeenCalled()
    expect(screen.getByText(RUNTIME_GATE_SIDEBAR_LINE)).toBeTruthy()
  })

  it('does not call observeTask under the gate and calls once on ready for the held link', async () => {
    const mock = createMockEngine('harness-runtime-deep-link-held')
    const observeTask = vi.spyOn(mock.engine, 'observeTask')
    const presenter = createAppPresenter(createAppUseCases(mock.engine))
    render(<AppFeature presenter={presenter} />)
    await act(async () => {
      await flushMicrotasks()
      presenter.openTask(RUNTIME_GATE_HELD_TASK_ID)
      await flushMicrotasks()
    })
    expect(observeTask).not.toHaveBeenCalled()
    await act(async () => {
      mock.publishRuntimeGate(runtimeGateReadyLoad())
      await flushMicrotasks()
    })
    expect(observeTask).toHaveBeenCalledTimes(1)
    expect(observeTask.mock.calls[0]?.[0]).toBe(RUNTIME_GATE_HELD_TASK_ID)
  })

  it('ignores a nav click under the gate so no session starts and the highlight stays', async () => {
    const mock = createMockEngine('harness-runtime-listing')
    const presenter = createAppPresenter(createAppUseCases(mock.engine))
    render(<AppFeature presenter={presenter} />)
    await act(async () => {
      await flushMicrotasks()
    })
    expect(
      await screen.findByRole('heading', { name: RUNTIME_GATE_TITLE.listing }),
    ).toBeTruthy()
    expect(presenter.getState().route).toBe('new-task')
    const statistics = screen.getByRole('button', { name: 'Statistics' })
    expect(statistics.getAttribute('aria-current')).toBeNull()
    await act(async () => {
      fireEvent.click(statistics)
      await flushMicrotasks()
    })
    expect(presenter.getState().route).toBe('new-task')
    expect(statistics.getAttribute('aria-current')).toBeNull()
  })

  it('announces each gate transition once and focuses the heading after an action', async () => {
    const mock = createMockEngine('harness-runtime-install-required')
    const presenter = createAppPresenter(createAppUseCases(mock.engine))
    render(<AppFeature presenter={presenter} />)
    await act(async () => {
      await flushMicrotasks()
    })
    expect(
      await screen.findByRole('heading', {
        name: RUNTIME_GATE_TITLE.install_required,
      }),
    ).toBeTruthy()
    await act(async () => {
      await flushMicrotasks()
    })
    // First painted gate is not announced; status stays in the pane.
    const live = screen.getByRole('status')
    expect(live).toHaveTextContent('')
    expect(live.classList.contains('hw-status--empty')).toBe(true)

    await act(async () => {
      fireEvent.click(
        screen.getByRole('button', { name: RUNTIME_GATE_ACTION_INSTALL }),
      )
      await flushMicrotasks()
    })
    const installingHeading = await screen.findByRole('heading', {
      name: RUNTIME_GATE_TITLE.installing,
    })
    expect(document.activeElement).toBe(installingHeading)
    await act(async () => {
      await flushMicrotasks()
    })
    const announced = screen.getByRole('status').textContent
    expect(announced).toContain(RUNTIME_GATE_STATUS.installing)
    await act(async () => {
      await flushMicrotasks()
    })
    expect(screen.getByRole('status').textContent).toBe(announced)
  })

  it('under install_required starts no route-surface observations until ready', async () => {
    const mock = createMockEngine('harness-runtime-install-required')
    const observeStatistics = vi.spyOn(mock.engine, 'observeStatistics')
    const observeWorkflows = vi.spyOn(mock.engine, 'observeWorkflows')
    const observeResources = vi.spyOn(mock.engine, 'observeResources')
    const observeSettings = vi.spyOn(mock.engine, 'observeSettingsGeneral')
    const observeHarnesses = vi.spyOn(mock.engine, 'observeHarnesses')
    const observeContext = vi.spyOn(mock.engine, 'observeContext')
    const presenter = createAppPresenter(createAppUseCases(mock.engine))
    render(<AppFeature presenter={presenter} />)
    await act(async () => {
      await flushMicrotasks()
    })
    expect(observeStatistics).not.toHaveBeenCalled()
    expect(observeWorkflows).not.toHaveBeenCalled()
    expect(observeResources).not.toHaveBeenCalled()
    expect(observeSettings).not.toHaveBeenCalled()
    expect(observeHarnesses).not.toHaveBeenCalled()
    expect(observeContext).not.toHaveBeenCalled()
    await act(async () => {
      mock.publishRuntimeGate(runtimeGateReadyLoad())
      await flushMicrotasks()
    })
    expect(observeStatistics).toHaveBeenCalledTimes(1)
    expect(observeWorkflows).toHaveBeenCalledTimes(1)
    expect(observeResources).toHaveBeenCalledTimes(1)
    expect(observeSettings).toHaveBeenCalledTimes(1)
    expect(observeHarnesses).toHaveBeenCalledTimes(1)
    expect(observeContext).toHaveBeenCalledTimes(1)
  })

  it('under updating observes the sidebar listing', async () => {
    const mock = createMockEngine('harness-runtime-updating')
    const observeContext = vi.spyOn(mock.engine, 'observeContext')
    const observeStatistics = vi.spyOn(mock.engine, 'observeStatistics')
    const presenter = createAppPresenter(createAppUseCases(mock.engine))
    render(<AppFeature presenter={presenter} />)
    await act(async () => {
      await flushMicrotasks()
    })
    expect(observeContext).toHaveBeenCalled()
    expect(observeStatistics).not.toHaveBeenCalled()
  })

  it('pane actions and submit do nothing under a gate', async () => {
    const mock = createMockEngine('harness-runtime-install-required')
    const startTask = vi.spyOn(mock.engine, 'startTask')
    const observeTaskChanges = vi.spyOn(mock.engine, 'observeTaskChanges')
    const observeTaskEvents = vi.spyOn(mock.engine, 'observeTaskEvents')
    const presenter = createAppPresenter(createAppUseCases(mock.engine))
    render(<AppFeature presenter={presenter} />)
    await act(async () => {
      await flushMicrotasks()
      presenter.submit()
      presenter.setTaskChangesPaneOpen(true)
      presenter.revealTaskEventsFacts('reported')
      presenter.loadTaskEarlierEvents()
      presenter.retryOlderRecentWork()
      await flushMicrotasks()
    })
    expect(startTask).not.toHaveBeenCalled()
    expect(observeTaskChanges).not.toHaveBeenCalled()
    expect(observeTaskEvents).not.toHaveBeenCalled()
  })

  it('retains an incoming task link under install_required and opens once on ready', async () => {
    const mock = createMockEngine('harness-runtime-install-required')
    const observeTask = vi.spyOn(mock.engine, 'observeTask')
    const presenter = createAppPresenter(createAppUseCases(mock.engine))
    render(<AppFeature presenter={presenter} />)
    await act(async () => {
      await flushMicrotasks()
      presenter.openTask(RUNTIME_GATE_HELD_TASK_ID, 'link')
      await flushMicrotasks()
    })
    expect(observeTask).not.toHaveBeenCalled()
    await act(async () => {
      mock.publishRuntimeGate(runtimeGateReadyLoad())
      await flushMicrotasks()
    })
    expect(observeTask).toHaveBeenCalledTimes(1)
    expect(observeTask.mock.calls[0]?.[0]).toBe(RUNTIME_GATE_HELD_TASK_ID)
  })

  it('after dispose/restart under deep_link_held does not observeTask until ready', async () => {
    const mock = createMockEngine('harness-runtime-deep-link-held')
    const observeTask = vi.spyOn(mock.engine, 'observeTask')
    const presenter = createAppPresenter(createAppUseCases(mock.engine))
    render(<AppFeature presenter={presenter} />)
    await act(async () => {
      await flushMicrotasks()
      presenter.openTask(RUNTIME_GATE_HELD_TASK_ID)
      await flushMicrotasks()
    })
    expect(observeTask).not.toHaveBeenCalled()
    await act(async () => {
      presenter.dispose()
      presenter.start()
      await flushMicrotasks()
    })
    expect(observeTask).not.toHaveBeenCalled()
    await act(async () => {
      mock.publishRuntimeGate(runtimeGateReadyLoad())
      await flushMicrotasks()
    })
    expect(observeTask).toHaveBeenCalledTimes(1)
  })

  it('blocks work after restart until the gate observation is confirmed', async () => {
    const mock = createMockEngine('populated')
    const presenter = createAppPresenter(createAppUseCases(mock.engine))
    render(<AppFeature presenter={presenter} />)
    await act(async () => {
      await flushMicrotasks()
    })
    expect(presenter.getState().runtimeGate.load.kind).toBe('ready')
    // Dispose/start without flushing: kept ready visual, not yet confirmed.
    presenter.dispose()
    presenter.start()
    expect(presenter.getState().runtimeGate.load.kind).toBe('ready')
    expect(presenter.getState().runtimeGate.observationConfirmed).toBe(false)
    presenter.navigate('statistics')
    expect(presenter.getState().route).toBe('new-task')
    // Stub/microtask ready counts as confirmation (E).
    await act(async () => {
      await flushMicrotasks()
    })
    expect(presenter.getState().runtimeGate.observationConfirmed).toBe(true)
    presenter.navigate('statistics')
    expect(presenter.getState().route).toBe('statistics')
  })

  it('marks ignored nav items aria-disabled under a gate', async () => {
    const mock = createMockEngine('harness-runtime-listing')
    const presenter = createAppPresenter(createAppUseCases(mock.engine))
    render(<AppFeature presenter={presenter} />)
    await act(async () => {
      await flushMicrotasks()
    })
    const statistics = await screen.findByRole('button', { name: 'Statistics' })
    expect(statistics.getAttribute('aria-disabled')).toBe('true')
  })

  it('announces unavailable again after Retry goes through loading', async () => {
    const mock = createMockEngine('harness-runtime-install-required')
    const presenter = createAppPresenter(createAppUseCases(mock.engine))
    render(<AppFeature presenter={presenter} />)
    await act(async () => {
      await flushMicrotasks()
    })
    await act(async () => {
      mock.publishRuntimeGate({
        kind: 'unavailable',
        message: 'Runtime unreachable.',
      })
      await flushMicrotasks()
    })
    await act(async () => {
      await flushMicrotasks()
    })
    const first = screen.getByRole('status').textContent
    expect(first).toContain('Runtime unreachable.')
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Retry/i }))
      await flushMicrotasks()
    })
    await act(async () => {
      mock.publishRuntimeGate({
        kind: 'unavailable',
        message: 'Runtime still unreachable.',
      })
      await flushMicrotasks()
    })
    await act(async () => {
      await flushMicrotasks()
    })
    expect(screen.getByRole('status').textContent).toContain(
      'Runtime still unreachable.',
    )
  })

})
