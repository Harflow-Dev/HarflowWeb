import type { WorkflowBuilderProposal, WorkflowEditorDefinition } from '../model'

/** Captions under the first added node (its condition, removed connections). */
export function WorkflowProposalNotes({
  definition,
  proposal,
}: {
  readonly definition: WorkflowEditorDefinition
  readonly proposal: WorkflowBuilderProposal
}) {
  const first = proposal.addedNodeIds[0]
  const frame = definition.nodes.find((node) => node.id === first)?.frame
  if (!frame || proposal.notes.length === 0) return null
  return (
    <div
      className="hw-proposal-notes caption hd-faint"
      style={{ left: frame.x - 16, top: frame.y + frame.height + 8, width: frame.width + 32 }}
    >
      {proposal.notes.map((note) => (
        <span key={note}>{note}</span>
      ))}
    </div>
  )
}
