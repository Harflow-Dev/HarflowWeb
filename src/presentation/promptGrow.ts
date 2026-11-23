/**
 * Prompt grow-to-cap classification (centered composer amendment, Design 9d64bfd).
 * Asserted through state/attributes — not computed CSS.
 */

export const PROMPT_LINE_CAP = 6

export type PromptGrowKind = 'one' | 'growing' | 'capped'

/**
 * Classifies scrollHeight against the six-line cap.
 * Uses the same arithmetic as the Design amendment (line × cap + padding).
 */
export function classifyPromptGrow(
  scrollHeight: number,
  lineHeight: number,
  verticalExtra: number,
): PromptGrowKind {
  const one = lineHeight + verticalExtra
  const cap = lineHeight * PROMPT_LINE_CAP + verticalExtra
  if (scrollHeight > cap) return 'capped'
  if (scrollHeight > one + 0.5) return 'growing'
  return 'one'
}

export function promptCapHeight(
  lineHeight: number,
  verticalExtra: number,
): number {
  return lineHeight * PROMPT_LINE_CAP + verticalExtra
}
