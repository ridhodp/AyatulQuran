import {
  ChatRequestSchema,
  type ChatAnswer,
  type ChatError,
  type ChatErrorCode,
} from '../../src/api/chatSchemas.js'
import { extractRefKeys, verifyCitations } from './citations.js'
import { ProviderError, type ChatProvider } from './provider.js'
import { getSurahInfo } from './quranIndex.js'
import type { RateLimiter } from './rateLimit.js'
import { containsProfanity } from './moderation.js'
import { contextNote, IMPROPER_REPLY } from './systemPrompt.js'

const STATUS: Record<ChatErrorCode, number> = {
  bad_request: 400,
  rate_limited: 429,
  quota_exhausted: 503,
  blocked: 422,
  inappropriate: 422,
  unavailable: 502,
  not_configured: 500,
}

const MESSAGES: Record<ChatErrorCode, string> = {
  bad_request: 'Permintaan tidak valid.',
  rate_limited:
    'Terlalu banyak pertanyaan dalam waktu singkat. Tunggu beberapa menit, lalu coba lagi.',
  quota_exhausted:
    'Kuota harian chatbot sudah habis. Silakan coba lagi besok (kuota direset sekitar pukul 15.00 WIB).',
  blocked: 'Pertanyaan ini tidak dapat dijawab. Coba ubah kalimatnya dengan bahasa yang santun.',
  inappropriate: IMPROPER_REPLY,
  unavailable: 'Chatbot sedang tidak tersedia. Coba lagi sebentar lagi.',
  not_configured: 'Chatbot belum dikonfigurasi di server.',
}

const json = (body: ChatAnswer | ChatError, status = 200) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })

const fail = (code: ChatErrorCode) => json({ error: code, message: MESSAGES[code] }, STATUS[code])

const clientIp = (req: Request) =>
  req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
  req.headers.get('x-real-ip') ||
  'unknown'

/** Handler POST /api/chat. Provider & pembatas disuntikkan agar mudah diuji. */
export function createChatHandler(deps: {
  provider: ChatProvider | null
  rateLimiter: RateLimiter
}) {
  return async function handleChat(req: Request): Promise<Response> {
    if (req.method !== 'POST') {
      return new Response('Method Not Allowed', { status: 405, headers: { Allow: 'POST' } })
    }
    if (!deps.provider) return fail('not_configured')

    const body: unknown = await req.json().catch(() => null)
    const parsed = ChatRequestSchema.safeParse(body)
    if (!parsed.success) return fail('bad_request')

    if (!deps.rateLimiter.take(clientIp(req))) return fail('rate_limited')

    const { turns, context } = parsed.data
    // Ditolak sebelum memanggil model: hemat kuota, dan jawabannya pasti santun.
    if (containsProfanity(turns.at(-1)?.text ?? '')) return fail('inappropriate')
    // Rujukan di jawaban sebelumnya sudah diverifikasi saat itu; boleh dirujuk lagi.
    const known = new Set(
      turns.filter((t) => t.role === 'model').flatMap((t) => extractRefKeys(t.text)),
    )
    const surahInfo = context ? getSurahInfo(context.surah) : undefined
    const note =
      context && surahInfo
        ? contextNote(context.surah, surahInfo.namaLatin, context.ayat)
        : undefined

    try {
      const raw = await deps.provider.answer({
        turns,
        contextNote: note,
        session: { known },
        signal: req.signal,
      })
      const { text, citations, hasUnverified } = verifyCitations(raw, known)
      return json({ answer: text, citations, hasUnverified })
    } catch (err) {
      if (err instanceof ProviderError) return fail(err.code)
      console.error('[chat] kesalahan tak terduga', err)
      return fail('unavailable')
    }
  }
}
