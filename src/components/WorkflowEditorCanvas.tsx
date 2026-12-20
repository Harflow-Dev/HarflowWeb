import type { CSSProperties, ReactNode } from 'react'
import type {
  WorkflowBuilderProposal,
  WorkflowEditorDefinition,
  WorkflowEditorNode,
  WorkflowNodeId,
} from '../model'
import { workflowScene } from '../presentation'
import { Icon, type IconName } from './Icon'
import { WORKFLOW_EDITOR_HELP_ID } from './WorkflowEditorFields'
import { WorkflowProposalNotes } from './WorkflowProposalNotes'

const SCALE = 0.65

type Props = {
  readonly definition: WorkflowEditorDefinition
  readonly selectedId: WorkflowNodeId | null
  readonly onSelect: (id: WorkflowNodeId) => void
  /** Region name; "Proposed workflow" for an Edit with agent proposal. */
  readonly label?: string
  /** False draws nodes as plain cards with no selection and no Add node tray. */
  readonly interactive?: boolean
  /** Edit with agent proposal marks: added nodes and connections, removed connections. */
  readonly proposal?: WorkflowBuilderProposal | null
  /** Id of the rendered explanation the disabled controls point at. */
  readonly helpId?: string
}

/** Read-only canvas. The 65% specimen scale stays fixed; overflow scrolls instead of clipping. */
export function WorkflowEditorCanvas(props: Props) {
  const { definition, selectedId, onSelect, label = 'Workflow canvas', interactive = true, proposal = null, helpId = WORKFLOW_EDITOR_HELP_ID } = props
  const scene = workflowScene(definition)
  const markerId = `workflow-edge-${definition.workflowId}${proposal ? '-proposal' : ''}`
  const added = new Set(proposal?.addedEdgeIds ?? [])
  const removed = new Set(proposal?.removedEdgeIds ?? [])
  const plain = scene.routes.filter((route) => !added.has(route.id))
  const active = scene.routes.filter((route) => added.has(route.id))
  return (
    <div className="hd-canvas">
      <div
        className="hd-canvas__port hd-thin-scroll"
        role="region"
        aria-label={label}
        tabIndex={0}
        data-content-width={scene.width}
        data-content-height={scene.height}
      >
        <div style={{ width: scene.width * SCALE, height: scene.height * SCALE }}>
          <div
            style={{
              width: scene.width,
              height: scene.height,
              transform: `scale(${SCALE})`,
              transformOrigin: '0 0',
            }}
          >
            <Edges routes={plain} width={scene.width} height={scene.height} markerId={markerId} removed={removed} />
            {active.length > 0 ? (
              <Edges routes={active} width={scene.width} height={scene.height} markerId={`${markerId}-added`} active />
            ) : null}
            {definition.nodes
              .filter((node) => node.placement === 'path')
              .map((node) => (
                <PathNode
                  key={node.id}
                  node={node}
                  selected={interactive && node.id === selectedId}
                  interactive={interactive}
                  added={proposal?.addedNodeIds.includes(node.id) ?? false}
                  onSelect={onSelect}
                />
              ))}
            {proposal ? <WorkflowProposalNotes definition={definition} proposal={proposal} /> : null}
          </div>
        </div>
      </div>
      <Unavailable routes={scene.routes} />
      {interactive ? <NodeTray helpId={helpId} /> : null}
      <Zoom helpId={helpId} />
    </div>
  )
}

type Route = ReturnType<typeof workflowScene>['routes'][number]

function Edges({
  routes,
  width,
  height,
  markerId,
  removed = new Set<string>(),
  active = false,
}: {
  readonly routes: readonly Route[]
  readonly width: number
  readonly height: number
  readonly markerId: string
  readonly removed?: ReadonlySet<string>
  readonly active?: boolean
}) {
  return (
    <svg
      className={active ? 'hd-edge hd-edge--active' : 'hd-edge'}
      style={{ left: 0, top: 0 }}
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
    >
      <defs>
        <marker
          id={markerId}
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="10"
          markerHeight="10"
          markerUnits="userSpaceOnUse"
          orient="auto"
        >
          <path className="hd-edge__chevron" d="M2 1 L9 5 L2 9" />
        </marker>
      </defs>
      {routes.map((route) =>
        'd' in route ? (
          <path
            key={route.id}
            d={route.d}
            markerEnd={`url(#${markerId})`}
            data-loop={route.loop ? 'true' : 'false'}
            data-change={active ? 'added' : removed.has(route.id) ? 'removed' : undefined}
            style={edgeStyle(route.loop, removed.has(route.id), active)}
          />
        ) : null,
      )}
    </svg>
  )
}

function edgeStyle(loop: boolean, removed: boolean, active: boolean): CSSProperties | undefined {
  if (active) return { strokeDasharray: 'none' }
  if (removed) return { strokeDasharray: '4 4', opacity: 0.7 }
  return loop ? { strokeDasharray: '6 4' } : undefined
}

