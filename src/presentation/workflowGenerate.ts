import type { WorkflowBuilderAgent, WorkflowGenerateRun } from '../model'

/** Agent options of the builder or one fallback, as entered on the Generate page. */
export type WorkflowGenerateAgentForm = {
  /** Null shows Default: web has no harness catalog for the builder. */
  readonly agent: WorkflowBuilderAgent | null
  readonly turnLimit: string
  readonly callerApprovals: boolean
}

/** The Generate a workflow page. Nothing on web starts the builder. */
export type WorkflowGenerateForm = {
  readonly name: string
  readonly description: string
  readonly builder: WorkflowGenerateAgentForm
  readonly fallbacks: readonly WorkflowGenerateAgentForm[]
  readonly optionsOpen: boolean
  readonly fallbacksOpen: boolean
  /** The engine refused an earlier Generate (seeded; web sends none). */
  readonly refusal: string | null
  /** An earlier request was interrupted before its run ID arrived (seeded). */
  readonly uncertain: boolean
}

export type WorkflowGenerateState = {
  readonly newMenuOpen: boolean
  readonly form: WorkflowGenerateForm | null
  /** A seeded builder run for a new workflow; shown in place of the form. */
  readonly run: WorkflowGenerateRun | null
}

export const EMPTY_WORKFLOW_GENERATE: WorkflowGenerateState = {
  newMenuOpen: false,
  form: null,
  run: null,
}

/** 'builder', or a fallback's index. */
export type WorkflowGenerateAgentTarget = 'builder' | number

export type WorkflowGenerateCommand =
  | { readonly kind: 'new-menu'; readonly open: boolean }
  | { readonly kind: 'open' }
  | { readonly kind: 'close' }
  | { readonly kind: 'name'; readonly value: string }
  | { readonly kind: 'description'; readonly value: string }
  | {
      readonly kind: 'agents'
      readonly builder: WorkflowBuilderAgent
      readonly fallbacks: readonly WorkflowBuilderAgent[]
    }
  | { readonly kind: 'options'; readonly open: boolean }
  | { readonly kind: 'fallbacks'; readonly open: boolean }
  | { readonly kind: 'turn-limit'; readonly target: WorkflowGenerateAgentTarget; readonly value: string }
  | { readonly kind: 'caller-approvals'; readonly target: WorkflowGenerateAgentTarget; readonly value: boolean }
  | { readonly kind: 'refused'; readonly message: string }
  | { readonly kind: 'uncertain' }
  | { readonly kind: 'run-shown'; readonly run: WorkflowGenerateRun }

function agentForm(agent: WorkflowBuilderAgent | null): WorkflowGenerateAgentForm {
  return { agent, turnLimit: '', callerApprovals: false }
}

export function emptyWorkflowGenerateForm(): WorkflowGenerateForm {
  return {
    name: '',
    description: '',
    builder: agentForm(null),
    fallbacks: [],
    optionsOpen: false,
    fallbacksOpen: true,
    refusal: null,
    uncertain: false,
  }
}

/** Builder pill text, e.g. "Builder: Claude Code · Opus 5.5". */
export function workflowBuilderLabel(agent: WorkflowBuilderAgent | null): string {
  return agent ? `${agent.harness} · ${agent.model}` : 'Default'
}

function updateAgent(
  form: WorkflowGenerateForm,
  target: WorkflowGenerateAgentTarget,
  change: (agent: WorkflowGenerateAgentForm) => WorkflowGenerateAgentForm,
): WorkflowGenerateForm {
  if (target === 'builder') return { ...form, builder: change(form.builder) }
  if (target < 0 || target >= form.fallbacks.length) return form
  return { ...form, fallbacks: form.fallbacks.map((entry, index) => (index === target ? change(entry) : entry)) }
}

function reduceForm(form: WorkflowGenerateForm, command: WorkflowGenerateCommand): WorkflowGenerateForm {
  switch (command.kind) {
    case 'name':
      return { ...form, name: command.value }
    case 'description':
      return { ...form, description: command.value }
    case 'agents':
      return { ...form, builder: { ...form.builder, agent: command.builder }, fallbacks: command.fallbacks.map(agentForm) }
    case 'options':
      return { ...form, optionsOpen: command.open }
    case 'fallbacks':
      return { ...form, fallbacksOpen: command.open }
    case 'turn-limit':
      return updateAgent(form, command.target, (agent) => ({ ...agent, turnLimit: command.value }))
    case 'caller-approvals':
      return updateAgent(form, command.target, (agent) => ({ ...agent, callerApprovals: command.value }))
    case 'refused':
      return { ...form, refusal: command.message }
    case 'uncertain':
      return { ...form, uncertain: true }
    default:
      return form
  }
}

/** New workflow menu, the Generate page and a seeded Generate run. Nothing is created. */
export function reduceWorkflowGenerate(
  state: WorkflowGenerateState,
  command: WorkflowGenerateCommand,
): WorkflowGenerateState {
  switch (command.kind) {
    case 'new-menu':
      return { ...state, newMenuOpen: command.open }
    case 'open':
      return { newMenuOpen: false, form: state.form ?? emptyWorkflowGenerateForm(), run: null }
    case 'close':
      return EMPTY_WORKFLOW_GENERATE
    case 'run-shown':
      return { ...state, newMenuOpen: false, run: command.run }
    default:
      return state.form ? { ...state, form: reduceForm(state.form, command) } : state
  }
}
