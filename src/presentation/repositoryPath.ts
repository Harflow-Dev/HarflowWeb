/**
 * Repository picker path helpers (HarflowDesign 56b49cb / repository-picker.md).
 * Presentation only — paths are fixtures, not filesystem probes.
 */

/** Last path component, as the closed pill and chip name show. */
export function repositoryPathName(path: string): string {
  const trimmed = path.replace(/\/+$/, '')
  const parts = trimmed.split('/')
  return parts[parts.length - 1] ?? ''
}

/**
 * Middle truncation: keep `keep` characters of the name, larger half at the
 * start, around one ellipsis (Design middleTruncate).
 */
export function middleTruncateName(name: string, keep: number): string {
  if (keep >= name.length) return name
  if (keep <= 1) return `${name.charAt(0)}…`
  const head = Math.ceil(keep / 2)
  const tail = keep - head
  return `${name.slice(0, head)}…${tail > 0 ? name.slice(name.length - tail) : ''}`
}

/**
 * Character budget for a Recent chip label inside the repository popover.
 * Derived from the drawing (chip as wide as the row, ~312pt text): the
 * 47-character onboarding name stays whole; 55-character worktree names
 * are middle-truncated.
 */
export const RECENT_CHIP_CHAR_BUDGET = 48

/**
 * Binary-search the longest middle-truncated label that fits `maxChars`
 * (character budget stand-in for measured chip width in jsdom).
 */
export function fitMiddleTruncatedLabel(
  name: string,
  maxChars: number,
): string {
  if (maxChars <= 0) return ''
  if (name.length <= maxChars) return name
  if (maxChars === 1) return '…'
  let lo = 1
  let hi = name.length - 1
  let best = '…'
  while (lo <= hi) {
    const mid = (lo + hi) >> 1
    const candidate = middleTruncateName(name, mid)
    if (candidate.length <= maxChars) {
      best = candidate
      lo = mid + 1
    } else {
      hi = mid - 1
    }
  }
  return best
}

/** Normalize a typed path before existence check (trim; strip trailing slash). */
export function normalizeRepositoryPath(path: string): string {
  return path.trim().replace(/\/+$/, '')
}

/**
 * Typed path check when the field is committed (blur / Return) or at Start.
 * A blank field is not an error. Missing folder → true (invalid).
 */
export function isRepositoryPathMissing(
  path: string,
  existing: readonly string[],
): boolean {
  const normalized = normalizeRepositoryPath(path)
  if (normalized === '') return false
  const known = new Set(existing.map((p) => normalizeRepositoryPath(p)))
  return !known.has(normalized)
}

export const REPOSITORY_EMPTY_STATUS = 'Choose a repository to continue.'
export const REPOSITORY_MISSING_STATUS = 'Choose an existing folder.'
