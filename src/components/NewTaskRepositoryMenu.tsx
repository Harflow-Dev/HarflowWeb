import { ComposerRepositoryPicker } from './ComposerRepositoryPicker'
import { PillMenu } from './PillMenu'

type Props = {
  readonly open: boolean
  readonly label: string
  readonly path: string
  readonly pathInvalid: boolean
  readonly recentPaths: readonly string[]
  readonly tipPath: string | null
  readonly focusPath: string | null
  readonly disabled?: boolean
  readonly onToggle: () => void
  readonly onPath: (value: string) => void
  readonly onCommit: () => void
  readonly onPickRecent: (path: string) => void
  readonly onChooseFolder: () => void
}

/** New task path-based repository picker (Design 56b49cb). Not the workflow list. */
export function NewTaskRepositoryMenu(props: Props) {
  return (
    <PillMenu
      open={props.open}
      label={props.label}
      icon="folder"
      menuLabel="Repository"
      fields
      panelClassName="hd-m04-repo"
      disabled={props.disabled === true}
      onToggle={props.onToggle}
    >
      <ComposerRepositoryPicker
        path={props.path}
        pathInvalid={props.pathInvalid}
        recentPaths={props.recentPaths}
        tipPath={props.tipPath}
        focusPath={props.focusPath}
        disabled={props.disabled === true}
        onPath={props.onPath}
        onCommit={props.onCommit}
        onPickRecent={props.onPickRecent}
        onChooseFolder={props.onChooseFolder}
      />
    </PillMenu>
  )
}
