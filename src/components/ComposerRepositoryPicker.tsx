import { ComposerRepositoryChips } from './ComposerRepositoryChips'
import { ComposerRepositoryPathField } from './ComposerRepositoryPathField'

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
  return (
    <>
      <div className="hd-m04-repo__title">Repository</div>
      <ComposerRepositoryPathField
        path={props.path}
        pathInvalid={props.pathInvalid}
        disabled={props.disabled}
        onPath={props.onPath}
        onCommit={props.onCommit}
      />
      <button
        type="button"
        className="hd-btn hd-btn--secondary hd-btn--sm"
        disabled={props.disabled}
        onClick={props.onChooseFolder}
      >
        Choose folder…
      </button>
      {props.recentPaths.length > 0 ? (
        <ComposerRepositoryChips
          recentPaths={props.recentPaths}
          currentPath={props.path}
          tipPath={props.tipPath}
          focusPath={props.focusPath}
          disabled={props.disabled}
          onPickRecent={props.onPickRecent}
        />
      ) : null}
    </>
  )
}
