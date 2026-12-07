import type { ViewSpec } from '@sdk/types'
import CodexTab from './CodexTab.vue'
import FavorabilityTab from './FavorabilityTab.vue'
import ResourcesTab from './ResourcesTab.vue'

export const re2IraViews: ViewSpec[] = [
  { id: 'resources', labelKey: 'r2ira.tabs.resources', component: ResourcesTab },
  { id: 'favorability', labelKey: 'r2ira.tabs.favorability', component: FavorabilityTab },
  { id: 'codex', labelKey: 'r2ira.tabs.codex', component: CodexTab }
]