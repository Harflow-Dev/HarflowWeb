import type { AppChildSessions } from './appChildSessions'
import type { AppNavContext } from './appSessionParallel'
import { appSessionParallelSurface } from './appSessionParallelSurface'
import { appSessionWorkflowEditorSurface } from './appSessionWorkflowEditorSurface'
import { appSessionWorkflowRunSurface } from './appSessionWorkflowRunSurface'

type Emit = () => void
type SetRoute = (route: 'workflows') => void

/** Parallel group, pending launches, and workflow run/editor surface API. */
export function appSessionSurfaces(
  children: AppChildSessions,
  nav: AppNavContext,
  setRoute: SetRoute,
  emit: Emit,
) {
  return {
    ...appSessionParallelSurface(nav),
    ...appSessionWorkflowRunSurface(children, setRoute, emit),
    ...appSessionWorkflowEditorSurface(children, setRoute, emit),
  }
}
