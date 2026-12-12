import { useCallback, useEffect, useRef } from 'react'
import type { SurahDetail } from '@/api/schemas'
import { selectActiveAyat, useAudio } from '@/features/audio/audioStore'
import { playFrom, togglePlay } from '@/features/audio/player'
import { useSettings } from '@/stores/settings'
import { AyahItem } from './AyahItem'
import { scrollToAyah } from './scrollToAyah'

/** Jangan merebut gulir jika pengguna baru saja menggulir sendiri. */
const MANUAL_SCROLL_GRACE_MS = 4000

function useLastManualScroll() {
  const last = useRef(0)
  useEffect(() => {
    const mark = () => {
      last.current = Date.now()
    }
    const onKey = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(e.key)) mark()
    }
    window.addEventListener('wheel', mark, { passive: true })
    window.addEventListener('touchmove', mark, { passive: true })
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('wheel', mark)
      window.removeEventListener('touchmove', mark)
      window.removeEventListener('keydown', onKey)
    }
  }, [])
  return last
}

export function AyahList({ surah }: { surah: SurahDetail }) {
  const showLatin = useSettings((s) => s.showLatin)
  const showTranslation = useSettings((s) => s.showTranslation)
  const autoScroll = useSettings((s) => s.autoScroll)
  const activeAyat = useAudio(selectActiveAyat(surah.nomor))
  const isPlaying = useAudio((s) => s.status === 'playing' || s.status === 'loading')
  const lastManualScroll = useLastManualScroll()

  // Ref agar `onPlay` stabil: pergantian ayat tidak me-render ulang seluruh daftar.
  const activeRef = useRef(activeAyat)
  useEffect(() => {
    activeRef.current = activeAyat
  }, [activeAyat])

  const onPlay = useCallback(
    (ayat: number) => {
      // Dipanggil langsung dari klik (syarat autoplay iOS).
      if (activeRef.current === ayat) togglePlay()
      else playFrom(surah, ayat)
    },
    [surah],
  )

  // Ikuti ayat yang sedang diputar, kecuali pengguna sedang menggulir sendiri.
  useEffect(() => {
    if (activeAyat === null || !autoScroll) return
    if (Date.now() - lastManualScroll.current < MANUAL_SCROLL_GRACE_MS) return
    const el = document.getElementById(String(activeAyat))
    if (!el) return
    const r = el.getBoundingClientRect()
    const visible = r.top >= 100 && r.top <= window.innerHeight * 0.6
    if (!visible) scrollToAyah(activeAyat, { focus: false })
  }, [activeAyat, autoScroll, lastManualScroll])

  return (
    <div>
      {surah.ayat.map((a) => (
        <AyahItem
          key={a.nomorAyat}
          ayah={a}
          surah={surah.nomor}
          showLatin={showLatin}
          showTranslation={showTranslation}
          isActive={activeAyat === a.nomorAyat}
          isPlaying={activeAyat === a.nomorAyat && isPlaying}
          onPlay={onPlay}
        />
      ))}
    </div>
  )
}

export function AyahListSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div aria-hidden="true" className="animate-pulse">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="border-b border-rule py-10 md:py-12">
          <span className="mb-5 block size-10 rounded-sm bg-paper-2" />
          <span className="ml-auto block h-12 w-4/5 rounded-sm bg-paper-2" />
          <span className="mt-4 ml-auto block h-12 w-3/5 rounded-sm bg-paper-2" />
          <span className="mt-6 block h-4 w-2/3 rounded-sm bg-paper-2" />
          <span className="mt-3 block h-4 w-full rounded-sm bg-paper-2" />
        </div>
      ))}
    </div>
  )
}
