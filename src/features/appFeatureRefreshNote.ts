import type { SidebarRefreshNoteModel } from '../components/SidebarRefreshNote'
import type { RuntimeGateSidebarMode } from '../presentation/runtimeGateView'

/** Build the sidebar refresh-note model, or null when the note is hidden. */
export function refreshNoteModel(
  failureMessage: string | null,
  sidebarMode: RuntimeGateSidebarMode,
  pending: boolean,
  onRetry: () => void,
): SidebarRefreshNoteModel | null {
  const listsVisible = sidebarMode === 'hidden' || sidebarMode === 'populated'
  if (failureMessage === null || !listsVisible) return null
  return {
    pending,
    onRetry,
  }
}
