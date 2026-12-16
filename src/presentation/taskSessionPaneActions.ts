import type { EventsFactsRevealId } from './taskTopbarChips'
import { closedChangesPaneState, type PaneMemory } from './taskSessionPane'
import {
  openedPaneState,
  revealEventsFactsState,
} from './taskSessionPaneOpen'
import type { TaskScreenState } from './taskState'

export type PaneActionsHost = {
  readonly closed: boolean
  readonly state: TaskScreenState
  readonly panes: {
    stopChanges(): void
    stopEvents(): void
    stopArtifacts(): void
    beginChanges(): void
    beginEvents(): void
    hasEventsObservation(): boolean
  }
  readonly paneMemory: PaneMemory
  publish(next: TaskScreenState): void
}

export function runSetChangesPaneOpen(
  host: PaneActionsHost,
  open: boolean,
): void {
  if (host.closed || open === host.state.changesPaneOpen) return
  if (!open) {
    host.panes.stopChanges()
    host.panes.stopEvents()
    host.panes.stopArtifacts()
    host.publish(closedChangesPaneState(host.state))
    host.paneMemory.remember(host.state)
    return
  }
  const opened = openedPaneState(host.state)
  host.publish(opened.next)
  host.paneMemory.remember(host.state)
  if (opened.observeChanges) host.panes.beginChanges()
  if (opened.observeEvents) host.panes.beginEvents()
}

export function runRevealEventsFacts(
  host: PaneActionsHost,
  group: EventsFactsRevealId,
  options?: { readonly moveFocus?: boolean },
): void {
  if (host.closed) return
  const opened = revealEventsFactsState(host.state, group, options)
  host.publish(opened.next)
  host.paneMemory.remember(host.state)
  const beginEvents =
    opened.beginEventsOnly ||
    opened.observeEvents ||
    !host.panes.hasEventsObservation()
  if (opened.observeChanges) host.panes.beginChanges()
  if (beginEvents) host.panes.beginEvents()
}
