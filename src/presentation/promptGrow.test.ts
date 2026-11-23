import { describe, expect, it } from 'vitest'
import { classifyPromptGrow, PROMPT_LINE_CAP } from './promptGrow'

describe('classifyPromptGrow', () => {
  const line = 22
  const pad = 4

  it('classifies one visual line', () => {
    expect(classifyPromptGrow(line + pad, line, pad)).toBe('one')
  })

  it('classifies growing between one and the six-line cap', () => {
    expect(classifyPromptGrow(line * 3 + pad, line, pad)).toBe('growing')
  })

  it('classifies capped past six lines', () => {
    expect(
      classifyPromptGrow(line * PROMPT_LINE_CAP + pad + 1, line, pad),
    ).toBe('capped')
  })
})
