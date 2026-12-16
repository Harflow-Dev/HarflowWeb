import type {
  HarnessQualificationEntry,
  HarnessQualificationFact,
  HarnessesObservation,
  QualificationCardState,
} from '../model'
import {
  harnessQualificationLabel,
  qualificationActionLabel,
  qualificationCardTitle,
} from '../model'
import { CodeSpans } from './CodeSpans'
import { Icon } from './Icon'

/**
 * Harness qualification section. Without entries it draws one line per
 * harness row (approved settings/harnesses); with entries it draws the
 * qualification cards of HarflowDesign harness-settings.md
 * (settings/qualification-*). Card actions stay unavailable.
 */
export function QualificationSection({
  observation,
  unavailableId,
}: {
  readonly observation: Pick<HarnessesObservation, 'harnesses' | 'qualification'>
  readonly unavailableId: string
}) {
  // Row-derived lines keep the approved page's identity column.
  const fromRows = observation.qualification === null
  const entries: readonly HarnessQualificationEntry[] =
    observation.qualification ??
    observation.harnesses.map((row) => ({
      kind: 'line' as const,
      id: row.id,
      identity: row.label,
      fact: row.qualification,
    }))
  return (
    <section
      aria-label="Harness qualification"
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-3)',
        marginTop: 'var(--space-4)',
      }}
    >
      <h2 className="label hd-faint" style={{ margin: 0, fontWeight: 500 }}>
        Harness qualification
      </h2>
      {entries.map((entry) =>
        entry.kind === 'line' ? (
          <QualificationLine key={entry.id} entry={entry} fromRows={fromRows} />
        ) : (
          <QualificationCard
            key={entry.id}
            entry={entry}
            unavailableId={unavailableId}
          />
        ),
      )}
    </section>
  )
}

function QualificationLine({
  entry,
  fromRows,
}: {
  readonly entry: Extract<HarnessQualificationEntry, { kind: 'line' }>
  readonly fromRows: boolean
}) {
  return (
    <div className="hd-form-row" style={{ minHeight: 28 }}>
      {fromRows ? (
        <span style={{ width: 180, flex: 'none', fontWeight: 500 }}>
          {entry.identity}
        </span>
      ) : (
        <span className="hd-hs-identity">{entry.identity}</span>
      )}
      <QualificationFact fact={entry.fact} />
    </div>
  )
}

function QualificationCard({
  entry,
  unavailableId,
}: {
  readonly entry: Extract<HarnessQualificationEntry, { kind: 'card' }>
  readonly unavailableId: string
}) {
  const title = qualificationCardTitle(entry.state)
  return (
    <div className="hd-hs-card" role="group" aria-label={`${entry.identity}: ${title}`}>
      <div className="hd-form-row" style={{ minHeight: 28 }}>
        <span className="hd-hs-identity">{entry.identity}</span>
        <span className="hd-hs-state">
          <CardGlyph state={entry.state} />
          {title}
        </span>
        {entry.action !== null ? (
          <button
            type="button"
            className="hd-btn hd-btn--secondary"
            aria-label={`${qualificationActionLabel(entry.action)}: ${entry.identity}`}
            aria-disabled="true"
            aria-describedby={unavailableId}
            disabled
            style={{ opacity: 0.45, cursor: 'default' }}
          >
            {qualificationActionLabel(entry.action)}
          </button>
        ) : null}
      </div>
      <p className="hd-hs-message">
        <CodeSpans text={entry.message} />
      </p>
      {entry.features.map((feature) => (
        <div key={feature.id} className="hd-hs-feature">
          <code>{feature.id}</code>
          <span>{feature.result}</span>
          {feature.reason !== null ? (
            <span className="hd-hs-reason">{feature.reason}</span>
          ) : null}
        </div>
      ))}
      {entry.note !== null ? <p className="hd-hs-message">{entry.note}</p> : null}
    </div>
  )
}

/**
 * Canonical glyphs for the card states (harness-settings.md "Qualification
 * and G-HARNESS"): Qualifying and Not checked draw none; the title carries
 * the state, so colour is never the only signal.
 */
function CardGlyph({ state }: { readonly state: QualificationCardState }) {
  switch (state) {
    case 'ready':
      return (
        <span className="hd-glyph hd-glyph--done" aria-hidden="true">
          <Icon name="check" size="sm" />
        </span>
      )
    case 'failed':
    case 'failed-at-runtime':
      return (
        <span className="hd-glyph hd-glyph--failed" aria-hidden="true">
          <Icon name="x" size="sm" />
        </span>
      )
    case 'cancelled':
      return (
        <span className="hd-glyph hd-glyph--cancelled" aria-hidden="true">
          <Icon name="stop" size="sm" />
        </span>
      )
    case 'binary-changed':
    case 'unsupported-runtime':
      return (
        <span className="hd-glyph hd-glyph--attention" aria-hidden="true">
          <Icon name="alert" size="sm" />
        </span>
      )
    case 'not-checked':
    case 'qualifying':
      return null
  }
}

function QualificationFact({
  fact,
}: {
  readonly fact: HarnessQualificationFact
}) {
  return (
    <span className="hd-hs-state">
      <QualificationMark fact={fact} />
      {harnessQualificationLabel(fact)}
    </span>
  )
}

function QualificationMark({
  fact,
}: {
  readonly fact: HarnessQualificationFact
}) {
  if (fact.kind === 'ready') {
    return (
      <span className="hd-glyph hd-glyph--done" aria-hidden="true">
        <Icon name="check" size="sm" />
      </span>
    )
  }
  if (fact.kind === 'not-qualified') {
    return (
      <span className="hd-glyph hd-glyph--cancelled" aria-hidden="true">
        <Icon name="x" size="sm" />
      </span>
    )
  }
  // plain / unknown: no glyph (G-HARNESS no-native line is plain text).
  return null
}
