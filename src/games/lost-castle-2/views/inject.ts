import type { Lc2State } from '../parse'
import { useSessionBindings } from '@host/editorBindings'

export function useLc2Editor() {
  const { state, mutate, rev, trackRev } = useSessionBindings('LC2_EDITOR_INJECT')
  return {
    get save() {
      trackRev()
      return state() as Lc2State
    },
    get rev(): number {
      return rev.value
    },
    markDirty(fn?: () => void) {
      mutate((s) => {
        fn?.()
        return s
      })
    }
  }
}
