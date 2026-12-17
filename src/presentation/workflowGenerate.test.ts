import { describe, expect, it } from 'vitest'
import {
  EMPTY_WORKFLOW_GENERATE,
  reduceWorkflowGenerate,
  workflowBuilderLabel,
  type WorkflowGenerateCommand,
  type WorkflowGenerateState,
} from './workflowGenerate'

const CLAUDE = { harness: 'Claude Code', model: 'Opus 5.5' }
const CODEX = { harness: 'Codex', model: 'gpt-6-astra' }

function apply(...commands: WorkflowGenerateCommand[]): WorkflowGenerateState {
  return commands.reduce(reduceWorkflowGenerate, EMPTY_WORKFLOW_GENERATE)
}

describe('reduceWorkflowGenerate', () => {
  it('opens the New workflow menu and closes it when Generate opens', () => {
    expect(apply({ kind: 'new-menu', open: true }).newMenuOpen).toBe(true)
    const state = apply({ kind: 'new-menu', open: true }, { kind: 'open' })
    expect(state.newMenuOpen).toBe(false)
    expect(state.form).toMatchObject({ name: '', description: '', fallbacks: [], fallbacksOpen: true, optionsOpen: false })
    expect(state.form?.builder).toEqual({ agent: null, turnLimit: '', callerApprovals: false })
  })

  it('ignores form commands until the form is open', () => {
    expect(apply({ kind: 'name', value: 'x' })).toEqual(EMPTY_WORKFLOW_GENERATE)
    expect(apply({ kind: 'options', open: true })).toEqual(EMPTY_WORKFLOW_GENERATE)
  })

  it('keeps an open form when Generate opens again and clears it on close', () => {
    const named = apply({ kind: 'open' }, { kind: 'name', value: 'dependency-audit' }, { kind: 'open' })
    expect(named.form?.name).toBe('dependency-audit')
    expect(reduceWorkflowGenerate(named, { kind: 'close' })).toEqual(EMPTY_WORKFLOW_GENERATE)
  })

  it('seeds the builder agents and edits one agent at a time', () => {
    const state = apply(
      { kind: 'open' },
      { kind: 'agents', builder: CLAUDE, fallbacks: [CODEX] },
      { kind: 'turn-limit', target: 'builder', value: '30' },
      { kind: 'caller-approvals', target: 0, value: true },
    )
    expect(state.form?.builder).toEqual({ agent: CLAUDE, turnLimit: '30', callerApprovals: false })
    expect(state.form?.fallbacks).toEqual([{ agent: CODEX, turnLimit: '', callerApprovals: true }])
  })

  it('records a refusal, an interrupted request and the popover state', () => {
    const state = apply(
      { kind: 'open' },
      { kind: 'refused', message: 'Busy.' },
      { kind: 'uncertain' },
      { kind: 'options', open: true },
      { kind: 'fallbacks', open: false },
    )
    expect(state.form).toMatchObject({ refusal: 'Busy.', uncertain: true, optionsOpen: true, fallbacksOpen: false })
  })

  it('shows a seeded run in place of the form', () => {
    const run = { name: 'dependency-audit', session: { phase: 'starting' as const, builderLabel: 'x', entries: [], proposal: null, canvasChanged: false }, draft: null }
    const state = apply({ kind: 'open' }, { kind: 'run-shown', run })
    expect(state.run).toBe(run)
    expect(reduceWorkflowGenerate(state, { kind: 'open' }).run).toBeNull()
  })
})

describe('workflowBuilderLabel', () => {
  it('names the harness and model, or Default', () => {
    expect(workflowBuilderLabel(CLAUDE)).toBe('Claude Code · Opus 5.5')
    expect(workflowBuilderLabel(null)).toBe('Default')
  })
})
