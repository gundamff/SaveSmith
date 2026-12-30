import { readFileSync } from 'node:fs'
import path from 'node:path'
import { createSSRApp, defineComponent, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { describe, expect, it } from 'vitest'
import RemoteNotices from '../src/host/components/RemoteNotices.vue'

const ROOT = path.resolve(__dirname, '..')

describe('RemoteNotices boolean prop defaults', () => {
  it('Vue casts omitted Boolean props to false when no default is set', async () => {
    let seen: { showUpdate: boolean; showAnnouncements: boolean } | undefined
    const Child = defineComponent({
      props: {
        showUpdate: { type: Boolean, required: false },
        showAnnouncements: { type: Boolean, required: false }
      },
      setup(props) {
        seen = {
          showUpdate: props.showUpdate,
          showAnnouncements: props.showAnnouncements
        }
        return () => h('div')
      }
    })
    await renderToString(createSSRApp({ render: () => h(Child) }))
    expect(seen).toEqual({ showUpdate: false, showAnnouncements: false })
  })

  it('keeps omitted showUpdate/showAnnouncements true so LibraryPage bare <RemoteNotices /> shows banners', () => {
    const props = RemoteNotices.props as Record<
      string,
      { default?: boolean | (() => boolean); type?: unknown }
    >
    const showUpdateDefault =
      typeof props.showUpdate?.default === 'function'
        ? props.showUpdate.default()
        : props.showUpdate?.default
    const showAnnouncementsDefault =
      typeof props.showAnnouncements?.default === 'function'
        ? props.showAnnouncements.default()
        : props.showAnnouncements?.default

    expect(showUpdateDefault).toBe(true)
    expect(showAnnouncementsDefault).toBe(true)
  })

  it('LibraryPage mounts RemoteNotices without forcing banners off', () => {
    const text = readFileSync(path.join(ROOT, 'src/host/components/LibraryPage.vue'), 'utf8')
    expect(text).toMatch(/<RemoteNotices\s*\/>/)
    expect(text).not.toMatch(/:show-announcements="false"/)
    expect(text).not.toMatch(/:show-update="false"/)
  })

  it('EditorPage still hides global announcement and update banners', () => {
    const text = readFileSync(path.join(ROOT, 'src/host/components/EditorPage.vue'), 'utf8')
    expect(text).toMatch(/:show-update="false"/)
    expect(text).toMatch(/:show-announcements="false"/)
  })
})
