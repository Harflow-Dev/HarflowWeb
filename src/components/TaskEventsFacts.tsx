import type { TaskObservation } from '../model'
import {
  eventsFactsGroups,
  type EventsFactsGroupView,
} from '../presentation/taskEventsFacts'
import { EVENTS_REPORTED_RESULT_HEADING } from '../presentation/taskEventsCopy'
import type { ReportedResultSegment } from '../presentation/taskEventsReported'
import { Icon } from './Icon'

type Props = {
  readonly observation: TaskObservation
  readonly reveal?: 'enforcement' | 'notices' | 'continuity' | 'reported' | null
  /** Changes on every chip reveal so a collapsed group opens again. */
  readonly revealSeq?: number
  /** Kept for call-site compatibility; focus is owned by useTaskPaneOverlay. */
  readonly revealMovesFocus?: boolean
}

/** Collapsed facts groups at the top of the M05 Events tab. */
export function TaskEventsFacts({
  observation,
  reveal = null,
  revealSeq = 0,
}: Props) {
  return (
    <>
      {eventsFactsGroups(observation).map((group) => (
        <FactsGroup
          key={reveal === group.id ? `${group.id}#${revealSeq}` : group.id}
          group={group}
          reveal={reveal === group.id}
        />
      ))}
    </>
  )
}

function FactsGroup({
  group,
  reveal,
}: {
  readonly group: EventsFactsGroupView
  readonly reveal: boolean
}) {
  // Reported starts open whenever shown (Design m05-proposal eventsProposal).
  const open = group.id === 'reported' || reveal
  return (
    <details
      className="hd-m05-facts"
      data-group={group.id}
      open={open || undefined}
    >
      <summary tabIndex={0} {...(reveal ? { 'data-m05-focus': '' } : {})}>
        <Icon name="chevron-right" size="sm" />
        <span>{group.title}</span>
        {group.id === 'notices' && group.count !== null ? (
          <span className="hd-tab__count">{group.count}</span>
        ) : null}
      </summary>
      <div className="hd-m05-facts__body">
        <FactsGroupBody group={group} />
      </div>
    </details>
  )
}

function FactsGroupBody({ group }: { readonly group: EventsFactsGroupView }) {
  if (group.id === 'notices') {
    if (group.emptyCaption !== null) {
      return <p className="hd-m05-caption">{group.emptyCaption}</p>
    }
    return (
      <ul className="hd-m05-list">
        {group.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    )
  }
  if (group.id === 'continuity') {
    return (
      <>
        {group.paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
        <p className="hd-m05-caption">{group.caption}</p>
      </>
    )
  }
  if (group.id === 'reported') {
    return <ReportedBody group={group} />
  }
  return (
    <>
      <dl>
        {group.pairs.map((pair) => (
          <FactPair key={pair.term} term={pair.term} value={pair.value} />
        ))}
      </dl>
      {group.caption ? (
        <p className="hd-m05-caption">{group.caption}</p>
      ) : null}
    </>
  )
}

function ReportedBody({
  group,
}: {
  readonly group: Extract<EventsFactsGroupView, { id: 'reported' }>
}) {
  return (
    <>
      {group.resultSegments ? (
        <>
          <h3 className="hd-m05-h">{EVENTS_REPORTED_RESULT_HEADING}</h3>
          {group.resultSegments.map((segment, index) => (
            <ReportedSegment key={index} segment={segment} />
          ))}
        </>
      ) : null}
      <p className="hd-m05-caption">{group.caption}</p>
      {group.tiles.length > 0 ? (
        <div className="hd-m05-usage">
          {group.tiles.map((tile) => (
            <div key={tile.label} className="hd-stat">
              <span className="hd-stat__label">{tile.label}</span>
              <span className="hd-stat__value">{tile.value}</span>
            </div>
          ))}
        </div>
      ) : null}
    </>
  )
}

function ReportedSegment({
  segment,
}: {
  readonly segment: ReportedResultSegment
}) {
  if (segment.kind === 'list') {
    return (
      <ul className="hd-m05-list">
        {segment.items.map((item, index) => (
          <li key={index}>{item}</li>
        ))}
      </ul>
    )
  }
  return <p>{segment.text}</p>
}

function FactPair({
  term,
  value,
}: {
  readonly term: string
  readonly value: string
}) {
  return (
    <>
      <dt>{term}</dt>
      <dd>{value}</dd>
    </>
  )
}
