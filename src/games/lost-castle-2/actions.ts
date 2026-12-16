import type { ActionSpec } from '@sdk/types'
import type { Lc2State } from './parse'

export function actions(_state: Lc2State): ActionSpec[] {
  return []
}

export function applyAction(state: Lc2State, _id: string): Lc2State {
  return state
}
