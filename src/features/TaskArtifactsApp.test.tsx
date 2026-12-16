import { act, cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { scenarioById, type ScenarioId } from '../adapters/mock'
import { applyNewTaskSeed, createApp } from '../composition'
import { TASK_ARTIFACTS_COPY as COPY } from '../presentation/taskArtifactsCopy'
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
  const pane = await screen.findByRole('complementary', {
    name: 'Task details',
  })
  return { app, pane }
}

function artifactsTab(pane: HTMLElement): HTMLElement {
  return within(pane).getByRole('tab', { name: /^Artifacts/ })
}

describe('Task Artifacts tab (task-artifacts.v1)', () => {
  it('draws the first page with a count and loads the next page', async () => {
    const user = userEvent.setup()
    const { pane } = await mount('task-artifacts-populated')
    await within(pane).findByText('digest.md')
    expect(artifactsTab(pane)).toHaveAttribute('aria-selected', 'true')
    expect(artifactsTab(pane)).toHaveTextContent('Artifacts 5')
    expect(
      within(pane).getByRole('tabpanel'),
    ).toHaveAttribute('aria-labelledby', artifactsTab(pane).id)
    expect(pane).toHaveTextContent(
      /^.*5 references registered by this task, observed at \d\d:\d\d\. A stat-only observation/,
    )
    expect(within(pane).getByText('report · 4.2 KB')).toBeInTheDocument()
    expect(within(pane).getByText('report · 88 KB')).toBeInTheDocument()
    expect(within(pane).getByText('log · 512 B')).toBeInTheDocument()
    expect(within(pane).getByText('Available')).toHaveClass('hd-m05-tag--ok')
    expect(within(pane).getByText('Changed')).toHaveClass('hd-m05-tag--warn')
    expect(within(pane).getByText('Deleted')).toHaveClass('hd-m05-tag--warn')
    expect(within(pane).getAllByText('verified_process_lineage')).toHaveLength(2)
    expect(within(pane).queryByText('notes.md')).toBeNull()

    await user.click(within(pane).getByRole('button', { name: COPY.loadMore }))
    await within(pane).findByText('notes.md')
    expect(within(pane).getByText('report-7be02d91.md')).toBeInTheDocument()
    expect(within(pane).getByText('Unavailable')).toHaveClass('hd-m05-tag--warn')
    expect(within(pane).getByText('engine_output')).toBeInTheDocument()
    expect(
      within(pane).getByText(
        'All 5 references loaded. A task holds at most 100.',
      ),
    ).toBeInTheDocument()
    expect(within(pane).queryByRole('button', { name: COPY.loadMore })).toBeNull()
  })

  it('keeps the first page when the next cursor is refused, then reloads', async () => {
    const user = userEvent.setup()
    const { pane } = await mount('task-artifacts-page-error')
    await within(pane).findByText('digest.md')
    await user.click(within(pane).getByRole('button', { name: COPY.loadMore }))
    await within(pane).findByText(COPY.pageError.title)
    expect(within(pane).getByText(COPY.pageError.body)).toBeInTheDocument()
    expect(within(pane).getByText('digest.md')).toBeInTheDocument()
    await user.click(
      within(pane).getByRole('button', { name: COPY.pageError.action }),
    )
    await within(pane).findByRole('button', { name: COPY.loadMore })
    expect(within(pane).queryByText(COPY.pageError.title)).toBeNull()
    expect(within(pane).getByText('digest.md')).toBeInTheDocument()
  })

  it('keeps the page and cursor when ownership is still preparing', async () => {
    const user = userEvent.setup()
    const { pane } = await mount('task-artifacts-preparing')
    await within(pane).findByText('digest.md')
    await user.click(within(pane).getByRole('button', { name: COPY.loadMore }))
    await within(pane).findByText(COPY.preparing.title)
    expect(within(pane).getByText(COPY.preparing.body)).toBeInTheDocument()
    expect(within(pane).getByText('profile.trace')).toBeInTheDocument()
    expect(artifactsTab(pane)).toHaveTextContent('Artifacts 5')
    await user.click(
      within(pane).getByRole('button', { name: COPY.preparing.action }),
    )
    await within(pane).findByText(COPY.preparing.title)
  })

  it('draws an empty registration set as count 0', async () => {
    const { pane } = await mount('task-artifacts-empty')
    await within(pane).findByText(COPY.empty.title)
    expect(within(pane).getByText(COPY.empty.body)).toBeInTheDocument()
    expect(artifactsTab(pane)).toHaveTextContent('Artifacts 0')
    expect(within(pane).queryByRole('button', { name: /Retry/ })).toBeNull()
  })

  it('shows the loading note while the read has not answered', async () => {
    const { pane } = await mount('task-artifacts-loading')
    const status = await within(pane).findByRole('status', {
      name: COPY.loading,
    })
    expect(status).toHaveTextContent(COPY.loading)
    expect(artifactsTab(pane)).toHaveTextContent(/^Artifacts$/)
  })

  it('offers Retry read for an unreadable manifest with no count', async () => {
    const user = userEvent.setup()
    const { pane } = await mount('task-artifacts-error')
    await within(pane).findByText(COPY.error.title)
    expect(within(pane).getByText(COPY.error.body)).toBeInTheDocument()
    expect(artifactsTab(pane)).toHaveTextContent(/^Artifacts$/)
    await user.click(within(pane).getByRole('button', { name: COPY.error.action }))
    await within(pane).findByText(COPY.error.title)
  })

  it('offers no retry when the engine does not report artifacts', async () => {
    const { pane } = await mount('task-artifacts-unsupported')
    await within(pane).findByText(COPY.unsupported.title)
    expect(within(pane).getByText(COPY.unsupported.body)).toBeInTheDocument()
    expect(within(pane).queryByRole('button', { name: /Retry/ })).toBeNull()
    expect(artifactsTab(pane)).toHaveTextContent(/^Artifacts$/)
  })
})
