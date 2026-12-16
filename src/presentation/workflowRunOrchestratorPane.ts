import { RUN_LOCK_COPY } from './workflowRunMessageLocks'
import type {
  WorkflowOrchestratorConversation,
  WorkflowOrchestratorEpisode,
  WorkflowRunObservation,
} from '../model'

/**
 * Orchestrator conversation pane (HarflowDesign states-run-actions.js,
 * approved 2026-11-15, Dismiss amendment 2026-11-20; held states in
 * states-run-questions.js, approved 2026-11-20; waiting redraw in
 * states-orchestrator-attention.js, approved 2026-12-08).
 * All wording below is the drawings' design wording.
 */

export type OrchestratorPaneLead = {
  readonly glyph: 'running' | 'attention' | 'paused' | 'done' | 'cancelled'
  readonly text: string
  /** Caption under the lead (the dismissed run's Resume reason). */
  readonly caption: string | null
}

export type OrchestratorPaneItem =
  | { readonly kind: 'user'; readonly key: string; readonly text: string }
  | { readonly kind: 'agent'; readonly key: string; readonly text: string }
  | { readonly kind: 'answered'; readonly key: string }
  | { readonly kind: 'status'; readonly key: string; readonly running: boolean; readonly text: string }
  | { readonly kind: 'unknown'; readonly key: string; readonly text: string; readonly note: string }
  | {
      readonly kind: 'note'
      readonly key: string
      readonly text: string
      readonly reason: string | null
      readonly dismiss: boolean
    }
  | { readonly kind: 'dismiss'; readonly key: string }

export type OrchestratorPaneComposer = {
  readonly locked: boolean
  readonly placeholder: string
  readonly note: { readonly kind: 'text'; readonly text: string } | { readonly kind: 'open-needs-you' } | null
}

export type OrchestratorPaneView = {
  readonly lead: OrchestratorPaneLead | null
  readonly items: readonly OrchestratorPaneItem[]
  readonly composer: OrchestratorPaneComposer
  /** The unknown-delivery bubble uses the queued message styles. */
  readonly queueHost: boolean
}

const CHOOSING: OrchestratorPaneLead = {
  glyph: 'running',
  text: 'Orchestrator is choosing the next node…',
  caption: null,
}
const WAITING_FOR_YOU: OrchestratorPaneLead = {
  glyph: 'attention',
  text: 'The run is waiting for you.',
  caption: null,
}
const ASK = 'Ask or tell the orchestrator'
const REPLY = 'Reply to the orchestrator'
const NEXT_NEW = 'Your next message starts a new conversation.'
const UNKNOWN_NOTE =
  "Harflow couldn't confirm the orchestrator received this message. It will not be sent again."
const REFUSED = "The orchestrator couldn't carry out that request. Reply to continue."
const STALE = 'The run moved on since this conversation started.'
const EXPIRED =
  'This conversation expired after 30 minutes. The run waits for you until you dismiss it or send a new message.'

function open(placeholder = ASK, note: string | null = null): OrchestratorPaneComposer {
  return { locked: false, placeholder, note: note ? { kind: 'text', text: note } : null }
}
function locked(placeholder: string): OrchestratorPaneComposer {
  return { locked: true, placeholder, note: null }
}

function earlierItems(conversation: WorkflowOrchestratorConversation): OrchestratorPaneItem[] {
  return conversation.earlier.flatMap((exchange): OrchestratorPaneItem[] => [
    { kind: 'user', key: `${exchange.id}-ask`, text: exchange.ask },
    { kind: 'agent', key: `${exchange.id}-answer`, text: exchange.answer },
    { kind: 'answered', key: `${exchange.id}-answered` },
  ])
}

/** The held exchange: the person's message and the orchestrator's reply. */
function heldItems(episode: WorkflowOrchestratorEpisode): OrchestratorPaneItem[] {
  const items: OrchestratorPaneItem[] = [{ kind: 'user', key: `${episode.id}-ask`, text: episode.ask }]
  if (episode.reply) items.push({ kind: 'agent', key: `${episode.id}-reply`, text: episode.reply })
  return items
}

function note(episode: WorkflowOrchestratorEpisode, text: string, reason: string | null = null): OrchestratorPaneItem {
  return { kind: 'note', key: `${episode.id}-note`, text, reason, dismiss: true }
}

