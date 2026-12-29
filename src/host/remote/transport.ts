import { isTauri } from '@tauri-apps/api/core'
import { fetchRemoteManifestText } from '../tauri'

/**
 * `fetch`-shaped adapter over the native manifest command.
 * Gitee raw sends no CORS header, so the WebView cannot read it directly.
 */
export function nativeManifestFetch(timeoutMs: number): typeof fetch {
  const adapter = async (input: RequestInfo | URL): Promise<Response> => {
    const text = await fetchRemoteManifestText(String(input), timeoutMs)
    return new Response(text, { status: 200 })
  }
  return adapter as typeof fetch
}

export function defaultManifestFetch(timeoutMs: number): typeof fetch | undefined {
  return isTauri() ? nativeManifestFetch(timeoutMs) : globalThis.fetch
}
