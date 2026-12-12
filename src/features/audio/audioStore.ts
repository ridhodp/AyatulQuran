import { create } from 'zustand'

/**
 * State pemutar murottal (tanpa elemen audio). Sengaja kecil karena ikut bundle awal:
 * AppShell & daftar ayat hanya perlu tahu apa yang sedang diputar.
 * Mesin pemutar ada di ./player.ts.
 */
export type AudioStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'error'

export type Track = { ayat: number; audio: Record<string, string> }

export type AudioState = {
  surah: number | null
  surahName: string
  tracks: Track[]
  index: number
  status: AudioStatus
  /** 0–1, posisi dalam ayat yang sedang diputar. */
  progress: number
}

export const INITIAL_AUDIO_STATE: AudioState = {
  surah: null,
  surahName: '',
  tracks: [],
  index: 0,
  status: 'idle',
  progress: 0,
}

export const useAudio = create<AudioState>()(() => INITIAL_AUDIO_STATE)

/** Nomor ayat yang sedang diputar di surah ini, atau null. */
export const selectActiveAyat = (surah: number) => (s: AudioState) =>
  s.surah === surah && s.status !== 'idle' ? (s.tracks[s.index]?.ayat ?? null) : null
