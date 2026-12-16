import type { EngineRefusalFact } from '../model'
import { SettingsRefusalCode } from './SettingsRefusalCode'

/**
 * Design wording for settings/harnesses-empty (HarflowDesign e2bfeba), with
 * "on this Mac" reworded for web at the owner's request (2026-12-16).
 */
export const HARNESSES_EMPTY = 'No harnesses found on the computer running Harflow.'
export const HARNESSES_EMPTY_HINT = 'Install a supported harness, then refresh.'

/** Design settings/harnesses-empty: the list gives way to a note. */
export function HarnessesEmpty() {
  return (
    <div className="hd-hs-block">
      <p className="hd-hs-sentence" role="status">
        {HARNESSES_EMPTY}
      </p>
      <p className="hd-hs-message">{HARNESSES_EMPTY_HINT}</p>
    </div>
  )
}

/**
 * Design settings/harnesses-setup-refused: the refusal, its code on a detail
 * line and Retry, with no rows and no server line. Retry stays unavailable.
 */
export function SetupRefused({
  refusal,
  unavailableId,
}: {
  readonly refusal: EngineRefusalFact
  readonly unavailableId: string
}) {
  return (
    <div className="hd-hs-block">
      <p className="hd-hs-error" role="alert">
        {refusal.message}
      </p>
      <SettingsRefusalCode code={refusal.code} />
      <div>
        <button
          type="button"
          className="hd-btn hd-btn--secondary"
          aria-label="Retry harness setup"
          aria-disabled="true"
          aria-describedby={unavailableId}
          disabled
          style={{ opacity: 0.45, cursor: 'default' }}
        >
          Retry
        </button>
      </div>
    </div>
  )
}
