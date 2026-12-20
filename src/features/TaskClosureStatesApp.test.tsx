import { act, cleanup, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { scenarioById, type ScenarioId } from '../adapters/mock'
import { applyNewTaskSeed, createApp } from '../composition'
import { TASK_CANCEL_COPY, TASK_REFUSED_COPY } from '../presentation/taskCancelCopy'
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

async function banner(title: string): Promise<HTMLElement> {
  return waitFor(() => screen.getByRole('group', { name: title }))
}

describe('Task contract-closure states', () => {
  it('draws the partial cancel report, observation and truncated coverage', async () => {
    await mount('task-cancelled-partial')
    const box = await banner(TASK_CANCEL_COPY.title)
    expect(within(box).getByText(TASK_CANCEL_COPY.reportIntro)).toBeInTheDocument()
    expect(box).toHaveTextContent('Not signalled: Rebuild the index')
    expect(box).toHaveTextContent(
      'Never reached by the cascade: Archive the results (cascade incomplete)',
    )
    expect(box).toHaveTextContent(
      'Stopped · observed settlement: This task · status reads Cancelled',
    )
    expect(box).toHaveTextContent(
      'Unknown · insufficient evidence: Run the soak test',
    )
    expect(box).not.toHaveTextContent('Run the soak test · status reads')
    expect(box).toHaveTextContent(/Coverage incomplete · truncated · read at \d\d:\d\d\./)
    expect(
      within(box).getByRole('button', { name: 'Open Rebuild the index' }),
    ).toHaveAttribute('aria-disabled', 'true')
    expect(within(box).getByRole('button', { name: 'Refresh' })).toBeInTheDocument()
    expect(within(box).queryByRole('button', { name: /Continue/ })).toBeNull()
  })

  it('complete coverage keeps only the phase-write line in the report', async () => {
    await mount('task-cancelled-partial-complete')
    const box = await banner(TASK_CANCEL_COPY.title)
    expect(box).toHaveTextContent('Phase writes: some stop signals could not be recorded')
    expect(box).not.toHaveTextContent('Not signalled')
    expect(box).toHaveTextContent(/Coverage complete · read at \d\d:\d\d\./)
    expect(
      within(box).getByRole('button', { name: 'Open Generate the report' }),
    ).toHaveAttribute('aria-disabled', 'true')
  })

  it('unknown coverage lists no observation rows', async () => {
    await mount('task-cancelled-partial-unknown')
    const box = await banner(TASK_CANCEL_COPY.title)
    expect(box).not.toHaveTextContent(TASK_CANCEL_COPY.observedIntro)
    expect(box).toHaveTextContent(/Coverage unknown · read at \d\d:\d\d\. The observation could not be built/)
    expect(box).toHaveTextContent('Not signalled: Rebuild the index')
  })

  it('refused Continue shows the engine text verbatim with no marker line', async () => {
    await mount('task-continue-refused')
    const box = await banner(TASK_REFUSED_COPY.title)
    expect(within(box).getByText(TASK_REFUSED_COPY.engineMessage)).toBeInTheDocument()
    expect(box).not.toHaveTextContent('status read')
    expect(box).not.toHaveTextContent(TASK_REFUSED_COPY.markerAbsent)
    expect(within(box).getByRole('button', { name: 'New task' })).toBeInTheDocument()
    expect(
      within(box).getByRole('button', { name: /Copy resume command/ }),
    ).toBeInTheDocument()
  })

  it.each([
    ['task-continue-refused-marker-stopped', /attributed to Rebuild the index, observed at \d\d:\d\d\./],
    ['task-continue-refused-marker-unattributed', TASK_REFUSED_COPY.markerUnattributed],
    ['task-continue-refused-marker-unknown', TASK_REFUSED_COPY.markerUnknown],
    ['task-continue-refused-marker-not-stopped', TASK_REFUSED_COPY.markerNotStopped],
    ['task-continue-refused-marker-absent', TASK_REFUSED_COPY.markerAbsent],
  ] as const)('%s draws its marker line beside the refusal', async (id, line) => {
    await mount(id)
    const box = await banner(TASK_REFUSED_COPY.title)
    expect(box).toHaveTextContent(TASK_REFUSED_COPY.engineMessage)
    expect(box).toHaveTextContent(line)
  })
})
