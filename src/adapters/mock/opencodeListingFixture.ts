/**
 * Truncated Opencode backend-models listing (illustrative 400 rows).
 */

import { asModelId, type BackendModelsListing } from '../../model'
import { listingBase } from './backendModelsFixtures'

const OPENCODE_NAMED: readonly {
  readonly id: string
  readonly label: string
}[] = [
  { id: 'opencode/beam-free', label: 'Beam Free' },
  { id: 'opencode/big-pickle', label: 'Big Pickle' },
  { id: 'anthropic/claude-opus-4-5', label: 'Claude Opus 4.5 (latest)' },
  { id: 'openai/gpt-5', label: 'GPT-5' },
  { id: 'opencode-go/deepseek-v4-pro', label: 'DeepSeek V4 Pro' },
  { id: 'opencode-go/gpt-5.6-luna', label: 'GPT-5.6 Luna' },
]

/** Truncated Opencode listing (400 illustrative rows). */
export function opencodeTruncatedListing(
  droppedCount = 0,
): BackendModelsListing {
  const models = OPENCODE_NAMED.map((row) => ({
    id: asModelId(row.id),
    label: row.label,
    default: null as boolean | null,
    effort_levels: null as readonly string[] | null,
  }))
  for (let i = models.length + 1; models.length < 400; i += 1) {
    const n = String(i).padStart(3, '0')
    models.push({
      id: asModelId(`openrouter/community/model-${n}`),
      label: `Community model ${i}`,
      default: null,
      effort_levels: null,
    })
  }
  return listingBase('opencode', {
    state: 'available',
    source: 'cli_output',
    truncated: true,
    dropped_count: droppedCount,
    models,
  })
}
