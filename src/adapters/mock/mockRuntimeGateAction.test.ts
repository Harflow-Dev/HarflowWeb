import { describe, expect, it } from 'vitest'
import { createMockEngine } from './mockEngine'
import { runtimeGateListingPendingLoad } from './runtimeGateFixtures'
import type { RuntimeGateLoad } from '../../model'

describe('mock runtime gate actions', () => {
  it('publishes listing retry state to existing and new observers', async () => {
    const mock = createMockEngine('harness-runtime-listing-failed')
    const existing: RuntimeGateLoad[] = []
    const first = mock.engine.observeRuntimeGate((load) => existing.push(load))
    await Promise.resolve()
    expect(existing.at(-1)).toMatchObject({
      kind: 'gate',
      state: { kind: 'listing', phase: 'failed' },
    })

    await expect(
      mock.engine.performRuntimeGateAction('retry_listing'),
    ).resolves.toEqual({ kind: 'accepted' })
    expect(existing.at(-1)).toEqual(runtimeGateListingPendingLoad())

    const lateSubscriber: RuntimeGateLoad[] = []
    const second = mock.engine.observeRuntimeGate((load) => lateSubscriber.push(load))
    await Promise.resolve()
    expect(lateSubscriber).toEqual([runtimeGateListingPendingLoad()])

    const existingCount = existing.length
    const subscriberCount = lateSubscriber.length
    await expect(
      mock.engine.performRuntimeGateAction('retry_listing'),
    ).resolves.toMatchObject({ kind: 'failed' })
    expect(existing).toHaveLength(existingCount)
    expect(lateSubscriber).toHaveLength(subscriberCount)

    first.cancel()
    second.cancel()
  })
})
