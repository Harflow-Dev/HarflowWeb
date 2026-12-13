import { useEffect } from 'react'
import type { NewTaskScenarioSeed } from '../adapters/mock'
import type { AppPresenter, AppScreenState } from '../presentation'
import { applyNewTaskSeed } from './applyNewTaskSeed'
import { previewSeedGateReady } from './previewSeedGate'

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
  // Settings over a runtime gate reads no work context behind the gate.
  if (
    state.newTask.context.kind !== 'ready' &&
    seed.applyUnderRuntimeGate !== true
  ) {
    return false
  }
  return previewSeedGateReady(state, seed)
}
