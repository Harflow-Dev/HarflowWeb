import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { PreviewShell } from '../composition'

afterEach(() => {
  cleanup()
  window.location.hash = ''
})

async function openScenario(id: string): Promise<void> {
  window.location.hash = `#${id}`
  render(<PreviewShell />)
  await screen.findByRole('complementary', { name: 'Sidebar' })
}

async function approvalsRegion(label: string): Promise<HTMLElement> {
  return screen.findByRole('region', { name: `MCP approvals for ${label}` })
}

async function qualification(): Promise<HTMLElement> {
  return screen.findByRole('region', { name: 'Harness qualification' })
}

describe('Settings harness registration states', () => {
  it('registration-failed draws the Codex error, code, note and Retry', async () => {
    await openScenario('settings-harnesses-registration-failed')
    const alert = await screen.findByText(
      'Could not update the Codex configuration: permission denied',
    )
    const row = alert.closest('li') as HTMLElement
    expect(row.textContent).toContain('setup_error')
    expect(row.textContent).toContain('Registered via codex mcp add.')
    expect(row.querySelector('code')?.textContent).toBe('codex mcp add')
    const retry = within(row).getByRole('button', { name: /Retry/ })
    expect(retry).toBeDisabled()
    expect(within(row).queryByRole('button', { name: /^Update/ })).toBeNull()
  })

  it('empty keeps qualification and says no harness was found', async () => {
    await openScenario('settings-harnesses-empty')
    expect(
      await screen.findByText('No harnesses found on the computer running Harflow.'),
    ).toBeTruthy()
    expect(screen.getByText('Install a supported harness, then refresh.')).toBeTruthy()
    expect((await qualification()).textContent).toContain('Claude Code')
  })

  it('setup-refused shows the refusal, its code and an unavailable Retry', async () => {
    await openScenario('settings-harnesses-setup-refused')
    const alert = await screen.findByRole('alert')
    expect(alert.textContent).toBe(
      'Incompatible Harflow runtime: unsupported harflow.setup format',
    )
    expect(screen.getByText('incompatible_runtime')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Retry harness setup' })).toBeDisabled()
    expect(screen.queryByRole('list', { name: /harness/i })).toBeNull()
  })

  it('remove-confirm opens a modal that Cancel closes', async () => {
    await openScenario('settings-harnesses-remove-confirm')
    const dialog = await screen.findByRole('dialog', {
      name: 'Remove harflow from Claude Code?',
    })
    expect(dialog.textContent).toContain(
      "This runs harflow-setup, which edits Claude Code's own configuration.",
    )
    expect(within(dialog).getByRole('button', { name: 'Remove' })).toBeDisabled()
    const sidebar = screen.getByRole('complementary', { name: 'Sidebar', hidden: true })
    expect(sidebar.closest('[inert]')).not.toBeNull()
    fireEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })
})

describe('Settings qualification states', () => {
  it('mixed draws ready, failed and qualifying cards with features', async () => {
    await openScenario('settings-qualification-mixed')
    const section = await qualification()
    const codex = within(section).getByRole('group', { name: /Codex · 0\.130\.0/ })
    expect(codex.textContent).toContain(
      'Required feature evidence is unavailable. Check this harness explicitly.',
    )
    expect(codex.textContent).toContain('feature is not qualified on this platform')
    expect(
      within(codex).getByRole('button', { name: 'Retry qualification: Codex · 0.130.0' }),
    ).toBeDisabled()
    const vibe = within(section).getByRole('group', { name: /Mistral Vibe · 2\.4\.1/ })
    expect(vibe.textContent).toContain(
      'Cancelling stops waiting for this check. The runtime may still finish it.',
    )
    expect(section.textContent).toContain('No native qualification for this harness')
  })

  it('discovery-failed draws one card and no plain lines', async () => {
    await openScenario('settings-qualification-discovery-failed')
    const section = await qualification()
    expect(within(section).getAllByRole('group')).toHaveLength(1)
    expect(section.querySelector('code')?.textContent).toBe('harflow-ctl backends')
    expect(section.textContent).not.toContain('Antigravity')
  })

  it('unsupported cards carry no action', async () => {
    await openScenario('settings-qualification-unsupported')
    const section = await qualification()
    expect(within(section).getAllByRole('group')).toHaveLength(3)
    expect(within(section).queryByRole('button')).toBeNull()
  })
})

describe('Settings MCP approval states', () => {
  it('empty uses the approved sentence', async () => {
    await openScenario('settings-mcp-approvals-empty')
    const region = await approvalsRegion('Claude Code')
    expect(region.textContent).toContain('No global approvals yet.')
  })

  it('add-confirm shows the typed value and the wildcard sentence', async () => {
    await openScenario('settings-mcp-approvals-add-confirm')
    const dialog = await screen.findByRole('dialog', {
      name: 'Allow github/* globally?',
    })
    expect(dialog.textContent).toContain('A tool name of * allows every tool on that server.')
    expect(within(dialog).getByRole('button', { name: 'Allow globally' })).toBeDisabled()
    fireEvent.keyDown(dialog, { key: 'Escape' })
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    const region = await approvalsRegion('Claude Code')
    expect(within(region).getByRole('textbox')).toHaveValue('github/*')
  })

  it('write-refused shows the refusal and its code in the panel', async () => {
    await openScenario('settings-mcp-approvals-write-refused')
    const region = await approvalsRegion('Claude Code')
    expect(within(region).getByRole('alert').textContent).toBe(
      'Harness configuration changed; reload and try again',
    )
    expect(region.textContent).toContain('allowlist_error')
  })

  it('vibe takes exact names only', async () => {
    await openScenario('settings-mcp-approvals-vibe')
    const region = await approvalsRegion('Mistral Vibe')
    const field = within(region).getByRole('textbox')
    expect(field).toHaveAttribute('placeholder', 'server/tool')
    expect(region.textContent).toContain(
      'Vibe supports exact tool names only; server wildcards are unavailable.',
    )
    expect(region.textContent).toContain('~/.vibe/config.toml')
  })

  it('unsupported is read-only with the Cursor reason', async () => {
    await openScenario('settings-mcp-approvals-unsupported')
    const region = await approvalsRegion('Cursor')
    expect(region.textContent).toContain(
      'Cursor MCP approvals are per project directory and are not edited by Harflow.',
    )
    expect(within(region).getByRole('textbox')).toBeDisabled()
  })

  it('read-failed and capability-missing keep the panel without a path', async () => {
    await openScenario('settings-mcp-approvals-read-failed')
    let region = await approvalsRegion('Claude Code')
    expect(region.querySelector('code')?.textContent).toBe('harflow-ctl mcp-allowlist')
    expect(region.textContent).not.toContain('~/.claude/settings.json')
    cleanup()
    await openScenario('settings-mcp-approvals-capability-missing')
    region = await approvalsRegion('Claude Code')
    expect(within(region).getByRole('status').textContent).toBe(
      "This Harflow runtime can't edit global MCP approvals. Update Harflow to use it.",
    )
  })

  it('human-only shows the refusal with human_only', async () => {
    await openScenario('settings-mcp-approvals-human-only')
    const region = await approvalsRegion('Claude Code')
    expect(region.textContent).toContain('human_only')
    expect(within(region).getByRole('textbox')).toHaveValue('github/get_issue')
  })
})

describe('Settings notification permission row', () => {
  it.each([
    ['settings-notifications-not-requested', 'Your system asks the first time Harflow sends a notification.'],
    ['settings-notifications-allowed', 'Notifications are allowed for Harflow.'],
    [
      'settings-notifications-unavailable',
      "This Harflow runtime can't send notifications. Update Harflow to use it.",
    ],
  ])('%s draws the approved hint', async (id, hint) => {
    await openScenario(id)
    const behaviour = await screen.findByRole('region', { name: 'Behaviour' })
    await waitFor(() => expect(behaviour.textContent).toContain(hint))
    expect(within(behaviour).queryByRole('button', { name: 'Open system settings' })).toBeNull()
  })

  it('denied offers an unavailable Open system settings', async () => {
    await openScenario('settings-notifications-denied')
    const behaviour = await screen.findByRole('region', { name: 'Behaviour' })
    const open = await within(behaviour).findByRole('button', {
      name: 'Open system settings',
    })
    expect(open).toBeDisabled()
    expect(behaviour.textContent).toContain(
      'The two switches above have no effect until you allow them.',
    )
  })
})
