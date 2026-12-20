import type {
  TaskCancelObservedBasis,
  TaskCancelObservedState,
} from '../model'

/** Copy for approved state-cancel-partial (HarflowDesign e2bfeba m05-proposal.js). */
export const TASK_CANCEL_COPY = {
  title: 'Cancelled, but sub-tasks are outstanding',
  reportIntro: 'The cancel result reports:',
  notSignalled: 'Not signalled',
  ownerStillSettling: 'Still settling under their own server',
  notRecorded: 'Signalled but not recorded',
  sigkillSurvivors: 'Still running after a forced stop',
  unconverged: 'Never reached by the cascade',
  cascadeIncomplete: ' (cascade incomplete)',
  cascadeLabel: 'Cascade',
  cascadeValue: 'incomplete',
  phaseWrites: 'Phase writes',
  phaseWritesValue: 'some stop signals could not be recorded',
  historyIncomplete: 'History incomplete',
  historyIncompleteValue: 'some descendants may not have been discovered',
  observedIntro:
    'Observed after the stop, over recorded tasks and pending launches:',
  thisTask: 'This task',
  statusReads: 'status reads',
  states: {
    stopped: 'Stopped',
    running: 'Running',
    unknown: 'Unknown',
  } satisfies Record<TaskCancelObservedState, string>,
  bases: {
    observed_settlement: 'observed settlement',
    confirmed_live_identity: 'confirmed live identity',
    proven_not_started: 'proven not started',
    insufficient_evidence: 'insufficient evidence',
  } satisfies Record<TaskCancelObservedBasis, string>,
  coverageComplete: (at: string) => `Coverage complete · read at ${at}.`,
  coverageIncomplete: (at: string, truncated: boolean) =>
    truncated
      ? `Coverage incomplete · truncated · read at ${at}. Rows were dropped by the observation's 64 KiB byte limit, so fewer than 100 rows can be listed and the omitted rows are not shown.`
      : `Coverage incomplete · read at ${at}.`,
  coverageUnknown: (at: string) =>
    `Coverage unknown · read at ${at}. The observation could not be built, so no rows are listed and nothing is inferred about tasks that are not shown.`,
  scope:
    'Refused task documents are not listed as descendants. Builds and other processes outside these tasks are not reported and may still be running.',
} as const

/** Copy for approved task/continue-refused and its chain-stop marker variants. */
export const TASK_REFUSED_COPY = {
  title: 'Continue was refused',
  intro: 'The engine refused this request.',
  /**
   * The engine's display text, shown verbatim and never parsed. The mock
   * carries the HarflowMCP 0.0.14 fixture text; a real adapter passes the
   * refusal's own message.
   */
  engineMessage:
    'Continuation chain was cancelled; start a new task explicitly',
  newTask: 'New task',
  markerStopped: (task: string, at: string) =>
    `The status read reports this chain was cancelled, attributed to ${task}, observed at ${at}.`,
  markerUnattributed:
    'The status read reports this chain was cancelled and names no task as its cause.',
  markerUnknown:
    'The status read could not read the chain-stop marker safely, so nothing is inferred about the chain.',
  markerNotStopped:
    'The status read verified no chain-stop marker under an unchanged task directory.',
  markerAbsent:
    'This engine does not report chain stops, or the status read carried no chain-stop observation.',
} as const
