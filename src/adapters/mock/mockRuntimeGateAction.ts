import type {
  RuntimeGateAction,
  RuntimeGateActionOutcome,
  RuntimeGateLoad,
} from '../../model'
import {
  runtimeGateInstallingLoad,
  runtimeGateListingPendingLoad,
  runtimeGateUpdatingLoad,
} from './runtimeGateFixtures'

type GatePublisher = {
  readonly publish: (load: RuntimeGateLoad) => void
  readonly current: () => RuntimeGateLoad
}

/**
 * Mock-only explicit gate actions. Transitions the observation; never a ctl
 * or harflow-setup claim for the Web.
 */
export function mockPerformRuntimeGateAction(
  action: RuntimeGateAction,
  gate: GatePublisher,
): Promise<RuntimeGateActionOutcome> {
  const current = gate.current()
  if (current.kind !== 'gate') {
    return Promise.resolve({
      kind: 'failed',
      message: 'Runtime gate is not active.',
    })
  }
  if (action === 'install') {
    gate.publish(runtimeGateInstallingLoad())
    return Promise.resolve({ kind: 'accepted' })
  }
  if (action === 'update') {
    gate.publish(
      current.state.kind === 'update_required'
        ? runtimeGateUpdatingLoad(
            current.state.installedVersion,
            current.state.requiredVersion,
          )
        : runtimeGateUpdatingLoad(),
    )
    return Promise.resolve({ kind: 'accepted' })
  }
  if (action === 'retry_setup') {
    return retrySetup(current, gate)
  }
  if (action === 'retry_listing') {
    return retryListing(current, gate)
  }
  return Promise.resolve({
    kind: 'failed',
    message: 'Unsupported runtime gate action.',
  })
}

function retrySetup(
  current: Extract<RuntimeGateLoad, { kind: 'gate' }>,
  gate: GatePublisher,
): Promise<RuntimeGateActionOutcome> {
  if (current.state.kind === 'update_failed') {
    gate.publish(
      runtimeGateUpdatingLoad(
        current.state.installedVersion,
        current.state.requiredVersion,
      ),
    )
    return Promise.resolve({ kind: 'accepted' })
  }
  if (current.state.kind === 'failed') {
    gate.publish(runtimeGateInstallingLoad())
    return Promise.resolve({ kind: 'accepted' })
  }
  return Promise.resolve({
    kind: 'failed',
    message: 'Retry setup is not available.',
  })
}

function retryListing(
  current: Extract<RuntimeGateLoad, { kind: 'gate' }>,
  gate: GatePublisher,
): Promise<RuntimeGateActionOutcome> {
  if (current.state.kind !== 'listing' || current.state.phase !== 'failed') {
    return Promise.resolve({
      kind: 'failed',
      message: 'Listing retry is not available.',
    })
  }
  gate.publish(runtimeGateListingPendingLoad())
  return Promise.resolve({ kind: 'accepted' })
}
