import { describe, expect, it } from 'vitest'
import { asTaskId } from '../model'
import {
  RUNTIME_GATE_ACTION_INSTALL,
  RUNTIME_GATE_ACTION_RETRY,
  RUNTIME_GATE_ACTION_RETRY_LISTING,
  RUNTIME_GATE_ACTION_RETRY_SETUP,
  RUNTIME_GATE_ACTION_UPDATE,
  RUNTIME_GATE_BODY,
  RUNTIME_GATE_PACKAGE_FAILURE,
  RUNTIME_GATE_SIDEBAR_LINE,
  RUNTIME_GATE_STATUS,
  RUNTIME_GATE_TITLE,
  RUNTIME_GATE_UNAVAILABLE_TITLE,
} from './runtimeGateCopy'
import type { RuntimeGateScreenState } from './runtimeGateState'
import { runtimeGateScreenView } from './runtimeGateView'

function gateState(
  load: RuntimeGateScreenState['load'],
  actionInFlight = false,
  extras: Partial<RuntimeGateScreenState> = {},
): RuntimeGateScreenState {
  return {
    load,
    observationConfirmed: true,
    actionInFlight,
    retainedStatus: null,
    unknownBlocksRetry: false,
    recheckGeneration: 0,
    ...extras,
  }
}

