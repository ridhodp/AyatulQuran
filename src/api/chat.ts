import {
  ChatAnswerSchema,
  ChatErrorSchema,
  type ChatAnswer,
  type ChatErrorCode,
  type ChatRequest,
} from './chatSchemas'

export class ChatRequestError extends Error {
  readonly code: ChatErrorCode
  constructor(code: ChatErrorCode, message: string) {
    super(message)
    this.name = 'ChatRequestError'
    this.code = code
  }
}

/** Kirim pertanyaan ke /api/chat (server kita sendiri; kunci API tidak pernah ada di browser). */
export async function postChat(body: ChatRequest, signal?: AbortSignal): Promise<ChatAnswer> {
  let res: Response
  try {
    res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal,
    })
  } catch (err) {
    if (signal?.aborted) throw err
    throw new ChatRequestError('unavailable', 'Tidak dapat terhubung. Periksa koneksi internet.')
  }

  const json: unknown = await res.json().catch(() => null)
  if (!res.ok) {
    const parsed = ChatErrorSchema.safeParse(json)
    throw parsed.success
      ? new ChatRequestError(parsed.data.error, parsed.data.message)
      : new ChatRequestError(
          'unavailable',
          'Chatbot sedang tidak tersedia. Coba lagi sebentar lagi.',
        )
  }

  const parsed = ChatAnswerSchema.safeParse(json)
  if (!parsed.success) {
    throw new ChatRequestError('unavailable', 'Jawaban dari server tidak dikenali.')
  }
  return parsed.data
}
