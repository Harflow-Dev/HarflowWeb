import type { WorkflowEditorDefinition, WorkflowEditorNode, WorkflowNodeId } from '../model'
import { Icon } from './Icon'
import { WORKFLOW_EDITOR_HELP_ID } from './WorkflowEditorFields'

/**
 * Standalone strip: the locked orchestrator and on-demand nodes, outside the
 * workflow path. A Generate run shows only the locked orchestrator, once its
 * draft exists, and no add button.
 */
export function WorkflowEditorStandalone({
  definition,
  selectedId,
  onSelect,
  interactive = true,
  onDemand = true,
}: {
  readonly definition: WorkflowEditorDefinition | null
  readonly selectedId: WorkflowNodeId | null
  readonly onSelect: (id: WorkflowNodeId) => void
  /** False draws the nodes as plain cards (Edit with agent). */
  readonly interactive?: boolean
  /** False keeps only locked nodes and hides Add on-demand node (Generate). */
  readonly onDemand?: boolean
}) {
  const nodes = (definition?.nodes ?? []).filter(
    (node) => node.placement === 'standalone' && (onDemand || node.locked),
  )
  return (
    <div className="hd-standalone">
      <span className="hd-standalone__label">
        <strong>Standalone</strong>
        Outside the workflow path
      </span>
      <div className="hd-standalone__nodes">
        {nodes.map((node) => (
          <StandaloneNode
            key={node.id}
            node={node}
            selected={interactive && node.id === selectedId}
            interactive={interactive}
            onSelect={onSelect}
          />
        ))}
      </div>
      {onDemand ? (
        <button
          type="button"
          className="hd-btn hd-btn--icon hd-btn--sm"
          aria-label="Add on-demand node"
          disabled
          aria-disabled="true"
          aria-describedby={WORKFLOW_EDITOR_HELP_ID}
        >
          <Icon name="plus" size="sm" />
        </button>
      ) : null}
    </div>
  )
}

function StandaloneNode({
  node,
  selected,
  interactive,
  onSelect,
}: {
  readonly node: WorkflowEditorNode
  readonly selected: boolean
  readonly interactive: boolean
  readonly onSelect: (id: WorkflowNodeId) => void
}) {
  const tone = node.visual === 'orchestrator' ? ' hd-node--orchestrator' : ' hd-node--ondemand'
  const className = `hd-node${tone}${selected ? ' is-selected' : ''}`
  const body = (
    <>
      <div className="hd-node__kind">
        {node.icon ? <Icon name={node.icon} size="sm" /> : null}
        {node.kindLabel}
      </div>
      <div className="hd-node__head">
        <span>{node.title}</span>
      </div>
      {node.meta ? (
        <div className="hd-node__meta">
          <Icon name="harness" size="sm" />
          {node.meta}
        </div>
      ) : null}
    </>
  )
  if (!interactive) {
    return (
      <div className={className} style={{ position: 'relative' }}>
        {body}
      </div>
    )
  }
  return (
    <button
      type="button"
      className={className}
      style={{ position: 'relative' }}
      aria-pressed={selected}
      aria-label={node.locked ? `${node.title}, locked` : `${node.title}, on demand node`}
      onClick={() => onSelect(node.id)}
    >
      {body}
    </button>
  )
}
