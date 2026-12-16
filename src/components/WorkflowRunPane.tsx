import type { ReactNode } from 'react'
import type { WorkflowRunOverview, WorkflowRunPlanStep } from '../model'
import { workflowRunPlanStatusName } from '../presentation/workflowRunPane'
import { Icon } from './Icon'
import {
  workflowRunGoalView,
  type WorkflowRunGoalForm,
  type WorkflowRunGoalView,
} from '../presentation/workflowRunGoal'
import { WorkflowRunGoal } from './WorkflowRunGoal'

export const WORKFLOW_RUN_PANE_ID = 'workflow-run-pane'

type Props = {
  readonly overview: WorkflowRunOverview
  /** The run's goal states; defaults to the plain block of `overview`. */
  readonly goal?: WorkflowRunGoalView
  readonly onGoalForm?: (form: WorkflowRunGoalForm | null) => void
}

/**
 * Run pane (HarflowDesign `workflow-run/parallel-run-pane` and
 * `graph-no-selection`, approved 2026-11-20): 288 wide, the blocks of a root
 * run with no caller approvals in the Mac order. No close button; the top bar
 * toggle hides it.
 */
export function WorkflowRunPane({ overview, goal, onGoalForm }: Props) {
  return (
    <aside id={WORKFLOW_RUN_PANE_ID} className="hd-pane hw-run-pane" style={{ width: 288 }} aria-label="Run">
      <div className="hd-pane__head">
        <span className="hd-topbar__title">Run</span>
        <span className="caption hd-faint">Overview</span>
        <span className="hd-topbar__spacer" />
      </div>
      <div
        className="hd-scroll hd-thin-scroll"
        style={{
          padding: 'var(--space-4)',
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--space-4)',
        }}
      >
        <Disclosure label="Original request">
          <p className="caption hd-faint">Complete stored request</p>
          <p className="hd-rq-quote">{overview.request}</p>
        </Disclosure>
        <WorkflowRunGoal
          view={
            goal ??
            workflowRunGoalView(
              { text: overview.goal, assessment: overview.assessment },
              undefined,
              null,
            )
          }
          idPrefix="run-goal"
          {...(onGoalForm ? { onForm: onGoalForm } : {})}
        />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
          <span className="hd-inspector__label" id="workflow-run-plan-label">
            RUN PLAN
          </span>
          <ul className="hd-rq-plan" aria-labelledby="workflow-run-plan-label">
            {overview.plan.map((step) => (
              <PlanRow key={step.id} step={step} />
            ))}
          </ul>
        </div>
        <Disclosure label="Technical plan">
          <p className="caption hd-faint">{overview.technicalPlan}</p>
        </Disclosure>
      </div>
    </aside>
  )
}

function Disclosure({ label, children }: { readonly label: string; readonly children: ReactNode }) {
  return (
    <details className="hd-rq-disc">
      <summary>
        <Icon name="chevron-right" size="sm" />
        {label}
      </summary>
      {children}
    </details>
  )
}

function PlanRow({ step }: { readonly step: WorkflowRunPlanStep }) {
  return (
    <li>
      <PlanGlyph step={step} />
      <span>{step.title}</span>
    </li>
  )
}

function PlanGlyph({ step }: { readonly step: WorkflowRunPlanStep }) {
  const label = workflowRunPlanStatusName(step.status)
  if (step.status === 'done') {
    return (
      <span className="hd-glyph hd-glyph--done" role="img" aria-label={label}>
        <Icon name="check" size="sm" />
      </span>
    )
  }
  if (step.status === 'needs-you') {
    return (
      <span className="hd-glyph hd-glyph--attention" role="img" aria-label={label}>
        <Icon name="hand" size="sm" />
      </span>
    )
  }
  if (step.status === 'running') {
    return <span className="hd-glyph hd-glyph--running" role="img" aria-label={label} />
  }
  return <span className="hd-glyph hd-glyph--queued" role="img" aria-label={label} />
}
