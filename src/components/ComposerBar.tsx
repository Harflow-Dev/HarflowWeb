import type {
  AccessLevel,
  AccessOption,
  ComposerQualification,
  HarnessId,
  HarnessOption,
  ModelId,
} from '../model'
import type { OpenMenu } from '../presentation'
import type { ApprovalsMode, EffortLevel } from '../presentation/taskOptions'
import { ComposerBarPills } from './ComposerBarPills'
import { ComposerStartButton } from './ComposerStartButton'
import { ComposerTaskOptions } from './ComposerTaskOptions'

type Props = {
  readonly canSubmit: boolean
  readonly pending: boolean
  readonly locked: boolean
  readonly repositoryLabel: string
  readonly repositoryPath: string
  readonly repositoryPathInvalid: boolean
  readonly recentRepositoryPaths: readonly string[]
  readonly repositoryChipTipPath: string | null
  readonly repositoryChipFocusPath: string | null
  readonly harnesses: readonly HarnessOption[]
  readonly accessOptions: readonly AccessOption[]
  readonly selectedHarnessId: HarnessId | null
  readonly modelText: string
  readonly modelSuggestionsOpen: boolean
  readonly selectedAccess: AccessLevel
  readonly openMenu: OpenMenu
  readonly qualificationHint: string | null
  readonly optionsOpen: boolean
  readonly optionsCustomized: boolean
  readonly effort: EffortLevel
  readonly turns: string
  readonly approvals: ApprovalsMode
  readonly effortOptions: readonly EffortLevel[]
  readonly permissionPreview: string
  readonly startBlockedReason: string | null
  readonly qualification: ComposerQualification
  readonly onOpenMenu: (menu: OpenMenu) => void
  readonly onRepositoryPath: (path: string) => void
  readonly onRepositoryCommit: () => void
  readonly onPickRecentRepository: (path: string) => void
  readonly onChooseFolder: () => void
  readonly onSelectHarness: (id: HarnessId) => void
  readonly onModelText: (value: string) => void
  readonly onSelectModel: (id: ModelId) => void
  readonly onSelectDefaultModel: () => void
  readonly onModelSuggestionsOpen: (open: boolean) => void
  readonly onSelectAccess: (access: AccessLevel) => void
  readonly onToggleOptions: () => void
  readonly onCloseOptions: (focusTrigger: boolean) => void
  readonly onEffort: (value: EffortLevel) => void
  readonly onTurns: (value: string) => void
  readonly onApprovals: (value: ApprovalsMode) => void
}

/** Composer bottom row: options +, pills, and Start. */
export function ComposerBar(props: Props) {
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
      <ComposerBarPills
        repositoryLabel={props.repositoryLabel}
        repositoryPath={props.repositoryPath}
        repositoryPathInvalid={props.repositoryPathInvalid}
        recentRepositoryPaths={props.recentRepositoryPaths}
        repositoryChipTipPath={props.repositoryChipTipPath}
        repositoryChipFocusPath={props.repositoryChipFocusPath}
        harnesses={props.harnesses}
        accessOptions={props.accessOptions}
        selectedHarnessId={props.selectedHarnessId}
        modelText={props.modelText}
        modelSuggestionsOpen={props.modelSuggestionsOpen}
        selectedAccess={props.selectedAccess}
        openMenu={props.openMenu}
        qualificationHint={props.qualificationHint}
        locked={props.locked}
        onOpenMenu={openMenu}
        onRepositoryPath={props.onRepositoryPath}
        onRepositoryCommit={props.onRepositoryCommit}
        onPickRecentRepository={props.onPickRecentRepository}
        onChooseFolder={props.onChooseFolder}
        onSelectHarness={props.onSelectHarness}
        onModelText={props.onModelText}
        onSelectModel={props.onSelectModel}
        onSelectDefaultModel={props.onSelectDefaultModel}
        onModelSuggestionsOpen={props.onModelSuggestionsOpen}
        onSelectAccess={props.onSelectAccess}
      />
      <span className="hd-composer__spacer" />
      <ComposerStartButton
        canSubmit={props.canSubmit}
        pending={props.pending}
        blockedReason={props.startBlockedReason}
      />
    </div>
  )
}
