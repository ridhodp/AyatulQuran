import type { SurahDetail } from '@/api/schemas'
import { useSettings } from '@/stores/settings'
import { INITIAL_AUDIO_STATE, useAudio, type Track } from './audioStore'
import { ayahAudioUrl, qariName, type QariId } from './qaris'

/**
 * Mesin pemutar murottal. Hanya ada SATU elemen audio untuk diputar (AGENTS.md);
 * elemen kedua dipakai sebatas memuat ayat berikutnya lebih awal agar jeda antarayat pendek.
 *
 * Fungsi di sini dipanggil langsung dari klik pengguna: iOS Safari menolak play()
 * yang tidak berasal dari interaksi pengguna.
 */
let el: HTMLAudioElement | null = null
let preloader: HTMLAudioElement | null = null

const set = (patch: Partial<typeof INITIAL_AUDIO_STATE>) => useAudio.setState(patch)
const state = () => useAudio.getState()

const urlFor = (t: Track) =>
  ayahAudioUrl(useSettings.getState().qari, state().surah ?? 1, t.ayat, t.audio)

function audio(): HTMLAudioElement {
  if (el) return el
  const a = new Audio()
  a.preload = 'auto'
  a.addEventListener('playing', () => set({ status: 'playing' }))
  a.addEventListener('pause', () => {
    if (!a.ended && state().status === 'playing') set({ status: 'paused' })
  })
  a.addEventListener('waiting', () => set({ status: 'loading' }))
  a.addEventListener('ended', () => next({ auto: true }))
  a.addEventListener('error', () => {
    if (a.getAttribute('src')) set({ status: 'error' })
  })
  a.addEventListener('timeupdate', () => {
    const d = a.duration
    set({ progress: Number.isFinite(d) && d > 0 ? a.currentTime / d : 0 })
  })
  setupMediaSession()
  el = a
  return a
}

function load(index: number) {
  const { tracks } = state()
  const track = tracks[index]
  if (!track) return stop()

  set({ index, status: 'loading', progress: 0 })
  const a = audio()
  a.src = urlFor(track)
  a.play().catch((err: unknown) => {
    const name = err instanceof DOMException ? err.name : ''
    if (name === 'AbortError') return // src diganti sebelum sempat diputar
    set({ status: name === 'NotAllowedError' ? 'paused' : 'error' })
  })

  const upcoming = tracks[index + 1]
  if (upcoming) {
    preloader ??= Object.assign(new Audio(), { preload: 'auto' })
    preloader.src = urlFor(upcoming)
  }
  updateMetadata()
}

/** Putar surah mulai ayat tertentu, berlanjut sampai akhir surah. */
export function playFrom(surah: SurahDetail, ayat: number) {
  set({
    surah: surah.nomor,
    surahName: surah.namaLatin,
    tracks: surah.ayat.map((a) => ({ ayat: a.nomorAyat, audio: a.audio })),
  })
  load(
    Math.max(
      0,
      surah.ayat.findIndex((a) => a.nomorAyat === ayat),
    ),
  )
}

export function togglePlay() {
  const s = state()
  if (s.status === 'idle') return
  if (s.status === 'error') return load(s.index)
  const a = audio()
  if (s.status === 'playing' || s.status === 'loading') {
    a.pause()
    set({ status: 'paused' })
  } else {
    a.play().catch(() => set({ status: 'error' }))
  }
}

export function next({ auto = false } = {}) {
  const s = state()
  if (s.index + 1 < s.tracks.length) load(s.index + 1)
  else if (auto) stop() // surah selesai
}

/** Ke awal ayat ini jika sudah berjalan > 3 detik, selain itu ke ayat sebelumnya. */
export function prev() {
  const s = state()
  const a = audio()
  if (s.index === 0 || a.currentTime > 3) {
    a.currentTime = 0
    return
  }
  load(s.index - 1)
}

export function stop() {
  if (el) {
    el.pause()
    el.removeAttribute('src')
    el.load()
  }
  set(INITIAL_AUDIO_STATE)
  if ('mediaSession' in navigator) navigator.mediaSession.metadata = null
}

/** Ganti imam; jika sedang memutar, ayat yang sama diputar ulang dengan suara imam baru. */
export function changeQari(qari: QariId) {
  useSettings.getState().update({ qari })
  const s = state()
  if (s.status !== 'idle') load(s.index)
}

/* ---------- Kontrol dari layar kunci / headset (Media Session API) ---------- */

function updateMetadata() {
  if (!('mediaSession' in navigator) || typeof MediaMetadata === 'undefined') return
  const s = state()
  const t = s.tracks[s.index]
  if (!t) return
  navigator.mediaSession.metadata = new MediaMetadata({
    title: `${s.surahName} · Ayat ${t.ayat}`,
    artist: qariName(useSettings.getState().qari),
    album: 'AyatulQuran',
  })
}

function setupMediaSession() {
  if (!('mediaSession' in navigator)) return
  const handlers: [MediaSessionAction, () => void][] = [
    ['play', togglePlay],
    ['pause', togglePlay],
    ['nexttrack', () => next()],
    ['previoustrack', prev],
    ['stop', stop],
  ]
  for (const [action, handler] of handlers) {
    try {
      navigator.mediaSession.setActionHandler(action, handler)
    } catch {
      // Browser tidak mendukung aksi ini.
    }
  }
}
