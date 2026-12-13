import { z } from 'zod'

/**
 * Kontrak POST /api/chat. Dipakai bersama oleh aplikasi (src/) dan server (server/chat/),
 * jadi file ini hanya boleh mengimpor zod (tanpa alias "@/").
 */

export const CHAT_LIMITS = {
  maxQuestionChars: 600,
  maxTurns: 12,
  maxAnswerChars: 4000,
} as const

export const ChatTurnSchema = z.object({
  role: z.enum(['user', 'model']),
  text: z.string().min(1),
})
export type ChatTurn = z.infer<typeof ChatTurnSchema>

export const ChatRequestSchema = z.object({
  /** Riwayat percakapan, diakhiri pertanyaan pengguna. */
  turns: z
    .array(ChatTurnSchema)
    .min(1)
    .max(CHAT_LIMITS.maxTurns)
    .refine((t) => t.at(-1)?.role === 'user', 'Giliran terakhir harus pertanyaan pengguna')
    .refine(
      (t) =>
        t.every((x) =>
          x.role === 'user'
            ? x.text.length <= CHAT_LIMITS.maxQuestionChars
            : x.text.length <= CHAT_LIMITS.maxAnswerChars,
        ),
      'Pesan terlalu panjang',
    ),
  /** Ayat yang sedang dibuka pengguna, jika bertanya dari halaman surah. */
  context: z
    .object({
      surah: z.number().int().min(1).max(114),
      ayat: z.number().int().min(1).max(286).optional(),
    })
    .optional(),
})
export type ChatRequest = z.infer<typeof ChatRequestSchema>

export const AyahRefSchema = z.object({
  surah: z.number().int().min(1).max(114),
  ayat: z.number().int().min(1),
  ayatAkhir: z.number().int().min(1).optional(),
})
export type AyahRef = z.infer<typeof AyahRefSchema>

export const ChatAnswerSchema = z.object({
  /** Teks jawaban. Rujukan ayat ditulis sebagai [QS 2:255] atau [QS 2:255-257]. */
  answer: z.string(),
  /** Rujukan yang benar-benar dibaca model dari data (urutan kemunculan). */
  citations: z.array(AyahRefSchema),
  /** Ada rujukan di jawaban yang tidak pernah dibaca model; sudah diubah jadi teks biasa. */
  hasUnverified: z.boolean(),
})
export type ChatAnswer = z.infer<typeof ChatAnswerSchema>

export const ChatErrorCodeSchema = z.enum([
  'bad_request',
  'rate_limited',
  'quota_exhausted',
  'blocked',
  'inappropriate',
  'unavailable',
  'not_configured',
])
export type ChatErrorCode = z.infer<typeof ChatErrorCodeSchema>

export const ChatErrorSchema = z.object({ error: ChatErrorCodeSchema, message: z.string() })
export type ChatError = z.infer<typeof ChatErrorSchema>
