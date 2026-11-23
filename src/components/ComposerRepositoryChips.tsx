import { useId } from 'react'
import {
  RECENT_CHIP_CHAR_BUDGET,
  fitMiddleTruncatedLabel,
  normalizeRepositoryPath,
  repositoryPathName,
} from '../presentation/repositoryPath'

type Props = {
  readonly recentPaths: readonly string[]
  readonly currentPath: string
  readonly tipPath: string | null
  readonly focusPath: string | null
  readonly disabled: boolean
  readonly onPickRecent: (path: string) => void
}

/** Recent repository chips with middle truncation and optional tip/focus. */
export function ComposerRepositoryChips(props: Props) {
  const tipId = useId()
  const current = normalizeRepositoryPath(props.currentPath)
  return (
    <div
      className="hd-m04-recents"
      role="group"
      aria-label="Recent repositories"
    >
      <span className="hd-m04-recents__label">Recent</span>
      {props.recentPaths.map((path) => {
        const name = repositoryPathName(path)
        const selected = normalizeRepositoryPath(path) === current
        const focused = props.focusPath === path
        const tip = props.tipPath === path
        const label = fitMiddleTruncatedLabel(name, RECENT_CHIP_CHAR_BUDGET)
        return (
          <button
            key={path}
            type="button"
            className={`hd-m04-chip${selected ? ' is-selected' : ''}${focused ? ' is-focus' : ''}`}
            aria-label={`Recent repository ${name}`}
            aria-describedby={tip ? tipId : undefined}
            title={tip ? undefined : path}
            disabled={props.disabled}
            onClick={() => props.onPickRecent(path)}
          >
            <span className="hd-m04-chip__label" data-name={name}>
              {label}
            </span>
            {tip ? (
              <span
                id={tipId}
                className="hd-tooltip hd-m04-chip__tip"
                role="tooltip"
              >
                {path}
              </span>
            ) : null}
          </button>
        )
      })}
    </div>
  )
}