describe('runtimeGateScreenView', () => {
  it('hides the gate when the runtime is ready', () => {
    expect(runtimeGateScreenView(gateState({ kind: 'ready' })).kind).toBe(
      'hidden',
    )
  })

  it('maps loading like checking with the sidebar gate line', () => {
    const view = runtimeGateScreenView(gateState({ kind: 'loading' }))
    expect(view.kind).toBe('gate')
    if (view.kind !== 'gate') throw new Error('gate')
    expect(view.title).toBe(RUNTIME_GATE_TITLE.checking)
    expect(view.body).toBe(RUNTIME_GATE_BODY.checking)
    expect(view.stateKind).toBe('loading')
    expect(view.sidebarMode).toBe('gate_line')
    expect(view.actionLabel).toBeNull()
  })

  it('maps unavailable with neutral copy, message, and Retry', () => {
    const view = runtimeGateScreenView(
      gateState({ kind: 'unavailable', message: 'Engine did not answer.' }),
    )
    expect(view.kind).toBe('gate')
    if (view.kind !== 'gate') throw new Error('gate')
    expect(view.title).toBe(RUNTIME_GATE_UNAVAILABLE_TITLE)
    expect(view.status).toBe('Engine did not answer.')
    expect(view.actionLabel).toBe(RUNTIME_GATE_ACTION_RETRY)
    expect(view.action).toBe('retry_setup')
    expect(view.sidebarMode).toBe('gate_line')
  })

  it('maps checking with the sidebar gate line and no action', () => {
    const view = runtimeGateScreenView(
      gateState({ kind: 'gate', state: { kind: 'checking' } }),
    )
    expect(view.kind).toBe('gate')
    if (view.kind !== 'gate') throw new Error('gate')
    expect(view.title).toBe(RUNTIME_GATE_TITLE.checking)
    expect(view.body).toBe(RUNTIME_GATE_BODY.checking)
    expect(view.status).toBeNull()
    expect(view.actionLabel).toBeNull()
    expect(view.sidebarMode).toBe('gate_line')
    expect(RUNTIME_GATE_SIDEBAR_LINE.length).toBeGreaterThan(0)
  })

  it('maps install-required to Install runtime', () => {
    const view = runtimeGateScreenView(
      gateState({ kind: 'gate', state: { kind: 'install_required' } }),
    )
    expect(view.kind).toBe('gate')
    if (view.kind !== 'gate') throw new Error('gate')
    expect(view.title).toBe(RUNTIME_GATE_TITLE.install_required)
    expect(view.actionLabel).toBe(RUNTIME_GATE_ACTION_INSTALL)
    expect(view.action).toBe('install')
    expect(view.sidebarMode).toBe('gate_line')
  })

  it('keeps cached action controls disabled until a restarted observation confirms', () => {
    const view = runtimeGateScreenView(
      gateState(
        { kind: 'gate', state: { kind: 'install_required' } },
        false,
        { observationConfirmed: false },
      ),
    )
    expect(view.kind).toBe('gate')
    if (view.kind !== 'gate') throw new Error('gate')
    expect(view.actionLabel).toBe(RUNTIME_GATE_ACTION_INSTALL)
    expect(view.actionDisabled).toBe(true)
  })

  it('maps update-required with version body and Update runtime', () => {
    const view = runtimeGateScreenView(
      gateState({
        kind: 'gate',
        state: {
          kind: 'update_required',
          installedVersion: '0.0.7',
          requiredVersion: '0.0.8',
        },
      }),
    )
    expect(view.kind).toBe('gate')
    if (view.kind !== 'gate') throw new Error('gate')
    expect(view.title).toBe(RUNTIME_GATE_TITLE.update_required)
    expect(view.body).toBe('Installed 0.0.7 · required 0.0.8')
    expect(view.actionLabel).toBe(RUNTIME_GATE_ACTION_UPDATE)
    expect(view.action).toBe('update')
  })

  it('maps installing with Installation in progress and no action', () => {
    const view = runtimeGateScreenView(
      gateState({ kind: 'gate', state: { kind: 'installing' } }),
    )
    expect(view.kind).toBe('gate')
    if (view.kind !== 'gate') throw new Error('gate')
    expect(view.title).toBe(RUNTIME_GATE_TITLE.installing)
    expect(view.status).toBe(RUNTIME_GATE_STATUS.installing)
    expect(view.actionLabel).toBeNull()
  })

  it('maps failed with retained message and Retry setup', () => {
    const view = runtimeGateScreenView(
      gateState({
        kind: 'gate',
        state: { kind: 'failed', message: RUNTIME_GATE_PACKAGE_FAILURE },
      }),
    )
    expect(view.kind).toBe('gate')
    if (view.kind !== 'gate') throw new Error('gate')
    expect(view.title).toBe(RUNTIME_GATE_TITLE.failed)
    expect(view.body).toBe(RUNTIME_GATE_BODY.failed)
    expect(view.status).toBe(RUNTIME_GATE_PACKAGE_FAILURE)
    expect(view.statusIsFailure).toBe(true)
    expect(view.actionLabel).toBe(RUNTIME_GATE_ACTION_RETRY_SETUP)
    expect(view.sidebarMode).toBe('gate_line')
  })

  it('maps listing pending with nav_only sidebar and no action', () => {
    const view = runtimeGateScreenView(
      gateState({
        kind: 'gate',
        state: { kind: 'listing', phase: 'pending', message: null },
      }),
    )
    expect(view.kind).toBe('gate')
    if (view.kind !== 'gate') throw new Error('gate')
    expect(view.title).toBe(RUNTIME_GATE_TITLE.listing)
    expect(view.body).toBe(RUNTIME_GATE_BODY.listing_pending)
    expect(view.actionLabel).toBeNull()
    expect(view.sidebarMode).toBe('nav_only')
  })

  it('maps listing failure with engine message and Retry loading work', () => {
    const message = 'The public task listing is unavailable.'
    const view = runtimeGateScreenView(
      gateState({
        kind: 'gate',
        state: { kind: 'listing', phase: 'failed', message },
      }),
    )
    expect(view.kind).toBe('gate')
    if (view.kind !== 'gate') throw new Error('gate')
    expect(view.body).toBe(RUNTIME_GATE_BODY.listing_failed)
    expect(view.status).toBe(message)
    expect(view.statusIsFailure).toBe(true)
    expect(view.actionLabel).toBe(RUNTIME_GATE_ACTION_RETRY_LISTING)
    expect(view.action).toBe('retry_listing')
    expect(view.sidebarMode).toBe('nav_only')
  })

  it('maps updating with populated sidebar', () => {
    const view = runtimeGateScreenView(
      gateState({ kind: 'gate', state: { kind: 'updating', installedVersion: '0.0.7', requiredVersion: '0.0.8' } }),
    )
    expect(view.kind).toBe('gate')
    if (view.kind !== 'gate') throw new Error('gate')
    expect(view.title).toBe(RUNTIME_GATE_TITLE.updating)
    expect(view.status).toBe(RUNTIME_GATE_STATUS.updating)
    expect(view.sidebarMode).toBe('populated')
  })

  it('maps update-failed with populated sidebar and Retry setup', () => {
    const view = runtimeGateScreenView(
      gateState({
        kind: 'gate',
        state: {
          kind: 'update_failed',
          installedVersion: '0.0.7', requiredVersion: '0.0.8',
          message: RUNTIME_GATE_PACKAGE_FAILURE,
        },
      }),
    )
    expect(view.kind).toBe('gate')
    if (view.kind !== 'gate') throw new Error('gate')
    expect(view.title).toBe(RUNTIME_GATE_TITLE.update_failed)
    expect(view.body).toBe(RUNTIME_GATE_BODY.update_failed)
    expect(view.status).toBe(RUNTIME_GATE_PACKAGE_FAILURE)
    expect(view.actionLabel).toBe(RUNTIME_GATE_ACTION_RETRY_SETUP)
    expect(view.sidebarMode).toBe('populated')
  })

  it('maps deep-link-held with held status and Install runtime', () => {
    const view = runtimeGateScreenView(
      gateState({
        kind: 'gate',
        state: {
          kind: 'deep_link_held',
          heldTaskId: asTaskId('task-runtime-deep-link-held'),
        },
      }),
    )
    expect(view.kind).toBe('gate')
    if (view.kind !== 'gate') throw new Error('gate')
    expect(view.title).toBe(RUNTIME_GATE_TITLE.deep_link_held)
    expect(view.status).toBe(RUNTIME_GATE_STATUS.deep_link_held)
    expect(view.actionLabel).toBe(RUNTIME_GATE_ACTION_INSTALL)
    expect(view.sidebarMode).toBe('gate_line')
  })

  it('disables the action while in flight', () => {
    const view = runtimeGateScreenView(
      gateState({ kind: 'gate', state: { kind: 'install_required' } }, true),
    )
    expect(view.kind).toBe('gate')
    if (view.kind !== 'gate') throw new Error('gate')
    expect(view.actionDisabled).toBe(true)
  })

  it('shows retained action failure as status and disables on unknown', () => {
    const failed = runtimeGateScreenView(
      gateState(
        { kind: 'gate', state: { kind: 'install_required' } },
        false,
        { retainedStatus: 'Install did not finish.' },
      ),
    )
    expect(failed.kind).toBe('gate')
    if (failed.kind !== 'gate') throw new Error('gate')
    expect(failed.status).toBe('Install did not finish.')
    expect(failed.statusIsFailure).toBe(true)

    const unknown = runtimeGateScreenView(
      gateState(
        { kind: 'gate', state: { kind: 'install_required' } },
        false,
        {
          retainedStatus: 'Unexpected outcome.',
          unknownBlocksRetry: true,
        },
      ),
    )
    expect(unknown.kind).toBe('gate')
    if (unknown.kind !== 'gate') throw new Error('gate')
    expect(unknown.actionDisabled).toBe(true)
  })

  it('does not inject Retry setup into progress states with a retained failure', () => {
    for (const state of [
      { kind: 'installing' as const },
      { kind: 'updating' as const, installedVersion: '0.0.7', requiredVersion: '0.0.8' },
      { kind: 'checking' as const },
      { kind: 'listing' as const, phase: 'pending' as const, message: null },
    ]) {
      const view = runtimeGateScreenView(
        gateState(
          { kind: 'gate', state },
          false,
          { retainedStatus: 'disk full' },
        ),
      )
      expect(view.kind).toBe('gate')
      if (view.kind !== 'gate') throw new Error('gate')
      expect(view.status).toBe('disk full')
      expect(view.action).toBeNull()
      expect(view.actionLabel).toBeNull()
    }
  })
})
