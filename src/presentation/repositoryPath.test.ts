import { describe, expect, it } from 'vitest'
import {
  EXISTING_REPOSITORY_PATHS,
  REPO_PATH_INVALID,
  REPO_PATH_MCP,
} from '../adapters/mock/repositoryPickerFixtures'
import {
  RECENT_CHIP_CHAR_BUDGET,
  fitMiddleTruncatedLabel,
  isRepositoryPathMissing,
  middleTruncateName,
  repositoryPathName,
} from './repositoryPath'

describe('repositoryPathName', () => {
  it('returns the last path component', () => {
    expect(repositoryPathName(REPO_PATH_MCP)).toBe('HarflowMCP')
    expect(repositoryPathName('/Users/me/Code/HarflowMCP/')).toBe('HarflowMCP')
  })
})

describe('middleTruncateName', () => {
  it('keeps start and end around one ellipsis', () => {
    const name =
      'harflow-mac-repository-picker-recent-chips-review-e2f0c3'
    const truncated = middleTruncateName(name, 40)
    expect(truncated).toContain('…')
    expect(truncated.startsWith('harflow')).toBe(true)
    expect(truncated.endsWith('e2f0c3')).toBe(true)
    expect(truncated.length).toBeLessThan(name.length)
  })

  it('returns the full name when it fits', () => {
    expect(middleTruncateName('HarflowMCP', 40)).toBe('HarflowMCP')
  })
})

describe('fitMiddleTruncatedLabel', () => {
  it('fits a long worktree name under a character budget', () => {
    const name =
      'harflow-mac-repository-picker-recent-chips-review-9b41d7'
    const fitted = fitMiddleTruncatedLabel(name, 36)
    expect(fitted.length).toBeLessThanOrEqual(36)
    expect(fitted).toContain('…')
    expect(fitted.endsWith('9b41d7')).toBe(true)
  })

  it('keeps the onboarding name whole under RECENT_CHIP_CHAR_BUDGET', () => {
    const onboarding = 'customer-onboarding-service-integration-tests'
    expect(onboarding.length).toBe(45)
    expect(fitMiddleTruncatedLabel(onboarding, RECENT_CHIP_CHAR_BUDGET)).toBe(
      onboarding,
    )
    const worktree =
      'harflow-mac-repository-picker-recent-chips-review-e2f0c3'
    expect(worktree.length).toBeGreaterThan(RECENT_CHIP_CHAR_BUDGET)
    const fitted = fitMiddleTruncatedLabel(worktree, RECENT_CHIP_CHAR_BUDGET)
    expect(fitted).toContain('…')
    expect(fitted.length).toBeLessThanOrEqual(RECENT_CHIP_CHAR_BUDGET)
  })

  it('does not return two characters when maxChars is at most one', () => {
    expect(fitMiddleTruncatedLabel('abcdefgh', 0)).toBe('')
    expect(fitMiddleTruncatedLabel('abcdefgh', 1).length).toBeLessThanOrEqual(1)
  })
})

describe('isRepositoryPathMissing', () => {
  it('is not an error for a blank field', () => {
    expect(isRepositoryPathMissing('', EXISTING_REPOSITORY_PATHS)).toBe(false)
    expect(isRepositoryPathMissing('   ', EXISTING_REPOSITORY_PATHS)).toBe(
      false,
    )
  })

  it('is checked only against fixture existing folders', () => {
    expect(isRepositoryPathMissing(REPO_PATH_MCP, EXISTING_REPOSITORY_PATHS)).toBe(
      false,
    )
    expect(
      isRepositoryPathMissing(REPO_PATH_INVALID, EXISTING_REPOSITORY_PATHS),
    ).toBe(true)
  })
})
