import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import {
  createMockEngine,
  SLOT_RELEASE_TASK_ID,
  WORK_REFRESH_FAILED_MESSAGE,
  WORK_REFRESH_TIMED_OUT_MESSAGE,
} from '../adapters/mock'
import { populatedSidebar } from '../adapters/mock/fixtures'
import {
  runtimeGateCheckingLoad,
  runtimeGateUpdateFailedLoad,
} from '../adapters/mock/runtimeGateFixtures'
import { readyContext } from '../adapters/mock/scenarioBase'
import {
  contextWithRefreshFailure,
  workRefreshFailure,
} from '../adapters/mock/workRefreshFixtures'
import { WORK_REFRESH_NOTE_ANNOUNCE } from '../components/SidebarRefreshNote'
import { PreviewShell } from '../composition'
import { createAppUseCases } from '../composition/createAppUseCases'
import { createAppPresenter } from '../presentation'
import {
  RUNTIME_GATE_ACTION_RETRY,
  RUNTIME_GATE_BODY,
  RUNTIME_GATE_SIDEBAR_LINE,
  RUNTIME_GATE_TITLE,
} from '../presentation/runtimeGateCopy'
import { flushMicrotasks } from '../test/stubEnginePort'
import { AppFeature } from './AppFeature'
import { EPHEMERAL_NOTE_TIMEOUT_MS } from './usePresenter'

afterEach(() => {
  cleanup()
  window.location.hash = ''
})

async function openScenario(id: string): Promise<void> {
  window.location.hash = `#${id}`
  render(<PreviewShell />)
  await screen.findByRole('complementary', { name: 'Sidebar' })
}

describe('Engine app-states gates', () => {
  it('app-states-contract-refused draws title, status code spans, and hides lists', async () => {
    await openScenario('app-states-contract-refused')
    expect(
      await screen.findByRole('heading', {
        name: RUNTIME_GATE_TITLE.contract_refused,
      }),
    ).toBeTruthy()
    expect(screen.getByText(RUNTIME_GATE_BODY.contract_refused)).toBeTruthy()
    expect(screen.getByText(RUNTIME_GATE_SIDEBAR_LINE)).toBeTruthy()
    expect(screen.queryByRole('navigation', { name: 'Main' })).toBeNull()
    expect(screen.queryByText('Running')).toBeNull()
    expect(document.querySelector('.hd-m04-gate.hd-ev-gate')).not.toBeNull()
    const status = screen.getByTestId('runtime-gate-error')
    expect(status.querySelector('code')?.textContent).toBe('harflow-ctl')
    expect(
      screen.getByRole('button', { name: RUNTIME_GATE_ACTION_RETRY }),
    ).toBeTruthy()
  })

  it('app-states-capability-missing draws Code row before status', async () => {
    await openScenario('app-states-capability-missing')
    expect(
      await screen.findByRole('heading', {
        name: RUNTIME_GATE_TITLE.capability_missing,
      }),
    ).toBeTruthy()
    const details = document.querySelector('.hd-ev-details')
    expect(details?.textContent).toContain('Code')
    expect(details?.textContent).toContain('incompatible_runtime')
    const gate = document.querySelector('.hd-m04-gate.hd-ev-gate')
    const status = gate?.querySelector('.hd-m04-gate__status')
    expect(
      status?.previousElementSibling?.classList.contains('hd-ev-details'),
    ).toBe(true)
  })

  it('new gates hide Needs you and collapsed rail gate state', async () => {
    await openScenario('app-states-contract-refused')
    await screen.findByRole('heading', {
      name: RUNTIME_GATE_TITLE.contract_refused,
    })
    const sidebar = screen.getByRole('complementary', { name: 'Sidebar' })
    expect(
      within(sidebar).queryByRole('button', { name: /Needs you/ }),
    ).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Collapse sidebar' }))
    expect(screen.getByRole('complementary', { name: 'Sidebar' })).toHaveClass(
      'hd-rail',
    )
    expect(
      within(screen.getByRole('complementary', { name: 'Sidebar' })).queryByRole(
        'button',
        { name: 'New task' },
      ),
    ).toBeNull()
  })

  it('minimum twins mount with the minimum frame', async () => {
    await openScenario('app-states-contract-refused-minimum')
    expect(document.querySelector('.hw-preview__app--minimum')).not.toBeNull()
    expect(
      await screen.findByRole('heading', {
        name: RUNTIME_GATE_TITLE.contract_refused,
      }),
    ).toBeTruthy()
  })

  it('harness-runtime-update-failed-minimum mounts with the minimum frame', async () => {
    await openScenario('harness-runtime-update-failed-minimum')
    expect(document.querySelector('.hw-preview__app--minimum')).not.toBeNull()
    expect(
      await screen.findByRole('heading', {
        name: RUNTIME_GATE_TITLE.update_failed,
      }),
    ).toBeTruthy()
  })

  it.each([
    {
      id: 'app-states-contract-refused',
      title: RUNTIME_GATE_TITLE.contract_refused,
    },
    {
      id: 'app-states-capability-missing',
      title: RUNTIME_GATE_TITLE.capability_missing,
    },
  ] as const)(
    '$id Retry rechecks then returns the same refusal with focus on the heading',
    async ({ id, title }) => {
      await openScenario(id)
      expect(await screen.findByRole('heading', { name: title })).toBeTruthy()
      act(() => {
        fireEvent.click(
          screen.getByRole('button', { name: RUNTIME_GATE_ACTION_RETRY }),
        )
      })
      expect(
        screen.getByRole('heading', { name: RUNTIME_GATE_TITLE.checking }),
      ).toBeTruthy()
      await act(async () => {
        await flushMicrotasks()
      })
      const heading = await screen.findByRole('heading', { name: title })
      expect(
        screen.getByRole('button', { name: RUNTIME_GATE_ACTION_RETRY }),
      ).not.toBeDisabled()
      expect(heading).toHaveFocus()
    },
  )
})

