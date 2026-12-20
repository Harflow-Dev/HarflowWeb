import { describe, expect, it } from 'vitest'
import { transcriptObservationFor } from '../adapters/mock/transcriptFixtures'
import {
  asTaskId,
  type TaskCancelObservedItem,
  type TaskCancelResult,
  type TaskObservation,
} from '../model'
import { taskStatusView } from './taskStatusView'

const SELF = asTaskId('task-self')
const CHILD = asTaskId('task-child')

function item(
  taskId: typeof SELF,
  state: TaskCancelObservedItem['state'],
): TaskCancelObservedItem {
  return { taskId, state, basis: 'observed_settlement', status: null }
}

function result(partial: Partial<TaskCancelResult>): TaskCancelResult {
  return {
    notSignalled: [],
    ownerStillSettling: [],
    notRecorded: [],
    sigkillSurvivors: [],
    unconverged: [],
    cascadeIncomplete: false,
    historyIncomplete: false,
    unrecordedPhaseWrites: false,
    ...partial,
  }
}

function cancelled(cancelResult: TaskCancelResult): TaskObservation {
  return {
    taskId: SELF,
    title: 'Test task',
    headerMeta: 'Claude · Opus 5.5 · HarflowMCP',
    transcript: transcriptObservationFor('observed'),
    detailsPane: null,
    statusRead: { kind: 'observed', status: 'cancelled' },
    elapsedSeconds: 271,
    cancelResult,
  }
}

function observation(
  items: TaskCancelObservedItem[],
  coverage: 'complete' | 'incomplete' | 'unknown' = 'complete',
) {
  return { coverage, truncated: false, observedAt: '2026-10-15T00:00:00Z', items }
}

describe('cancel banner outstanding work', () => {
  it('reads a running observed row as outstanding with empty lists', () => {
    const view = taskStatusView(
      cancelled(
        result({
          observation: observation([
            item(SELF, 'stopped'),
            item(CHILD, 'running'),
          ]),
        }),
      ),
    )
    expect(view.banner?.title).toBe('Cancelled, but sub-tasks are outstanding')
    const lists = view.banner?.body.filter((b) => b.kind === 'list') ?? []
    expect(lists.map((l) => (l.kind === 'list' ? l.intro : ''))).toEqual([
      'Observed after the stop, over recorded tasks and pending launches:',
    ])
    const open = view.banner?.actions.find((a) => a.kind === 'openTask')
    expect(open?.label).toBe('Open task-child')
  })

  it('does not count a stopped-only observation', () => {
    const view = taskStatusView(
      cancelled(result({ observation: observation([item(SELF, 'stopped')]) })),
    )
    expect(view.banner?.title).toBe('Cancelled')
  })

  it('does not treat incomplete coverage alone as outstanding', () => {
    const view = taskStatusView(
      cancelled(result({ observation: observation([], 'incomplete') })),
    )
    expect(view.banner?.title).toBe('Cancelled')
  })

  it('reads cascadeIncomplete with empty lists as outstanding', () => {
    const view = taskStatusView(cancelled(result({ cascadeIncomplete: true })))
    expect(view.banner?.title).toBe('Cancelled, but sub-tasks are outstanding')
    const list = view.banner?.body.find((b) => b.kind === 'list')
    expect(list?.kind === 'list' && list.items.length).toBe(1)
  })
})
