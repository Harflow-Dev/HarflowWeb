import { cleanup, render, screen, within } from '@testing-library/react'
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

function danglingDescriptions(root: HTMLElement): string[] {
  const missing: string[] = []
  for (const element of root.querySelectorAll('[aria-describedby]')) {
    for (const id of element.getAttribute('aria-describedby')?.split(/\s+/) ?? []) {
      if (id && !root.ownerDocument.getElementById(id)) missing.push(id)
    }
  }
  return missing
}

function duplicateIds(root: HTMLElement): string[] {
  const seen = new Set<string>()
  const repeated: string[] = []
  for (const element of root.querySelectorAll('[id]')) {
    if (seen.has(element.id)) repeated.push(element.id)
    seen.add(element.id)
  }
  return repeated
}

describe('accessible explanations', () => {
  it.each([
    'workflow-editor-generate-ready',
    'workflow-editor-generate-working',
    'workflow-editor-generate-failed',
    'workflow-run-orchestrator-selected',
  ])('resolves every aria-describedby once in %s', async (scenario) => {
    await openScenario(scenario)
    await within(document.body).findAllByRole('button')
    expect(danglingDescriptions(document.body)).toEqual([])
    expect(duplicateIds(document.body)).toEqual([])
  })
})
