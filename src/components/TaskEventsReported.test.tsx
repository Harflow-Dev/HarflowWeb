import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import {
  TASK_EVENTS_POPULATED_ID,
  TASK_EVENTS_RESULT_USAGE_ID,
} from '../adapters/mock/taskEventsFixtureIds'
import {
  populatedEventsTaskObservation,
  taskEventsTaskObservations,
} from '../adapters/mock/taskEventsTaskFixtures'
import {
  EVENTS_FACTS_RESULT_USAGE,
  EVENTS_FACTS_USAGE,
  EVENTS_REPORTED_CAPTION,
} from '../presentation/taskEventsCopy'
import { TaskEventsFacts } from './TaskEventsFacts'

afterEach(() => {
  cleanup()
})

function resultUsageObservation() {
  const observation = taskEventsTaskObservations().find(
    (row) => row.taskId === TASK_EVENTS_RESULT_USAGE_ID,
  )
  if (!observation) throw new Error('expected result-usage fixture')
  return observation
}

describe('TaskEventsFacts reported section', () => {
  it('draws Reported result and usage with Result when activity has no Summary', () => {
    render(
      <TaskEventsFacts
        observation={resultUsageObservation()}
        reveal="reported"
      />,
    )
    const group = document.querySelector(
      'details[data-group="reported"]',
    ) as HTMLDetailsElement | null
    expect(group).not.toBeNull()
    expect(group?.open).toBe(true)
    expect(screen.getByText(EVENTS_FACTS_RESULT_USAGE)).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Result' })).toBeInTheDocument()
    expect(screen.getByText(EVENTS_REPORTED_CAPTION)).toBeInTheDocument()
    expect(screen.getByText('Duration')).toBeInTheDocument()
    expect(screen.getByText('21m 04s')).toBeInTheDocument()
    expect(screen.getByText('Input tokens')).toBeInTheDocument()
    expect(screen.getByText('12,430')).toBeInTheDocument()
    expect(screen.getByText('Cost')).toBeInTheDocument()
    expect(screen.getByText('Unavailable')).toBeInTheDocument()
  })

  it('draws Reported usage when the transcript already has Summary', () => {
    expect(TASK_EVENTS_POPULATED_ID).toBeTruthy()
    render(
      <TaskEventsFacts
        observation={populatedEventsTaskObservation()}
        reveal="reported"
      />,
    )
    expect(screen.getByText(EVENTS_FACTS_USAGE)).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Result' })).toBeNull()
    expect(screen.getByText(EVENTS_REPORTED_CAPTION)).toBeInTheDocument()
  })

  it('starts the Reported group open without a chip reveal', () => {
    render(<TaskEventsFacts observation={populatedEventsTaskObservation()} />)
    const group = document.querySelector(
      'details[data-group="reported"]',
    ) as HTMLDetailsElement | null
    expect(group?.open).toBe(true)
  })
})
