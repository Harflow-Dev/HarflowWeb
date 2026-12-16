/**
 * Workflow question copy (HarflowDesign 461e10c,
 * v2/scripts/states-workflow-questions.js; approved 2026-11-17).
 */
export const WORKFLOW_QUESTION_COPY = {
  head: 'Asks a question',
  shared: 'The caller and Harflow can both answer this question.',
  answerLabel: 'Your answer',
  answerPlaceholder: 'Type an answer',
  send: 'Send answer',
  offeredLead: 'Choose one of the offered answers.',
  unavailable: 'Harflow could not read this request right now.',
  tryAgain: 'Try again',
  stillUnavailable: 'Still unavailable. Your draft is kept.',
  answeredByCaller: 'Already answered by the caller',
  answeredByMonitor: 'Already answered in Harflow',
  savedDraft: 'Your saved draft',
} as const
