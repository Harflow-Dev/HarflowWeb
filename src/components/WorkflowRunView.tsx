import { useRef, type RefObject } from 'react'
import type {
  WorkflowNodeId,
  WorkflowRunLoad,
  WorkflowRunNode,
  WorkflowRunObservation,
} from '../model'
import {
  resolveWorkflowRunSelection,
  workflowRunOnDemandFor,
  type WorkflowRunViewMode,
} from '../presentation'
import { workflowRunOrchestratorPaneView } from '../presentation/workflowRunOrchestratorPane'
import { Icon } from './Icon'
import {
  WorkflowRunLoadingPage,
  WorkflowRunParallelLoadingPage,
} from './skeleton'
import { WorkflowRunCanvas } from './WorkflowRunCanvas'
import { WorkflowRunDetail } from './WorkflowRunDetail'
import { WorkflowRunOnDemandPane } from './WorkflowRunOnDemandPane'
import { WorkflowRunOrchestratorCard } from './WorkflowRunOrchestratorCard'
import { WorkflowRunParallelView } from './WorkflowRunParallelView'
import { WorkflowRunOrchestratorPane } from './WorkflowRunOrchestratorPane'
import { WorkflowRunTopbar } from './WorkflowRunTopbar'
import { WorkflowRunExplanations } from './WorkflowRunExplanations'
import { RUN_UNAVAILABLE_ID } from './workflowRunUnavailable'

type Props = {
  readonly load: WorkflowRunLoad
  readonly selectedNodeId?: WorkflowNodeId | null
  readonly activeView?: WorkflowRunViewMode
  readonly parallelAvailable?: boolean
  readonly onSelectNode?: (id: WorkflowNodeId | null) => void
  readonly onViewMode?: (mode: WorkflowRunViewMode) => void
  readonly orchestratorSelected?: boolean
  readonly onSelectOrchestrator?: (selected: boolean) => void
  readonly onOpenNeedsYou?: () => void
}

/** Approved workflow-run graph or Parallel lanes. Mutations stay disabled. */
export function WorkflowRunView({
  load,
  selectedNodeId = null,
  activeView = 'graph',
  parallelAvailable = false,
  onSelectNode,
  onViewMode,
  orchestratorSelected = false,
  onSelectOrchestrator,
  onOpenNeedsYou,
}: Props) {
  const reviewerButton = useRef<HTMLButtonElement>(null)
  const orchestratorButton = useRef<HTMLButtonElement>(null)
  if (load.kind === 'loading') {
    return activeView === 'parallel' ? (
      <WorkflowRunParallelLoadingPage />
    ) : (
      <WorkflowRunLoadingPage />
    )
  }
  if (load.kind === 'unavailable') {
    return <p role="status">{load.message}</p>
  }
  const run = load.run
  const display = resolveWorkflowRunSelection(run, selectedNodeId)
  const orchestratorPane = orchestratorSelected ? workflowRunOrchestratorPaneView(run) : null
  const closeInspector = () => {
    onSelectNode?.(null)
    reviewerButton.current?.focus()
  }
  const closeOrchestrator = () => {
    onSelectOrchestrator?.(false)
    orchestratorButton.current?.focus()
  }
  return (
    <>
      <WorkflowRunExplanations />
      <WorkflowRunTopbar
        run={run}
        activeView={activeView}
        parallelAvailable={parallelAvailable}
        {...(onViewMode ? { onViewMode } : {})}
      />
      {activeView === 'parallel' && run.parallel && run.parallel.lanes.length > 0 ? (
        <WorkflowRunParallelView parallel={run.parallel} />
      ) : (
        <>
          <Standalone
            run={run}
            selectedNodeId={orchestratorPane ? null : display.nodeId}
            reviewerButton={reviewerButton}
            orchestratorButton={orchestratorButton}
            orchestratorSelected={orchestratorPane !== null}
            {...(onSelectNode ? { onSelectNode } : {})}
            {...(onSelectOrchestrator ? { onSelectOrchestrator } : {})}
          />
          <div className="hd-split hw-run-split">
            <WorkflowRunCanvas run={run} selectedNodeId={display.nodeId} />
            {orchestratorPane ? (
              <WorkflowRunOrchestratorPane
                view={orchestratorPane}
                onClose={closeOrchestrator}
                {...(onOpenNeedsYou ? { onOpenNeedsYou } : {})}
              />
            ) : display.onDemand ? (
              <WorkflowRunOnDemandPane detail={display.onDemand} onClose={closeInspector} />
            ) : (
              <WorkflowRunDetail detail={run.detail} />
            )}
          </div>
        </>
      )}
    </>
  )
}

