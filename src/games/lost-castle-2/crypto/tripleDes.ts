/**
 * Lost Castle 2 slot files: Base64( 3DES-CBC-PKCS7( UTF-8 JSON ) ).
 * Key: ASCII "HUNTER!!" then 16 zero bytes. IV: ASCII "HUNTER11".
 * Uint8Array / atob / btoa only — must run in the Tauri WebView (no Node Buffer).
 */
import forge from 'node-forge'
import { ModuleError } from '@sdk/error'

const KEY = new Uint8Array(24)
KEY.set([0x48, 0x55, 0x4e, 0x54, 0x45, 0x52, 0x21, 0x21])
const IV = new TextEncoder().encode('HUNTER11')

function bytesToBinaryString(bytes: Uint8Array): string {
  let s = ''
  for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]!)
  return s
}

function binaryStringToBytes(s: string): Uint8Array {
  const out = new Uint8Array(s.length)
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i) & 0xff
  return out
}

function base64ToBytes(b64: string): Uint8Array {
  return binaryStringToBytes(atob(b64))
}

function bytesToBase64(bytes: Uint8Array): string {
  return btoa(bytesToBinaryString(bytes))
}

function decryptBlocks(bytes: Uint8Array): string {
  const decipher = forge.cipher.createDecipher('3DES-CBC', bytesToBinaryString(KEY))
  decipher.start({ iv: bytesToBinaryString(IV) })
  decipher.update(forge.util.createBuffer(bytesToBinaryString(bytes)))
  if (!decipher.finish()) throw new ModuleError('DECRYPT_FAILED', [])
  return new TextDecoder().decode(binaryStringToBytes(decipher.output.getBytes()))
}

/** Decode a slot file to the Newtonsoft JSON text. Throws DECRYPT_FAILED. */
export function decryptSave(fileBytes: Uint8Array): string {
  const b64 = new TextDecoder().decode(fileBytes).replace(/\s+/g, '')
  if (!b64) throw new ModuleError('DECRYPT_FAILED', [])
  let cipher: Uint8Array
  try {
    cipher = base64ToBytes(b64)
  } catch {
    throw new ModuleError('DECRYPT_FAILED', [])
  }
  try {
    const plain = decryptBlocks(cipher)
    if (!plain.startsWith('{')) throw new ModuleError('DECRYPT_FAILED', [])
    return plain
  } catch (e) {
    if (e instanceof ModuleError) throw e
    throw new ModuleError('DECRYPT_FAILED', [])
  }
}

/** Encrypt JSON text to the on-disk Base64 form. No line breaks, no trailing newline. */
export function encryptSave(plaintext: string): Uint8Array {
  const plainBytes = new TextEncoder().encode(plaintext)
  const cipher = forge.cipher.createCipher('3DES-CBC', bytesToBinaryString(KEY))
  cipher.start({ iv: bytesToBinaryString(IV) })
  cipher.update(forge.util.createBuffer(bytesToBinaryString(plainBytes)))
  if (!cipher.finish()) throw new ModuleError('ENCRYPT_FAILED', ['3des'])
  const encrypted = binaryStringToBytes(cipher.output.getBytes())
  return new TextEncoder().encode(bytesToBase64(encrypted))
}
