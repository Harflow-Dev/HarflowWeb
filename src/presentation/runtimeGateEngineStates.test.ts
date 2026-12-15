import { describe, expect, it } from 'vitest'
import { asTaskId } from '../model'
import {
  runtimeGateAllowsSidebarListing,
  runtimeGateBlocksWork,
  syncHeldTaskFromGate,
} from './appSessionRuntimeGate'
import {
  RUNTIME_GATE_ACTION_RETRY,
  RUNTIME_GATE_BODY,
  RUNTIME_GATE_PACKAGE_FAILURE,
  RUNTIME_GATE_STATUS,
  RUNTIME_GATE_TITLE,
} from './runtimeGateCopy'
import { gateFields } from './runtimeGateFields'
import type { RuntimeGateScreenState } from './runtimeGateState'
import {
  runtimeGateAnnounceText,
  runtimeGateScreenView,
} from './runtimeGateView'

function confirmedGate(
  load: RuntimeGateScreenState['load'],
): RuntimeGateScreenState {
  return {
    load,
    observationConfirmed: true,
    actionInFlight: false,
    retainedStatus: null,
    unknownBlocksRetry: false,
    recheckGeneration: 0,
  }
}

describe('engine app-state gates', () => {
  it('maps contract_refused with empty rows, engineStyle, and recheck', () => {
    const message =
      '`harflow-ctl` answered with contract version 2; this app understands version 1. Update the app or harflow so they match.'
    const fields = gateFields({ kind: 'contract_refused', message })
    expect(fields.title).toBe(RUNTIME_GATE_TITLE.contract_refused)
    expect(fields.body).toBe(RUNTIME_GATE_BODY.contract_refused)
    expect(fields.status).toBe(message)
    expect(fields.actionLabel).toBe(RUNTIME_GATE_ACTION_RETRY)
    expect(fields.action).toBe('recheck')
    expect(fields.rows).toEqual([])
    expect(fields.engineStyle).toBe(true)
    expect(fields.sidebarMode).toBe('gate_line')
  })

  it('maps capability_missing with Code row before status', () => {
    const message =
      'Incompatible Harflow runtime: missing required events.v1 contract/capability'
    const fields = gateFields({
      kind: 'capability_missing',
      message,
      code: 'incompatible_runtime',
    })
    expect(fields.title).toBe(RUNTIME_GATE_TITLE.capability_missing)
    expect(fields.body).toBe(RUNTIME_GATE_BODY.capability_missing)
    expect(fields.status).toBe(message)
    expect(fields.action).toBe('recheck')
    expect(fields.rows).toEqual([
      { label: 'Code', value: 'incompatible_runtime' },
    ])
    expect(fields.engineStyle).toBe(true)
  })

  it('sets engineStyle on update_failed and deep_link_held', () => {
    expect(
      gateFields({
        kind: 'update_failed',
        installedVersion: '0.0.7', requiredVersion: '0.0.8',
        message: RUNTIME_GATE_PACKAGE_FAILURE,
      }).engineStyle,
    ).toBe(true)
    expect(
      gateFields({
        kind: 'deep_link_held',
        heldTaskId: asTaskId('task-runtime-deep-link-held'),
      }).engineStyle,
    ).toBe(true)
    expect(gateFields({ kind: 'checking' }).engineStyle).toBe(false)
    expect(
      gateFields({
        kind: 'deep_link_held',
        heldTaskId: asTaskId('task-runtime-deep-link-held'),
      }).status,
    ).toBe(RUNTIME_GATE_STATUS.deep_link_held)
  })

  it('blocks work, uses gate_line, and refuses sidebar listing', () => {
    for (const state of [
      {
        kind: 'contract_refused' as const,
        message: 'refused',
      },
      {
        kind: 'capability_missing' as const,
        message: 'missing',
        code: 'incompatible_runtime',
      },
    ]) {
      const gate = confirmedGate({ kind: 'gate', state })
      expect(runtimeGateBlocksWork(gate)).toBe(true)
      expect(runtimeGateAllowsSidebarListing(gate.load)).toBe(false)
      const view = runtimeGateScreenView(gate)
      expect(view.kind).toBe('gate')
      if (view.kind !== 'gate') throw new Error('gate')
      expect(view.sidebarMode).toBe('gate_line')
      expect(view.engineStyle).toBe(true)
    }
  })

  it('holds a deep link through to ready via syncHeldTaskFromGate', () => {
    const held = asTaskId('task-runtime-deep-link-held')
    let captured: typeof held | null = null
    const synced = syncHeldTaskFromGate(
      {
        kind: 'gate',
        state: { kind: 'deep_link_held', heldTaskId: held },
      },
      null,
      null,
      (id) => {
        captured = id
      },
    )
    expect(synced).toBe(held)
    expect(captured).toBe(held)
  })

  it('strips backticks from announce text', () => {
    const view = runtimeGateScreenView(
      confirmedGate({
        kind: 'gate',
        state: {
          kind: 'contract_refused',
          message:
            '`harflow-ctl` answered with contract version 2; this app understands version 1. Update the app or harflow so they match.',
        },
      }),
    )
    expect(runtimeGateAnnounceText(view)).toBe(
      'harflow-ctl answered with contract version 2; this app understands version 1. Update the app or harflow so they match.',
    )
  })
})
