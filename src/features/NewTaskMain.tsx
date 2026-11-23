import { Composer } from '../components'
import { NewTaskLoadingComposer, SkelLine } from '../components/skeleton'
import type { AppPresenter } from '../presentation'
import type { NewTaskScreenState } from '../presentation'
import {
  newTaskOptionsAreCustomized,
  newTaskQualificationHint,
  newTaskStatusMessage,
  repositoryPillLabel,
} from '../presentation/newTaskStatus'
import {
  EFFORT_OPTIONS,
  accessPermissionPreview,
} from '../presentation/taskOptions'

type Props = {
  readonly presenter: AppPresenter
  readonly state: NewTaskScreenState
}

/** New-task main pane only — shell chrome lives in AppFeature. */
export function NewTaskMain({ presenter, state }: Props) {
  const ready = state.context.kind === 'ready' ? state.context : null
  const locked =
    state.submission.kind === 'pending' || state.submission.kind === 'unknown'
  const statusMessage = ready ? newTaskStatusMessage(state) : null
  const qualificationHint = newTaskQualificationHint(state)
  const recentPaths = ready?.composer.recentRepositoryPaths ?? []
  const existingPaths = ready?.composer.existingRepositoryPaths ?? []

  return (
    <>
      <div className="hd-topbar">
        <span className="hd-topbar__spacer" />
      </div>
      <div className="hd-scroll hw-compose-area">
        <div className="hw-compose-group">
          <h1 className="display" style={{ margin: 0, textAlign: 'center' }}>
            What should we work on?
          </h1>
          {ready ? (
            <Composer
              prompt={state.prompt}
              canSubmit={state.canSubmit}
              pending={state.submission.kind === 'pending'}
              locked={locked}
              repositoryLabel={repositoryPillLabel(state)}
              repositoryPath={state.repositoryPath}
              repositoryPathInvalid={state.repositoryPathInvalid}
              recentRepositoryPaths={recentPaths}
              repositoryChipTipPath={state.repositoryChipTipPath}
              repositoryChipFocusPath={state.repositoryChipFocusPath}
              harnesses={ready.composer.harnesses}
              accessOptions={ready.composer.accessOptions}
              selectedHarnessId={state.selectedHarnessId}
              selectedModelId={state.selectedModelId}
              modelText={state.modelText}
              modelSuggestionsOpen={state.modelSuggestionsOpen}
              selectedAccess={state.selectedAccess}
              openMenu={state.openMenu}
              qualificationHint={qualificationHint}
              optionsOpen={state.optionsOpen}
              optionsCustomized={newTaskOptionsAreCustomized(state)}
              effort={state.effort}
              turns={state.turns}
              approvals={state.approvals}
              effortOptions={EFFORT_OPTIONS}
              permissionPreview={accessPermissionPreview(state.selectedAccess)}
              startBlockedReason={state.canSubmit ? null : statusMessage}
              qualification={ready.composer.qualification}
              onPrompt={(value) => presenter.setPrompt(value)}
              onOpenMenu={(menu) => presenter.setOpenMenu(menu)}
              onRepositoryPath={(path) => presenter.setRepositoryPath(path)}
              onRepositoryCommit={() => presenter.commitRepositoryPath()}
              onPickRecentRepository={(path) =>
                presenter.selectRecentRepository(path)
              }
              onChooseFolder={() => {
                // Fixture Choose folder… picks the last existing path (HarflowWeb).
                const fallback = existingPaths[existingPaths.length - 1]
                if (fallback !== undefined) {
                  presenter.selectRecentRepository(fallback)
                }
              }}
              onSelectHarness={(id) => presenter.selectHarness(id)}
              onModelText={(value) => presenter.setModelText(value)}
              onSelectModel={(id) => presenter.selectModel(id)}
              onSelectDefaultModel={() => presenter.selectDefaultModel()}
              onModelSuggestionsOpen={(open) =>
                presenter.setModelSuggestionsOpen(open)
              }
              onSelectAccess={(access) => presenter.selectAccess(access)}
              onToggleOptions={() =>
                presenter.setOptionsOpen(!state.optionsOpen)
              }
              onCloseOptions={() => presenter.setOptionsOpen(false)}
              onEffort={(value) => presenter.setEffort(value)}
              onTurns={(value) => presenter.setTurns(value)}
              onApprovals={(value) => presenter.setApprovals(value)}
              onSubmit={() => presenter.submit()}
            />
          ) : state.context.kind === 'loading' ? (
            <NewTaskLoadingComposer />
          ) : (
            <p className="caption hd-faint" style={{ textAlign: 'center' }}>
              {state.context.kind === 'unavailable'
                ? state.context.message
                : null}
            </p>
          )}
          {/*
            Visual status only — StatusRegion is the sole live region.
            Pending/starting omits this row (centered-starting-plain, 76ad937).
          */}
          {state.submission.kind === 'pending' ? null : (
            <div
              className={`hw-compose-status${state.repositoryPathInvalid ? ' is-error' : ''}`}
            >
              {state.context.kind === 'loading' ? (
                <SkelLine width={150} height={12} />
              ) : (
                statusMessage
              )}
            </div>
          )}
          {state.submission.kind === 'unknown' ? (
            <div className="hd-m04-actions" style={{ justifyContent: 'center' }}>
              <button
                type="button"
                className="hd-btn hd-btn--secondary hd-btn--sm"
                onClick={() => {
                  const recent = document.querySelector(
                    '[aria-label="Recent work"]',
                  )
                  if (recent instanceof HTMLElement) recent.focus()
                }}
              >
                Review Recent work
              </button>
            </div>
          ) : null}
          <p className="caption hd-faint hw-compose-help">
            Press <span className="hd-kbd">↵</span> to start. Choices are
            remembered per repository.
          </p>
        </div>
      </div>
    </>
  )
}
