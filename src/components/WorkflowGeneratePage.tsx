import type { WorkflowGenerateCommand, WorkflowGenerateForm } from '../presentation'
import { Icon } from './Icon'
import { WorkflowGenerateBuilderOptions } from './WorkflowGenerateBuilderOptions'
import { WORKFLOW_GENERATE_UNAVAILABLE, WORKFLOW_GENERATE_UNAVAILABLE_ID } from './workflowGenerateExplanation'

const UNCERTAIN =
  'The previous workflow agent request was interrupted before its run ID was received. It may already have created a builder run. Check workflow history before starting another request.'

/**
 * Generate a workflow: name, description, repository and builder. The name
 * and description edit the form; Generate and the repository need an engine
 * builder web lacks. A seeded refusal or interrupted request shows its note.
 */
export function WorkflowGeneratePage({
  form,
  onCommand,
}: {
  readonly form: WorkflowGenerateForm
  readonly onCommand: (command: WorkflowGenerateCommand) => void
}) {
  return (
    <div style={{ width: '100%', maxWidth: 720, display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
      <h1 className="display" style={{ margin: 0, textAlign: 'center' }}>
        Generate a workflow
      </h1>
      {form.uncertain ? (
        <div className="hd-banner hd-banner--warning" role="status">
          <Icon name="alert" />
          <div className="hd-banner__body">{UNCERTAIN}</div>
        </div>
      ) : null}
      <form className="hd-composer" aria-label="Generate workflow" onSubmit={(event) => event.preventDefault()}>
        <div className="hd-field">
          <label className="hd-field__label" htmlFor="gen-name">
            Workflow name
          </label>
          <input
            id="gen-name"
            className="hd-input"
            type="text"
            value={form.name}
            onChange={(event) => onCommand({ kind: 'name', value: event.target.value })}
          />
        </div>
        <div className="hd-field" style={{ borderTop: '1px solid var(--border)', paddingTop: 'var(--space-2)' }}>
          <label className="hd-field__label" htmlFor="gen-desc">
            Describe the workflow
          </label>
          <textarea
            id="gen-desc"
            className="hd-composer__input"
            rows={3}
            value={form.description}
            onChange={(event) => onCommand({ kind: 'description', value: event.target.value })}
          />
          <span className="hd-field__hint">An agent creates a draft. Harflow validates and stores it for you to edit.</span>
        </div>
        <div className="hd-composer__bar">
          <button
            type="button"
            className="hd-pill"
            aria-disabled="true"
            aria-describedby={WORKFLOW_GENERATE_UNAVAILABLE_ID}
          >
            <Icon name="folder" />
            <span className="hd-pill__label">No repository</span>
            <Icon name="chevron-down" />
          </button>
          <WorkflowGenerateBuilderOptions form={form} onCommand={onCommand} />
          <span className="hd-composer__spacer" />
          <button
            type="submit"
            className="hd-composer__send"
            aria-label="Generate"
            disabled
            aria-disabled="true"
            aria-describedby={WORKFLOW_GENERATE_UNAVAILABLE_ID}
          >
            <Icon name="sparkle" />
          </button>
        </div>
      </form>
      {form.refusal ? (
        <p className="hd-gap-note hd-gap-note--danger" role="alert">
          {form.refusal}
        </p>
      ) : null}
      <p id={WORKFLOW_GENERATE_UNAVAILABLE_ID} className="hd-sr">
        {WORKFLOW_GENERATE_UNAVAILABLE}
      </p>
    </div>
  )
}
