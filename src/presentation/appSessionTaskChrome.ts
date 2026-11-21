import type { AppChildSessions } from './appChildSessions'
import { appSessionTaskCommands } from './appSessionTaskCommands'
import { appSessionTaskPane } from './appSessionTaskPane'

type Emit = () => void

/** Task pane / overflow / messaging / approval chrome on the app session. */
export function appSessionTaskChrome(
  children: AppChildSessions,
  emit: Emit,
) {
  return {
    ...appSessionTaskPane(children, emit),
    ...appSessionTaskCommands(children, emit),
  }
}
