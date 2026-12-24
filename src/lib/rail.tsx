import { createContext, useContext, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

/**
 * The left rail is shared by the shell and the page: pages port their
 * context actions (sort, toggles, reset) into the slot under the nav, the way
 * ProsperoStore TV keeps its actions in the rail.
 */
export const RailSlotContext = createContext<HTMLElement | null>(null)

export function useRailSlot(node: ReactNode) {
  const target = useContext(RailSlotContext)
  if (!target) return null
  return createPortal(node, target)
}
