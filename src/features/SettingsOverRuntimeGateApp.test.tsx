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
import { HARNESSES_RUNTIME_NOT_READY } from '../components/SettingsHarnesses'
import {
  RUNTIME_GATE_BACK_LABEL,
  RUNTIME_GATE_SIDEBAR_LINE,
  RUNTIME_GATE_TITLE,
} from '../presentation/runtimeGateCopy'

/**
 * Settings over a runtime gate: Design `461e10c` (drawing `1b40c25`),
 * owner answers (a)–(e) of 2026-12-13.
 */
afterEach(() => {
  cleanup()
  window.location.hash = ''
})

async function openScenario(id: string): Promise<void> {
  window.location.hash = `#${id}`
  render(<PreviewShell />)
  await screen.findByRole('complementary', { name: 'Sidebar' })
}

function sidebar(): HTMLElement {
  return screen.getByRole('complementary', { name: 'Sidebar' })
}

async function settingsHeading(): Promise<HTMLElement> {
  return screen.findByRole('heading', { name: 'Settings', level: 1 })
}

describe('Settings over a runtime gate', () => {
  it('settings-over-runtime-gate: back item above the setup line, runtime row from the gate', async () => {
    await openScenario('settings-over-runtime-gate')
    await settingsHeading()
    const side = sidebar()
    const back = within(side).getByRole('button', {
      name: RUNTIME_GATE_BACK_LABEL,
    })
    const line = within(side).getByText(RUNTIME_GATE_SIDEBAR_LINE)
    expect(
      back.compareDocumentPosition(line) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
    const settings = within(side).getByRole('button', { name: 'Settings' })
    expect(settings).toHaveAttribute('aria-current', 'page')
    expect(settings).not.toHaveAttribute('aria-disabled')
    const runtime = screen.getByRole('region', { name: 'Harflow runtime' })
    expect(within(runtime).getByText('Prepare Harflow')).toBeTruthy()
    expect(
      within(runtime).getByText('Install the components Harflow needs to run.'),
    ).toBeTruthy()
    const install = within(runtime).getByRole('button', {
      name: 'Install required components',
    })
    expect(install).not.toBeDisabled()
    const store = screen.getByRole('region', { name: 'Task store' })
    // The disabled waiting row: nothing is read or inspected behind the gate.
    const inspect = within(store).getByRole('button', { name: /Inspect/ })
    expect(
      inspect.hasAttribute('disabled') ||
        inspect.getAttribute('aria-disabled') === 'true',
    ).toBe(true)
  })

  it('the back item closes Settings and focuses the gate heading', async () => {
    await openScenario('settings-over-runtime-gate')
    await settingsHeading()
    fireEvent.click(
      within(sidebar()).getByRole('button', { name: RUNTIME_GATE_BACK_LABEL }),
    )
    const heading = await screen.findByRole('heading', {
      name: RUNTIME_GATE_TITLE.install_required,
    })
    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(document.activeElement).toBe(heading)
    expect(
      within(sidebar()).queryByRole('button', { name: RUNTIME_GATE_BACK_LABEL }),
    ).toBeNull()
    expect(within(sidebar()).getByText(RUNTIME_GATE_SIDEBAR_LINE)).toBeTruthy()
  })

  it('footer Settings opens Settings over the install-required gate', async () => {
    await openScenario('harness-runtime-install-required')
    await screen.findByRole('heading', {
      name: RUNTIME_GATE_TITLE.install_required,
    })
    const settings = within(sidebar()).getByRole('button', { name: 'Settings' })
    expect(settings).not.toHaveAttribute('aria-disabled')
    fireEvent.click(settings)
    await settingsHeading()
    expect(
      within(sidebar()).getByRole('button', { name: RUNTIME_GATE_BACK_LABEL }),
    ).toBeTruthy()
  })

  it('the row button runs the gate action', async () => {
    await openScenario('settings-over-runtime-gate')
    await settingsHeading()
    const runtime = screen.getByRole('region', { name: 'Harflow runtime' })
    fireEvent.click(
      within(runtime).getByRole('button', {
        name: 'Install required components',
      }),
    )
    await screen.findByText('Preparing Harflow…')
    const heading = await settingsHeading()
    expect(heading).toBeTruthy()
    await waitFor(() => expect(heading).toHaveFocus())
  })

  it('settings-harnesses-over-runtime-gate: note with Open setup back to the gate', async () => {
    await openScenario('settings-harnesses-over-runtime-gate')
    await settingsHeading()
    expect(screen.getByText(HARNESSES_RUNTIME_NOT_READY)).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Refresh' })).toBeDisabled()
    expect(screen.queryByRole('region', { name: 'Harness qualification' })).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Open setup' }))
    expect(
      await screen.findByRole('heading', {
        name: RUNTIME_GATE_TITLE.install_required,
      }),
    ).toBeTruthy()
  })

  it('harness-runtime-install-required-rail: static alert item and Settings kept', async () => {
    await openScenario('harness-runtime-install-required-rail')
    await screen.findByRole('heading', {
      name: RUNTIME_GATE_TITLE.install_required,
    })
    const rail = await screen.findByRole('complementary', { name: 'Sidebar' })
    await within(rail).findByRole('img', { name: RUNTIME_GATE_SIDEBAR_LINE })
    expect(within(rail).queryByRole('button', { name: 'New task' })).toBeNull()
    const settings = within(rail).getByRole('button', { name: 'Settings' })
    expect(settings).not.toHaveAttribute('aria-disabled')
  })

  it('settings-over-runtime-gate-rail: alert item becomes the back link', async () => {
    await openScenario('settings-over-runtime-gate-rail')
    await settingsHeading()
    const rail = sidebar()
    const back = await within(rail).findByRole('button', {
      name: RUNTIME_GATE_BACK_LABEL,
    })
    expect(within(rail).queryByRole('img', { name: RUNTIME_GATE_SIDEBAR_LINE })).toBeNull()
    expect(within(rail).getByRole('button', { name: 'Settings' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    fireEvent.click(back)
    await within(sidebar()).findByRole('img', { name: RUNTIME_GATE_SIDEBAR_LINE })
  })

  it('keeps Settings disabled under a deferred runtime gate', async () => {
    await openScenario('app-states-contract-refused')
    await screen.findByRole('heading', {
      name: RUNTIME_GATE_TITLE.contract_refused,
    })
    const settings = within(sidebar()).getByRole('button', { name: 'Settings' })
    expect(settings).toHaveAttribute('aria-disabled', 'true')
    fireEvent.click(settings)
    expect(screen.queryByRole('heading', { name: 'Settings', level: 1 })).toBeNull()
  })

  it('harness-runtime-update-failed: Settings shows the update-failed row and navigation leads back', async () => {
    await openScenario('harness-runtime-update-failed')
    await screen.findByRole('heading', { name: RUNTIME_GATE_TITLE.update_failed })
    fireEvent.click(within(sidebar()).getByRole('button', { name: 'Settings' }))
    await settingsHeading()
    expect(
      within(sidebar()).queryByRole('button', { name: RUNTIME_GATE_BACK_LABEL }),
    ).toBeNull()
    const runtime = screen.getByRole('region', { name: 'Harflow runtime' })
    expect(within(runtime).getByText('Update did not finish')).toBeTruthy()
    expect(
      within(runtime).getByText(/Installed runtime 0\.0\.7; required runtime 0\.0\.8\./),
    ).toBeTruthy()
    expect(
      within(runtime).getByRole('button', { name: 'Retry update' }),
    ).not.toBeDisabled()
    const [newTask] = within(sidebar()).getAllByRole('button', { name: /New task/ })
    if (newTask === undefined) throw new Error('New task nav item missing')
    expect(newTask).not.toHaveAttribute('aria-disabled', 'true')
    fireEvent.click(newTask)
    await screen.findByRole('heading', { name: RUNTIME_GATE_TITLE.update_failed })
    expect(screen.queryByRole('heading', { name: 'Settings', level: 1 })).toBeNull()
  })

  it('harness-runtime-update-failed: Retry update in Settings starts the update', async () => {
    await openScenario('harness-runtime-update-failed')
    await screen.findByRole('heading', { name: RUNTIME_GATE_TITLE.update_failed })
    fireEvent.click(within(sidebar()).getByRole('button', { name: 'Settings' }))
    await settingsHeading()
    const runtime = screen.getByRole('region', { name: 'Harflow runtime' })
    fireEvent.click(within(runtime).getByRole('button', { name: 'Retry update' }))
    await screen.findByText('Updating Harflow…')
    expect(
      screen.getByText(
        /Installing the update from runtime 0\.0\.7 to 0\.0\.8\. Your task history is preserved during the update\./,
      ),
    ).toBeTruthy()
    expect(await settingsHeading()).toBeTruthy()
  })

  it('harness-runtime-updating: Settings shows the updating row with no action', async () => {
    await openScenario('harness-runtime-updating')
    await screen.findByRole('heading', { name: RUNTIME_GATE_TITLE.updating })
    fireEvent.click(within(sidebar()).getByRole('button', { name: 'Settings' }))
    await settingsHeading()
    const runtime = screen.getByRole('region', { name: 'Harflow runtime' })
    expect(within(runtime).getByText('Updating Harflow…')).toBeTruthy()
    expect(within(runtime).queryByRole('button')).toBeNull()
  })

  it('harness-runtime-listing-failed: Settings shows the ready row and a waiting store row', async () => {
    await openScenario('harness-runtime-listing-failed')
    await screen.findByRole('heading', { name: RUNTIME_GATE_TITLE.listing })
    fireEvent.click(within(sidebar()).getByRole('button', { name: 'Settings' }))
    await settingsHeading()
    const runtime = screen.getByRole('region', { name: 'Harflow runtime' })
    expect(within(runtime).getByText('Harflow runtime is ready')).toBeTruthy()
    expect(within(runtime).queryByRole('button')).toBeNull()
    const store = screen.getByRole('region', { name: 'Task store' })
    const inspect = within(store).getByRole('button', { name: /Inspect/ })
    expect(
      inspect.hasAttribute('disabled') ||
        inspect.getAttribute('aria-disabled') === 'true',
    ).toBe(true)
  })
})
