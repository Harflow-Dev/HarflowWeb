import type { SidebarRefreshNoteModel } from '../components/SidebarRefreshNote'

/** Build the sidebar refresh-note model, or null when the note is hidden. */
export function refreshNoteModel(
  failureMessage: string | null,
  sidebarMode: string,
  stateKind: string | null,
  pending: boolean,
  onRetry: () => void,
): SidebarRefreshNoteModel | null {
  const listsVisible = sidebarMode === 'hidden' || sidebarMode === 'populated'
  if (failureMessage === null || !listsVisible) return null
  const underListingGate =
    stateKind === 'updating' || stateKind === 'update_failed'
  return {
    pending,
    onRetry,
    focusTarget: underListingGate ? 'gate-heading' : 'nav',
  }
}
