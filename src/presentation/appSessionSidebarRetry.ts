import type { RuntimeGateSession } from './runtimeGateSession'
import type { RuntimeGateAction } from '../model'

export function dispatchRuntimeGateAction(
  session: RuntimeGateSession,
  action: RuntimeGateAction | 'recheck',
): void {
  if (action === 'recheck') {
    session.recheck()
    return
  }
  session.runAction(action)
}