function episodeView(
  episode: WorkflowOrchestratorEpisode,
  earlier: OrchestratorPaneItem[],
  run: WorkflowRunObservation,
): OrchestratorPaneView {
  const ask: OrchestratorPaneItem = { kind: 'user', key: `${episode.id}-ask`, text: episode.ask }
  const dismiss: OrchestratorPaneItem = { kind: 'dismiss', key: `${episode.id}-dismiss` }
  switch (episode.state) {
    case 'in_flight':
      return {
        lead: CHOOSING,
        items: [...earlier, ask, { kind: 'status', key: `${episode.id}-waiting`, running: true, text: 'Waiting for the orchestrator to respond' }, dismiss],
        composer: locked('One conversation at a time — wait for the reply'),
        queueHost: false,
      }
    case 'awaiting_caller':
      return {
        lead: null,
        items: [
          ...earlier,
          ...heldItems(episode),
          { kind: 'status', key: `${episode.id}-question`, running: false, text: 'The orchestrator asked a question. Reply to continue.' },
          dismiss,
        ],
        composer: open(REPLY),
        queueHost: false,
      }
    case 'delivery_unknown':
      return {
        lead: CHOOSING,
        items: [...earlier, { kind: 'unknown', key: `${episode.id}-unknown`, text: episode.ask, note: UNKNOWN_NOTE }, dismiss],
        composer: locked('Messages are off until delivery is settled'),
        queueHost: true,
      }
    default:
      return heldEpisodeView(episode, earlier, run)
  }
}

/** Held episodes (record orchestrator-steering-held, approved 2026-11-20). */
function heldEpisodeView(
  episode: WorkflowOrchestratorEpisode,
  earlier: OrchestratorPaneItem[],
  run: WorkflowRunObservation,
): OrchestratorPaneView {
  const ask: OrchestratorPaneItem = { kind: 'user', key: `${episode.id}-ask`, text: episode.ask }
  switch (episode.state) {
    case 'stale':
      return { lead: WAITING_FOR_YOU, items: [...earlier, ...heldItems(episode), note(episode, STALE)], composer: open(ASK, NEXT_NEW), queueHost: false }
    case 'expired':
      return { lead: WAITING_FOR_YOU, items: [...earlier, ...heldItems(episode), note(episode, EXPIRED)], composer: open(ASK, NEXT_NEW), queueHost: false }
    case 'command_refused':
      return {
        lead: WAITING_FOR_YOU,
        items: [...earlier, ask, note(episode, REFUSED, episode.refusalReason ? `Reason: ${episode.refusalReason}` : null)],
        composer: open(REPLY),
        queueHost: false,
      }
    case 'dismiss_pending_settlement':
      return {
        lead: { glyph: 'running', text: 'Dismissing — waiting for running work to settle', caption: null },
        items: [...earlier, ...heldItems(episode)],
        composer: locked('Messages are off while the conversation closes'),
        queueHost: false,
      }
    case 'dismissed':
      return {
        lead: {
          glyph: 'paused',
          text: 'Conversation dismissed',
          caption: run.resumeUnavailableReason ? `Resume is unavailable. ${run.resumeUnavailableReason}` : null,
        },
        items: [...earlier, ...heldItems(episode)],
        composer: open(ASK, 'Sending a message opens a new conversation.'),
        queueHost: false,
      }
    default:
      return { lead: CHOOSING, items: earlier, composer: open(), queueHost: false }
  }
}

/** Pane view for the run's orchestrator, or null when the run has no conversation. */
export function workflowRunOrchestratorPaneView(run: WorkflowRunObservation): OrchestratorPaneView | null {
  const conversation = run.orchestrator.conversation
  if (!conversation) return null
  const earlier = earlierItems(conversation)
  if (run.phase === 'cancelling') {
    return {
      lead: { glyph: 'running', text: 'Cancelling the run…', caption: null },
      items: earlier,
      composer: locked(RUN_LOCK_COPY.cancelling),
      queueHost: false,
    }
  }
  // Design cancelled-orchestrator-locked: the engine refuses steering on a
  // terminal run, and the run status takes the place of the decision line.
  if (run.phase === 'cancelled') {
    return {
      lead: { glyph: 'cancelled', text: 'The run was cancelled.', caption: null },
      items: earlier,
      composer: locked(RUN_LOCK_COPY.cancelled),
      queueHost: false,
    }
  }
  // Approved lock with the drawn copy; the lead line is Web wording in the
  // form of the cancelled one (no completed orchestrator drawing).
  if (run.phase === 'completed') {
    return {
      lead: { glyph: 'done', text: 'The run is complete.', caption: null },
      items: earlier,
      composer: locked(RUN_LOCK_COPY.complete),
      queueHost: false,
    }
  }
  if (conversation.episode) return episodeView(conversation.episode, earlier, run)
  if (conversation.refusal === 'steering_question_pending') {
    return {
      lead: CHOOSING,
      items: earlier,
      composer: { locked: true, placeholder: "Answer the run's open question first.", note: { kind: 'open-needs-you' } },
      queueHost: false,
    }
  }
  return { lead: CHOOSING, items: earlier, composer: open(), queueHost: false }
}
