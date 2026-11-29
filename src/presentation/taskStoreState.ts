import type { TaskStoreFact, TaskStoreLoad } from '../model'

export type TaskStoreRefusalFact = Extract<
  TaskStoreFact,
  { kind: 'incompatible' | 'interrupted' }
>

export type TaskStoreScreenState = {
  readonly load: TaskStoreLoad
  readonly retainedRefusal: TaskStoreRefusalFact | null
  readonly inspectInFlight: boolean
}

export function initialTaskStoreState(): TaskStoreScreenState {
  return {
    load: { kind: 'loading' },
    retainedRefusal: null,
    inspectInFlight: false,
  }
}

export function isTaskStoreRefusal(
  fact: TaskStoreFact,
): fact is TaskStoreRefusalFact {
  return fact.kind === 'incompatible' || fact.kind === 'interrupted'
}