function Unavailable({ routes }: { readonly routes: ReturnType<typeof workflowScene>['routes'] }) {
  const notes = routes.filter((route) => 'unavailable' in route)
  if (notes.length === 0) return null
  return (
    <div className="hd-sr">
      {notes.map((route) =>
        'unavailable' in route ? (
          <p key={route.id} role="status">
            {route.unavailable}
          </p>
        ) : null,
      )}
    </div>
  )
}

function PathNode({
  node,
  selected,
  interactive,
  added,
  onSelect,
}: {
  readonly node: WorkflowEditorNode
  readonly selected: boolean
  readonly interactive: boolean
  readonly added: boolean
  readonly onSelect: (id: WorkflowNodeId) => void
}) {
  if (!node.frame) return null
  const visual =
    node.visual === 'terminal' ? ' hd-node--terminal' : node.visual === 'boundary' ? ' hd-node--boundary' : ''
  const className = `hd-node${visual}${selected ? ' is-selected' : ''}${node.warning ? ' hd-gap-node--warning' : ''}`
  const style = {
    left: node.frame.x,
    top: node.frame.y,
    minWidth: 0,
    width: node.frame.width,
    height: node.frame.height,
  }
  const body = <NodeBody node={node} added={added} />
  if (!interactive) {
    return (
      <div className={className} style={style} data-change={added ? 'added' : undefined}>
        {body}
      </div>
    )
  }
  return (
    <button
      type="button"
      className={className}
      style={style}
      aria-pressed={selected}
      aria-label={node.locked ? `${node.title}, locked` : node.warning ? `${node.title}, ${node.warning}` : node.title}
      onClick={() => onSelect(node.id)}
    >
      {body}
    </button>
  )
}

function NodeBody({ node, added }: { readonly node: WorkflowEditorNode; readonly added: boolean }): ReactNode {
  return (
    <>
      {node.visual !== 'terminal' ? <div className="hd-node__kind">{node.kindLabel}</div> : null}
      <div className="hd-node__head" style={{ whiteSpace: 'nowrap' }}>
        {node.icon ? <Icon name={node.icon} size="sm" /> : null}
        <span>{node.title}</span>
      </div>
      {node.warning ? (
        <div className="hd-node__meta" style={{ whiteSpace: 'nowrap' }}>
          <Icon name="alert" size="sm" />
          {node.warning}
        </div>
      ) : node.meta ? (
        <div className="hd-node__meta" style={{ whiteSpace: 'nowrap' }}>
          <Icon name="harness" size="sm" />
          {node.meta}
        </div>
      ) : null}
      <Ports node={node} />
      {added ? (
        <span className="hd-badge hd-badge--running hw-proposal-added">
          <Icon name="plus" size="sm" />
          Added
        </span>
      ) : null}
    </>
  )
}

function Ports({ node }: { readonly node: WorkflowEditorNode }) {
  const incoming = node.icon !== 'play' && !node.locked
  const outgoing = node.icon !== 'flag' && !node.locked
  return (
    <>
      {incoming ? <span className="hd-port hd-port--in" /> : null}
      {outgoing ? <span className="hd-port hd-port--out" /> : null}
    </>
  )
}

const TRAY: readonly { label: string; icon: IconName }[] = [
  { label: 'Planning', icon: 'target' },
  { label: 'Implementation', icon: 'pencil' },
  { label: 'Review', icon: 'eye' },
  { label: 'Task', icon: 'task' },
  { label: 'Run workflow', icon: 'workflow' },
  { label: 'Start', icon: 'play' },
  { label: 'Parallel group', icon: 'parallel' },
  { label: 'End', icon: 'flag' },
]

function NodeTray({ helpId }: { readonly helpId: string }) {
  return (
    <div className="hd-tray" role="toolbar" aria-label="Add node" style={{ position: 'absolute', left: 'var(--space-4)', bottom: 'var(--space-4)', flexWrap: 'wrap', maxWidth: 420 }}>
      {TRAY.map((item) => (
        <button key={item.label} type="button" className="hd-chip" disabled aria-disabled="true" aria-describedby={helpId}>
          <Icon name={item.icon} size="sm" />
          {item.label}
        </button>
      ))}
    </div>
  )
}

function Zoom({ helpId }: { readonly helpId: string }) {
  return (
    <div className="hd-zoom" role="group" aria-label="Zoom" style={{ position: 'absolute', right: 'var(--space-4)', bottom: 'var(--space-4)' }}>
      <button type="button" className="hd-btn hd-btn--ghost hd-btn--sm" aria-label="Zoom out" disabled aria-disabled="true" aria-describedby={helpId}>−</button>
      <span style={{ padding: '0 6px' }}>65%</span>
      <button type="button" className="hd-btn hd-btn--ghost hd-btn--sm" aria-label="Zoom in" disabled aria-disabled="true" aria-describedby={helpId}>+</button>
    </div>
  )
}
