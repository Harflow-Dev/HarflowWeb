import type {
  HarnessesLoad,
  HarnessesObservation,
  McpServerFact,
} from '../model'
import { Icon, type IconName } from './Icon'
import { HarnessListItem, type HarnessRowChrome } from './SettingsHarnessRow'
import { QualificationSection } from './SettingsHarnessQualification'
import { HarnessesEmpty, SetupRefused } from './SettingsHarnessesNotes'
import {
  SettingsHarnessesLoading,
  SettingsMcpApprovalsLoading,
} from './skeleton'

const UNAVAILABLE_ID = 'settings-harness-actions-unavailable'
export const HARNESS_ACTION_EXPLANATION =
  'Unavailable. This control does not install, register, refresh, remove, configure, or open an external destination.'

type Props = {
  readonly load: HarnessesLoad
  /** Harness whose MCP approvals are expanded (session state). */
  readonly expandedId: string | null
  readonly onExpand: (id: string | null) => void
  /**
   * Settings is open over a runtime gate: the approved Harnesses · Runtime
   * not ready page, whose Open setup returns to the gate. Nothing is read.
   */
  readonly onOpenRuntimeSetup?: (() => void) | null
  /** Session chrome: a failed row action, a typed approval, a refused change. */
  readonly chrome?: HarnessRowChrome
}

const NO_CHROME: HarnessRowChrome = {
  actionFailure: null,
  approvalDraft: null,
  approvalRefusal: null,
}

/** Approved settings/harnesses composition. Mutations stay disabled. */
export function SettingsHarnesses({
  load,
  expandedId,
  onExpand,
  onOpenRuntimeSetup = null,
  chrome = NO_CHROME,
}: Props) {
  if (onOpenRuntimeSetup !== null) {
    return <HarnessesRuntimeNotReady onOpenSetup={onOpenRuntimeSetup} />
  }
  if (load.kind === 'loading') {
    return expandedId !== null ? (
      <SettingsMcpApprovalsLoading />
    ) : (
      <SettingsHarnessesLoading />
    )
  }
  if (load.kind === 'unavailable') {
    return <p role="status">{load.message}</p>
  }
  const observation = load.observation
  const refusal = observation.setupRefusal
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
      <p id={UNAVAILABLE_ID} className="hd-sr">
        {HARNESS_ACTION_EXPLANATION}
      </p>
      <ServerRow
        server={refusal === null ? observation.server : null}
        unavailableId={UNAVAILABLE_ID}
      />
      {refusal !== null ? (
        <SetupRefused refusal={refusal} unavailableId={UNAVAILABLE_ID} />
      ) : (
        <HarnessList
          observation={observation}
          expandedId={expandedId}
          onExpand={onExpand}
          chrome={chrome}
        />
      )}
      <QualificationSection
        observation={observation}
        unavailableId={UNAVAILABLE_ID}
      />
    </div>
  )
}

function HarnessList({
  observation,
  expandedId,
  onExpand,
  chrome,
}: {
  readonly observation: HarnessesObservation
  readonly expandedId: string | null
  readonly onExpand: (id: string | null) => void
  readonly chrome: HarnessRowChrome
}) {
  if (observation.harnesses.length === 0) return <HarnessesEmpty />
  return (
    <ul
      aria-label="Harness registration"
      style={{ listStyle: 'none', margin: 0, padding: 0 }}
    >
      {observation.harnesses.map((row) => (
        <HarnessListItem
          key={row.id}
          row={row}
          expanded={expandedId === row.id}
          unavailableId={UNAVAILABLE_ID}
          onToggle={() => onExpand(expandedId === row.id ? null : row.id)}
          chrome={chrome}
        />
      ))}
    </ul>
  )
}

/**
 * Design `settings/harnesses-runtime-not-ready` (HarflowDesign `be5c743`
 * family, used by `settings/harnesses-over-runtime-gate` at `461e10c`): the
 * harness list gives way to a note with Open setup, Refresh is disabled and
 * the qualification section is hidden. The server label is left out because
 * nothing is read behind the gate.
 */
function HarnessesRuntimeNotReady({
  onOpenSetup,
}: {
  readonly onOpenSetup: () => void
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
      <p id={UNAVAILABLE_ID} className="hd-sr">
        {HARNESS_ACTION_EXPLANATION}
      </p>
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="body" style={{ margin: 0 }}>
            Where Harflow is registered as an MCP server
          </div>
        </div>
        <UnavailableIconButton
          label="Refresh"
          icon="refresh"
          unavailableId={UNAVAILABLE_ID}
        />
      </div>
      <div className="hd-hs-block">
        <p className="hd-hs-sentence" role="status">
          {HARNESSES_RUNTIME_NOT_READY}
        </p>
        <div>
          <button
            type="button"
            className="hd-btn hd-btn--secondary"
            onClick={onOpenSetup}
          >
            Open setup
          </button>
        </div>
      </div>
    </div>
  )
}

export const HARNESSES_RUNTIME_NOT_READY =
  'Finish runtime setup to register Harflow with your harnesses.'

function ServerRow({
  server,
  unavailableId,
}: {
  /** Null when setup was refused: the heading stays, the server line goes. */
  readonly server: McpServerFact | null
  readonly unavailableId: string
}) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        {server === null ? (
          <div className="body" style={{ margin: 0 }}>
            Where Harflow is registered as an MCP server
          </div>
        ) : (
          <ServerCopy server={server} />
        )}
      </div>
      <UnavailableIconButton
        label="Refresh"
        icon="refresh"
        unavailableId={unavailableId}
      />
    </div>
  )
}

function ServerCopy({ server }: { readonly server: McpServerFact }) {
  if (server.kind === 'registered') {
    return (
      <>
        <div className="body" style={{ margin: 0 }}>
          Where Harflow is registered as an MCP server
        </div>
        <div className="caption hd-faint code" style={{ fontFamily: 'var(--font-mono)' }}>
          Server: {server.serverLabel}
        </div>
        <p className="caption hd-faint" style={{ margin: 0 }}>
          Fixture label. Not a path on this computer.
        </p>
      </>
    )
  }
  if (server.kind === 'not-registered') {
    return (
      <div className="body" style={{ margin: 0 }}>
        Harflow is not registered as an MCP server in this fixture.
      </div>
    )
  }
  return (
    <div className="body" style={{ margin: 0 }}>
      MCP server registration is unknown.
    </div>
  )
}

function UnavailableIconButton({
  label,
  icon,
  unavailableId,
}: {
  readonly label: string
  readonly icon: IconName
  readonly unavailableId: string
}) {
  return (
    <button
      type="button"
      className="hd-btn hd-btn--icon"
      aria-label={label}
      aria-disabled="true"
      aria-describedby={unavailableId}
      disabled
      style={{ opacity: 0.45, cursor: 'default' }}
    >
      <Icon name={icon} />
    </button>
  )
}
