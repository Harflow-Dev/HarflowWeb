import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  HARFLOW_WEB_ROOT,
  QUEUE_ENTRY,
  QUEUE_PY_PATH,
  SAME_PATH_WORKING,
  TASK_CHANGES_INLINE_ID,
  taskChangesLoadFor,
} from '../adapters/mock/taskChangesFixtures'
import type { TaskChangesEntryRef } from '../model'
import { TaskChangesPane, type TaskChangesPaneProps } from './TaskChangesPane'
import { TASK_CHANGES_BY_ID } from '../adapters/mock/taskChangesTaskFixtures'

afterEach(() => {
  cleanup()
})

const QUEUE_ENTRY: TaskChangesEntryRef = {
  repositoryRoot: HARFLOW_WEB_ROOT,
  scope: 'committed_range',
  path: QUEUE_PY_PATH,
  pathBytesB64: null,
}

const INLINE_TASK = TASK_CHANGES_BY_ID.get(TASK_CHANGES_INLINE_ID)!

function paneProps(
  overrides: Partial<TaskChangesPaneProps> = {},
): TaskChangesPaneProps {
  return {
    load: { kind: 'loading' },
    list: null,
    taskObservation: INLINE_TASK,
    selectedEntry: null,
    expandedRepos: [HARFLOW_WEB_ROOT],
    turns: null,
    textPanels: null,
    onSelectEntry: () => undefined,
    onSelectTurn: () => undefined,
    onToggleRepo: () => undefined,
    onClosePane: () => undefined,
    onUnavailable: () => undefined,
    onSelectTab: () => undefined,
    onLoadEarlier: () => undefined,
    ...overrides,
  }
}

describe('TaskChanges inline disclosure', () => {
  it('expands a disclosable row inline and scopes row identity', async () => {
    const user = userEvent.setup()
    const onSelectEntry = vi.fn()
    const load = taskChangesLoadFor({
      taskId: TASK_CHANGES_INLINE_ID,
      selectedEntry: QUEUE_ENTRY,
      turnTaskId: null,
    })
    if (load.kind !== 'ready') throw new Error('expected ready')
    render(
      <TaskChangesPane
        {...paneProps({
          load,
          list: load.observation,
          selectedEntry: QUEUE_ENTRY,
          onSelectEntry,
        })}
      />,
    )
    const rows = screen.getAllByRole('button', { name: new RegExp(QUEUE_PY_PATH) })
    expect(rows).toHaveLength(2)
    const committed = rows[0]!
    expect(committed).toHaveAttribute('aria-expanded', 'true')
    expect(
      screen.getByRole('group', { name: `Diff of ${QUEUE_PY_PATH}` }),
    ).toBeInTheDocument()
    const identity = committed.closest('[data-row-identity]')
    expect(identity).toHaveAttribute(
      'data-row-identity',
      expect.stringContaining(
        `|~/Code/Harflow/HarflowWeb|Committed|${QUEUE_PY_PATH}`,
      ),
    )
    await user.click(committed)
    expect(onSelectEntry).toHaveBeenCalledWith(QUEUE_ENTRY)
  })

  it('expands same-path rows in distinct scopes with separate payloads', async () => {
    const user = userEvent.setup()
    const onSelectEntry = vi.fn()
    const committedLoad = taskChangesLoadFor({
      taskId: TASK_CHANGES_INLINE_ID,
      selectedEntry: QUEUE_ENTRY,
      turnTaskId: null,
    })
    if (committedLoad.kind !== 'ready') throw new Error('expected ready')
    const { rerender } = render(
      <TaskChangesPane
        {...paneProps({
          load: committedLoad,
          list: committedLoad.observation,
          selectedEntry: QUEUE_ENTRY,
          onSelectEntry,
        })}
      />,
    )
    expect(
      screen.getByText(/retry_budget/),
    ).toBeInTheDocument()
    const workingLoad = taskChangesLoadFor({
      taskId: TASK_CHANGES_INLINE_ID,
      selectedEntry: SAME_PATH_WORKING,
      turnTaskId: null,
    })
    if (workingLoad.kind !== 'ready') throw new Error('expected ready')
    rerender(
      <TaskChangesPane
        {...paneProps({
          load: workingLoad,
          list: workingLoad.observation,
          selectedEntry: SAME_PATH_WORKING,
          onSelectEntry,
        })}
      />,
    )
    expect(screen.getByText('old')).toBeInTheDocument()
    expect(screen.getByText('new')).toBeInTheDocument()
    expect(screen.getByText('Stored text ends here')).toBeInTheDocument()
    expect(screen.queryByText(/retry_budget/)).toBeNull()
    const rows = screen.getAllByRole('button', { name: new RegExp(QUEUE_PY_PATH) })
    await user.click(rows[1]!)
    expect(onSelectEntry).toHaveBeenCalledWith(SAME_PATH_WORKING)
  })

  it('keeps directory and binary rows non-disclosable', () => {
    const load = taskChangesLoadFor({
      taskId: TASK_CHANGES_INLINE_ID,
      selectedEntry: null,
      turnTaskId: null,
    })
    if (load.kind !== 'ready') throw new Error('expected ready')
    render(
      <TaskChangesPane
        {...paneProps({
          load,
          list: load.observation,
          selectedEntry: null,
        })}
      />,
    )
    expect(screen.getByText('notes/')).toBeInTheDocument()
    expect(screen.getByText('Directory · name only')).toBeInTheDocument()
    expect(screen.getByText('assets/logo.png')).toBeInTheDocument()
    expect(screen.getByText('Binary')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /notes\// })).toBeNull()
    expect(screen.queryByRole('button', { name: /logo\.png/ })).toBeNull()
  })
})
