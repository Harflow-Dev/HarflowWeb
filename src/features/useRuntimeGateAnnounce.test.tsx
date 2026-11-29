import { act, cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { RuntimeGateScreenView } from '../presentation/runtimeGateView'
import { useRuntimeGateAnnounce } from './useRuntimeGateAnnounce'

afterEach(() => {
  cleanup()
})

function Probe({
  view,
  ephemeral,
}: {
  readonly view: RuntimeGateScreenView
  readonly ephemeral: {
    show: (note: {
      readonly kind: 'unavailable' | 'announce'
      readonly text: string
    }) => void
    clearAnnounce: () => void
  }
}) {
  useRuntimeGateAnnounce(view, ephemeral)
  return null
}

function gate(
  stateKind: Extract<RuntimeGateScreenView, { kind: 'gate' }>['stateKind'],
  status: string | null = null,
  title = stateKind === 'loading' ? 'Checking' : 'Title',
  recheckGeneration = 0,
): RuntimeGateScreenView {
  return {
    kind: 'gate',
    topbar: 'Runtime',
    title,
    body: 'Body',
    status,
    statusIsFailure: status !== null,
    actionLabel: null,
    action: null,
    actionDisabled: false,
    sidebarMode: 'gate_line',
    stateKind,
    rows: [],
    engineStyle: false,
    recheckGeneration,
  }
}

describe('useRuntimeGateAnnounce', () => {
  it('announces the first real gate after bootstrap loading', async () => {
    const show = vi.fn()
    const clearAnnounce = vi.fn()
    const ephemeral = { show, clearAnnounce }
    const { rerender } = render(
      <Probe view={gate('loading')} ephemeral={ephemeral} />,
    )
    await act(async () => {
      await Promise.resolve()
    })
    expect(show).not.toHaveBeenCalled()
    rerender(
      <Probe
        view={gate('install_required', null, 'Set up Harflow')}
        ephemeral={ephemeral}
      />,
    )
    await act(async () => {
      await Promise.resolve()
    })
    expect(show).toHaveBeenCalledWith({
      kind: 'announce',
      text: 'Set up Harflow. Body',
    })
    rerender(<Probe view={gate('installing', 'Installing…')} ephemeral={ephemeral} />)
    await act(async () => {
      await Promise.resolve()
    })
    expect(show).toHaveBeenCalledWith({
      kind: 'announce',
      text: 'Installing…',
    })
  })

  it('keeps history across loading so a repeated unavailable announces', async () => {
    const show = vi.fn()
    const clearAnnounce = vi.fn()
    const ephemeral = { show, clearAnnounce }
    const { rerender } = render(
      <Probe view={gate('loading')} ephemeral={ephemeral} />,
    )
    await act(async () => {
      await Promise.resolve()
    })
    rerender(
      <Probe
        view={gate('unavailable', 'Runtime unreachable.')}
        ephemeral={ephemeral}
      />,
    )
    await act(async () => {
      await Promise.resolve()
    })
    expect(show).toHaveBeenCalledWith({
      kind: 'announce',
      text: 'Runtime unreachable.',
    })
    show.mockClear()
    rerender(<Probe view={gate('loading')} ephemeral={ephemeral} />)
    await act(async () => {
      await Promise.resolve()
    })
    expect(show).not.toHaveBeenCalled()
    rerender(
      <Probe
        view={gate('unavailable', 'Runtime still unreachable.')}
        ephemeral={ephemeral}
      />,
    )
    await act(async () => {
      await Promise.resolve()
    })
    expect(show).toHaveBeenCalledWith({
      kind: 'announce',
      text: 'Runtime still unreachable.',
    })
  })

  it('on ready clears only the gate announce note', async () => {
    const show = vi.fn()
    const clearAnnounce = vi.fn()
    const ephemeral = { show, clearAnnounce }
    const { rerender } = render(
      <Probe view={gate('loading')} ephemeral={ephemeral} />,
    )
    await act(async () => {
      await Promise.resolve()
    })
    rerender(
      <Probe view={gate('install_required')} ephemeral={ephemeral} />,
    )
    await act(async () => {
      await Promise.resolve()
    })
    rerender(
      <Probe view={gate('installing', 'Installing…')} ephemeral={ephemeral} />,
    )
    await act(async () => {
      await Promise.resolve()
    })
    expect(show).toHaveBeenCalled()
    rerender(<Probe view={{ kind: 'hidden' }} ephemeral={ephemeral} />)
    await act(async () => {
      await Promise.resolve()
    })
    expect(clearAnnounce).toHaveBeenCalled()
  })

  it('announces updating after ready', async () => {
    const show = vi.fn()
    const clearAnnounce = vi.fn()
    const ephemeral = { show, clearAnnounce }
    const { rerender } = render(
      <Probe view={{ kind: 'hidden' }} ephemeral={ephemeral} />,
    )
    await act(async () => {
      await Promise.resolve()
    })
    expect(show).not.toHaveBeenCalled()
    rerender(
      <Probe
        view={gate('updating', 'Updating…', 'Updating')}
        ephemeral={ephemeral}
      />,
    )
    await act(async () => {
      await Promise.resolve()
    })
    expect(show).toHaveBeenCalledWith({
      kind: 'announce',
      text: 'Updating…',
    })
  })

  it('announces unavailable after ready', async () => {
    const show = vi.fn()
    const clearAnnounce = vi.fn()
    const ephemeral = { show, clearAnnounce }
    const { rerender } = render(
      <Probe view={{ kind: 'hidden' }} ephemeral={ephemeral} />,
    )
    await act(async () => {
      await Promise.resolve()
    })
    rerender(
      <Probe
        view={gate('unavailable', 'Runtime unreachable.', 'Runtime unavailable')}
        ephemeral={ephemeral}
      />,
    )
    await act(async () => {
      await Promise.resolve()
    })
    expect(show).toHaveBeenCalledWith({
      kind: 'announce',
      text: 'Runtime unreachable.',
    })
  })

  it('re-announces an identical refusal after a synchronous recheck', async () => {
    const show = vi.fn()
    const clearAnnounce = vi.fn()
    const ephemeral = { show, clearAnnounce }
    const refused = gate(
      'contract_refused',
      '`harflow-ctl` refused',
      'Runtime does not match the app',
      0,
    )
    const { rerender } = render(
      <Probe view={refused} ephemeral={ephemeral} />,
    )
    await act(async () => {
      await Promise.resolve()
    })
    expect(show).toHaveBeenCalledTimes(1)
    show.mockClear()
    // Loading and the same refusal collapse in one render when the mock
    // answers synchronously — only the generation distinguishes them.
    rerender(
      <Probe
        view={gate(
          'contract_refused',
          '`harflow-ctl` refused',
          'Runtime does not match the app',
          1,
        )}
        ephemeral={ephemeral}
      />,
    )
    await act(async () => {
      await Promise.resolve()
    })
    expect(show).toHaveBeenCalledTimes(1)
    expect(show).toHaveBeenCalledWith({
      kind: 'announce',
      text: 'harflow-ctl refused',
    })
  })
})
