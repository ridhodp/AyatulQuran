import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { copy } from '@/lib/copy'

/** Bagian Web Speech API yang dipakai; ditulis sendiri karena tipe bawaan DOM belum seragam. */
type SpeechResultEvent = {
  resultIndex: number
  results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }>
}
type Recognition = {
  lang: string
  interimResults: boolean
  continuous: boolean
  maxAlternatives: number
  start: () => void
  stop: () => void
  abort: () => void
  onresult: ((e: SpeechResultEvent) => void) | null
  onerror: ((e: { error: string }) => void) | null
  onend: (() => void) | null
}
type RecognitionCtor = new () => Recognition

function getRecognitionCtor(): RecognitionCtor | null {
  if (typeof window === 'undefined') return null
  const w = window as unknown as {
    SpeechRecognition?: RecognitionCtor
    webkitSpeechRecognition?: RecognitionCtor
  }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null
}

/** Chrome, Edge, dan Safari mendukung; Firefox belum. Tombol mikrofon disembunyikan jika tidak ada. */
export const isSpeechInputSupported = () => getRecognitionCtor() !== null

const ERROR_MESSAGES: Record<string, string> = {
  'not-allowed': copy.chat.voice.denied,
  'service-not-allowed': copy.chat.voice.denied,
  'no-speech': copy.chat.voice.noSpeech,
  'audio-capture': copy.chat.voice.noMic,
  network: copy.chat.voice.network,
}

type Options = {
  /** Teks sementara saat pengguna masih berbicara. */
  onInterim: (text: string) => void
  /** Kalimat selesai diucapkan. */
  onFinal: (text: string) => void
}

/**
 * Ucapan → teks dalam Bahasa Indonesia. Mulai hanya dari ketukan pengguna (izin mikrofon
 * diminta browser saat itu), berhenti sendiri setelah satu kalimat.
 */
export function useSpeechInput({ onInterim, onFinal }: Options) {
  const [listening, setListening] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const recognitionRef = useRef<Recognition | null>(null)
  const callbacks = useRef({ onInterim, onFinal })
  useLayoutEffect(() => {
    callbacks.current = { onInterim, onFinal }
  })

  // Meninggalkan halaman saat merekam: hentikan tanpa mengirim apa pun.
  useEffect(
    () => () => {
      const rec = recognitionRef.current
      if (!rec) return
      rec.onend = null
      rec.abort()
    },
    [],
  )

  const start = useCallback(() => {
    const Ctor = getRecognitionCtor()
    if (!Ctor || recognitionRef.current) return
    const rec = new Ctor()
    rec.lang = 'id-ID'
    rec.interimResults = true
    rec.continuous = false
    rec.maxAlternatives = 1

    let finalText = ''
    rec.onresult = (e) => {
      let interim = ''
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const result = e.results[i]!
        const text = result[0]?.transcript ?? ''
        if (result.isFinal) finalText += text
        else interim += text
      }
      callbacks.current.onInterim((finalText + interim).trim())
    }
    rec.onerror = (e) => {
      // "aborted" terjadi saat pengguna sendiri menghentikan; bukan kesalahan.
      if (e.error !== 'aborted') setError(ERROR_MESSAGES[e.error] ?? copy.chat.voice.failed)
    }
    rec.onend = () => {
      recognitionRef.current = null
      setListening(false)
      const text = finalText.trim()
      if (text) callbacks.current.onFinal(text)
    }

    setError(null)
    try {
      rec.start()
      recognitionRef.current = rec
      setListening(true)
    } catch {
      setError(copy.chat.voice.failed)
    }
  }, [])

  const stop = useCallback(() => recognitionRef.current?.stop(), [])

  return { supported: isSpeechInputSupported(), listening, error, start, stop }
}
