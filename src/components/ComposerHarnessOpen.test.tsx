import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { unavailableHarnessComposer } from '../adapters/mock/fixtures'
import {
  DEFAULT_APPROVALS,
  DEFAULT_EFFORT,
  DEFAULT_TURNS,
  EFFORT_OPTIONS,
  accessPermissionPreview,
} from '../presentation/taskOptions'
import { Composer } from './Composer'

afterEach(() => {
  cleanup()
})

describe('Composer harness-open centered specimen', () => {
  it('renders harness select, model combo Default-only, hint, and keeps Escape open', () => {
    const composer = unavailableHarnessComposer()
    const onCloseOptions = vi.fn()
    const onOpenMenu = vi.fn()
    render(
      <div className="hw-compose-area" style={{ height: 600 }}>
        <Composer
          prompt="Review the delivery queue"
          canSubmit={false}
          pending={false}
          locked={false}
          repositoryLabel="HarflowMCP"
          repositoryPath="/Users/me/Code/HarflowMCP"
          repositoryPathInvalid={false}
          recentRepositoryPaths={composer.recentRepositoryPaths ?? []}
          repositoryChipTipPath={null}
          repositoryChipFocusPath={null}
          harnesses={composer.harnesses}
          accessOptions={composer.accessOptions}
          selectedHarnessId={composer.selectedHarnessId}
          selectedModelId={composer.selectedModelId}
          modelText=""
          modelSuggestionsOpen={false}
          selectedAccess={composer.selectedAccess}
          openMenu="harness"
          qualificationHint="Choose a qualified harness and model."
          optionsOpen={false}
          optionsCustomized={false}
          effort={DEFAULT_EFFORT}
          turns={DEFAULT_TURNS}
          approvals={DEFAULT_APPROVALS}
          effortOptions={EFFORT_OPTIONS}
          permissionPreview={accessPermissionPreview(composer.selectedAccess)}
          startBlockedReason="Choose a qualified harness and model."
          qualification="unqualified"
          onPrompt={vi.fn()}
          onOpenMenu={onOpenMenu}
          onRepositoryPath={vi.fn()}
          onRepositoryCommit={vi.fn()}
          onPickRecentRepository={vi.fn()}
          onChooseFolder={vi.fn()}
          onSelectHarness={vi.fn()}
          onModelText={vi.fn()}
          onSelectModel={vi.fn()}
          onSelectDefaultModel={vi.fn()}
          onModelSuggestionsOpen={vi.fn()}
          onSelectAccess={vi.fn()}
          onToggleOptions={vi.fn()}
          onCloseOptions={onCloseOptions}
          onEffort={vi.fn()}
          onTurns={vi.fn()}
          onApprovals={vi.fn()}
          onSubmit={vi.fn()}
        />
      </div>,
    )

    const panel = screen.getByRole('group', { name: 'Harness and model' })
    const harness = within(panel).getByLabelText('Harness') as HTMLSelectElement
    expect(harness).toHaveDisplayValue('Unavailable harness')
    const unavailable = [...harness.options].find(
      (option) => option.textContent === 'Unavailable harness',
    )
    expect(unavailable?.disabled).toBe(true)

    const model = within(panel).getByLabelText('Model') as HTMLInputElement
    expect(model).toHaveAttribute('placeholder', 'Default')
    expect(model.value).toBe('')
    expect(
      within(panel).getByRole('button', { name: 'Suggested models' }),
    ).toBeDisabled()
    expect(document.getElementById('m04-harness-hint')).toHaveTextContent(
      'Choose a qualified harness and model.',
    )

    const start = screen.getByRole('button', { name: 'Start task' })
    expect(start).toBeDisabled()
    expect(start).toHaveAttribute(
      'title',
      'Choose a qualified harness and model.',
    )
    expect(start).toHaveAttribute(
      'aria-description',
      'Choose a qualified harness and model.',
    )

    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onOpenMenu).not.toHaveBeenCalled()
    expect(onCloseOptions).not.toHaveBeenCalled()
    expect(
      screen.getByRole('group', { name: 'Harness and model' }),
    ).toBeInTheDocument()
  })
})