function Standalone({
  run,
  selectedNodeId,
  reviewerButton,
  orchestratorButton,
  orchestratorSelected,
  onSelectNode,
  onSelectOrchestrator,
}: {
  readonly run: WorkflowRunObservation
  readonly selectedNodeId: WorkflowNodeId | null
  readonly reviewerButton: RefObject<HTMLButtonElement | null>
  readonly orchestratorButton: RefObject<HTMLButtonElement | null>
  readonly orchestratorSelected: boolean
  readonly onSelectNode?: (id: WorkflowNodeId | null) => void
  readonly onSelectOrchestrator?: (selected: boolean) => void
}) {
  const nodes = run.nodes.filter((node) => node.placement === 'standalone')
  return (
    <div className="hd-standalone hw-run-standalone" style={{ flex: 'none' }}>
      <span className="hd-standalone__label">
        <strong>Standalone</strong>
        Outside the workflow path
      </span>
      <div className="hd-standalone__nodes hd-thin-scroll">
        <WorkflowRunOrchestratorCard
          run={run}
          buttonRef={orchestratorButton}
          selected={orchestratorSelected}
          {...(onSelectOrchestrator ? { onSelect: onSelectOrchestrator } : {})}
        />
        {nodes.map((node) => {
          const selectable = workflowRunOnDemandFor(run, node.id) !== null
          return (
            <StandaloneNode
              key={node.id}
              node={node}
              selectable={selectable}
              selected={node.id === selectedNodeId}
              buttonRef={selectable ? reviewerButton : null}
              {...(onSelectNode ? { onSelectNode } : {})}
            />
          )
        })}
      </div>
    </div>
  )
}

function StandaloneNode({
  node,
  selectable,
  selected,
  buttonRef,
  onSelectNode,
}: {
  readonly node: WorkflowRunNode
  readonly selectable: boolean
  readonly selected: boolean
  readonly buttonRef: RefObject<HTMLButtonElement | null> | null
  readonly onSelectNode?: (id: WorkflowNodeId | null) => void
}) {
  const pressed = selectable && selected
  return (
    <button
      ref={buttonRef}
      type="button"
      className={`hd-node hd-node--ondemand${node.status === 'idle' ? ' hd-node--idle' : ''}${pressed ? ' is-selected' : ''}`}
      aria-label={standaloneName(node, pressed)}
      aria-pressed={selectable ? pressed : undefined}
      disabled={!selectable}
      aria-disabled={selectable ? undefined : 'true'}
      aria-describedby={selectable ? undefined : RUN_UNAVAILABLE_ID}
      onClick={(event) => {
        if (!selectable) return
        if (selected) {
          onSelectNode?.(null)
          event.currentTarget.focus()
          return
        }
        onSelectNode?.(node.id)
      }}
    >
      <div className="hd-node__kind">
        <Icon name="zap" size="sm" />
        {node.kindLabel}
      </div>
      <div className="hd-node__head">
        <span>{node.title}</span>
      </div>
      <div className="hd-node__meta">
        {node.status === 'done' ? (
          <span className="hd-glyph hd-glyph--done" aria-label="Done">
            <Icon name="check" size="sm" />
          </span>
        ) : null}
        {node.meta}
      </div>
    </button>
  )
}

function standaloneName(node: WorkflowRunNode, selected: boolean): string {
  const status = node.status === 'idle' ? 'not called' : 'done'
  return `${node.title}, on demand node, ${status}, ${selected ? 'selected' : 'not selected'}`
}
