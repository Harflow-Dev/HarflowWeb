import { describe, expect, it } from 'vitest'
import {
  overCapacityResourcesObservation,
  resourcesEmptyLoad,
  resourcesNotEnabledLoad,
  resourcesStaleLoad,
  resourcesUnavailableLoad,
  resourcesUnavailablePermissionLoad,
  resourcesUnsupportedLoad,
} from '../adapters/mock/resourceCapacityFixtures'
import { populatedResourcesLoad } from '../adapters/mock/resourceFixtures'
import {
  RESOURCES_EMPTY_TITLE,
  RESOURCES_NOT_ENABLED_TITLE,
  RESOURCES_OVERCOMMITTED_NOTE,
  RESOURCES_STALE_BANNER_PREFIX,
  RESOURCES_UNSUPPORTED_TITLE,
  RESOURCES_UNAVAILABLE_TITLE,
} from './resourcesCopy'
import {
  resourcesMeterView,
  resourcesOvercommittedNote,
  resourcesScreenView,
} from './resourcesView'

describe('resourcesScreenView', () => {
  it('maps not_enabled, unsupported, empty, and unavailable to empty views', () => {
    expect(resourcesScreenView(resourcesNotEnabledLoad(), false)).toMatchObject({
      kind: 'empty',
      emptyKind: 'not_enabled',
      title: RESOURCES_NOT_ENABLED_TITLE,
      showRetry: false,
    })
    expect(resourcesScreenView(resourcesUnsupportedLoad(), false)).toMatchObject({
      kind: 'empty',
      emptyKind: 'unsupported',
      title: RESOURCES_UNSUPPORTED_TITLE,
      text: expect.stringContaining('phase-slots.v1'),
    })
    expect(resourcesScreenView(resourcesEmptyLoad(), false)).toMatchObject({
      kind: 'empty',
      emptyKind: 'empty',
      title: RESOURCES_EMPTY_TITLE,
    })
    expect(resourcesScreenView(resourcesUnavailableLoad(), false)).toMatchObject({
      kind: 'empty',
      emptyKind: 'unavailable',
      title: RESOURCES_UNAVAILABLE_TITLE,
      showRetry: true,
      retryDisabled: false,
    })
  })

  it('keeps a permission refusal folded into unavailable with the engine message', () => {
    const view = resourcesScreenView(
      resourcesUnavailablePermissionLoad(),
      false,
    )
    expect(view).toMatchObject({
      kind: 'empty',
      emptyKind: 'unavailable',
      title: RESOURCES_UNAVAILABLE_TITLE,
      showRetry: true,
    })
    if (view.kind !== 'empty') throw new Error('expected empty')
    expect(view.text).toBe(
      'Reading resource slots requires the local user that owns the runtime.',
    )
  })

  it('maps stale to a populated view with banner and disables Retry while in flight', () => {
    const idle = resourcesScreenView(resourcesStaleLoad(), false)
    expect(idle).toMatchObject({
      kind: 'populated',
      showRetry: true,
      retryDisabled: false,
    })
    if (idle.kind !== 'populated') throw new Error('expected populated')
    expect(idle.staleBanner).toBe(
      RESOURCES_STALE_BANNER_PREFIX + 'Refresh failed.',
    )
    const busy = resourcesScreenView(resourcesStaleLoad(), true)
    expect(busy).toMatchObject({ kind: 'populated', retryDisabled: true })
  })

  it('maps ready without a stale banner', () => {
    const view = resourcesScreenView(populatedResourcesLoad(), false)
    expect(view).toMatchObject({
      kind: 'populated',
      staleBanner: null,
      showRetry: false,
    })
  })
})

describe('resources over-capacity derivation', () => {
  it('derives above-capacity meter wording, over cell, and holder note from used > capacity', () => {
    const observation = overCapacityResourcesObservation()
    const codex = observation.harnesses.find(
      (card) => card.kind === 'installed' && card.label === 'Codex',
    )
    expect(codex?.kind).toBe('installed')
    if (codex?.kind !== 'installed') throw new Error('expected installed')
    expect(codex.used).toBe(3)
    expect(codex.capacity).toBe(2)
    const meter = resourcesMeterView(codex)
    expect(meter.overCapacity).toBe(true)
    expect(meter.valueText).toBe('3 of 2 in use · above capacity')
    expect(meter.ariaLabel).toBe('3 of 2 in use, above capacity')
    expect(meter.cells).toEqual(['used', 'used', 'over', 'waiting'])
    expect(resourcesOvercommittedNote(codex)).toBe(RESOURCES_OVERCOMMITTED_NOTE)
  })
})
