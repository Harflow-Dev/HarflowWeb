import type { AppPresenter, AppScreenState } from '../presentation'
import type { NewTaskScreenState } from '../presentation/screenState'
import { SettingsMain } from './SettingsMain'

type Ephemeral = {
  show(note: {
    readonly kind: 'unavailable' | 'announce'
    readonly text: string
  }): void
}

type Props = {
  readonly state: AppScreenState
  readonly presenter: AppPresenter
  readonly appearance: NewTaskScreenState['appearance']
  readonly ephemeral: Ephemeral
}

/** Settings body shared by ordinary Settings and Settings-over-store-gate. */
export function AppFeatureSettingsMain({
  state,
  presenter,
  appearance,
  ephemeral,
}: Props) {
  return (
    <SettingsMain
      section={state.settingsSection}
      onSection={(section) => presenter.selectSettingsSection(section)}
      appearance={appearance}
      onAppearance={(next) => presenter.setAppearance(next)}
      onUnavailable={(label) =>
        ephemeral.show({ kind: 'unavailable', text: label })
      }
      general={state.settingsGeneral.load}
      taskStore={state.taskStore.load}
      inspectInFlight={state.taskStore.inspectInFlight}
      onInspectTaskStore={() => presenter.inspectTaskStore()}
      harnesses={state.harnesses.load}
      expandedHarnessId={state.harnesses.expandedId}
      onExpandHarness={(id) => presenter.setExpandedHarness(id)}
    />
  )
}
