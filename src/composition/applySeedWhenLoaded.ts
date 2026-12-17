import type { AppPresenter, AppScreenState } from '../presentation'

type LoadProbe = {
  readonly open: boolean
  readonly kind: 'loading' | 'unavailable' | 'failed' | 'ready'
}

/** Runs `apply` once the probed surface leaves loading (ready only). */
export function whenLoaded(
  presenter: AppPresenter,
  probe: (state: AppScreenState) => LoadProbe,
  apply: () => void,
): void {
  let unsub: (() => void) | undefined
  let finished = false
  const check = (state: AppScreenState): void => {
    if (finished) return
    const { open, kind } = probe(state)
    if (!open) {
      finished = true
    } else if (kind === 'loading') {
      return
    } else {
      finished = true
      if (kind === 'ready') apply()
    }
    unsub?.()
  }
  check(presenter.getState())
  if (finished) return
  unsub = presenter.subscribe(check)
  if (finished) unsub()
}
