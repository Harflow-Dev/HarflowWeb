import type { RefObject } from 'react'
import type { WorkflowNodeId, WorkflowRunNode, WorkflowRunObservation } from '../model'
import { workflowRunOnDemandFor } from '../presentation'
import { Icon } from './Icon'
import { WorkflowRunOrchestratorCard } from './WorkflowRunOrchestratorCard'
import { RUN_UNAVAILABLE_ID } from './workflowRunUnavailable'

/** The run graph's Standalone strip: the orchestrator card and on-demand nodes. */
export function Standalone({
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
  const selectableIds = nodes
    .filter((node) => workflowRunOnDemandFor(run, node.id) !== null)
    .map((node) => node.id)
  // Closing a node pane returns focus to that node: the ref goes to the
  // selected selectable node, else to the first one.
  const focusTarget =
    selectedNodeId !== null && selectableIds.includes(selectedNodeId)
      ? selectedNodeId
      : (selectableIds[0] ?? null)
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
          const selectable = selectableIds.includes(node.id)
          return (
            <StandaloneNode
              key={node.id}
              node={node}
              selectable={selectable}
              selected={node.id === selectedNodeId}
              buttonRef={node.id === focusTarget ? reviewerButton : null}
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
