import type { ReactNode } from 'react'
import type { WorkflowBuilderSession, WorkflowEditorDefinition } from '../model'
import { Glyph } from './Glyph'
import { Icon } from './Icon'
import { TopbarConnection } from './TopbarConnection'
import { TopbarMeta } from './TopbarMeta'
import { WORKFLOW_BUILDER_UNAVAILABLE, WORKFLOW_BUILDER_UNAVAILABLE_ID } from './WorkflowAgentRequestDialog'
import { WorkflowBuilderPane } from './WorkflowBuilderPane'
import { WorkflowEditorCanvas } from './WorkflowEditorCanvas'
import { WORKFLOW_EDITOR_HELP_ID } from './WorkflowEditorFields'
import { WorkflowEditorStandalone } from './WorkflowEditorStandalone'
import { WORKFLOW_EDITOR_EXPLANATION } from './workflowEditorExplanation'

/**
 * Edit with agent over the open workflow: the proposal (or the unchanged
 * workflow) on the canvas and the builder in the right pane. Apply, Pause and
 * Cancel run need an engine builder web lacks; Return to canvas leaves.
 */
export function WorkflowBuilderView({
  definition,
  session,
  onReturn,
}: {
  readonly definition: WorkflowEditorDefinition
  readonly session: WorkflowBuilderSession
  readonly onReturn: () => void
}) {
  const proposal = session.phase === 'proposal' ? session.proposal : null
  return (
    <>
      <BuilderTopbar definition={definition} session={session} onReturn={onReturn} />
      <WorkflowEditorStandalone definition={definition} selectedId={null} onSelect={() => {}} interactive={false} />
      <div className="hd-split">
        <div style={{ flex: '1 1 auto', minWidth: 0, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
          <WorkflowEditorCanvas
            definition={proposal ? proposal.definition : definition}
            selectedId={null}
            onSelect={() => {}}
            label={proposal ? 'Proposed workflow' : 'Workflow canvas'}
            interactive={false}
            proposal={proposal}
          />
        </div>
        <WorkflowBuilderPane session={session} onClose={onReturn} />
      </div>
      <p id={WORKFLOW_BUILDER_UNAVAILABLE_ID} className="hd-sr">
        {WORKFLOW_BUILDER_UNAVAILABLE}
      </p>
      <p id={WORKFLOW_EDITOR_HELP_ID} className="hd-sr">
        {WORKFLOW_EDITOR_EXPLANATION}
      </p>
    </>
  )
}

function BuilderTopbar({
  definition,
  session,
  onReturn,
}: {
  readonly definition: WorkflowEditorDefinition
  readonly session: WorkflowBuilderSession
  readonly onReturn: () => void
}) {
  const ended = session.phase === 'failed' || session.phase === 'cancelled'
  return (
    <div className="hd-topbar">
      <span className="hd-topbar__title">{definition.title}</span>
      <Badge phase={session.phase} />
      <TopbarMeta>{definition.revisionLabel}</TopbarMeta>
      <span className="hd-topbar__spacer" />
      {session.phase === 'working' ? (
        <>
          <Unavailable className="hd-btn hd-btn--ghost hd-btn--sm">
            <Icon name="pause" size="sm" /> Pause
          </Unavailable>
          <Unavailable className="hd-btn hd-btn--secondary hd-btn--sm">Cancel run</Unavailable>
        </>
      ) : null}
      <button type="button" className="hd-btn hd-btn--ghost hd-btn--sm" onClick={onReturn}>
        Return to canvas
      </button>
      {ended ? null : <Unavailable className="hd-btn hd-btn--primary hd-btn--sm">Apply proposal</Unavailable>}
      <TopbarConnection />
    </div>
  )
}

function Badge({ phase }: { readonly phase: WorkflowBuilderSession['phase'] }) {
  if (phase === 'failed') {
    return (
      <span className="hd-badge hd-badge--failed">
        <Glyph glyph="failed" label="Failed" />
        Failed
      </span>
    )
  }
  if (phase === 'cancelled') {
    return (
      <span className="hd-badge">
        <Glyph glyph="cancelled" label="Cancelled" />
        Cancelled
      </span>
    )
  }
  return (
    <span className="hd-badge hd-badge--running">
      <Icon name="sparkle" size="sm" />
      Editing with agent
    </span>
  )
}

function Unavailable({ className, children }: { readonly className: string; readonly children: ReactNode }) {
  return (
    <button
      type="button"
      className={className}
      disabled
      aria-disabled="true"
      aria-describedby={WORKFLOW_BUILDER_UNAVAILABLE_ID}
    >
      {children}
    </button>
  )
}
