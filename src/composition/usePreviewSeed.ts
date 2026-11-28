import { useEffect } from 'react'
import type { NewTaskScenarioSeed } from '../adapters/mock'
import type { AppPresenter, AppScreenState } from '../presentation'
import { applyNewTaskSeed } from './applyNewTaskSeed'

/** Applies a scenario seed once context and the runtime gate allow it. */
export function usePreviewSeed(
  presenter: AppPresenter,
  seed: NewTaskScenarioSeed | undefined,
): void {
  useEffect(() => {
    if (seed === undefined) return
    let cancelled = false
    const unsub = presenter.subscribe((state) => {
      if (cancelled) return
      if (!previewSeedReady(state, seed)) return
      cancelled = true
      unsub()
      applyNewTaskSeed(presenter, seed)
    })
    return () => {
      cancelled = true
      unsub()
    }
  }, [presenter, seed])
}

function previewSeedReady(
  state: AppScreenState,
  seed: NewTaskScenarioSeed,
): boolean {
  if (state.newTask.context.kind !== 'ready') return false
  const gate = state.runtimeGate.load
  if (gate.kind === 'ready') return true
  return (
    gate.kind === 'gate' &&
    gate.state.kind === 'deep_link_held' &&
    seed.openTaskId !== undefined
  )
}
