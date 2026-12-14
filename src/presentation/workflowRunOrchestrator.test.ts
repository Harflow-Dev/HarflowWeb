import { describe, expect, it } from 'vitest'
import { nightlyAuditRun } from '../adapters/mock/workflowExecutionFixtures'
import {
  workflowRunOrchestratorCue,
  workflowRunOrchestratorName,
} from './workflowRunOrchestrator'

describe('workflowRunOrchestratorCue (Design e4e91f0)', () => {
  it('cues the run when a worker waits for the person', () => {
    expect(workflowRunOrchestratorCue(nightlyAuditRun())).toBe('run-needs-you')
  })

  it('has no cue when no worker needs the person', () => {
    const run = nightlyAuditRun()
    const nodes = run.nodes.map((node) =>
      node.status === 'needs-you' ? { ...node, status: 'pending' as const } : node,
    )
    expect(workflowRunOrchestratorCue({ ...run, nodes })).toBeNull()
  })

  it('names the card as the drawing labels it', () => {
    expect(workflowRunOrchestratorName('run-needs-you')).toBe(
      'Orchestrator, locked, run needs you',
    )
    expect(workflowRunOrchestratorName(null)).toBe('Orchestrator, locked')
  })
})
