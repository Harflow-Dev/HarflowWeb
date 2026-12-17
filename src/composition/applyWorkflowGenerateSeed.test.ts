import { describe, expect, it } from 'vitest'
import { workflowGenerateCommands } from './applyWorkflowGenerateSeed'

describe('workflowGenerateCommands', () => {
  it('opens the form, fills it, then seeds its outcome and the popover', () => {
    const builder = { harness: 'Claude Code', model: 'Opus 5.5' }
    expect(
      workflowGenerateCommands({
        form: { name: 'n', description: 'd', agents: { builder, fallbacks: [] }, refusal: 'r', uncertain: true, optionsOpen: true },
      }).map((command) => command.kind),
    ).toEqual(['open', 'name', 'description', 'agents', 'refused', 'uncertain', 'options'])
  })

  it('shows a seeded run or the New workflow menu', () => {
    const run = { name: 'n', session: { phase: 'starting' as const, builderLabel: 'b', entries: [], proposal: null, canvasChanged: false }, draft: null }
    expect(workflowGenerateCommands({ run })).toEqual([{ kind: 'run-shown', run }])
    expect(workflowGenerateCommands({ newMenuOpen: true })).toEqual([{ kind: 'new-menu', open: true }])
  })
})