describe('Engine call failure chrome', () => {
  it('shows note and tip; announces once; Retry clears and moves focus', async () => {
    const user = userEvent.setup()
    await openScenario('app-states-engine-call-failed')
    const sidebar = await screen.findByRole('complementary', { name: 'Sidebar' })
    expect(
      await within(sidebar).findByText(WORK_REFRESH_NOTE_ANNOUNCE),
    ).toBeTruthy()
    const note = sidebar.querySelector('.hd-ev-note')
    expect(note).not.toBeNull()
    expect(note).not.toHaveAttribute('role', 'status')
    expect(
      screen.getByRole('img', { name: 'Harflow runtime error' }),
    ).toBeTruthy()
    const tip = screen.getByRole('tooltip')
    expect(tip.querySelector('code')?.textContent).toContain(
      'harflow-ctl task-list-page',
    )
    const live = screen.getByRole('status')
    expect(live.textContent ?? '').toContain(WORK_REFRESH_NOTE_ANNOUNCE)
    await waitFor(
      () => {
        expect(live).toHaveTextContent('')
      },
      { timeout: EPHEMERAL_NOTE_TIMEOUT_MS + 1000 },
    )
    const retry = within(note as HTMLElement).getByRole('button', {
      name: 'Retry',
    })
    retry.focus()
    await user.click(retry)
    await waitFor(() => {
      expect(sidebar.querySelector('.hd-ev-note')).toBeNull()
    })
    expect(
      screen.queryByRole('img', { name: 'Harflow runtime error' }),
    ).toBeNull()
    const nav = screen.getByRole('navigation', { name: 'Main' })
    expect(within(nav).getAllByRole('button')[0]).toHaveFocus()
  })

  it('hides the connection dot under any gate', async () => {
    const mock = createMockEngine('app-states-engine-call-failed')
    const presenter = createAppPresenter(createAppUseCases(mock.engine))
    render(<AppFeature presenter={presenter} connectionTipOpen />)
    await act(async () => {
      await flushMicrotasks()
    })
    expect(
      screen.getByRole('img', { name: 'Harflow runtime error' }),
    ).toBeTruthy()
    await act(async () => {
      mock.publishRuntimeGate(runtimeGateCheckingLoad())
      await flushMicrotasks()
    })
    expect(
      screen.queryByRole('img', { name: 'Harflow runtime error' }),
    ).toBeNull()
    expect(document.querySelector('.hd-ev-note')).toBeNull()
  })

  it('keeps the connection dot on a loading task screen', async () => {
    const mock = createMockEngine('task-loading')
    const presenter = createAppPresenter(createAppUseCases(mock.engine))
    render(<AppFeature presenter={presenter} />)
    await act(async () => {
      await flushMicrotasks()
      mock.publishContext(contextWithRefreshFailure())
      presenter.openTask(SLOT_RELEASE_TASK_ID)
      await flushMicrotasks()
    })
    expect(
      await screen.findByRole('img', { name: 'Harflow runtime error' }),
    ).toBeTruthy()
    expect(screen.getByRole('group', { name: 'Loading Task' })).toBeTruthy()
  })

  it('tip opens on focus/hover and Escape dismisses', async () => {
    const user = userEvent.setup()
    await openScenario('app-states-engine-call-failed')
    const sidebar = await screen.findByRole('complementary', { name: 'Sidebar' })
    await within(sidebar).findByText(WORK_REFRESH_NOTE_ANNOUNCE)
    const conn = document.querySelector('.hd-ev-conn') as HTMLElement
    expect(screen.getByRole('tooltip')).not.toHaveAttribute('hidden')
    act(() => {
      conn.focus()
    })
    await user.keyboard('{Escape}')
    expect(screen.getByRole('tooltip', { hidden: true })).toHaveAttribute(
      'hidden',
    )
    // Escape sticks until both focus and hover have ended.
    act(() => {
      conn.blur()
    })
    fireEvent.mouseEnter(conn)
    expect(screen.getByRole('tooltip')).not.toHaveAttribute('hidden')
    fireEvent.mouseLeave(conn)
    expect(screen.getByRole('tooltip', { hidden: true })).toHaveAttribute(
      'hidden',
    )
    act(() => {
      conn.focus()
    })
    expect(screen.getByRole('tooltip')).not.toHaveAttribute('hidden')
    // Mouse-leave must not hide the tip while the trigger still has focus.
    fireEvent.mouseLeave(conn)
    expect(screen.getByRole('tooltip')).not.toHaveAttribute('hidden')
  })

  it('keeps the tip open with the new message when the failure changes while focused', async () => {
    const mock = createMockEngine('app-states-engine-call-failed')
    const presenter = createAppPresenter(createAppUseCases(mock.engine))
    render(<AppFeature presenter={presenter} />)
    await act(async () => {
      await flushMicrotasks()
    })
    const conn = document.querySelector('.hd-ev-conn') as HTMLElement
    act(() => {
      conn.focus()
    })
    const tip = screen.getByRole('tooltip')
    expect(tip).not.toHaveAttribute('hidden')
    const tipId = tip.getAttribute('id')
    expect(conn.getAttribute('aria-describedby')).toBe(tipId)
    await act(async () => {
      mock.publishContext(
        contextWithRefreshFailure(
          workRefreshFailure(WORK_REFRESH_TIMED_OUT_MESSAGE),
        ),
      )
      await flushMicrotasks()
    })
    const next = screen.getByRole('tooltip')
    expect(next).not.toHaveAttribute('hidden')
    expect(next.textContent ?? '').toContain('did not answer within 30 s')
    expect(conn.getAttribute('aria-describedby')).toBe(next.getAttribute('id'))
  })

  it('keeps the tip open with the new message when the failure changes while hovered', async () => {
    const mock = createMockEngine('app-states-engine-call-failed')
    const presenter = createAppPresenter(createAppUseCases(mock.engine))
    render(<AppFeature presenter={presenter} />)
    await act(async () => {
      await flushMicrotasks()
    })
    const conn = document.querySelector('.hd-ev-conn') as HTMLElement
    fireEvent.mouseEnter(conn)
    expect(screen.getByRole('tooltip')).not.toHaveAttribute('hidden')
    await act(async () => {
      mock.publishContext(
        contextWithRefreshFailure(
          workRefreshFailure(WORK_REFRESH_TIMED_OUT_MESSAGE),
        ),
      )
      await flushMicrotasks()
    })
    const tip = screen.getByRole('tooltip')
    expect(tip).not.toHaveAttribute('hidden')
    expect(tip.textContent ?? '').toContain('did not answer within 30 s')
    expect(conn.getAttribute('aria-describedby')).toBe(tip.getAttribute('id'))
  })

  it('keeps the note under update_failed with a working Retry', async () => {
    const mock = createMockEngine('populated')
    const presenter = createAppPresenter(createAppUseCases(mock.engine))
    render(<AppFeature presenter={presenter} />)
    await act(async () => {
      await flushMicrotasks()
      mock.publishContext(
        contextWithRefreshFailure(
          workRefreshFailure(WORK_REFRESH_FAILED_MESSAGE),
          populatedSidebar(),
        ),
      )
      mock.publishRuntimeGate(runtimeGateUpdateFailedLoad())
      await flushMicrotasks()
    })
    expect(
      await screen.findByRole('heading', {
        name: RUNTIME_GATE_TITLE.update_failed,
      }),
    ).toBeTruthy()
    const sidebar = screen.getByRole('complementary', { name: 'Sidebar' })
    expect(within(sidebar).getByText(WORK_REFRESH_NOTE_ANNOUNCE)).toBeTruthy()
    expect(screen.getByText('Running')).toBeTruthy()
    expect(
      screen.queryByRole('img', { name: 'Harflow runtime error' }),
    ).toBeNull()
    fireEvent.click(
      within(sidebar).getByRole('button', { name: 'Retry' }),
    )
    await waitFor(() => {
      expect(sidebar.querySelector('.hd-ev-note')).toBeNull()
    })
  })
})

