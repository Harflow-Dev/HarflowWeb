import type { AppPresenter, AppScreenState } from '../presentation'
import type { NewTaskScreenState } from '../presentation/screenState'
import type { SettingsOverRuntimeGateView } from '../presentation/settingsOverRuntimeGate'
import { SETTINGS_TITLE_ID } from '../components/SettingsPage'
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
  /**
   * Settings over a runtime gate (Design `461e10c`): General and the store
   * row come from the gate state, and Open setup returns to the gate.
   */
  readonly overRuntimeGate?: SettingsOverRuntimeGateView | null
  readonly onBackToRuntimeSetup?: () => void
}

/**
 * Settings body shared by ordinary Settings and Settings over a gate (the
 * store gate, or a runtime gate with an approved Settings row).
 */
export function AppFeatureSettingsMain({
  state,
  presenter,
  appearance,
  ephemeral,
  overRuntimeGate = null,
  onBackToRuntimeSetup,
}: Props) {
  const runtimeAction = overRuntimeGate?.runtimeAction ?? null
  return (
    <SettingsMain
      section={state.settingsSection}
      onSection={(section) => presenter.selectSettingsSection(section)}
      appearance={appearance}
      onAppearance={(next) => presenter.setAppearance(next)}
      onUnavailable={(label) =>
        ephemeral.show({ kind: 'unavailable', text: label })
      }
      general={overRuntimeGate?.general ?? state.settingsGeneral.load}
      taskStore={overRuntimeGate?.taskStore ?? state.taskStore.load}
      inspectInFlight={state.taskStore.inspectInFlight}
      onInspectTaskStore={() => presenter.inspectTaskStore()}
      harnesses={state.harnesses.load}
      expandedHarnessId={state.harnesses.expandedId}
      harnessChrome={{
        actionFailure: state.harnesses.actionFailure,
        approvalDraft: state.harnesses.approvalDraft,
        approvalRefusal: state.harnesses.approvalRefusal,
      }}
      onExpandHarness={(id) => presenter.setExpandedHarness(id)}
      overRuntimeGate={
        overRuntimeGate === null
          ? null
          : {
              runtimeAction:
                runtimeAction === null
                  ? null
                  : {
                      disabled: runtimeAction.disabled,
                      run: () => {
                        presenter.runRuntimeGateAction(runtimeAction.action)
                        // The pressed button goes away with the action; keep focus on the page.
                        queueMicrotask(() => {
                          document.getElementById(SETTINGS_TITLE_ID)?.focus()
                        })
                      },
                    },
              onOpenSetup: () =>
                onBackToRuntimeSetup !== undefined
                  ? onBackToRuntimeSetup()
                  : presenter.closeSettingsOverGate(),
              storeWaiting: overRuntimeGate.storeWaiting,
            }
      }
    />
  )
}
