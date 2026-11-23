/**
 * Model field note copy (HarflowDesign model picker, owner 2026-11-15).
 * Presentation only — listing fields stay contract-shaped on the model.
 */

import type {
  BackendModelsListing,
  BackendModelsReason,
  BackendModelsSource,
  HarnessModelsObservation,
  HarnessOption,
} from '../model'

export type ModelListingNoteView = {
  readonly text: string
  /** Drawn only for an `unavailable` listing. */
  readonly showsRetry: boolean
}

/**
 * One note under the Model field, or null when there is nothing to say.
 * A typed model is never blocked by this note.
 */
export function modelListingNote(
  harness: HarnessOption | null,
  observation: HarnessModelsObservation | undefined,
): ModelListingNoteView | null {
  if (harness === null) return null
  if (harness.acceptsModel === false) {
    return {
      text: "Model selection isn't available for this harness.",
      showsRetry: false,
    }
  }
  if (observation === undefined) {
    return noteFromHarnessFields(harness)
  }
  if (observation.kind === 'not_read') return null
  if (observation.kind === 'loading') {
    return {
      text: 'Loading suggested models… You can still type a model name.',
      showsRetry: false,
    }
  }
  return noteForListing(observation.listing, harness.label)
}

export function modelListingSuggestions(
  harness: HarnessOption | null,
  observation: HarnessModelsObservation | undefined,
): readonly {
  readonly id: string
  readonly label: string
  readonly isDefault: boolean
}[] {
  if (harness === null || harness.acceptsModel === false) return []
  if (observation === undefined) {
    return harness.models.map((m) => ({
      id: m.id,
      label: m.label,
      isDefault: m.default === true,
    }))
  }
  if (observation.kind !== 'ready') return []
  if (observation.listing.state !== 'available') return []
  return observation.listing.models.map((row) => ({
    id: row.id,
    label: row.label,
    isDefault: row.default === true,
  }))
}

/** Derive note copy from harness fields when no modelsListing observation exists. */
function noteFromHarnessFields(
  harness: HarnessOption,
): ModelListingNoteView | null {
  if (harness.notInstalled === true) {
    return {
      text: `${harness.label} wasn't found on your PATH — starting this harness may fail.`,
      showsRetry: false,
    }
  }
  if (harness.models.length === 0) {
    return {
      text: `${harness.label} lists no models. You can still type a model name.`,
      showsRetry: false,
    }
  }
  return null
}

function noteForListing(
  listing: BackendModelsListing,
  name: string,
): ModelListingNoteView | null {
  switch (listing.state) {
    case 'not_installed':
      return {
        text: `${name} wasn't found on your PATH — starting this harness may fail.`,
        showsRetry: false,
      }
    case 'unavailable':
      return {
        text: unavailableNote(listing.reason, listing.source, name),
        showsRetry: true,
      }
    case 'unsupported':
      return {
        text: "Suggested models aren't available for this harness. You can still type a model name.",
        showsRetry: false,
      }
    case 'available':
      return availableNote(listing, name)
    default:
      return {
        text: "Suggested models aren't available. You can still type a model name.",
        showsRetry: false,
      }
  }
}

function availableNote(
  listing: BackendModelsListing,
  name: string,
): ModelListingNoteView | null {
  if (listing.models.length === 0) {
    return {
      text: `${name} lists no models. You can still type a model name.`,
      showsRetry: false,
    }
  }
  const dropped =
    listing.dropped_count > 0 ? droppedSentence(listing.dropped_count) : null
  if (listing.truncated) {
    const shown = `Showing the first ${listing.models.length} models ${name} listed. You can type a model name that isn't shown.`
    return {
      text: dropped === null ? shown : `${shown} ${dropped}`,
      showsRetry: false,
    }
  }
  return dropped === null ? null : { text: dropped, showsRetry: false }
}

export function droppedSentence(count: number): string {
  return count === 1
    ? '1 entry was invalid or repeated and was left out.'
    : `${count} entries were invalid or repeated and were left out.`
}

export function unavailableReasonSentence(
  reason: BackendModelsReason | null,
  source: BackendModelsSource | null,
  name: string,
): string | null {
  if (reason === null) return null
  switch (reason) {
    case 'source_missing':
      if (source === 'harness_cache') {
        return `${name}'s model cache wasn't found.`
      }
      if (source === 'config_aliases') {
        return `${name}'s model configuration wasn't found.`
      }
      return `${name}'s model list wasn't found.`
    case 'timeout':
      return `${name} took too long to list its models.`
    case 'exit_nonzero':
      return `${name} stopped with an error while listing its models.`
    case 'auth_required':
      return `${name} needs you to sign in before it can list models.`
    case 'unparseable':
      return `${name}'s model list couldn't be read.`
    case 'output_ceiling':
      return `${name}'s model list was too long to read.`
    case 'spawn_failed':
      return `${name} couldn't be started to list its models.`
    default:
      return null
  }
}

function unavailableNote(
  reason: BackendModelsReason | null,
  source: BackendModelsSource | null,
  name: string,
): string {
  const sentence = unavailableReasonSentence(reason, source, name)
  const middle = sentence === null ? '' : `${sentence} `
  return `Suggested models aren't available. ${middle}You can still type a model name.`
}
