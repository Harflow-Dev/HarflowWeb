import type { OpenMenu } from '../presentation'
import { ComposerBarPills } from './ComposerBarPills'
import type { ComposerBarProps } from './ComposerBarTypes'
import { ComposerStartButton } from './ComposerStartButton'
import { ComposerTaskOptions } from './ComposerTaskOptions'

/** Composer bottom row: options +, pills, and Start. */
export function ComposerBar(props: ComposerBarProps) {
  function openMenu(menu: OpenMenu): void {
    if (menu !== null) props.onCloseOptions(false)
    props.onOpenMenu(menu)
  }

  return (
    <div className="hd-composer__bar">
      <ComposerTaskOptions
        open={props.optionsOpen}
        customized={props.optionsCustomized}
        locked={props.locked}
        effort={props.effort}
        turns={props.turns}
        approvals={props.approvals}
        effortOptions={props.effortOptions}
        permissionPreview={props.permissionPreview}
        qualification={props.qualification}
        onToggle={props.onToggleOptions}
        onClose={props.onCloseOptions}
        onEffort={props.onEffort}
        onTurns={props.onTurns}
        onApprovals={props.onApprovals}
      />
      <ComposerBarPills {...props} onOpenMenu={openMenu} />
      <span className="hd-composer__spacer" />
      <ComposerStartButton
        canSubmit={props.canSubmit}
        pending={props.pending}
        blockedReason={props.startBlockedReason}
      />
    </div>
  )
}
