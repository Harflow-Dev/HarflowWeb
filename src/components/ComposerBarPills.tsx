import type { ComposerBarProps } from './ComposerBarTypes'
import { ComposerHarnessAccessPills } from './ComposerHarnessAccessPills'
import { NewTaskRepositoryMenu } from './NewTaskRepositoryMenu'

type Props = Omit<
  ComposerBarProps,
  | 'canSubmit'
  | 'pending'
  | 'optionsOpen'
  | 'optionsCustomized'
  | 'effort'
  | 'turns'
  | 'approvals'
  | 'effortOptions'
  | 'permissionPreview'
  | 'startBlockedReason'
  | 'qualification'
  | 'onToggleOptions'
  | 'onCloseOptions'
  | 'onEffort'
  | 'onTurns'
  | 'onApprovals'
>

/** Repository, harness, and access pills for the New task composer. */
export function ComposerBarPills(props: Props) {
  return (
    <>
      <NewTaskRepositoryMenu
        open={props.openMenu === 'repository'}
        label={props.repositoryLabel}
        path={props.repositoryPath}
        pathInvalid={props.repositoryPathInvalid}
        recentPaths={props.recentRepositoryPaths}
        tipPath={props.repositoryChipTipPath}
        focusPath={props.repositoryChipFocusPath}
        disabled={props.locked}
        onToggle={() =>
          props.onOpenMenu(props.openMenu === 'repository' ? null : 'repository')
        }
        onPath={props.onRepositoryPath}
        onCommit={props.onRepositoryCommit}
        onPickRecent={props.onPickRecentRepository}
        onChooseFolder={props.onChooseFolder}
      />
      <ComposerHarnessAccessPills {...props} />
    </>
  )
}
