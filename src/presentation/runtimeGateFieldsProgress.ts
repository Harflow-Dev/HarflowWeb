import type { RuntimeGateState } from '../model'
import {
  RUNTIME_GATE_ACTION_RETRY_LISTING,
  RUNTIME_GATE_BODY,
  RUNTIME_GATE_STATUS,
  RUNTIME_GATE_TITLE,
} from './runtimeGateCopy'
import {
  failure,
  statused,
  withKind,
  type RuntimeGateFields,
} from './runtimeGateFieldsShared'

export function progressGateFields(
  state: Extract<
    RuntimeGateState,
    { kind: 'listing' | 'updating' | 'update_failed' }
  >,
): RuntimeGateFields {
  switch (state.kind) {
    case 'listing': {
      const failed = state.phase === 'failed'
      return {
        title: RUNTIME_GATE_TITLE.listing,
        body: failed
          ? RUNTIME_GATE_BODY.listing_failed
          : RUNTIME_GATE_BODY.listing_pending,
        status: failed ? state.message : null,
        statusIsFailure: failed,
        actionLabel: failed ? RUNTIME_GATE_ACTION_RETRY_LISTING : null,
        action: failed ? 'retry_listing' : null,
        sidebarMode: 'nav_only',
        stateKind: 'listing',
        rows: [],
        engineStyle: false,
      }
    }
    case 'updating':
      return withKind(
        statused(
          'updating',
          RUNTIME_GATE_BODY.updating,
          RUNTIME_GATE_STATUS.updating,
          false,
          'populated',
        ),
        'updating',
      )
    case 'update_failed':
      return {
        ...withKind(
          failure(
            'update_failed',
            RUNTIME_GATE_BODY.update_failed,
            state.message,
            'retry_setup',
            'populated',
          ),
          'update_failed',
        ),
        engineStyle: true,
      }
  }
}
