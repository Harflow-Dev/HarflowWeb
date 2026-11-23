/**
 * Approved centered repository picker states (Design 56b49cb).
 */

import { CENTERED_READY_DRAFT } from './fixtures'
import {
  DESIGN_COMMIT,
  readyWithComposer,
  repoComposer,
} from './centeredStateHelpers'
import {
  RECENT_REPOSITORY_PATHS,
  REPO_PATH_DESIGN,
  REPO_PATH_INVALID,
  REPO_PATH_MCP,
  REPO_PATH_WORKTREE_B,
} from './repositoryPickerFixtures'
import { accepted, base } from './scenarioBase'
import type { ScenarioDefinition } from './scenarios'

const DESIGN = DESIGN_COMMIT

/** Repository picker centered states. */
export const CENTERED_REPOSITORY_SCENARIOS: readonly ScenarioDefinition[] = [
  base({
    id: 'new-task-centered-repository-empty',
    label: 'New task centered repository empty',
    description: `Approved new-task/centered-repository-empty (Design ${DESIGN} / 56b49cb): no recents; Choose repository.`,
    context: readyWithComposer(repoComposer([])),
    startOutcome: accepted,
    holdStart: false,
    seed: {
      prompt: CENTERED_READY_DRAFT,
      openMenu: 'repository',
      repositoryPath: '',
      modelText: '',
    },
  }),
  base({
    id: 'new-task-centered-repository-recents',
    label: 'New task centered repository recents',
    description: `Approved new-task/centered-repository-recents (Design ${DESIGN} / 56b49cb): five recent chips.`,
    context: readyWithComposer(repoComposer(RECENT_REPOSITORY_PATHS)),
    startOutcome: accepted,
    holdStart: false,
    seed: {
      prompt: CENTERED_READY_DRAFT,
      openMenu: 'repository',
      repositoryPath: REPO_PATH_MCP,
      modelText: '',
    },
  }),
  base({
    id: 'new-task-centered-repository-hover',
    label: 'New task centered repository hover',
    description: `Approved new-task/centered-repository-hover (Design ${DESIGN} / 56b49cb): tooltip on a long chip.`,
    context: readyWithComposer(repoComposer(RECENT_REPOSITORY_PATHS)),
    startOutcome: accepted,
    holdStart: false,
    seed: {
      prompt: CENTERED_READY_DRAFT,
      openMenu: 'repository',
      repositoryPath: REPO_PATH_MCP,
      repositoryChipTipPath: REPO_PATH_WORKTREE_B,
      modelText: '',
    },
  }),
  base({
    id: 'new-task-centered-repository-focus',
    label: 'New task centered repository focus',
    description: `Approved new-task/centered-repository-focus (Design ${DESIGN} / 56b49cb): focus ring on HarflowDesign chip.`,
    context: readyWithComposer(repoComposer(RECENT_REPOSITORY_PATHS)),
    startOutcome: accepted,
    holdStart: false,
    seed: {
      prompt: CENTERED_READY_DRAFT,
      openMenu: 'repository',
      repositoryPath: REPO_PATH_MCP,
      repositoryChipFocusPath: REPO_PATH_DESIGN,
      modelText: '',
    },
  }),
  base({
    id: 'new-task-centered-repository-invalid',
    label: 'New task centered repository invalid',
    description: `Approved new-task/centered-repository-invalid (Design ${DESIGN} / 56b49cb): missing folder after commit.`,
    context: readyWithComposer(repoComposer(RECENT_REPOSITORY_PATHS)),
    startOutcome: accepted,
    holdStart: false,
    seed: {
      prompt: CENTERED_READY_DRAFT,
      openMenu: 'repository',
      repositoryPath: REPO_PATH_INVALID,
      repositoryPathInvalid: true,
      modelText: '',
    },
  }),
]