describe('Work-refresh focus recovery (fold 5)', () => {
  it('moves focus to the gate heading under update_failed when Retry had focus', async () => {
    const mock = createMockEngine('populated')
    const presenter = createAppPresenter(createAppUseCases(mock.engine))
    render(<AppFeature presenter={presenter} />)
    await act(async () => {
      await flushMicrotasks()
      mock.publishContext(contextWithRefreshFailure())
      mock.publishRuntimeGate(runtimeGateUpdateFailedLoad())
      await flushMicrotasks()
    })
    const sidebar = screen.getByRole('complementary', { name: 'Sidebar' })
    const retry = within(sidebar).getByRole('button', { name: 'Retry' })
    retry.focus()
    fireEvent.click(retry)
    await waitFor(() => {
      expect(sidebar.querySelector('.hd-ev-note')).toBeNull()
    })
    expect(
      screen.getByRole('heading', { name: RUNTIME_GATE_TITLE.update_failed }),
    ).toHaveFocus()
  })

  it('focuses nav when failure clears and the gate goes ready together', async () => {
    const mock = createMockEngine('populated')
    const presenter = createAppPresenter(createAppUseCases(mock.engine))
    render(<AppFeature presenter={presenter} />)
    await act(async () => {
      await flushMicrotasks()
      mock.publishContext(contextWithRefreshFailure())
      mock.publishRuntimeGate(runtimeGateUpdateFailedLoad())
      await flushMicrotasks()
    })
    const sidebar = screen.getByRole('complementary', { name: 'Sidebar' })
    const retry = within(sidebar).getByRole('button', { name: 'Retry' })
    retry.focus()
    await act(async () => {
      mock.publishContext(
        readyContext({
          ...populatedSidebar(),
          refreshFailure: null,
        }),
      )
      mock.publishRuntimeGate({ kind: 'ready' })
      await flushMicrotasks()
    })
    await waitFor(() => {
      expect(sidebar.querySelector('.hd-ev-note')).toBeNull()
    })
    expect(
      screen.queryByRole('heading', { name: RUNTIME_GATE_TITLE.update_failed }),
    ).toBeNull()
    const nav = screen.getByRole('navigation', { name: 'Main' })
    expect(within(nav).getAllByRole('button')[0]).toHaveFocus()
  })

  it('does not steal focus from another control', async () => {
    const mock = createMockEngine('app-states-engine-call-failed')
    const presenter = createAppPresenter(createAppUseCases(mock.engine))
    render(<AppFeature presenter={presenter} />)
    await act(async () => {
      await flushMicrotasks()
    })
    const sidebar = screen.getByRole('complementary', { name: 'Sidebar' })
    await within(sidebar).findByText(WORK_REFRESH_NOTE_ANNOUNCE)
    const settings = within(sidebar).getByRole('button', { name: 'Settings' })
    settings.focus()
    await act(async () => {
      mock.publishContext(
        readyContext({
          ...populatedSidebar(),
          refreshFailure: null,
        }),
      )
      await flushMicrotasks()
    })
    expect(sidebar.querySelector('.hd-ev-note')).toBeNull()
    expect(settings).toHaveFocus()
  })
})
