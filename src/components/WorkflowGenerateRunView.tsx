import type { ReactNode } from 'react'
import type { WorkflowGenerateRun } from '../model'
import { Glyph } from './Glyph'
import { Icon } from './Icon'
import { TopbarConnection } from './TopbarConnection'
import { TopbarMeta } from './TopbarMeta'
import { WorkflowBuilderPane } from './WorkflowBuilderPane'
import { WorkflowEditorCanvas } from './WorkflowEditorCanvas'
import { WorkflowEditorStandalone } from './WorkflowEditorStandalone'
import { WORKFLOW_GENERATE_UNAVAILABLE, WORKFLOW_GENERATE_UNAVAILABLE_ID } from './workflowGenerateExplanation'

/**
 * A builder run that generates a new workflow: the draft (once saved) on the
 * canvas and the builder in the right pane. Pause, Cancel run and Open
 * generated draft need an engine builder web lacks; Return to workflows leaves.
 */
export function WorkflowGenerateRunView({ run, onReturn }: { readonly run: WorkflowGenerateRun; readonly onReturn: () => void }) {
  const { session, draft } = run
  return (
    <>
      <div className="hd-topbar">
        <span className="hd-topbar__title">{run.name}</span>
        <Badge phase={session.phase} />
        <TopbarMeta>New workflow</TopbarMeta>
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
          Return to workflows
        </button>
        {session.phase === 'saved' ? (
          <Unavailable className="hd-btn hd-btn--primary hd-btn--sm">Open generated draft</Unavailable>
        ) : null}
        <TopbarConnection />
      </div>
      <WorkflowEditorStandalone definition={draft} selectedId={null} onSelect={() => {}} interactive={false} onDemand={false} />
      <div className="hd-split">
        <div style={{ flex: '1 1 auto', minWidth: 0, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
          {draft ? (
            <WorkflowEditorCanvas
              definition={draft}
              selectedId={null}
              onSelect={() => {}}
              label="Workflow draft"
              interactive={false}
              helpId={WORKFLOW_GENERATE_UNAVAILABLE_ID}
            />
          ) : (
            <div className="hd-canvas" role="region" aria-label="Workflow draft">
              <div className="hd-gap-canvas-note">The draft appears here when the builder saves it.</div>
            </div>
          )}
        </div>
        <WorkflowBuilderPane session={session} mode="generate" />
      </div>
      <p id={WORKFLOW_GENERATE_UNAVAILABLE_ID} className="hd-sr">
        {WORKFLOW_GENERATE_UNAVAILABLE}
      </p>
    </>
  )
}

function Badge({ phase }: { readonly phase: WorkflowGenerateRun['session']['phase'] }) {
  if (phase === 'failed') {
    return (
      <span className="hd-badge hd-badge--failed">
        <Glyph glyph="failed" label="Failed" />
        Failed
      </span>
    )
  }
  if (phase === 'saved') {
    return (
      <span className="hd-badge hd-badge--done">
        <Icon name="check" size="sm" />
        Draft saved
      </span>
    )
  }
  return (
    <span className="hd-badge hd-badge--running">
      <Icon name="sparkle" size="sm" />
      Generating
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
      aria-describedby={WORKFLOW_GENERATE_UNAVAILABLE_ID}
    >
      {children}
    </button>
  )
}
