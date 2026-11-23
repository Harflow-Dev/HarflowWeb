import { describe, expect, it } from 'vitest'
import { asHarnessId, asModelId, type HarnessOption } from '../model'
import {
  listingBase,
  unavailableListing,
} from '../adapters/mock/backendModelsFixtures'
import {
  droppedSentence,
  modelListingNote,
  modelListingSuggestions,
  unavailableReasonSentence,
} from './modelListingNote'

function harness(
  partial: Partial<HarnessOption> & Pick<HarnessOption, 'label'>,
): HarnessOption {
  return {
    id: asHarnessId('codex'),
    available: true,
    unavailableReason: null,
    defaultModelId: null,
    models: [],
    accessLevels: ['read_only'],
    ...partial,
  }
}

describe('modelListingNote', () => {
  it('maps loading', () => {
    const note = modelListingNote(harness({ label: 'Claude Code' }), {
      kind: 'loading',
    })
    expect(note).toEqual({
      text: 'Loading suggested models… You can still type a model name.',
      showsRetry: false,
    })
  })

  it('maps unsupported listing state', () => {
    const note = modelListingNote(
      harness({ label: 'Codex' }),
      {
        kind: 'ready',
        listing: listingBase('codex', { state: 'unsupported' }),
      },
    )
    expect(note?.text).toBe(
      "Suggested models aren't available for this harness. You can still type a model name.",
    )
  })

  it('maps unknown listing state', () => {
    const note = modelListingNote(
      harness({ label: 'Codex' }),
      {
        kind: 'ready',
        listing: listingBase('codex', { state: 'mystery' }),
      },
    )
    expect(note?.text).toBe(
      "Suggested models aren't available. You can still type a model name.",
    )
  })

  it('maps not_installed', () => {
    const note = modelListingNote(
      harness({ label: 'Antigravity', id: asHarnessId('antigravity') }),
      {
        kind: 'ready',
        listing: listingBase('antigravity', { state: 'not_installed' }),
      },
    )
    expect(note?.text).toBe(
      "Antigravity wasn't found on your PATH — starting this harness may fail.",
    )
  })

  it('maps empty available', () => {
    const note = modelListingNote(harness({ label: 'Codex' }), {
      kind: 'ready',
      listing: listingBase('codex', { state: 'available', models: [] }),
    })
    expect(note?.text).toBe(
      'Codex lists no models. You can still type a model name.',
    )
  })

  it('maps truncated with dropped rows', () => {
    const note = modelListingNote(harness({ label: 'Opencode' }), {
      kind: 'ready',
      listing: listingBase('opencode', {
        state: 'available',
        truncated: true,
        dropped_count: 3,
        models: [
          {
            id: asModelId('a'),
            label: 'A',
            default: null,
            effort_levels: null,
          },
        ],
      }),
    })
    expect(note?.text).toContain('Showing the first 1 models Opencode listed.')
    expect(note?.text).toContain(droppedSentence(3))
  })

  it('tags default suggestions', () => {
    const rows = modelListingSuggestions(harness({ label: 'Cursor' }), {
      kind: 'ready',
      listing: listingBase('cursor', {
        state: 'available',
        models: [
          {
            id: asModelId('auto'),
            label: 'Auto',
            default: true,
            effort_levels: null,
          },
        ],
      }),
    })
    expect(rows[0]).toEqual({ id: 'auto', label: 'Auto', isDefault: true })
  })

  it('does not block typing when acceptsModel is false', () => {
    const note = modelListingNote(
      harness({ label: 'Mistral Vibe', acceptsModel: false }),
      { kind: 'not_read' },
    )
    expect(note?.text).toBe("Model selection isn't available for this harness.")
  })
})

describe('unavailable reasons', () => {
  const cases: Array<{
    reason: Parameters<typeof unavailableReasonSentence>[0]
    source: Parameters<typeof unavailableReasonSentence>[1]
    name: string
    sentence: string
  }> = [
    {
      reason: 'source_missing',
      source: 'harness_cache',
      name: 'Codex',
      sentence: "Codex's model cache wasn't found.",
    },
    {
      reason: 'source_missing',
      source: 'config_aliases',
      name: 'Vibe',
      sentence: "Vibe's model configuration wasn't found.",
    },
    {
      reason: 'source_missing',
      source: 'cli_output',
      name: 'Opencode',
      sentence: "Opencode's model list wasn't found.",
    },
    {
      reason: 'timeout',
      source: null,
      name: 'Opencode',
      sentence: 'Opencode took too long to list its models.',
    },
    {
      reason: 'exit_nonzero',
      source: null,
      name: 'Opencode',
      sentence: 'Opencode stopped with an error while listing its models.',
    },
    {
      reason: 'auth_required',
      source: null,
      name: 'Cursor',
      sentence: 'Cursor needs you to sign in before it can list models.',
    },
    {
      reason: 'unparseable',
      source: null,
      name: 'Opencode',
      sentence: "Opencode's model list couldn't be read.",
    },
    {
      reason: 'output_ceiling',
      source: null,
      name: 'Opencode',
      sentence: "Opencode's model list was too long to read.",
    },
    {
      reason: 'spawn_failed',
      source: null,
      name: 'Opencode',
      sentence: "Opencode couldn't be started to list its models.",
    },
  ]

  it.each(cases)('$reason → $sentence', ({ reason, source, name, sentence }) => {
    expect(unavailableReasonSentence(reason, source, name)).toBe(sentence)
    const note = modelListingNote(harness({ label: name }), {
      kind: 'ready',
      listing: unavailableListing('x', reason!, source),
    })
    expect(note?.showsRetry).toBe(true)
    expect(note?.text).toContain(sentence)
    expect(note?.text).toMatch(/You can still type a model name\.$/)
  })

  it('drops the reason sentence for an unknown reason', () => {
    expect(
      unavailableReasonSentence('weird' as never, null, 'Codex'),
    ).toBeNull()
  })
})

describe('typed model is never blocked by listing', () => {
  it('keeps suggestions empty while loading so free text remains the path', () => {
    expect(
      modelListingSuggestions(harness({ label: 'Claude Code' }), {
        kind: 'loading',
      }),
    ).toEqual([])
  })
})
