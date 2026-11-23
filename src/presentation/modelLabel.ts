import type { HarnessOption, ModelId } from '../model'

/**
 * Label for the harness pill and Ready-to-start status.
 * Non-empty free text wins; otherwise the selected model id. "Default" only
 * when neither is set (empty combo does not mask a selected model).
 */
export function resolveModelLabel(
  harness: HarnessOption | null | undefined,
  modelText: string,
  selectedModelId: ModelId | null,
): string {
  const key = modelText.trim() || selectedModelId
  if (key === null || key === '') return 'Default'
  const id = String(key)
  if (harness !== null && harness !== undefined) {
    const listing = harness.modelsListing
    if (listing?.kind === 'ready') {
      const row = listing.listing.models.find((m) => m.id === id)
      if (row !== undefined) return row.label
    }
    const fromHarness = harness.models.find((m) => m.id === id)
    if (fromHarness !== undefined) return fromHarness.label
  }
  return id
}
