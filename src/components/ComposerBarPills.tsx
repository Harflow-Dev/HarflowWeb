import type {
  AccessLevel,
  AccessOption,
  HarnessId,
  HarnessOption,
  ModelId,
} from '../model'
import type { OpenMenu } from '../presentation'
import { AccessMenu, HarnessMenu, RepositoryMenu } from './ComposerMenus'

type Props = {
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
  readonly locked: boolean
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
}

/** Repository, harness, and access pills for the New task composer. */
export function ComposerBarPills(props: Props) {
  return (
    <>
      <RepositoryMenu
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
      <HarnessMenu
        open={props.openMenu === 'harness'}
        harnesses={props.harnesses}
        selectedHarnessId={props.selectedHarnessId}
        modelText={props.modelText}
        modelSuggestionsOpen={props.modelSuggestionsOpen}
        qualificationHint={
          props.openMenu === 'harness' ? props.qualificationHint : null
        }
        disabled={props.locked}
        onToggle={() =>
          props.onOpenMenu(props.openMenu === 'harness' ? null : 'harness')
        }
        onSelectHarness={props.onSelectHarness}
        onModelText={props.onModelText}
        onSelectModel={props.onSelectModel}
        onSelectDefaultModel={props.onSelectDefaultModel}
        onModelSuggestionsOpen={props.onModelSuggestionsOpen}
      />
      <AccessMenu
        open={props.openMenu === 'access'}
        accessOptions={props.accessOptions}
        selectedAccess={props.selectedAccess}
        selectedHarnessId={props.selectedHarnessId}
        harnesses={props.harnesses}
        disabled={props.locked}
        onToggle={() =>
          props.onOpenMenu(props.openMenu === 'access' ? null : 'access')
        }
        onSelect={props.onSelectAccess}
      />
    </>
  )
}
