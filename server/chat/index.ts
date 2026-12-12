import { createGeminiProvider } from './gemini.js'
import { createChatHandler } from './handler.js'
import { createRateLimiter } from './rateLimit.js'

/**
 * Batas pertanyaan per IP per 10 menit. Di komputer sendiri (`pnpm dev`) tidak dibatasi;
 * di Vercel 30, agar satu pengunjung tidak menghabiskan kuota gratis Gemini milik semua orang.
 * Bisa diatur lewat CHAT_RATE_LIMIT (0 = tanpa batas).
 */
function rateLimit(): number {
  const configured = Number(process.env.CHAT_RATE_LIMIT)
  if (process.env.CHAT_RATE_LIMIT && Number.isFinite(configured)) {
    return configured > 0 ? configured : Infinity
  }
  return process.env.VERCEL ? 30 : Infinity
}

const rateLimiter = createRateLimiter({ limit: rateLimit(), windowMs: 10 * 60_000 })

let current: { key: string; handle: (req: Request) => Promise<Response> } | null = null

/**
 * Handler siap pakai untuk produksi (Vercel) dan dev server Vite.
 * Kunci dibaca saat permintaan datang, bukan saat modul dimuat, supaya kunci yang baru diisi
 * di .env.local langsung terpakai tanpa restart. Kunci tidak pernah dikirim ke browser.
 */
export function handleChat(req: Request): Promise<Response> {
  const apiKey = process.env.GEMINI_API_KEY?.trim() ?? ''
  if (current?.key !== apiKey) {
    current = {
      key: apiKey,
      handle: createChatHandler({
        provider: apiKey ? createGeminiProvider({ apiKey, model: process.env.GEMINI_MODEL }) : null,
        rateLimiter,
      }),
    }
  }
  return current.handle(req)
}
