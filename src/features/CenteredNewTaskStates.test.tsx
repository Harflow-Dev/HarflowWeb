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
import {
  CENTERED_CAPPED_DRAFT,
  CENTERED_READY_DRAFT,
} from '../adapters/mock/fixtures'

afterEach(() => {
  cleanup()
  window.location.hash = ''
})

async function mount(scenarioId: string): Promise<void> {
  window.location.hash = `#${scenarioId}`
  render(<PreviewShell />)
  await screen.findByRole('form', { name: 'New task' })
}

function stubScrollHeight(px: number): () => void {
  const proto = HTMLTextAreaElement.prototype
  const prior = Object.getOwnPropertyDescriptor(proto, 'scrollHeight')
  Object.defineProperty(proto, 'scrollHeight', {
    configurable: true,
    get() {
      return px
    },
  })
  return () => {
    if (prior === undefined) {
      Reflect.deleteProperty(proto, 'scrollHeight')
    } else {
      Object.defineProperty(proto, 'scrollHeight', prior)
    }
  }
}

describe('centered New task scenarios', () => {
  it('new-task-centered-ready enables Start with the ready draft', async () => {
    await mount('new-task-centered-ready')
    expect(screen.getByLabelText('Task prompt')).toHaveValue(
      CENTERED_READY_DRAFT,
    )
    expect(screen.getByRole('button', { name: 'Start task' })).toBeEnabled()
    expect(document.querySelector('.hw-compose-status')).toHaveTextContent(
      /Ready to start/,
    )
  })

  it('new-task-centered-growing classifies prompt-grow as growing', async () => {
    const restore = stubScrollHeight(80)
    try {
      await mount('new-task-centered-growing')
      const prompt = screen.getByLabelText('Task prompt')
      await waitFor(() => {
        expect(prompt).toHaveAttribute('data-prompt-grow', 'growing')
      })
      expect(
        (prompt as HTMLTextAreaElement).value.length,
      ).toBeGreaterThan(CENTERED_READY_DRAFT.length)
    } finally {
      restore()
    }
  })

  it('new-task-centered-capped classifies prompt-grow as capped', async () => {
    const restore = stubScrollHeight(200)
    try {
      await mount('new-task-centered-capped')
      const prompt = screen.getByLabelText('Task prompt')
      await waitFor(() => {
        expect(prompt).toHaveAttribute('data-prompt-grow', 'capped')
      })
      expect(prompt).toHaveValue(CENTERED_CAPPED_DRAFT)
    } finally {
      restore()
    }
  })

  it('new-task-centered-unknown locks controls and focuses Recent work on Review', async () => {
    await mount('new-task-centered-unknown')
    await waitFor(() => {
      expect(document.querySelector('.hw-compose-status')).toHaveTextContent(
        /outcome is unknown/,
      )
    })
    expect(screen.getByLabelText('Task prompt')).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Start task' })).toBeDisabled()
    const review = screen.getByRole('button', { name: 'Review Recent work' })
    fireEvent.click(review)
    await waitFor(() => {
      expect(document.activeElement).toHaveAttribute(
        'aria-label',
        'Recent work',
      )
    })
  })

  it('Review Recent work expands a collapsed sidebar then focuses Recent work', async () => {
    await mount('new-task-centered-unknown')
    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: 'Review Recent work' }),
      ).toBeInTheDocument()
    })
    fireEvent.click(screen.getByRole('button', { name: 'Collapse sidebar' }))
    expect(screen.getByRole('button', { name: 'Expand sidebar' })).toBeInTheDocument()
    expect(screen.queryByLabelText('Recent work')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Review Recent work' }))
    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: 'Collapse sidebar' }),
      ).toBeInTheDocument()
      expect(document.activeElement).toHaveAttribute(
        'aria-label',
        'Recent work',
      )
    })
  })

  it('new-task-centered-options opens Task options', async () => {
    await mount('new-task-centered-options')
    expect(
      screen.getByRole('group', { name: 'Task options' }),
    ).toBeInTheDocument()
  })

  it('new-task-centered-model-loading shows the loading note', async () => {
    await mount('new-task-centered-model-loading')
    const panel = screen.getByRole('group', { name: 'Harness and model' })
    expect(panel).toHaveTextContent(
      'Loading suggested models… You can still type a model name.',
    )
    expect(
      within(panel).getByRole('button', { name: 'Suggested models' }),
    ).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Start task' })).toBeEnabled()
  })

  it('new-task-centered-model-unavailable shows Codex source_missing note and Try again', async () => {
    await mount('new-task-centered-model-unavailable')
    const panel = screen.getByRole('group', { name: 'Harness and model' })
    expect(panel).toHaveTextContent("Codex's model cache wasn't found.")
    const retry = within(panel).getByRole('button', { name: 'Try again' })
    expect(retry).toBeDisabled()
  })

  it('new-task-centered-model-not-installed shows the PATH note', async () => {
    await mount('new-task-centered-model-not-installed')
    const panel = screen.getByRole('group', { name: 'Harness and model' })
    expect(panel).toHaveTextContent(
      "Antigravity wasn't found on your PATH — starting this harness may fail.",
    )
    expect(screen.getByRole('button', { name: 'Start task' })).toBeDisabled()
  })

  it('new-task-centered-model-truncated opens suggestions with a truncated note', async () => {
    await mount('new-task-centered-model-truncated')
    const panel = screen.getByRole('group', { name: 'Harness and model' })
    expect(panel).toHaveTextContent(/Showing the first 400 models Opencode listed/)
    expect(panel).toHaveTextContent(
      '3 entries were invalid or repeated and were left out.',
    )
    expect(
      within(panel).getByRole('listbox', { name: 'Suggested models' }),
    ).toBeInTheDocument()
  })

  it('new-task-centered-model-empty shows the empty listing note', async () => {
    await mount('new-task-centered-model-empty')
    expect(
      screen.getByRole('group', { name: 'Harness and model' }),
    ).toHaveTextContent('Codex lists no models. You can still type a model name.')
  })

  it('new-task-centered-model-default tags Auto as default', async () => {
    await mount('new-task-centered-model-default')
    const list = screen.getByRole('listbox', { name: 'Suggested models' })
    expect(within(list).getByText('default')).toBeInTheDocument()
    expect(within(list).getByText('Auto')).toBeInTheDocument()
  })

  it('new-task-centered-repository-empty has no Recent row', async () => {
    await mount('new-task-centered-repository-empty')
    const panel = screen.getByRole('group', { name: 'Repository' })
    expect(within(panel).queryByLabelText('Recent repositories')).toBeNull()
    expect(screen.getByRole('button', { name: 'Start task' })).toBeDisabled()
    expect(document.querySelector('.hw-compose-status')).toHaveTextContent(
      'Choose a repository to continue.',
    )
  })

  it('new-task-centered-repository-recents draws five chips', async () => {
    await mount('new-task-centered-repository-recents')
    const panel = screen.getByRole('group', { name: 'Repository' })
    const chips = within(panel).getAllByRole('button', {
      name: /Recent repository/,
    })
    expect(chips).toHaveLength(5)
  })

  it('new-task-centered-repository-hover shows the full-path tooltip', async () => {
    await mount('new-task-centered-repository-hover')
    expect(screen.getByRole('tooltip')).toHaveTextContent(
      'harflow-mac-repository-picker-recent-chips-review-9b41d7',
    )
  })

  it('new-task-centered-repository-focus marks the Design chip', async () => {
    await mount('new-task-centered-repository-focus')
    const chip = screen.getByRole('button', {
      name: 'Recent repository HarflowDesign',
    })
    expect(chip.className).toContain('is-focus')
  })

  it('new-task-centered-repository-invalid shows the missing-folder copy', async () => {
    await mount('new-task-centered-repository-invalid')
    expect(document.querySelector('.hw-compose-status')).toHaveTextContent(
      'Choose an existing folder.',
    )
    expect(screen.getByRole('button', { name: 'Start task' })).toBeDisabled()
    const field = screen.getByLabelText('Repository path')
    expect(field.className).toContain('is-invalid')
    expect(field).toHaveAttribute('aria-invalid', 'true')
  })
})
