import type { RuntimeGateAction, RuntimeGateState } from '../model'
import {
  RUNTIME_GATE_ACTION_RETRY_SETUP,
  RUNTIME_GATE_TITLE,
} from './runtimeGateCopy'

/** Sidebar chrome while a gate is showing. */
export type RuntimeGateSidebarMode =
  | 'hidden'
  | 'gate_line'
  | 'nav_only'
  | 'populated'

export type RuntimeGateDetailRow = {
  readonly label: string
  readonly value: string
}

export type RuntimeGateFields = {
  readonly title: string
  readonly body: string
  readonly status: string | null
  readonly statusIsFailure: boolean
  readonly actionLabel: string | null
  readonly action: RuntimeGateAction | 'recheck' | null
  readonly sidebarMode: RuntimeGateSidebarMode
  readonly stateKind: RuntimeGateState['kind'] | 'loading' | 'unavailable'
  readonly rows: readonly RuntimeGateDetailRow[]
  readonly engineStyle: boolean
}

export function withKind(
  fields: Omit<RuntimeGateFields, 'stateKind'>,
  stateKind: RuntimeGateFields['stateKind'],
): RuntimeGateFields {
  return { ...fields, stateKind }
}

export function plain(
  titleKey: keyof typeof RUNTIME_GATE_TITLE,
  body: string,
  sidebarMode: RuntimeGateSidebarMode,
): Omit<RuntimeGateFields, 'stateKind'> {
  return {
    title: RUNTIME_GATE_TITLE[titleKey],
    body,
    status: null,
    statusIsFailure: false,
    actionLabel: null,
    action: null,
    sidebarMode,
    rows: [],
    engineStyle: false,
  }
}

export function actioned(
  titleKey: keyof typeof RUNTIME_GATE_TITLE,
  body: string,
  actionLabel: string,
  action: RuntimeGateAction,
  sidebarMode: RuntimeGateSidebarMode,
): Omit<RuntimeGateFields, 'stateKind'> {
  return {
    title: RUNTIME_GATE_TITLE[titleKey],
    body,
    status: null,
    statusIsFailure: false,
    actionLabel,
    action,
    sidebarMode,
    rows: [],
    engineStyle: false,
  }
}

export function statused(
  titleKey: keyof typeof RUNTIME_GATE_TITLE,
  body: string,
  status: string,
  statusIsFailure: boolean,
  sidebarMode: RuntimeGateSidebarMode,
): Omit<RuntimeGateFields, 'stateKind'> {
  return {
    title: RUNTIME_GATE_TITLE[titleKey],
    body,
    status,
    statusIsFailure,
    actionLabel: null,
    action: null,
    sidebarMode,
    rows: [],
    engineStyle: false,
  }
}

export function failure(
  titleKey: keyof typeof RUNTIME_GATE_TITLE,
  body: string,
  message: string,
  action: 'retry_setup',
  sidebarMode: RuntimeGateSidebarMode,
): Omit<RuntimeGateFields, 'stateKind'> {
  return {
    title: RUNTIME_GATE_TITLE[titleKey],
    body,
    status: message,
    statusIsFailure: true,
    actionLabel: RUNTIME_GATE_ACTION_RETRY_SETUP,
    action,
    sidebarMode,
    rows: [],
    engineStyle: false,
  }
}
