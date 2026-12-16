import type { HarnessesDialog } from '../presentation/harnessesState'
import { harnessDialogCopy } from './settingsHarnessDialogCopy'
import { useModalFocusTrap } from './useModalFocusTrap'

export const HARNESS_DIALOG_CONFIRM_UNAVAILABLE_ID =
  'settings-harness-dialog-confirm-unavailable'
export const HARNESS_DIALOG_CONFIRM_UNAVAILABLE =
  'Unavailable. Harflow web does not edit harness configurations.'

type Props = {
  readonly dialog: HarnessesDialog
  readonly onClose: () => void
}

/**
 * Harness confirmation over Settings. App-level scrim; caller makes sidebar
 * and main inert. Focus starts on Cancel; Escape closes; confirm stays
 * unavailable because nothing here edits a harness configuration.
 */
export function SettingsHarnessDialog({ dialog, onClose }: Props) {
  const { dialogRef, dismissRef } = useModalFocusTrap(onClose)
  const copy = harnessDialogCopy(dialog)
  const titleId = 'settings-harness-dialog-title'
  const textId = 'settings-harness-dialog-text'
  return (
    <div className="hd-scrim hd-m05-scrim">
      <div
        ref={dialogRef}
        className="hd-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={textId}
      >
        <h2 className="hd-dialog__title" id={titleId}>
          {copy.title}
        </h2>
        <p className="hd-dialog__text" id={textId}>
          {copy.text}
        </p>
        <p id={HARNESS_DIALOG_CONFIRM_UNAVAILABLE_ID} className="hd-sr">
          {HARNESS_DIALOG_CONFIRM_UNAVAILABLE}
        </p>
        <div className="hd-dialog__actions">
          <button
            ref={dismissRef}
            type="button"
            className="hd-btn hd-btn--ghost"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="button"
            className="hd-btn hd-btn--secondary"
            disabled
            aria-disabled="true"
            aria-describedby={HARNESS_DIALOG_CONFIRM_UNAVAILABLE_ID}
            title={HARNESS_DIALOG_CONFIRM_UNAVAILABLE}
          >
            {copy.confirm}
          </button>
        </div>
      </div>
    </div>
  )
}
