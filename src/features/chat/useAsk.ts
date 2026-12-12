import { useMutation } from '@tanstack/react-query'
import { ChatRequestError, postChat } from '@/api/chat'
import { buildTurns, useChat } from '@/stores/chat'

/** Kirim pertanyaan (baru atau ulang) untuk exchange tertentu dan simpan hasilnya di store. */
export function useAsk() {
  const mutation = useMutation({
    mutationFn: async (id: string) => {
      const { exchanges, context } = useChat.getState()
      return postChat({ turns: buildTurns(exchanges, id), context: context ?? undefined })
    },
    onSuccess: (answer, id) => useChat.getState().resolve(id, answer),
    onError: (err, id) =>
      useChat
        .getState()
        .reject(
          id,
          err instanceof ChatRequestError
            ? { code: err.code, message: err.message }
            : { code: 'unavailable', message: 'Terjadi kesalahan. Coba lagi.' },
        ),
  })

  return {
    ask: (question: string) => mutation.mutate(useChat.getState().add(question)),
    retry: (id: string) => {
      useChat.getState().retry(id)
      mutation.mutate(id)
    },
    isPending: mutation.isPending,
  }
}
