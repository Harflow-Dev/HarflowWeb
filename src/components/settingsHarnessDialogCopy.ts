import type { HarnessesDialog } from '../presentation/harnessesState'

export type HarnessDialogCopy = {
  readonly title: string
  readonly text: string
  readonly confirm: string
}

/** Verbatim copy (HarflowDesign v2/scripts/states-harness-settings.js). */
export function harnessDialogCopy(dialog: HarnessesDialog): HarnessDialogCopy {
  switch (dialog.kind) {
    case 'remove-harness':
      return {
        title: `Remove harflow from ${dialog.harnessLabel}?`,
        text: `This runs harflow-setup, which edits ${dialog.harnessLabel}'s own configuration.`,
        confirm: 'Remove',
      }
    case 'add-approval':
      return {
        title: `Allow ${dialog.value} globally?`,
        text:
          `This lets ${dialog.harnessLabel} call this MCP tool across projects and future tasks. ` +
          (dialog.wildcards
            ? 'A tool name of * allows every tool on that server. '
            : 'This approves only the named tool. ') +
          'Other harness policies still apply.',
        confirm: 'Allow globally',
      }
    case 'remove-approval':
      return {
        title: `Remove global approval for ${dialog.entry}?`,
        text: `This removes the explicit approval from ${dialog.harnessLabel}'s global configuration. Other permission rules remain unchanged.`,
        confirm: 'Remove approval',
      }
  }
}
