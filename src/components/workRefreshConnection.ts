import { createContext, useContext } from 'react'

export type WorkRefreshConnectionValue = {
  /** Failure message for the connection tip; null when clear. */
  readonly failureMessage: string | null
  /** Any managed-runtime gate replaces the route screen. */
  readonly gateShowing: boolean
  /** Preview seed: open the tip on first paint. */
  readonly tipOpenInitially: boolean
}

export const WorkRefreshConnectionContext =
  createContext<WorkRefreshConnectionValue>({
    failureMessage: null,
    gateShowing: false,
    tipOpenInitially: false,
  })

export function useWorkRefreshConnection(): WorkRefreshConnectionValue {
  return useContext(WorkRefreshConnectionContext)
}
