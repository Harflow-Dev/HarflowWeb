import {
  fitMiddleTruncatedLabel,
  normalizeRepositoryPath,
  repositoryPathName,
} from '../presentation/repositoryPath'
import { REPOSITORY_MISSING_STATUS } from '../presentation/repositoryPath'

type Props = {
  readonly path: string
  readonly pathInvalid: boolean
  readonly recentPaths: readonly string[]
  readonly tipPath: string | null
  readonly focusPath: string | null
  readonly disabled: boolean
  readonly onPath: (value: string) => void
  readonly onCommit: () => void
  readonly onPickRecent: (path: string) => void
  readonly onChooseFolder: () => void
}

/**
 * Repository popover body (Design 56b49cb): path field, Choose folder…, Recent chips.
 */
export function ComposerRepositoryPicker(props: Props) {
  const current = normalizeRepositoryPath(props.path)
  return (
    <>
      <div className="hd-m04-repo__title">Repository</div>
      <div className="hd-m04-repo__field">
        <input
          className={`hd-m04-repo__path${props.pathInvalid ? ' is-invalid' : ''}`}
          type="text"
          value={props.path}
          placeholder="/path/to/repo"
          aria-label="Repository path"
          disabled={props.disabled}
          onChange={(event) => props.onPath(event.target.value)}
          onBlur={() => props.onCommit()}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault()
              props.onCommit()
            }
          }}
        />
        {props.pathInvalid ? (
          <span className="hd-field__hint hd-m04-repo__error">
            {REPOSITORY_MISSING_STATUS}
          </span>
        ) : null}
      </div>
      <button
        type="button"
        className="hd-btn hd-btn--ghost"
        disabled={props.disabled}
        onClick={props.onChooseFolder}
      >
        Choose folder…
      </button>
      {props.recentPaths.length > 0 ? (
        <div className="hd-m04-recents" aria-label="Recent repositories">
          <span className="hd-m04-recents__label">Recent</span>
          {props.recentPaths.map((path) => {
            const name = repositoryPathName(path)
            const selected = normalizeRepositoryPath(path) === current
            const focused = props.focusPath === path
            const tip = props.tipPath === path
            const label = fitMiddleTruncatedLabel(name, 42)
            return (
              <button
                key={path}
                type="button"
                className={`hd-m04-chip${selected ? ' is-selected' : ''}${focused ? ' is-focus' : ''}`}
                aria-label={`Recent repository ${name}`}
                title={tip ? undefined : path}
                disabled={props.disabled}
                onClick={() => props.onPickRecent(path)}
              >
                <span className="hd-m04-chip__label" data-name={name}>
                  {label}
                </span>
                {tip ? (
                  <span className="hd-tooltip hd-m04-chip__tip" role="tooltip">
                    {path}
                  </span>
                ) : null}
              </button>
            )
          })}
        </div>
      ) : null}
    </>
  )
}
