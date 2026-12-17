import { describe, expect, it } from 'vitest'
import { WORKFLOW_GENERATE_SCENARIOS } from './scenarioCatalogWorkflowGenerate'
import { WORKFLOW_GENERATE_SCENARIO_IDS } from './scenarioIdsWorkflowGenerate'
import { workflowGenerateRun } from './workflowGenerateFixtures'

describe('workflow generate fixtures', () => {
  it('registers one scenario per design state, in order', () => {
    expect(WORKFLOW_GENERATE_SCENARIOS.map((scenario) => scenario.id)).toEqual([...WORKFLOW_GENERATE_SCENARIO_IDS])
  })

  it('has a draft only once the builder saved it', () => {
    expect(workflowGenerateRun('starting').draft).toBeNull()
    expect(workflowGenerateRun('working').draft).toBeNull()
    expect(workflowGenerateRun('failed').draft).toBeNull()
    const draft = workflowGenerateRun('saved').draft
    expect(draft?.title).toBe('dependency-audit')
    expect(draft?.revisionLabel).toBe('New workflow')
  })

  it('keeps the workflow path and the locked orchestrator, without on-demand nodes', () => {
    const draft = workflowGenerateRun('saved').draft
    const standalone = draft?.nodes.filter((node) => node.placement === 'standalone') ?? []
    expect(standalone.length).toBeGreaterThan(0)
    expect(standalone.every((node) => node.locked)).toBe(true)
    const ids = new Set(draft?.nodes.map((node) => node.id))
    expect(draft?.edges.every((edge) => ids.has(edge.from) && ids.has(edge.to))).toBe(true)
  })

  it('ends the saved transcript with the saved draft', () => {
    const entries = workflowGenerateRun('saved').session.entries
    expect(entries.at(-1)).toEqual({ kind: 'status', tone: 'done', text: 'Draft saved · 6 nodes' })
  })
})
