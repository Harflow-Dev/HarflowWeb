import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  HARFLOW_WEB_ROOT,
  QUEUE_PY_PATH,
  taskChangesLoadFor,
} from '../adapters/mock/taskChangesFixtures'
import { RETRY_BUDGET_DONE_TASK_ID } from '../adapters/mock/taskFixtures'
import type { TaskChangesEntryRef } from '../model'
import { TaskChangesPane, type TaskChangesPaneProps } from './TaskChangesPane'
import { retryBudgetCompletedObservation } from '../adapters/mock/taskFixtures'

afterEach(() => {
  cleanup()
})

const QUEUE_ENTRY: TaskChangesEntryRef = {
  repositoryRoot: HARFLOW_WEB_ROOT,
  scope: 'committed_range',
  path: QUEUE_PY_PATH,
  pathBytesB64: null,
}

function paneProps(
  overrides: Partial<TaskChangesPaneProps> = {},
): TaskChangesPaneProps {
  return {
    load: { kind: 'loading' },
    list: null,
    taskObservation: retryBudgetCompletedObservation(),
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
      taskId: RETRY_BUDGET_DONE_TASK_ID,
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
    const row = screen.getByRole('button', { name: new RegExp(QUEUE_PY_PATH) })
    expect(row).toHaveAttribute('aria-expanded', 'true')
    expect(
      screen.getByRole('group', { name: `Diff of ${QUEUE_PY_PATH}` }),
    ).toBeInTheDocument()
    const identity = row.closest('[data-row-identity]')
    expect(identity).toHaveAttribute(
      'data-row-identity',
      expect.stringContaining(`|HarflowWeb|Committed|${QUEUE_PY_PATH}|`),
    )
    await user.click(row)
    expect(onSelectEntry).toHaveBeenCalledWith(QUEUE_ENTRY)
  })

  it('keeps name-only rows non-disclosable', () => {
    const load = taskChangesLoadFor({
      taskId: RETRY_BUDGET_DONE_TASK_ID,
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
    expect(screen.getByText('notes/retry-budget.md')).toBeInTheDocument()
    expect(screen.getByText('name only')).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: /notes\/retry-budget/ }),
    ).toBeNull()
  })
})
