<script setup lang="ts">
import { computed, watch } from 'vue'
import { locale, t } from '../i18n'
import { remoteDebug } from '../remote/debugLog'
import {
  activeAnnouncements,
  dismissAnnouncement,
  dismissGameNotice,
  dismissUpdateBanner,
  gameNotices,
  gameVerifiedBuilds,
  latestRemoteVersion,
  noticeText,
  releasesUrl,
  remoteManifestLoaded,
  updateAvailable
} from '../remote/service'
import { openExternal } from '../tauri'

const props = withDefaults(
  defineProps<{
    /** When set, also show that game's compatibility notices. */
    gameId?: string | null
    /**
     * Library omits these (default true). Editor passes false to hide global banners.
     * Vue Boolean props without a default cast omitted values to false — always set defaults.
     */
    showUpdate?: boolean
    showAnnouncements?: boolean
  }>(),
  {
    showUpdate: true,
    showAnnouncements: true
  }
)

const gameNoticeList = computed(() => gameNotices(props.gameId))
const verifiedBuilds = computed(() => gameVerifiedBuilds(props.gameId))

const hasContent = computed(() => {
  const update = props.showUpdate && updateAvailable.value
  const ann = props.showAnnouncements && activeAnnouncements.value.length > 0
  const game = gameNoticeList.value.length > 0 || verifiedBuilds.value.length > 0
  return update || ann || game
})

watch(
  remoteManifestLoaded,
  (loaded) => {
    if (!loaded) return
    remoteDebug(
      `display gameId=${props.gameId || '(none)'} showAnnouncements=${props.showAnnouncements} showUpdate=${props.showUpdate} hasAnnouncements=${activeAnnouncements.value.length > 0} updateAvailable=${updateAvailable.value}`
    )
  },
  { immediate: true }
)

function openReleases(): void {
  void openExternal(releasesUrl())
}

function levelClass(level: string): string {
  if (level === 'danger') return 'level-danger'
  if (level === 'warn') return 'level-warn'
  return 'level-info'
}
</script>

<template>
  <div v-if="hasContent" class="remote-notices" role="region" :aria-label="t('remote.regionLabel')">
    <div v-if="showUpdate && updateAvailable" class="banner level-info">
      <div class="body">
        <p class="title">{{ t('remote.updateTitle', latestRemoteVersion()) }}</p>
        <p class="text">{{ t('remote.updateBody') }}</p>
      </div>
      <div class="actions">
        <button type="button" class="primary" @click="openReleases">{{ t('remote.openReleases') }}</button>
        <button type="button" class="ghost" @click="dismissUpdateBanner">{{ t('remote.dismiss') }}</button>
      </div>
    </div>

    <div
      v-for="item in showAnnouncements ? activeAnnouncements : []"
      :key="`a-${item.id}`"
      class="banner"
      :class="levelClass(item.level)"
    >
      <div class="body">
        <p class="title">{{ t('remote.announcementTitle') }}</p>
        <p class="text">{{ noticeText(item, locale) }}</p>
      </div>
      <div class="actions">
        <button type="button" class="ghost" @click="dismissAnnouncement(item.id)">
          {{ t('remote.dismiss') }}
        </button>
      </div>
    </div>

    <div
      v-if="verifiedBuilds.length"
      class="banner level-warn"
    >
      <div class="body">
        <p class="title">{{ t('remote.compatTitle') }}</p>
        <p class="text">{{ t('remote.verifiedBuilds', verifiedBuilds.join(', ')) }}</p>
      </div>
    </div>

    <div
      v-for="item in gameNoticeList"
      :key="`g-${item.id}`"
      class="banner"
      :class="levelClass(item.level)"
    >
      <div class="body">
        <p class="title">{{ t('remote.compatTitle') }}</p>
        <p class="text">{{ noticeText(item, locale) }}</p>
      </div>
      <div class="actions">
        <button
          type="button"
          class="ghost"
          @click="dismissGameNotice(props.gameId || '', item.id)"
        >
          {{ t('remote.dismiss') }}
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.remote-notices {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
  margin: 0 0 1rem;
}

.banner {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.75rem 1rem;
  padding: 0.7rem 0.9rem;
  border-radius: 10px;
  border: 1px solid var(--ss-border, #2a3a48);
}

.level-info {
  background: rgba(61, 154, 139, 0.14);
  border-color: rgba(61, 154, 139, 0.45);
}

.level-warn {
  background: rgba(201, 162, 39, 0.14);
  border-color: rgba(201, 162, 39, 0.5);
}

.level-danger {
  background: rgba(180, 70, 70, 0.16);
  border-color: rgba(200, 90, 90, 0.55);
}

.body {
  min-width: 0;
  flex: 1;
}

.title {
  margin: 0;
  font-size: 0.88rem;
  font-weight: 650;
}

.text {
  margin: 0.25rem 0 0;
  font-size: 0.86rem;
  line-height: 1.45;
  color: #d5e0e6;
  white-space: pre-wrap;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  flex-shrink: 0;
}

button {
  border-radius: 8px;
  border: 1px solid var(--ss-border, #2a3a48);
  background: var(--ss-surface, #1a2430);
  color: inherit;
  padding: 0.32em 0.75em;
  cursor: pointer;
  font: inherit;
  font-size: 0.85rem;
}

button.primary {
  border-color: var(--ss-accent, #3d9a8b);
  background: rgba(61, 154, 139, 0.28);
}

button.ghost:hover,
button.primary:hover {
  border-color: var(--ss-accent, #3d9a8b);
}
</style>
