import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vitest'
import type { GameModule } from '@sdk/types'
import { resetSessionIo, setSessionIo, useSessionStore, type SessionIo } from '@host/stores/session'
import { planCloudWrites } from '@host/steamCloud'
import { dummyModule } from './dummyModule'

const enc = (s: string) => new TextEncoder().encode(s)

describe('planCloudWrites', () => {
  it('writes each changed slot once and reads the account from the mirror path', () => {
    const bytes = enc('aa')
    const plans = planCloudWrites(
      2445690,
      ['SaveData_0'],
      [
        { relativePath: 'SaveData_0', bytes },
        { relativePath: '136330193/SaveData_0', bytes }
      ],
      [
        { relativePath: 'SaveData_0' },
        { relativePath: '136330193/SaveData_0' }
      ]
    )
    expect(plans).toHaveLength(1)
    expect(plans[0]).toMatchObject({
      appId: 2445690,
      accountId: '136330193',
      fileName: 'SaveData_0'
    })
    expect(plans[0]!.bytes).toEqual(bytes)
  })

  it('skips files the game does not mirror to steam', () => {
    expect(
      planCloudWrites(2445690, ['SaveData_0'], [{ relativePath: 'History_0', bytes: enc('h') }], [])
    ).toEqual([])
  })
})

describe('session steam cloud', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    resetSessionIo()
  })

  function cloudModule(): GameModule<{ gold: number }> {
    return {
      ...dummyModule,
      catalog: { ...dummyModule.catalog, steamAppId: 2445690 },
      cloudFileNames: ['SaveData_0'],
      locate: { windowsPathTemplates: [], identifyAnyOf: ['SaveData_0', '136330193/SaveData_0'] },
      listSlots() {
        return [
          {
            id: 'SaveData_0',
            exists: true,
            readable: true,
            sessionFiles: ['SaveData_0', '136330193/SaveData_0']
          }
        ]
      },
      parse(files) {
        const save = files.find((file) => file.relativePath === 'SaveData_0')
        return { gold: Number.parseInt(new TextDecoder().decode(save?.bytes ?? enc('0')), 10) }
      },
      serialize(state) {
        const bytes = enc(String(state.gold))
        return [
          { relativePath: 'SaveData_0', bytes },
          { relativePath: '136330193/SaveData_0', bytes: new Uint8Array(bytes) }
        ]
      }
    }
  }

  it('asks the cloud cache to store the edited slot for that steam account', async () => {
    const calls: Array<{ accountId: string | null; fileName: string; text: string }> = []
    const io = memoryIo({
      SaveData_0: enc('10'),
      '136330193/SaveData_0': enc('10')
    })
    io.writeSteamCloud = async (input) => {
      calls.push({
        accountId: input.accountId,
        fileName: input.fileName,
        text: new TextDecoder().decode(input.bytes)
      })
      return { written: true, detail: 'ok' }
    }
    setSessionIo(io)
    const store = useSessionStore()
    await store.openGame(cloudModule(), 'D:\\saves')
    await store.loadSlot('SaveData_0')
    store.mutate((state) => ({ gold: (state as { gold: number }).gold + 1 }))

    await store.save()

    expect(calls).toEqual([{ accountId: '136330193', fileName: 'SaveData_0', text: '11' }])
    expect(store.lastSave).toMatchObject({ kind: 'saved', cloud: 'written' })
  })

  it('keeps the local save and reports a missing cloud cache', async () => {
    const io = memoryIo({ SaveData_0: enc('10') })
    io.writeSteamCloud = async () => ({ written: false, detail: 'not-found' })
    setSessionIo(io)
    const store = useSessionStore()
    await store.openGame(cloudModule(), 'D:\\saves')
    await store.loadSlot('SaveData_0')
    store.mutate((state) => ({ gold: 11 }))

    await store.save()

    expect(io.files['SaveData_0']).toEqual(enc('11'))
    expect(store.lastSave).toMatchObject({ kind: 'saved', cloud: 'missing' })
    expect(store.dirty).toBe(false)
  })
})

function memoryIo(initial: Record<string, Uint8Array>): SessionIo & { files: Record<string, Uint8Array> } {
  const files: Record<string, Uint8Array> = { ...initial }
  return {
    files,
    async listDirNames() {
      return Object.keys(files)
    },
    async readFileBytes(_dir, relativePath) {
      const bytes = files[relativePath]
      if (!bytes) throw new Error('ENOENT')
      return new Uint8Array(bytes)
    },
    async writeAtomic(_dir, relativePath, bytes) {
      files[relativePath] = new Uint8Array(bytes)
      return 'bak'
    },
    async listBackups() {
      return []
    },
    async restoreBackup() {},
    async deleteBackup() {}
  }
}
