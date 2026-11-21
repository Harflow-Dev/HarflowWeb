import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import {
  NIGHTLY_AUDIT_RUN_ID,
  workflowExecutionLoadFor,
} from '../adapters/mock/workflowExecutionFixtures'
import { POPULATED_RUNNING } from '../adapters/mock/sidebarFixtures'
import { workflowRunHasParallel } from '../presentation'
import { WorkflowRunView } from './WorkflowRunView'

afterEach(() => {
  cleanup()
})

describe('Workflow run top bar (Design 9cfcc3f)', () => {
  it('shows the started line without More actions', () => {
    const load = workflowExecutionLoadFor(NIGHTLY_AUDIT_RUN_ID)
    if (load.kind !== 'ready') throw new Error('expected ready')
    render(
      <WorkflowRunView
        load={load}
        parallelAvailable={workflowRunHasParallel(load.run)}
      />,
    )
    expect(
      screen.getAllByText('Run started 02:00 · HarflowMCP').length,
    ).toBeGreaterThan(0)
    expect(screen.queryByRole('button', { name: 'More actions' })).toBeNull()
    expect(screen.getByRole('button', { name: 'Pause' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Cancel run' })).toBeDisabled()
  })

  it('shows elapsed time on the Nightly sidebar row instead of a step count', () => {
    const nightly = POPULATED_RUNNING.find(
      (row) => row.title === 'Nightly dependency audit',
    )
    expect(nightly?.meta).toBe('06:31')
    expect(nightly?.meta).not.toBe('2/4')
  })
})
