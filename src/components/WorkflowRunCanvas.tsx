import type {
  WorkflowNodeId,
  WorkflowRunNode,
  WorkflowRunNodeStatus,
  WorkflowRunObservation,
} from '../model'
import { workflowRunScene } from '../presentation'
import { Icon } from './Icon'
import { RUN_ZOOM_UNAVAILABLE_ID, WORKFLOW_RUN_ZOOM_EXPLANATION } from './workflowRunUnavailable'

const SCALE = 0.7

/**
 * The run's step as a toggle (Design graph-no-selection): pressing it while
 * selected deselects it and shows the run pane; pressing it again selects it.
 */
export type WorkflowRunStepToggle = {
  readonly nodeId: WorkflowNodeId
  /** True while the step's own pane shows. */
  readonly pressed: boolean
  readonly onToggle: (selected: boolean) => void
}

type Props = {
  readonly run: WorkflowRunObservation
  /** Null: no step is selected. */
  readonly selectedNodeId: WorkflowNodeId | null
  readonly stepToggle?: WorkflowRunStepToggle | null
}

/** Read-only run graph. Scale stays at the specimen 70%; overflow scrolls. */
export function WorkflowRunCanvas({ run, selectedNodeId, stepToggle = null }: Props) {
  const scene = workflowRunScene(run)
  const markerId = `run-edge-${run.runId}`
  const active = new Set(run.edges.filter((edge) => edge.active).map((edge) => edge.id))
  const drawn = scene.routes.filter((route): route is Extract<typeof route, { d: string }> => 'd' in route)
  const resting = drawn.filter((route) => !active.has(route.id))
  const live = drawn.filter((route) => active.has(route.id))
  return (
    <div className="hd-canvas">
      <div
        className="hd-canvas__port hd-thin-scroll"
        role="region"
        aria-label="Workflow graph"
        tabIndex={0}
        style={{ scrollbarGutter: 'auto' }}
      >
        <div
          aria-hidden={stepToggle ? undefined : 'true'}
          style={{ width: scene.width * SCALE, height: scene.height * SCALE }}
        >
          <div
            style={{
              width: scene.width,
              height: scene.height,
              transform: `scale(${SCALE})`,
              transformOrigin: '0 0',
            }}
          >
            <EdgeLayer
              className="hd-edge"
              markerId={markerId}
              width={scene.width}
              height={scene.height}
              routes={resting}
            />
            <EdgeLayer
              className="hd-edge hd-edge--active"
              markerId={markerId}
              width={scene.width}
              height={scene.height}
              routes={live}
              defineMarker
            />
            {run.nodes
              .filter((node) => node.placement === 'path')
              .map((node) => (
                <PathNode
                  key={node.id}
                  node={node}
                  selected={node.id === selectedNodeId}
                  toggle={stepToggle?.nodeId === node.id ? stepToggle : null}
                  hiddenFromAssistiveTech={stepToggle !== null}
                />
              ))}
          </div>
        </div>
      </div>
      <Zoom />
      <NodeList run={run} selectedNodeId={selectedNodeId} />
    </div>
  )
}

function Zoom() {
  return (
    <div
      className="hd-zoom"
      role="group"
      aria-label="Zoom"
      style={{ position: 'absolute', right: 'var(--space-4)', bottom: 'var(--space-4)' }}
    >
      <p id={RUN_ZOOM_UNAVAILABLE_ID} className="hd-sr">
        {WORKFLOW_RUN_ZOOM_EXPLANATION}
      </p>
      <button
        type="button"
        className="hd-btn hd-btn--ghost hd-btn--sm"
        aria-label="Zoom out"
        disabled
        aria-disabled="true"
        aria-describedby={RUN_ZOOM_UNAVAILABLE_ID}
      >
        −
      </button>
      <span style={{ padding: '0 6px' }}>70%</span>
      <button
        type="button"
        className="hd-btn hd-btn--ghost hd-btn--sm"
        aria-label="Zoom in"
        disabled
        aria-disabled="true"
        aria-describedby={RUN_ZOOM_UNAVAILABLE_ID}
      >
        +
      </button>
    </div>
  )
}

