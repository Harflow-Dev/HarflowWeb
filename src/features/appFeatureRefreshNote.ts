import type { SidebarRefreshNoteModel } from '../components/SidebarRefreshNote'
import type {
  RuntimeGateScreenView,
  RuntimeGateSidebarMode,
} from '../presentation/runtimeGateView'

/** Build the sidebar refresh-note model, or null when the note is hidden. */
export function refreshNoteModel(
  failureMessage: string | null,
  sidebarMode: RuntimeGateSidebarMode,
  _stateKind: Extract<RuntimeGateScreenView, { kind: 'gate' }>['stateKind'] | null,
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
