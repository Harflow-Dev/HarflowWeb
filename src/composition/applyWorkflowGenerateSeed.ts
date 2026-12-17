import type { NewTaskScenarioSeed } from '../adapters/mock'
import type { AppPresenter, WorkflowGenerateCommand } from '../presentation'
import { whenLoaded } from './applySeedWhenLoaded'

/** Scenario New workflow / Generate state, as generate commands. */
export function workflowGenerateCommands(
  seed: NonNullable<NewTaskScenarioSeed['workflowGenerate']>,
): readonly WorkflowGenerateCommand[] {
  const commands: WorkflowGenerateCommand[] = []
  const form = seed.form
  if (form !== undefined) {
    commands.push(
      { kind: 'open' },
      { kind: 'name', value: form.name },
      { kind: 'description', value: form.description },
    )
    if (form.agents !== undefined) commands.push({ kind: 'agents', ...form.agents })
    if (form.refusal !== undefined) commands.push({ kind: 'refused', message: form.refusal })
    if (form.uncertain === true) commands.push({ kind: 'uncertain' })
    if (form.optionsOpen === true) commands.push({ kind: 'options', open: true })
  }
  if (seed.run !== undefined) commands.push({ kind: 'run-shown', run: seed.run })
  if (seed.newMenuOpen === true) commands.push({ kind: 'new-menu', open: true })
  return commands
}

/** Applies the seed once the Workflows list is ready. */
export function applyWorkflowGenerateSeed(
  presenter: AppPresenter,
  seed: NewTaskScenarioSeed['workflowGenerate'],
): void {
  if (seed === undefined) return
  whenLoaded(
    presenter,
    (state) => ({ open: true, kind: state.workflows.load.kind }),
    () => {
      for (const command of workflowGenerateCommands(seed)) presenter.generateWorkflow(command)
    },
  )
}
