import type { RuntimeFact } from '../model'
import type { SettingsGeneralRowView } from './settingsGeneralRowTypes'

type ProgressFact = Extract<
  RuntimeFact,
  {
    kind:
      | 'checking'
      | 'install_required'
      | 'update_required'
      | 'installing'
      | 'updating'
      | 'update_failed'
      | 'failed'
  }
>

export function settingsRuntimeProgressRow(
  runtime: ProgressFact,
): SettingsGeneralRowView {
  switch (runtime.kind) {
    case 'checking':
      return busy(
        'Checking Harflow runtime…',
        'Checking the managed installation on this Mac.',
      )
    case 'install_required':
      return actioned(
        'Prepare Harflow',
        runtime.requiredVersion === null
          ? 'Install the components Harflow needs to run.'
          : `Install the components Harflow needs to run. Required runtime: ${runtime.requiredVersion}.`,
        'Install required components',
      )
    case 'update_required':
      return actioned(
        'Update Harflow runtime',
        `Installed runtime ${runtime.installedVersion}. This app requires runtime ${runtime.requiredVersion}.`,
        'Update required components',
      )
    case 'installing':
      return busy(
        'Preparing Harflow…',
        'Installing required components for this app.',
      )
    case 'updating':
      return busy(
        'Updating Harflow…',
        `Installing the update from runtime ${runtime.installedVersion} to ${runtime.requiredVersion}. Your task history is preserved during the update.`,
      )
    case 'update_failed':
      return failed(
        'Update did not finish',
        `Installed runtime ${runtime.installedVersion}; required runtime ${runtime.requiredVersion}. Your history and existing installation have been kept. ${runtime.message}`,
        'Retry update',
      )
    case 'failed':
      return failed(
        'Setup did not finish',
        runtime.message,
        'Retry installation',
      )
  }
}

function busy(title: string, detail: string): SettingsGeneralRowView {
  return {
    glyph: 'busy',
    title,
    detail,
    actionLabel: null,
    disabled: false,
    message: null,
    rows: [],
    note: null,
  }
}

function actioned(
  title: string,
  detail: string,
  actionLabel: string,
): SettingsGeneralRowView {
  return {
    glyph: 'none',
    title,
    detail,
    actionLabel,
    disabled: false,
    message: null,
    rows: [],
    note: null,
  }
}

function failed(
  title: string,
  detail: string,
  actionLabel: string,
): SettingsGeneralRowView {
  return {
    glyph: 'failed',
    title,
    detail,
    actionLabel,
    disabled: false,
    message: null,
    rows: [],
    note: null,
  }
}
