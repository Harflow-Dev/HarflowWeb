import type { TaskArtifact, TaskArtifactAvailability } from '../model'
import { clockOf } from './taskCancelBannerMap'

/**
 * Artifacts tab copy, verbatim from HarflowDesign e2bfeba
 * v2/scripts/m05-proposal.js ARTIFACTS (routes artifacts-*, approved by the
 * owner 2026-11-29).
 */
export const TASK_ARTIFACTS_COPY = {
  loading: 'Loading artifacts',
  loadMore: 'Load more artifacts',
  pageError: {
    title: "More artifacts couldn't be loaded",
    body: 'The cursor no longer applies: the list changed since this page was read, or the cursor is invalid. References above were read earlier; reload starts from the first page and never appends across revisions.',
    action: 'Reload artifacts',
  },
  preparing: {
    title: 'Ownership preparation incomplete',
    body: 'This task is still taking ownership of its artifact manifest, including a catalog still being prepared. The loaded page and its cursor are kept.',
    action: 'Retry the same request',
  },
  empty: {
    title: 'No artifacts registered',
    body: 'This task did not register any artifacts. A missing manifest is an empty registration set, not an error.',
  },
  error: {
    title: 'Artifacts unavailable',
    body: "This task's artifact manifest could not be read: it is malformed, unreadable or incompatible. Registered files are not affected, and the tab count here is a placeholder, not a count of zero.",
    action: 'Retry read',
  },
  unsupported: {
    title: 'Artifacts unsupported',
    body: 'This engine does not report artifacts, so this tab has nothing to read and nothing is implied about the task. It returns when the engine gains the capability.',
  },
  rowLabels: {
    note: 'Note',
    path: 'Path',
    registrar: 'Registrar',
    registered: 'Registered',
    observed: 'Observed',
  },
} as const

const AVAILABILITY: Record<
  TaskArtifactAvailability,
  { readonly label: string; readonly tone: 'ok' | 'warn' }
> = {
  available: { label: 'Available', tone: 'ok' },
  changed: { label: 'Changed', tone: 'warn' },
  deleted: { label: 'Deleted', tone: 'warn' },
  unavailable: { label: 'Unavailable', tone: 'warn' },
}

export function artifactAvailabilityTag(availability: TaskArtifactAvailability) {
  return AVAILABILITY[availability]
}

/** Stat size as drawn: bytes under 1 KB, one decimal under 10 KB, else whole KB. */
export function artifactSizeLabel(sizeBytes: number): string {
  if (sizeBytes < 1024) return `${sizeBytes} B`
  const kb = sizeBytes / 1024
  return kb < 10 ? `${kb.toFixed(1)} KB` : `${Math.round(kb)} KB`
}

export function artifactFileName(path: string): string {
  const parts = path.split('/')
  return parts[parts.length - 1] || path
}

export function artifactKindLine(artifact: TaskArtifact): string {
  return artifact.sizeBytes === undefined
    ? artifact.kind
    : `${artifact.kind} · ${artifactSizeLabel(artifact.sizeBytes)}`
}

export function artifactObservedLine(artifact: TaskArtifact): string {
  return `${clockOf(artifact.observedAt)} · stat only`
}

function references(count: number): string {
  return count === 1 ? '1 reference' : `${count} references`
}

/** Caption over the rows; the observation time is the first row's. */
export function artifactsCaption(count: number, observedAt: string): string {
  return `${references(count)} registered by this task, observed at ${clockOf(observedAt)}. A stat-only observation: available means the path was seen, not that its contents are unchanged, valid or successful, and unavailable means the path could not be observed at all.`
}

export function artifactsAllLoaded(count: number): string {
  return `All ${references(count)} loaded. A task holds at most 100.`
}
