import type {
  InstalledResourceHarness,
  ResourcesLoad,
  ResourcesObservation,
} from '../model'
import {
  RESOURCES_ABOVE_CAPACITY_SUFFIX,
  RESOURCES_EMPTY_TEXT,
  RESOURCES_EMPTY_TITLE,
  RESOURCES_NOT_ENABLED_TEXT,
  RESOURCES_NOT_ENABLED_TITLE,
  RESOURCES_OVERCOMMITTED_NOTE,
  RESOURCES_RETRY_LABEL,
  RESOURCES_UNSUPPORTED_TEXT,
  RESOURCES_UNSUPPORTED_TITLE,
  RESOURCES_UNAVAILABLE_TITLE,
  resourcesStaleBannerText,
  resourcesUnavailableMessage,
} from './resourcesCopy'

export type ResourcesMeterCellKind = 'used' | 'free' | 'waiting' | 'over'

export type ResourcesMeterView = {
  readonly valueText: string
  readonly ariaLabel: string
  readonly cells: readonly ResourcesMeterCellKind[]
  readonly overCapacity: boolean
}

export type ResourcesEmptyKind =
  | 'not_enabled'
  | 'unsupported'
  | 'unavailable'
  | 'empty'

export type ResourcesScreenView =
  | { readonly kind: 'loading' }
  | {
      readonly kind: 'empty'
      readonly emptyKind: ResourcesEmptyKind
      readonly title: string
      readonly text: string
      readonly showRetry: boolean
      readonly retryLabel: string
      readonly retryDisabled: boolean
    }
  | {
      readonly kind: 'populated'
      readonly observation: ResourcesObservation
      readonly staleBanner: string | null
      readonly showRetry: boolean
      readonly retryLabel: string
      readonly retryDisabled: boolean
    }

export function resourcesScreenView(
  load: ResourcesLoad,
  retryInFlight: boolean,
): ResourcesScreenView {
  if (load.kind === 'loading') return { kind: 'loading' }
  if (load.kind === 'not_enabled') return notEnabledView(retryInFlight)
  if (load.kind === 'unsupported') return unsupportedView(retryInFlight)
  if (load.kind === 'empty') return emptySlotsView(retryInFlight)
  if (load.kind === 'unavailable') {
    return unavailableView(load.message, retryInFlight)
  }
  return populatedView(load, retryInFlight)
}

function notEnabledView(retryInFlight: boolean): ResourcesScreenView {
  return emptyView(
    'not_enabled',
    RESOURCES_NOT_ENABLED_TITLE,
    RESOURCES_NOT_ENABLED_TEXT,
    false,
    retryInFlight,
  )
}

function unsupportedView(retryInFlight: boolean): ResourcesScreenView {
  return emptyView(
    'unsupported',
    RESOURCES_UNSUPPORTED_TITLE,
    RESOURCES_UNSUPPORTED_TEXT,
    false,
    retryInFlight,
  )
}

function emptySlotsView(retryInFlight: boolean): ResourcesScreenView {
  return emptyView(
    'empty',
    RESOURCES_EMPTY_TITLE,
    RESOURCES_EMPTY_TEXT,
    false,
    retryInFlight,
  )
}

function unavailableView(
  message: string,
  retryInFlight: boolean,
): ResourcesScreenView {
  return emptyView(
    'unavailable',
    RESOURCES_UNAVAILABLE_TITLE,
    resourcesUnavailableMessage(message),
    true,
    retryInFlight,
  )
}

function populatedView(
  load: Extract<ResourcesLoad, { kind: 'ready' | 'stale' }>,
  retryInFlight: boolean,
): ResourcesScreenView {
  return {
    kind: 'populated',
    observation: load.observation,
    staleBanner:
      load.kind === 'stale' ? resourcesStaleBannerText(load.reason) : null,
    showRetry: load.kind === 'stale',
    retryLabel: RESOURCES_RETRY_LABEL,
    retryDisabled: retryInFlight,
  }
}

export function resourcesMeterView(
  card: InstalledResourceHarness,
): ResourcesMeterView {
  const overCapacity = card.used > card.capacity
  const base = `${card.used} of ${card.capacity} in use`
  const valueText = overCapacity ? base + RESOURCES_ABOVE_CAPACITY_SUFFIX : base
  const ariaLabel = overCapacity
    ? `${card.used} of ${card.capacity} in use, above capacity`
    : base
  return {
    valueText,
    ariaLabel,
    cells: meterCells(card),
    overCapacity,
  }
}

export function resourcesOvercommittedNote(
  card: InstalledResourceHarness,
): string | null {
  return card.used > card.capacity ? RESOURCES_OVERCOMMITTED_NOTE : null
}

function emptyView(
  emptyKind: ResourcesEmptyKind,
  title: string,
  text: string,
  showRetry: boolean,
  retryInFlight: boolean,
): ResourcesScreenView {
  return {
    kind: 'empty',
    emptyKind,
    title,
    text,
    showRetry,
    retryLabel: RESOURCES_RETRY_LABEL,
    retryDisabled: retryInFlight,
  }
}

function meterCells(
  card: InstalledResourceHarness,
): readonly ResourcesMeterCellKind[] {
  const cells: ResourcesMeterCellKind[] = []
  if (card.used > card.capacity) {
    for (let i = 0; i < card.capacity; i++) cells.push('used')
    for (let i = 0; i < card.used - card.capacity; i++) cells.push('over')
  } else {
    for (let i = 0; i < card.used; i++) cells.push('used')
    for (let i = 0; i < card.capacity - card.used; i++) cells.push('free')
  }
  for (let i = 0; i < card.waitingCount; i++) cells.push('waiting')
  return cells
}
