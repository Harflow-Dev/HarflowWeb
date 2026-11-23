import type {
  RuntimeGateAction,
  RuntimeGateActionOutcome,
} from '../model'
import type { EnginePort } from './enginePort'

export type PerformRuntimeGateActionUseCase = {
  perform(action: RuntimeGateAction): Promise<RuntimeGateActionOutcome>
}

export function createPerformRuntimeGateActionUseCase(
  engine: EnginePort,
): PerformRuntimeGateActionUseCase {
  return {
    perform(action) {
      return engine.performRuntimeGateAction(action)
    },
  }
}
