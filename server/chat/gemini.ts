import {
  ApiError,
  FinishReason,
  FunctionCallingConfigMode,
  GoogleGenAI,
  HarmBlockThreshold,
  HarmCategory,
  type Content,
  type Part,
} from '@google/genai'
import { ProviderError, type ChatProvider } from './provider.js'
import { SYSTEM_PROMPT } from './systemPrompt.js'
import { runTool, toolDeclarations } from './tools.js'

/** Model Flash-Lite: tersedia di paket gratis Gemini API dengan kuota harian terbesar. */
const DEFAULT_MODEL = 'gemini-3.5-flash-lite'
/** Putaran pemanggilan alat sebelum model dipaksa menjawab. */
const MAX_TOOL_ROUNDS = 4

const BLOCKED_REASONS = new Set<FinishReason | undefined>([
  FinishReason.SAFETY,
  FinishReason.RECITATION,
  FinishReason.PROHIBITED_CONTENT,
  FinishReason.BLOCKLIST,
  FinishReason.SPII,
])

/**
 * Pelecehan & konten seksual diblokir sejak tingkat rendah. Kebencian & bahaya baru dari
 * tingkat sedang, supaya pertanyaan sah (hukum qishash, sejarah perang Nabi, pandangan
 * Islam tentang agama lain) tidak ikut terblokir.
 */
const SAFETY_SETTINGS = [
  {
    category: HarmCategory.HARM_CATEGORY_HARASSMENT,
    threshold: HarmBlockThreshold.BLOCK_LOW_AND_ABOVE,
  },
  {
    category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
    threshold: HarmBlockThreshold.BLOCK_LOW_AND_ABOVE,
  },
  {
    category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
    threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
  },
  {
    category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
    threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
  },
]

export function createGeminiProvider({
  apiKey,
  model = DEFAULT_MODEL,
}: {
  apiKey: string
  model?: string
}): ChatProvider {
  const ai = new GoogleGenAI({ apiKey })

  return {
    async answer({ turns, contextNote, session, signal }) {
      const contents: Content[] = turns.map((t, i) => {
        const parts: Part[] = [{ text: t.text }]
        if (contextNote && i === turns.length - 1) parts.unshift({ text: contextNote })
        return { role: t.role, parts }
      })

      for (let round = 0; round <= MAX_TOOL_ROUNDS; round++) {
        const lastRound = round === MAX_TOOL_ROUNDS
        const res = await call(() =>
          ai.models.generateContent({
            model,
            contents,
            config: {
              systemInstruction: SYSTEM_PROMPT,
              tools: [{ functionDeclarations: toolDeclarations }],
              toolConfig: {
                functionCallingConfig: {
                  mode: lastRound ? FunctionCallingConfigMode.NONE : FunctionCallingConfigMode.AUTO,
                },
              },
              // Lapis terakhir setelah system prompt & saringan kata kasar di handler.
              safetySettings: SAFETY_SETTINGS,
              maxOutputTokens: 1500,
              abortSignal: signal,
            },
          }),
        )

        const candidate = res.candidates?.[0]
        if (!candidate?.content || BLOCKED_REASONS.has(candidate.finishReason)) {
          console.warn('[chat] jawaban diblokir', candidate?.finishReason, res.promptFeedback)
          throw new ProviderError('blocked', 'Pertanyaan ini tidak dapat dijawab.')
        }

        const calls = res.functionCalls ?? []
        if (calls.length > 0 && !lastRound) {
          // Simpan konten model apa adanya (termasuk thoughtSignature) sebelum hasil alat.
          contents.push(candidate.content)
          const results = await Promise.all(
            calls.map(async (fc) => ({
              functionResponse: {
                id: fc.id,
                name: fc.name,
                response: { output: await runTool(fc.name, fc.args, session) },
              },
            })),
          )
          contents.push({ role: 'user', parts: results })
          continue
        }

        const text = res.text?.trim()
        if (!text) throw new ProviderError('unavailable', 'Model tidak memberikan jawaban.')
        return text
      }
      throw new ProviderError('unavailable', 'Model tidak menyelesaikan jawaban.')
    },
  }
}

/** Petakan error SDK ke kode yang dimengerti UI. */
async function call<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn()
  } catch (err) {
    if (err instanceof ApiError) {
      console.error('[chat] Gemini API error', err.status, err.message)
      if (err.status === 429) {
        throw new ProviderError('quota_exhausted', 'Kuota harian chatbot sudah habis.')
      }
      if (err.status === 400 && /api key/i.test(err.message)) {
        throw new ProviderError('not_configured', 'Kunci API tidak valid.')
      }
      if (err.status === 401 || err.status === 403) {
        throw new ProviderError('not_configured', 'Kunci API tidak valid.')
      }
    } else {
      console.error('[chat] Gemini gagal', err)
    }
    throw new ProviderError('unavailable', 'Layanan AI sedang tidak tersedia.')
  }
}
