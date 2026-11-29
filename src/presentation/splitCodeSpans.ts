/** Split backtick-delimited code spans. An unmatched backtick stays literal. */
export function splitCodeSpans(
  text: string,
): readonly { readonly code: boolean; readonly text: string }[] {
  const spans: { code: boolean; text: string }[] = []
  let i = 0
  while (i < text.length) {
    const open = text.indexOf('`', i)
    if (open === -1) {
      spans.push({ code: false, text: text.slice(i) })
      break
    }
    const close = text.indexOf('`', open + 1)
    if (close === -1) {
      spans.push({ code: false, text: text.slice(i) })
      break
    }
    if (close === open + 1) {
      // Skip empty code spans (``); keep surrounding plain text only.
      if (open > i) {
        spans.push({ code: false, text: text.slice(i, open) })
      }
      i = close + 1
      continue
    }
    if (open > i) {
      spans.push({ code: false, text: text.slice(i, open) })
    }
    spans.push({ code: true, text: text.slice(open + 1, close) })
    i = close + 1
  }
  return spans
}

/** Join span texts so announcements never speak the backtick characters. */
export function stripCodeSpanMarks(text: string): string {
  return splitCodeSpans(text)
    .map((span) => span.text)
    .join('')
}
