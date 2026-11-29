import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import {
  SETTINGS_PACKAGE_FAILURE,
  SETTINGS_RUNTIME_INSTALLED,
  SETTINGS_RUNTIME_REQUIRED,
  SETTINGS_STATE_ROOT,
} from '../adapters/mock/settingsGeneralFixtures'
import { PreviewShell } from '../composition'
import { SETTINGS_INTERRUPTED_NOTE } from '../presentation/settingsGeneralRowTypes'

afterEach(() => {
  cleanup()
  window.location.hash = ''
})

async function openScenario(id: string): Promise<void> {
  window.location.hash = `#${id}`
  render(<PreviewShell />)
  await screen.findByRole('complementary', { name: 'Sidebar' })
}

describe('Settings runtime/store row scenarios', () => {
  it('settings-runtime-checking shows busy row and disabled waiting store', async () => {
    await openScenario('settings-runtime-checking')
    const runtime = await screen.findByRole('region', {
      name: 'Harflow runtime',
    })
    expect(runtime.textContent).toContain('Checking Harflow runtime…')
    expect(runtime.querySelector('.hd-glyph--running')).not.toBeNull()
    expect(
      within(runtime).queryByRole('button'),
    ).toBeNull()
    const store = screen.getByRole('region', { name: 'Task store' })
    expect(store.querySelector('.hd-ev-disabled')).not.toBeNull()
    const inspect = within(store).getByRole('button', {
      name: 'Inspect task store',
    })
    expect(inspect).toBeDisabled()
  })

  it('settings-runtime-update-failed offers Retry update', async () => {
    await openScenario('settings-runtime-update-failed')
    const runtime = await screen.findByRole('region', {
      name: 'Harflow runtime',
    })
    expect(runtime.textContent).toContain('Update did not finish')
    expect(runtime.textContent).toContain(SETTINGS_RUNTIME_INSTALLED)
    expect(runtime.textContent).toContain(SETTINGS_RUNTIME_REQUIRED)
    expect(runtime.textContent).toContain(SETTINGS_PACKAGE_FAILURE)
    expect(
      within(runtime).getByRole('button', { name: 'Retry update' }),
    ).toBeTruthy()
  })

  it('settings-store-inspecting has no button', async () => {
    await openScenario('settings-store-inspecting')
    const store = await screen.findByRole('region', { name: 'Task store' })
    expect(store.textContent).toContain('Inspecting task store…')
    expect(store.querySelector('.hd-glyph--running')).not.toBeNull()
    expect(within(store).queryByRole('button')).toBeNull()
  })

  it('settings-store-interrupted shows rows and note', async () => {
    await openScenario('settings-store-interrupted')
    const store = await screen.findByRole('region', { name: 'Task store' })
    expect(store.textContent).toContain('Recovery was interrupted')
    expect(store.textContent).toContain(SETTINGS_STATE_ROOT)
    expect(store.textContent).toContain(SETTINGS_INTERRUPTED_NOTE)
    expect(
      within(store).getByRole('button', { name: 'Inspect task store' }),
    ).toBeTruthy()
  })

  it('enabled store Inspect publishes inspecting then restores the fact', async () => {
    await openScenario('settings-store-missing')
    const store = await screen.findByRole('region', { name: 'Task store' })
    fireEvent.click(
      within(store).getByRole('button', { name: 'Inspect task store' }),
    )
    expect(store.textContent).toContain('Inspecting task store…')
    await screen.findByText('Task store has not been created')
  })
})
