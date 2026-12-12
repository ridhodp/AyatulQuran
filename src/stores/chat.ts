import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { CHAT_LIMITS, type ChatAnswer, type ChatErrorCode, type ChatTurn } from '@/api/chatSchemas'

export type ChatContext = { surah: number; ayat?: number }

export type Exchange = {
  id: string
  question: string
  status: 'pending' | 'done' | 'error'
  answer?: ChatAnswer
  error?: { code: ChatErrorCode; message: string }
}

type ChatStore = {
  exchanges: Exchange[]
  context: ChatContext | null
  setContext: (context: ChatContext | null) => void
  add: (question: string) => string
  resolve: (id: string, answer: ChatAnswer) => void
  reject: (id: string, error: Exchange['error']) => void
  retry: (id: string) => void
  remove: (id: string) => void
  reset: () => void
}

let counter = 0
const newId = () => `${Date.now().toString(36)}-${(counter++).toString(36)}`

/**
 * Percakapan disimpan di sessionStorage: bertahan saat berpindah halaman,
 * hilang saat tab ditutup. Tidak pernah disimpan permanen.
 */
export const useChat = create<ChatStore>()(
  persist(
    (set) => ({
      exchanges: [],
      context: null,
      setContext: (context) => set({ context }),
      add: (question) => {
        const id = newId()
        set((s) => ({ exchanges: [...s.exchanges, { id, question, status: 'pending' }] }))
        return id
      },
      resolve: (id, answer) =>
        set((s) => ({
          exchanges: s.exchanges.map((e) => (e.id === id ? { ...e, status: 'done', answer } : e)),
        })),
      reject: (id, error) =>
        set((s) => ({
          exchanges: s.exchanges.map((e) => (e.id === id ? { ...e, status: 'error', error } : e)),
        })),
      retry: (id) =>
        set((s) => ({
          exchanges: s.exchanges.map((e) =>
            e.id === id ? { id, question: e.question, status: 'pending' } : e,
          ),
        })),
      remove: (id) => set((s) => ({ exchanges: s.exchanges.filter((e) => e.id !== id) })),
      reset: () => set({ exchanges: [], context: null }),
    }),
    {
      name: 'aq:chat',
      version: 1,
      storage: createJSONStorage(() => sessionStorage),
      // Permintaan yang sedang berjalan tidak disimpan; setelah muat ulang tidak bisa dilanjutkan.
      partialize: (s) => ({
        exchanges: s.exchanges.filter((e) => e.status !== 'pending'),
        context: s.context,
      }),
    },
  ),
)

/**
 * Riwayat untuk dikirim ke server: tanya-jawab yang berhasil sebelum `uptoId`,
 * lalu pertanyaan itu sendiri. Dibatasi agar sesuai batas server.
 */
export function buildTurns(exchanges: Exchange[], uptoId: string): ChatTurn[] {
  const index = exchanges.findIndex((e) => e.id === uptoId)
  const current = exchanges[index]
  if (!current) return []

  const history = exchanges
    .slice(0, index)
    .filter((e) => e.status === 'done' && e.answer)
    .flatMap((e): ChatTurn[] => [
      { role: 'user', text: e.question },
      { role: 'model', text: e.answer!.answer.slice(0, CHAT_LIMITS.maxAnswerChars) },
    ])
    .slice(-(CHAT_LIMITS.maxTurns - 2))

  // Riwayat harus diawali pertanyaan pengguna.
  const start = history.findIndex((t) => t.role === 'user')
  return [...(start === -1 ? [] : history.slice(start)), { role: 'user', text: current.question }]
}
