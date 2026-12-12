import type { ChatErrorCode, ChatTurn } from '../../src/api/chatSchemas.js'
import type { ToolSession } from './tools.js'

/**
 * Antarmuka penyedia model. UI dan handler tidak tahu penyedia mana yang dipakai,
 * jadi mengganti Gemini dengan penyedia lain cukup dengan implementasi baru di sini.
 */
export type ChatProvider = {
  answer: (input: {
    turns: ChatTurn[]
    /** Catatan konteks halaman, disisipkan sebelum pertanyaan terakhir. */
    contextNote?: string
    session: ToolSession
    signal?: AbortSignal
  }) => Promise<string>
}

/** Kegagalan dari penyedia yang sudah dipetakan ke kode yang dimengerti UI. */
export class ProviderError extends Error {
  readonly code: ChatErrorCode
  constructor(code: ChatErrorCode, message: string) {
    super(message)
    this.name = 'ProviderError'
    this.code = code
  }
}
