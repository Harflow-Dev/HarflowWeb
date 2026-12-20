import { useState } from 'react'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { useDialogOpenerFocus } from './useDialogOpenerFocus'

afterEach(() => {
  cleanup()
})

function Harness() {
  const [dialog, setDialog] = useState(false)
  const [menu, setMenu] = useState(false)
  useDialogOpenerFocus(dialog, () => document.querySelector<HTMLElement>('#more'))
  return (
    <>
      <button id="more" onClick={() => setMenu(true)}>
        More
      </button>
      {menu ? (
        <button
          onClick={() => {
            setMenu(false)
            setDialog(true)
          }}
        >
          Item
        </button>
      ) : null}
      <button onClick={() => setDialog(true)}>Open</button>
      {dialog ? (
        <div role="dialog">
          <button autoFocus onClick={() => setDialog(false)}>
            Cancel
          </button>
        </div>
      ) : null}
    </>
  )
}

describe('useDialogOpenerFocus', () => {
  it('returns focus to the opener when the dialog closes', async () => {
    const user = userEvent.setup()
    render(<Harness />)
    const open = screen.getByRole('button', { name: 'Open' })
    await user.click(open)
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(open).toHaveFocus()
  })

  it('falls back when the opener was unmounted', async () => {
    const user = userEvent.setup()
    render(<Harness />)
    await user.click(screen.getByRole('button', { name: 'More' }))
    await user.click(screen.getByRole('button', { name: 'Item' }))
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(screen.getByRole('button', { name: 'More' })).toHaveFocus()
  })
})
