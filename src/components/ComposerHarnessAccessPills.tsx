import type { OpenMenu } from '../presentation'
import type { ComposerBarProps } from './ComposerBarTypes'
import { AccessMenu, HarnessMenu } from './ComposerMenus'

type Props = Pick<
  ComposerBarProps,
  | 'locked'
  | 'harnesses'
  | 'accessOptions'
  | 'selectedHarnessId'
  | 'selectedModelId'
  | 'modelText'
  | 'modelSuggestionsOpen'
  | 'selectedAccess'
  | 'openMenu'
  | 'qualificationHint'
  | 'onOpenMenu'
  | 'onSelectHarness'
  | 'onModelText'
  | 'onSelectModel'
  | 'onSelectDefaultModel'
  | 'onModelSuggestionsOpen'
  | 'onSelectAccess'
>

/** Harness and access pills shared by the New task composer bar. */
export function ComposerHarnessAccessPills(props: Props) {
  return (
    <>
      <HarnessMenu
        open={props.openMenu === 'harness'}
        harnesses={props.harnesses}
        selectedHarnessId={props.selectedHarnessId}
        selectedModelId={props.selectedModelId}
        modelText={props.modelText}
        modelSuggestionsOpen={props.modelSuggestionsOpen}
        qualificationHint={
          props.openMenu === 'harness' ? props.qualificationHint : null
        }
        disabled={props.locked}
        onToggle={() => toggleMenu(props, 'harness')}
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
        onToggle={() => toggleMenu(props, 'access')}
        onSelect={props.onSelectAccess}
      />
    </>
  )
}

function toggleMenu(props: Props, menu: Exclude<OpenMenu, null>): void {
  props.onOpenMenu(props.openMenu === menu ? null : menu)
}
