import { describe, expect, it } from 'vitest'
import { harnessDialogCopy } from './settingsHarnessDialogCopy'

describe('harnessDialogCopy', () => {
  it('uses the exact-name sentence for a harness without wildcards', () => {
    const copy = harnessDialogCopy({
      kind: 'add-approval',
      harnessId: 'mistral-vibe',
      harnessLabel: 'Mistral Vibe',
      value: 'github/get_issue',
      wildcards: false,
    })
    expect(copy.title).toBe('Allow github/get_issue globally?')
    expect(copy.text).toBe(
      'This lets Mistral Vibe call this MCP tool across projects and future tasks. This approves only the named tool. Other harness policies still apply.',
    )
    expect(copy.confirm).toBe('Allow globally')
  })

  it('names the harness in the removal copy', () => {
    expect(
      harnessDialogCopy({
        kind: 'remove-approval',
        harnessId: 'claude-code',
        harnessLabel: 'Claude Code',
        entry: 'linear/get_issue',
      }),
    ).toEqual({
      title: 'Remove global approval for linear/get_issue?',
      text: "This removes the explicit approval from Claude Code's global configuration. Other permission rules remain unchanged.",
      confirm: 'Remove approval',
    })
  })
})
