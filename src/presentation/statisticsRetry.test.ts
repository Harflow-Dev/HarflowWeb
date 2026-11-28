import { describe, expect, it } from 'vitest'
import {
  statisticsErrorLoad,
  statisticsStaleLoad,
} from '../adapters/mock/statisticsCapacityFixtures'
import { statisticsLoadFor } from '../adapters/mock/statisticsFixtures'
import { createLoadStatisticsUseCase } from '../application'
import type { StatisticsLoad } from '../model'
import {
  flushMicrotasks,
  noopObservation,
  stubEnginePort,
} from '../test/stubEnginePort'
import {
  STATISTICS_STALE_BANNER_DEFAULT,
  statisticsStaleBannerText,
} from './statisticsCopy'
import { StatisticsSession } from './statisticsSession'

type LoadBox = { resolve?: (load: StatisticsLoad) => void }
type PushBox = { push?: (load: StatisticsLoad) => void }

describe('StatisticsSession retry', () => {
  it('is explicit, calls observe once on double Retry, and keeps stale data on failure', async () => {
    const stale = statisticsStaleLoad('30d')
    let first = true
    const held: LoadBox = {}
    let observeCount = 0
    const port = stubEnginePort({
      observeStatistics(_range, onUpdate) {
        observeCount += 1
        if (first) {
          first = false
          queueMicrotask(() => onUpdate(stale))
          return noopObservation('stats-first')
        }
        let active = true
        void new Promise<StatisticsLoad>((resolve) => {
          held.resolve = resolve
        }).then((load) => {
          if (active) onUpdate(load)
        })
        return {
          id: noopObservation('stats-held').id,
          cancel() {
            active = false
          },
        }
      },
    })
    const session = new StatisticsSession(createLoadStatisticsUseCase(port))
    session.start()
    await flushMicrotasks()
    expect(session.getState().load.kind).toBe('stale')
    const loadBefore = session.getState().load
    if (loadBefore.kind !== 'stale') throw new Error('stale')
    const tasksBefore = loadBefore.observation.tasksRun
    expect(observeCount).toBe(1)

    session.retry()
    session.retry()
    expect(observeCount).toBe(2)
    expect(session.getState().retryInFlight).toBe(true)

    held.resolve?.(statisticsErrorLoad('30d'))
    await flushMicrotasks()
    expect(session.getState().retryInFlight).toBe(false)
    expect(session.getState().load.kind).toBe('stale')
    const loadAfter = session.getState().load
    if (loadAfter.kind !== 'stale') throw new Error('stale')
    expect(loadAfter.observation.tasksRun).toBe(tasksBefore)
    expect(loadAfter.reason).toBe('')
    expect(statisticsStaleBannerText(loadAfter.reason)).toBe(
      STATISTICS_STALE_BANNER_DEFAULT,
    )
  })

  it('ignores loading mid-retry and keeps stale data until a result', async () => {
    const stale = statisticsStaleLoad('30d')
    const box: PushBox = {}
    let first = true
    const port = stubEnginePort({
      observeStatistics(_range, onUpdate) {
        if (first) {
          first = false
          queueMicrotask(() => onUpdate(stale))
          return noopObservation('stats-first')
        }
        box.push = onUpdate
        return noopObservation('stats-retry')
      },
    })
    const session = new StatisticsSession(createLoadStatisticsUseCase(port))
    session.start()
    await flushMicrotasks()
    session.retry()
    expect(session.getState().retryInFlight).toBe(true)
    box.push?.({ kind: 'loading' })
    expect(session.getState().retryInFlight).toBe(true)
    expect(session.getState().load.kind).toBe('stale')
    box.push?.(statisticsErrorLoad('30d'))
    expect(session.getState().retryInFlight).toBe(false)
    expect(session.getState().load.kind).toBe('stale')
  })

  it('ignores a late retry answer after a range change mid-retry', async () => {
    const stale = statisticsStaleLoad('30d')
    const box: PushBox = {}
    let first = true
    const port = stubEnginePort({
      observeStatistics(range, onUpdate) {
        if (first) {
          first = false
          queueMicrotask(() => onUpdate(stale))
          return noopObservation('stats-first')
        }
        if (range === '30d') {
          box.push = onUpdate
          return noopObservation('stats-retry-30d')
        }
        queueMicrotask(() => onUpdate(statisticsLoadFor('7d')))
        return noopObservation('stats-7d')
      },
    })
    const session = new StatisticsSession(createLoadStatisticsUseCase(port))
    session.start()
    await flushMicrotasks()
    session.retry()
    expect(session.getState().retryInFlight).toBe(true)
    session.selectRange('7d')
    await flushMicrotasks()
    expect(session.getState().selectedRange).toBe('7d')
    expect(session.getState().load.kind).toBe('ready')
    box.push?.(statisticsLoadFor('30d'))
    expect(session.getState().selectedRange).toBe('7d')
    expect(session.getState().load.kind).toBe('ready')
    const load = session.getState().load
    if (load.kind !== 'ready') throw new Error('ready')
    expect(load.observation.range).toBe('7d')
  })

  it('ignores a late retry answer after dispose', async () => {
    const stale = statisticsStaleLoad('30d')
    const box: PushBox = {}
    let first = true
    const port = stubEnginePort({
      observeStatistics(_range, onUpdate) {
        if (first) {
          first = false
          queueMicrotask(() => onUpdate(stale))
          return noopObservation('stats-first')
        }
        box.push = onUpdate
        return noopObservation('stats-retry')
      },
    })
    const session = new StatisticsSession(createLoadStatisticsUseCase(port))
    session.start()
    await flushMicrotasks()
    session.retry()
    session.dispose()
    box.push?.(statisticsLoadFor('30d'))
    expect(session.getState().load.kind).toBe('stale')
  })

  it('replaces error with ready after a successful Retry', async () => {
    const sequence = [
      statisticsErrorLoad('30d'),
      statisticsLoadFor('30d'),
    ]
    let index = 0
    const port = stubEnginePort({
      observeStatistics(_range, onUpdate) {
        const load = sequence[Math.min(index, sequence.length - 1)]!
        index += 1
        queueMicrotask(() => onUpdate(load))
        return noopObservation(`stats-seq-${index}`)
      },
    })
    const session = new StatisticsSession(createLoadStatisticsUseCase(port))
    session.start()
    await flushMicrotasks()
    expect(session.getState().load.kind).toBe('unavailable')
    session.retry()
    await flushMicrotasks()
    expect(index).toBe(2)
    expect(session.getState().load.kind).toBe('ready')
    expect(session.getState().retryInFlight).toBe(false)
  })
})
