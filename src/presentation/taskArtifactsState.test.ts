import { describe, expect, it } from 'vitest'
import type { TaskArtifact } from '../model'
import {
  applyMoreArtifactsRead,
  type TaskArtifactsPaneState,
} from './taskArtifactsState'

const item: TaskArtifact = {
  artifactId: 'a1',
  path: 'out/report.md',
  kind: 'report',
  note: 'Report',
  registeredAt: '2026-12-01T10:00:00Z',
  provenance: 'engine_output',
  availability: 'available',
  observedAt: '2026-12-01T10:00:00Z',
}

describe('applyMoreArtifactsRead', () => {
  it('keeps the loaded rows and offers reload when the next page is unavailable', () => {
    const loaded: TaskArtifactsPaneState = {
      status: 'ready',
      items: [item],
      count: 3,
      nextCursor: 'c1',
      hasMore: true,
      more: 'loading',
    }
    const next = applyMoreArtifactsRead(loaded, { kind: 'unavailable' })
    expect(next).toEqual({ ...loaded, more: 'refused' })
    expect(next.items).toEqual([item])
  })
})
