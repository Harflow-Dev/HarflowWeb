import {
  act,
  cleanup,
  render,
  screen,
  within,
} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { scenarioById, type ScenarioId } from '../adapters/mock'
import { applyNewTaskSeed, createApp } from '../composition'
import { AppFeature } from './AppFeature'

afterEach(() => {
  cleanup()
  window.location.hash = ''
})

async function mount(scenario: ScenarioId) {
  const app = createApp(scenario)
  render(<AppFeature presenter={app.presenter} />)
  await act(async () => {
    await Promise.resolve()
    await Promise.resolve()
  })
  await act(async () => {
    applyNewTaskSeed(app.presenter, scenarioById(scenario).seed)
    await Promise.resolve()
    await Promise.resolve()
  })
  return app
}

function questionCard(): HTMLElement {
  return screen.getByRole('region', { name: 'Workflow question' })
}

const SOURCE = 'Workflow: Nightly dependency audit · step Check dependencies'

describe('Needs you workflow question scenarios', () => {
  it('free text: replaces the task question; draft is local; Send stays unavailable', async () => {
    const user = userEvent.setup()
    await mount('needs-you-workflow-question')
    expect(
      screen.queryByRole('region', { name: 'Asks a question' }),
    ).toBeNull()
    expect(screen.getByRole('region', { name: 'Wants to run a command' })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Wants to publish' })).toBeInTheDocument()
    const root = questionCard()
    expect(within(root).getByText(SOURCE)).toBeInTheDocument()
    expect(
      within(root).getByText('Which environment should the dependency audit use?'),
    ).toBeInTheDocument()
    expect(
      within(root).getByText('The caller and Harflow can both answer this question.'),
    ).toBeInTheDocument()
    const field = within(root).getByRole('textbox', { name: 'Your answer' })
    expect(field).toHaveAttribute('placeholder', 'Type an answer')
    await user.type(field, 'Use staging')
    expect(field).toHaveValue('Use staging')
    expect(field).toHaveFocus()
    const send = within(root).getByRole('button', { name: 'Send answer' })
    expect(send).toBeDisabled()
    expect(send).toHaveAccessibleDescription(
      'Unavailable. Question replies are not available in this slice.',
    )
    expect(screen.getByText('3 waiting')).toBeInTheDocument()
  })

  it('offered: only retry and switch, both unavailable; no free-text field', async () => {
    await mount('needs-you-workflow-question-offered')
    const root = questionCard()
    expect(
      within(root).getByText(
        'The harness reached its usage limit. How should this run continue?',
      ),
    ).toBeInTheDocument()
    expect(
      within(root).getByText('Choose one of the offered answers.'),
    ).toBeInTheDocument()
    expect(within(root).getByRole('button', { name: 'retry' })).toBeDisabled()
    expect(within(root).getByRole('button', { name: 'switch' })).toBeDisabled()
    expect(within(root).queryByRole('textbox')).toBeNull()
    expect(within(root).queryByRole('button', { name: 'Send answer' })).toBeNull()
  })

  it('answered: caller receipt and saved draft, no answer controls, not waiting', async () => {
    const app = await mount('needs-you-workflow-question-answered')
    const root = questionCard()
    expect(
      within(root).getByRole('heading', { name: 'Already answered by the caller' }),
    ).toBeInTheDocument()
    expect(within(root).getByText('Nov 16, 2026, 9:30 AM')).toBeInTheDocument()
    expect(within(root).getByText('Use staging')).toBeInTheDocument()
    expect(
      within(root).getByRole('heading', { name: 'Your saved draft' }),
    ).toBeInTheDocument()
    expect(within(root).getByText('Check production first')).toBeInTheDocument()
    expect(within(root).queryByRole('textbox')).toBeNull()
    expect(within(root).queryByRole('button', { name: 'Send answer' })).toBeNull()
    expect(
      within(root).queryByText('The caller and Harflow can both answer this question.'),
    ).toBeNull()
    expect(screen.getByText('2 waiting')).toBeInTheDocument()
    expect(app.presenter.getState().route).toBe('needs-you')
  })

  it('unavailable: draft and controls disabled; Try again reports the current observation and keeps the draft', async () => {
    const user = userEvent.setup()
    await mount('needs-you-workflow-question-unavailable')
    const root = questionCard()
    const notice = within(root).getByRole('status')
    expect(notice).toHaveTextContent('Harflow could not read this request right now.')
    const field = within(root).getByRole('textbox', { name: 'Your answer' })
    expect(field).toBeDisabled()
    expect(field).toHaveValue('Check production first')
    expect(within(root).getByRole('button', { name: 'Send answer' })).toBeDisabled()
    const retry = within(root).getByRole('button', { name: 'Try again' })
    expect(retry).toBeEnabled()
    await user.click(retry)
    expect(notice).toHaveTextContent('Still unavailable. Your draft is kept.')
    expect(field).toBeDisabled()
    expect(field).toHaveValue('Check production first')
    expect(screen.getByText('3 waiting')).toBeInTheDocument()
  })

  it('Open run opens the Nightly run', async () => {
    const user = userEvent.setup()
    const app = await mount('needs-you-workflow-question')
    await user.click(
      within(questionCard()).getByRole('button', {
        name: 'Open run Nightly dependency audit',
      }),
    )
    expect(app.presenter.getState().route).toBe('workflows')
  })

  it.each([
    'needs-you-workflow-question-minimum',
    'needs-you-workflow-question-offered-minimum',
    'needs-you-workflow-question-answered-minimum',
    'needs-you-workflow-question-unavailable-minimum',
  ] as const)('%s opens in the 1000 × 620 frame', async (id) => {
    await mount(id)
    expect(scenarioById(id).seed?.frame).toBe('minimum')
    expect(questionCard()).toBeInTheDocument()
  })
})
