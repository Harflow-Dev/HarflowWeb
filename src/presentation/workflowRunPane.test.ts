import { describe, expect, it } from 'vitest'
import { nightlyAuditRun } from '../adapters/mock/workflowExecutionFixtures'
import { workflowRunPaneLayout, workflowRunPlanStatusName, type WorkflowRunPaneInput } from './workflowRunPane'

const IDLE: WorkflowRunPaneInput = {
  view: 'graph',
  orchestratorSelected: false,
  onDemandSelected: false,
  noStepSelected: false,
  runPaneHidden: false,
}

function withoutOverview() {
  const { overview: _omit, ...rest } = nightlyAuditRun()
  return rest
}

describe('workflowRunPaneLayout (Design parallel-run-pane)', () => {
  it('shows the run pane and an on toggle in the Parallel view', () => {
    expect(workflowRunPaneLayout(nightlyAuditRun(), { ...IDLE, view: 'parallel' })).toEqual({
      slot: 'run',
      toggle: { open: true },
    })
  })

  it('hides the pane with the toggle off', () => {
    expect(
      workflowRunPaneLayout(nightlyAuditRun(), { ...IDLE, view: 'parallel', runPaneHidden: true }),
    ).toEqual({ slot: 'none', toggle: { open: false } })
  })

  it('keeps the selected step pane and no toggle in Graph by default', () => {
    expect(workflowRunPaneLayout(nightlyAuditRun(), IDLE)).toEqual({ slot: 'step', toggle: null })
  })

  it('shows the run pane with the toggle when no step is selected', () => {
    expect(workflowRunPaneLayout(nightlyAuditRun(), { ...IDLE, noStepSelected: true })).toEqual({
      slot: 'run',
      toggle: { open: true },
    })
    expect(
      workflowRunPaneLayout(nightlyAuditRun(), { ...IDLE, noStepSelected: true, runPaneHidden: true }),
    ).toEqual({ slot: 'none', toggle: { open: false } })
  })

  it('lets the orchestrator and on-demand panes take the slot over the run pane', () => {
    const deselected = { ...IDLE, noStepSelected: true }
    expect(workflowRunPaneLayout(nightlyAuditRun(), { ...deselected, orchestratorSelected: true })).toEqual({
      slot: 'orchestrator',
      toggle: null,
    })
    expect(workflowRunPaneLayout(nightlyAuditRun(), { ...deselected, onDemandSelected: true })).toEqual({
      slot: 'on-demand',
      toggle: null,
    })
  })

  it('draws no pane and no toggle for a run without an overview', () => {
    const run = withoutOverview()
    expect(workflowRunPaneLayout(run, { ...IDLE, view: 'parallel' })).toEqual({ slot: 'none', toggle: null })
    expect(workflowRunPaneLayout(run, { ...IDLE, noStepSelected: true })).toEqual({ slot: 'step', toggle: null })
  })

  it('names the plan glyphs with the canonical words', () => {
    expect(['done', 'running', 'needs-you', 'pending'].map((s) => workflowRunPlanStatusName(s as never))).toEqual([
      'Done',
      'Running',
      'Needs you',
      'Pending',
    ])
  })
})
