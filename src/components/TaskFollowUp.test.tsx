import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { scenarioById } from '../adapters/mock'
import { applyNewTaskSeed, createApp } from '../composition'
import { AppFeature } from '../features/AppFeature'
import { QUEUED_MESSAGE_COPY } from '../presentation/queuedMessages'
import {
  TASK_OVERFLOW_COPY,
  type TaskStatusComposer,
} from '../presentation'
import { TaskFollowUp } from './TaskFollowUp'

afterEach(() => {
  cleanup()
  window.location.hash = ''
})

const running: TaskStatusComposer = {
  placeholder: 'Queue a message…',
  locked: false,
  hint: 'Send queues. Send now requests delivery when safe.',
  stopMode: 'stop',
  showSendNow: true,
  trailingSlot: true,
}

const loadingMessaging: TaskStatusComposer = {
  ...running,
  showSendNow: false,
}

const unsupportedMessaging: TaskStatusComposer = {
  placeholder: '',
  locked: true,
  hint: '',
  stopMode: 'stop',
  showSendNow: false,
  trailingSlot: true,
}

describe('TaskFollowUp trailing slot', () => {
  it('hides Send now on an empty or whitespace draft', () => {
    render(<TaskFollowUp composer={running} />)
    const form = screen.getByRole('form', { name: 'Follow-up' })
    const input = within(form).getByLabelText('Message this task')
    expect(
      within(form).queryByRole('button', { name: QUEUED_MESSAGE_COPY.sendNowLabel }),
    ).toBeNull()
    expect(within(form).getByRole('button', { name: 'Stop task' })).toBeInTheDocument()
    fireEvent.change(input, { target: { value: '   ' } })
    expect(
      within(form).queryByRole('button', { name: QUEUED_MESSAGE_COPY.sendNowLabel }),
    ).toBeNull()
    expect(within(form).getByRole('button', { name: 'Stop task' })).toBeInTheDocument()
  })

  it('shows Send now with text while running and messaging is supported', async () => {
    const user = userEvent.setup()
    const onUnavailable = vi.fn()
    render(<TaskFollowUp composer={running} onUnavailable={onUnavailable} />)
    const form = screen.getByRole('form', { name: 'Follow-up' })
    await user.type(within(form).getByLabelText('Message this task'), 'Check again')
    expect(
      within(form).getByRole('button', { name: QUEUED_MESSAGE_COPY.sendNowLabel }),
    ).not.toBeDisabled()
    expect(within(form).getByRole('button', { name: 'Send' })).toBeInTheDocument()
    expect(within(form).queryByRole('button', { name: 'Stop task' })).toBeNull()
    await user.click(within(form).getByRole('button', { name: 'Send' }))
    expect(onUnavailable).toHaveBeenCalledWith('Send')
    await user.click(
      within(form).getByRole('button', { name: QUEUED_MESSAGE_COPY.sendNowLabel }),
    )
    expect(onUnavailable).toHaveBeenCalledWith('Send now')
  })

  it('keeps Stop while messaging is loading and the draft has text', async () => {
    const user = userEvent.setup()
    render(<TaskFollowUp composer={loadingMessaging} />)
    const form = screen.getByRole('form', { name: 'Follow-up' })
    await user.type(within(form).getByLabelText('Message this task'), 'Wait')
    expect(within(form).getByRole('button', { name: 'Stop task' })).toBeInTheDocument()
    expect(within(form).queryByRole('button', { name: 'Send' })).toBeNull()
    expect(
      within(form).queryByRole('button', { name: QUEUED_MESSAGE_COPY.sendNowLabel }),
    ).toBeNull()
  })

  it('keeps Stop while messaging is unsupported with a seeded draft', () => {
    render(
      <TaskFollowUp composer={unsupportedMessaging} initialDraft="Seeded" />,
    )
    const form = screen.getByRole('form', { name: 'Follow-up' })
    expect(within(form).getByLabelText('Message this task')).toHaveValue('Seeded')
    expect(within(form).getByRole('button', { name: 'Stop task' })).toBeInTheDocument()
    expect(within(form).queryByRole('button', { name: 'Send' })).toBeNull()
  })

  it('opens Stop confirmation from the icon-only Stop trailing control', async () => {
    const user = userEvent.setup()
    const onStop = vi.fn()
    render(<TaskFollowUp composer={running} onStop={onStop} />)
    await user.click(screen.getByRole('button', { name: 'Stop task' }))
    expect(onStop).toHaveBeenCalledTimes(1)
  })

  it('keeps the draft and returns focus to More after Cancel with a non-empty draft', async () => {
    const user = userEvent.setup()
    const app = createApp('task-running-composer-draft')
    render(<AppFeature presenter={app.presenter} />)
    await act(async () => {
      await Promise.resolve()
      await Promise.resolve()
    })
    await act(async () => {
      applyNewTaskSeed(
        app.presenter,
        scenarioById('task-running-composer-draft').seed,
      )
      await Promise.resolve()
      await Promise.resolve()
    })
    const form = screen.getByRole('form', { name: 'Follow-up' })
    const draft = within(form).getByLabelText('Message this task')
    const kept = (draft as HTMLTextAreaElement).value
    expect(kept.length).toBeGreaterThan(0)
    expect(within(form).getByRole('button', { name: 'Send' })).toBeInTheDocument()
    expect(within(form).queryByRole('button', { name: 'Stop task' })).toBeNull()

    const more = screen.getByRole('button', { name: 'More actions' })
    await user.click(more)
    await user.click(screen.getByRole('menuitem', { name: /Stop task/ }))
    const dialog = screen.getByRole('dialog', {
      name: TASK_OVERFLOW_COPY.stopDialogTitle,
    })
    await user.click(within(dialog).getByRole('button', { name: 'Keep running' }))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(more).toHaveFocus()
    expect(within(form).getByLabelText('Message this task')).toHaveValue(kept)
  })

  it('submitting an empty draft does nothing', () => {
    const onUnavailable = vi.fn()
    render(<TaskFollowUp composer={running} onUnavailable={onUnavailable} />)
    const form = screen.getByRole('form', { name: 'Follow-up' })
    fireEvent.submit(form)
    expect(onUnavailable).not.toHaveBeenCalled()
    expect(within(form).getByLabelText('Message this task')).toHaveValue('')
    expect(within(form).getByRole('button', { name: 'Stop task' })).toBeInTheDocument()
  })
})