function NodeList({
  run,
  selectedNodeId,
}: {
  readonly run: WorkflowRunObservation
  readonly selectedNodeId: WorkflowNodeId | null
}) {
  return (
    <ul className="hd-sr" aria-label={run.graphLabel}>
      {run.nodes.map((node) => {
        const selected = node.id === selectedNodeId
        return (
          <li key={node.id} aria-current={selected ? 'true' : undefined}>
            {`${node.title}, ${statusName(node.status)}, ${selected ? 'selected' : 'not selected'}`}
          </li>
        )
      })}
    </ul>
  )
}

function statusName(status: WorkflowRunNodeStatus): string {
  if (status === 'done') return 'Done'
  if (status === 'needs-you') return 'Needs you'
  if (status === 'pending') return 'Pending'
  return 'Not called'
}

function EdgeLayer({
  className,
  markerId,
  width,
  height,
  routes,
  defineMarker = false,
}: {
  readonly className: string
  readonly markerId: string
  readonly width: number
  readonly height: number
  readonly routes: readonly { id: string; d: string; loop: boolean }[]
  readonly defineMarker?: boolean
}) {
  return (
    <svg className={className} style={{ left: 0, top: 0 }} width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
      {defineMarker ? (
        <defs>
          <marker id={markerId} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="10" markerHeight="10" markerUnits="userSpaceOnUse" orient="auto">
            <path className="hd-edge__chevron" d="M2 1 L9 5 L2 9" />
          </marker>
        </defs>
      ) : null}
      {routes.map((route) => (
        <path key={route.id} d={route.d} markerEnd={`url(#${markerId})`} />
      ))}
    </svg>
  )
}

function PathNode({
  node,
  selected,
  toggle,
  hiddenFromAssistiveTech,
}: {
  readonly node: WorkflowRunNode
  readonly selected: boolean
  readonly toggle: WorkflowRunStepToggle | null
  /** The node layer is exposed for the step toggle; plain nodes stay hidden. */
  readonly hiddenFromAssistiveTech: boolean
}) {
  if (!node.frame) return null
  const tone =
    node.status === 'done' ? ' hd-node--done' : node.status === 'needs-you' ? ' hd-node--waiting' : ''
  const className = `hd-node${tone}${selected ? ' is-selected' : ''}`
  const style = {
    left: node.frame.x,
    top: node.frame.y,
    minWidth: 0,
    width: node.frame.width,
    height: node.frame.height,
  }
  const body = (
    <>
      <div className="hd-node__head" style={{ whiteSpace: 'nowrap' }}>
        <NodeMark node={node} />
        <span>{node.title}</span>
      </div>
      <div className="hd-node__kind">{node.kindLabel}</div>
      <div className="hd-node__meta">{node.meta}</div>
    </>
  )
  if (toggle) {
    return (
      <button
        type="button"
        className={`${className} hw-run-step-toggle`}
        style={style}
        aria-pressed={toggle.pressed}
        aria-label={`${node.title}, ${statusName(node.status)}`}
        onClick={() => toggle.onToggle(!toggle.pressed)}
      >
        {body}
      </button>
    )
  }
  return (
    <div className={className} style={style} aria-hidden={hiddenFromAssistiveTech ? 'true' : undefined}>
      {body}
    </div>
  )
}

function NodeMark({ node }: { readonly node: WorkflowRunNode }) {
  if (node.status === 'done') {
    return (
      <span className="hd-glyph hd-glyph--done" aria-label="Done">
        <Icon name="check" size="sm" />
      </span>
    )
  }
  if (node.status === 'needs-you') {
    return (
      <span className="hd-glyph hd-glyph--attention" aria-label="Needs you">
        <Icon name="hand" size="sm" />
      </span>
    )
  }
  return <span className="hd-glyph hd-glyph--queued" aria-label="Pending" />
}
