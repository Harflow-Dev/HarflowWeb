import type { ReactNode } from 'react'
import {
  WorkRefreshConnectionContext,
  type WorkRefreshConnectionValue,
} from './workRefreshConnection'

export function WorkRefreshConnectionProvider({
  value,
  children,
}: {
  readonly value: WorkRefreshConnectionValue
  readonly children: ReactNode
}) {
  return (
    <WorkRefreshConnectionContext.Provider value={value}>
      {children}
    </WorkRefreshConnectionContext.Provider>
  )
}
