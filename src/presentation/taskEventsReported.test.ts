import { describe, expect, it } from 'vitest'
import { transcriptObservationFor } from '../adapters/mock/transcriptFixtures'
import { asTaskId, type TaskObservation } from '../model'
import {
  eventsReportedGroup,
  formatUsageDuration,
} from './taskEventsReported'
import { EVENTS_FACTS_RESULT_USAGE, EVENTS_FACTS_USAGE } from './taskEventsCopy'

function base(
  partial: Partial<TaskObservation> & Pick<TaskObservation, 'statusRead'>,
): TaskObservation {
  return {
    taskId: asTaskId('task-test'),
    title: 'Test',
    headerMeta: 'Claude · Opus 5.5 · HarflowWeb',
    transcript: transcriptObservationFor('observed'),
    detailsPane: 'changes',
    ...partial,
  }
}

describe('eventsReportedGroup', () => {
  it('formats duration and prefers usage title when Summary is already shown', () => {
    expect(formatUsageDuration(1264)).toBe('21m 04s')
    const group = eventsReportedGroup(
      base({
        statusRead: { kind: 'observed', status: 'completed' },
        elapsedSeconds: 1264,
        summary: {
          heading: 'Summary',
          segments: [
            { kind: 'paragraph', runs: [{ kind: 'text', value: 'Done.' }] },
          ],
        },
        usage: { inputTokens: 10, outputTokens: 2, costUsd: null },
        conversation: {
          request: 'x',
          items: [{ kind: 'separator', label: 'Summary' }],
        },
      }),
    )
    expect(group?.title).toBe(EVENTS_FACTS_USAGE)
    expect(group?.resultSegments).toBeNull()
    expect(group?.tiles.map((t) => t.label)).toEqual([
      'Duration',
      'Input tokens',
      'Output tokens',
      'Cost',
    ])
    expect(group?.tiles.find((t) => t.label === 'Cost')?.value).toBe(
      'Unavailable',
    )
  })

  it('includes Result when activity has no Summary', () => {
    const group = eventsReportedGroup(
      base({
        statusRead: { kind: 'observed', status: 'completed' },
        elapsedSeconds: 60,
        summary: {
          heading: 'Summary',
          segments: [
            { kind: 'paragraph', runs: [{ kind: 'text', value: 'Result body.' }] },
          ],
        },
        conversation: { request: 'x', items: [] },
      }),
    )
    expect(group?.title).toBe(EVENTS_FACTS_RESULT_USAGE)
    expect(group?.resultSegments).toEqual([
      { kind: 'paragraph', text: 'Result body.' },
    ])
  })

  it('omits the group on a running task even with a badge clock', () => {
    expect(
      eventsReportedGroup(
        base({
          statusRead: { kind: 'observed', status: 'running' },
          elapsedSeconds: 252,
          usage: { inputTokens: 10, outputTokens: 2, costUsd: 0.01 },
          conversation: { request: 'x', items: [] },
        }),
      ),
    ).toBeNull()
  })

  it('omits the group when settled with no usage and no summary', () => {
    expect(
      eventsReportedGroup(
        base({
          statusRead: { kind: 'observed', status: 'completed' },
          elapsedSeconds: 1264,
          conversation: { request: 'x', items: [] },
        }),
      ),
    ).toBeNull()
  })

  it('omits the group when there is no summary or usage', () => {
    expect(
      eventsReportedGroup(
        base({
          statusRead: { kind: 'observed', status: 'completed' },
          conversation: { request: 'x', items: [] },
        }),
      ),
    ).toBeNull()
  })
})
