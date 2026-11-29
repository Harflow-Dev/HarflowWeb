import { describe, expect, it } from 'vitest'
import { splitCodeSpans, stripCodeSpanMarks } from './splitCodeSpans'

describe('splitCodeSpans', () => {
  it('returns empty for empty text', () => {
    expect(splitCodeSpans('')).toEqual([])
  })

  it('keeps an unmatched backtick literal', () => {
    expect(splitCodeSpans('hello `code')).toEqual([
      { code: false, text: 'hello `code' },
    ])
  })

  it('supports adjacent code spans', () => {
    expect(splitCodeSpans('`a``b`')).toEqual([
      { code: true, text: 'a' },
      { code: true, text: 'b' },
    ])
  })

  it('skips empty code spans', () => {
    expect(splitCodeSpans('before `` after')).toEqual([
      { code: false, text: 'before ' },
      { code: false, text: ' after' },
    ])
    expect(stripCodeSpanMarks('title `` body')).toBe('title  body')
  })

  it('handles leading and trailing spans', () => {
    expect(splitCodeSpans('`lead` mid `trail`')).toEqual([
      { code: true, text: 'lead' },
      { code: false, text: ' mid ' },
      { code: true, text: 'trail' },
    ])
    expect(splitCodeSpans('plain `code`')).toEqual([
      { code: false, text: 'plain ' },
      { code: true, text: 'code' },
    ])
  })

  it('stripCodeSpanMarks joins texts without backticks', () => {
    expect(stripCodeSpanMarks('`harflow-ctl` exited 1')).toBe(
      'harflow-ctl exited 1',
    )
  })
})
