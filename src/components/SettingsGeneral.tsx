import type {
  Appearance,
  NotificationPermissionFact,
  RuntimeFact,
  SettingsGeneralLoad,
  TaskStoreLoad,
} from '../model'
import {
  SettingsRuntimeSection,
  SettingsStoreSection,
} from './SettingsGeneralFacts'
import type { SettingsRuntimeRowGateAction } from './SettingsRuntimeRow'
import { SkelBlock, SkelStatus } from './skeletonPrimitives'
import { ThemeToggle } from './ThemeToggle'
import { NOTIFICATION_PERMISSION_COPY } from './settingsNotificationCopy'

type Props = {
  readonly load: SettingsGeneralLoad
  readonly taskStore: TaskStoreLoad
  readonly inspectInFlight: boolean
  readonly onInspectTaskStore: () => void
  readonly appearance: Appearance
  readonly onAppearance: (appearance: Appearance) => void
  readonly onUnavailable: (label: string) => void
  /** Over a runtime gate: the gate's action for the runtime row button. */
  readonly runtimeGateAction?: SettingsRuntimeRowGateAction | null
  /** Over the listing gate: the store is not read, so its row waits. */
  readonly storeWaiting?: boolean
}

/**
 * Approved settings/general. Loading keeps every section, gap, and divider of
 * the loaded page; only the observed values become placeholders. Appearance
 * is the same element in every state, so the theme control is never remounted.
 * Store row comes from TaskStoreSession even when General is unavailable.
 */
export function SettingsGeneral({
  load,
  taskStore,
  inspectInFlight,
  onInspectTaskStore,
  appearance,
  onAppearance,
  onUnavailable,
  runtimeGateAction = null,
  storeWaiting = false,
}: Props) {
  const loading = load.kind === 'loading'
  const observation = load.kind === 'ready' ? load.observation : null
  const storeLoading = taskStore.kind === 'loading'
  const storeFact = taskStore.kind === 'ready' ? taskStore.fact : null
  return (
    <>
      {loading ? <SkelStatus>Loading settings…</SkelStatus> : null}
      <AppearanceSection appearance={appearance} onAppearance={onAppearance} />
      <BehaviourSection
        loading={loading}
        notifications={observation?.notifications ?? null}
      />
      {load.kind === 'unavailable' ? (
        <p
          className="caption hd-faint"
          role="status"
          style={{ margin: 'var(--space-6) 0 0' }}
        >
          {load.message}
        </p>
      ) : (
        <SettingsRuntimeSection
          loading={loading}
          runtime={observation?.runtime ?? null}
          onUnavailable={onUnavailable}
          gateAction={runtimeGateAction}
        />
      )}
      <SettingsStoreSection
        loading={storeLoading || loading}
        runtime={runtimeForStoreRow(load, observation?.runtime ?? null)}
        taskStore={storeFact}
        inspectInFlight={inspectInFlight}
        onInspect={onInspectTaskStore}
        storeWaiting={storeWaiting}
      />
    </>
  )
}

function runtimeForStoreRow(
  load: SettingsGeneralLoad,
  runtime: RuntimeFact | null,
): RuntimeFact | null {
  if (load.kind === 'unavailable') {
    // Rule 11: store row still shows; treat runtime as unknown for row rules.
    return { kind: 'unknown' }
  }
  return runtime
}

function AppearanceSection({
  appearance,
  onAppearance,
}: {
  readonly appearance: Appearance
  readonly onAppearance: (appearance: Appearance) => void
}) {
  return (
    <section
      aria-label="Appearance"
      style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}
    >
      <h2 className="label hd-faint" style={{ margin: 0, fontWeight: 500 }}>
        Appearance
      </h2>
      <div className="hd-form-row" style={{ minHeight: 40 }}>
        <div className="hd-form-row__label">
          Theme
          <span className="hd-form-row__hint">Also in the sidebar footer.</span>
        </div>
        <ThemeToggle
          appearance={appearance}
          onChange={onAppearance}
          labeled
        />
      </div>
    </section>
  )
}

const BEHAVIOUR: readonly { label: string; checked: boolean }[] = [
  { label: 'Open the window when a task starts', checked: false },
  { label: 'Notify when a task finishes', checked: true },
  { label: 'Notify when a request needs you', checked: true },
]

const BEHAVIOUR_EXPLANATION_ID = 'settings-behaviour-specimen'
const BEHAVIOUR_EXPLANATION =
  'Mock specimen values. These are not saved preferences or active notification settings.'

const NOTIFICATION_ACTION_ID = 'settings-notifications-action-unavailable'
const NOTIFICATION_ACTION_EXPLANATION =
  'Unavailable. Harflow web does not open your system settings.'

function BehaviourSection({
  loading,
  notifications,
}: {
  readonly loading: boolean
  readonly notifications: NotificationPermissionFact | null
}) {
  return (
    <section
      aria-label="Behaviour"
      aria-busy={loading ? true : undefined}
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-3)',
        marginTop: 'var(--space-6)',
      }}
    >
      <h2 className="label hd-faint" style={{ margin: 0, fontWeight: 500 }}>
        Behaviour
      </h2>
      <p id={BEHAVIOUR_EXPLANATION_ID} className="hd-sr">
        {BEHAVIOUR_EXPLANATION}
      </p>
      {BEHAVIOUR.map((row, index) => (
        <div key={row.label}>
          {index > 0 ? <FormRule /> : null}
          <div className="hd-form-row" style={{ minHeight: 40 }}>
            <div className="hd-form-row__label">{row.label}</div>
            {loading ? (
              <SkelBlock width={32} height={18} shape="pill" />
            ) : (
              <button
                type="button"
                className="hd-switch"
                role="switch"
                aria-checked={row.checked}
                aria-label={row.label}
                aria-disabled="true"
                aria-describedby={BEHAVIOUR_EXPLANATION_ID}
                disabled
              />
            )}
          </div>
        </div>
      ))}
      {!loading && notifications !== null ? (
        <NotificationPermissionRow fact={notifications} />
      ) : null}
    </section>
  )
}

function NotificationPermissionRow({
  fact,
}: {
  readonly fact: NotificationPermissionFact
}) {
  return (
    <div>
      <FormRule />
      <div className="hd-form-row" style={{ minHeight: 40 }}>
        <div className="hd-form-row__label">
          Notifications
          <span className="hd-form-row__hint">
            {NOTIFICATION_PERMISSION_COPY[fact.kind]}
          </span>
        </div>
        {fact.kind === 'denied' ? (
          <>
            <span id={NOTIFICATION_ACTION_ID} className="hd-sr">
              {NOTIFICATION_ACTION_EXPLANATION}
            </span>
            <button
              type="button"
              className="hd-btn hd-btn--secondary"
              disabled
              aria-disabled="true"
              aria-describedby={NOTIFICATION_ACTION_ID}
              style={{ opacity: 0.45, cursor: 'default' }}
            >
              Open system settings
            </button>
          </>
        ) : null}
      </div>
    </div>
  )
}

function FormRule() {
  return (
    <hr
      style={{
        border: 0,
        borderTop: '1px solid var(--border)',
        margin: '0 0 var(--space-3)',
      }}
    />
  )
}
