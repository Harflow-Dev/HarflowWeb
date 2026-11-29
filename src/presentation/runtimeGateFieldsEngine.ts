import type { RuntimeGateState } from '../model'
import {
  RUNTIME_GATE_ACTION_RETRY,
  RUNTIME_GATE_BODY,
  RUNTIME_GATE_TITLE,
} from './runtimeGateCopy'
import { withKind, type RuntimeGateFields } from './runtimeGateFieldsShared'

type EngineState = Extract<
  RuntimeGateState,
  { kind: 'contract_refused' | 'capability_missing' }
>

export function engineGateFields(state: EngineState): RuntimeGateFields {
  switch (state.kind) {
    case 'contract_refused':
      return withKind(
        {
          title: RUNTIME_GATE_TITLE.contract_refused,
          body: RUNTIME_GATE_BODY.contract_refused,
          status: state.message,
          statusIsFailure: true,
          actionLabel: RUNTIME_GATE_ACTION_RETRY,
          action: 'recheck',
          sidebarMode: 'gate_line',
          rows: [],
          engineStyle: true,
        },
        'contract_refused',
      )
    case 'capability_missing':
      return withKind(
        {
          title: RUNTIME_GATE_TITLE.capability_missing,
          body: RUNTIME_GATE_BODY.capability_missing,
          status: state.message,
          statusIsFailure: true,
          actionLabel: RUNTIME_GATE_ACTION_RETRY,
          action: 'recheck',
          sidebarMode: 'gate_line',
          rows: [{ label: 'Code', value: state.code }],
          engineStyle: true,
        },
        'capability_missing',
      )
  }
}
