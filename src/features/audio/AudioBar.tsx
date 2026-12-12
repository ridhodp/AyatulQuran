import { Pause, Play, SkipBack, SkipForward, X } from 'lucide-react'
import { useId } from 'react'
import { Link } from 'react-router'
import type { QariKey } from '@/api/schemas'
import { copy } from '@/lib/copy'
import { useSettings } from '@/stores/settings'
import { useAudio } from './audioStore'
import { changeQari, next, prev, stop, togglePlay } from './player'
import { MECCA_IMAMS } from './qaris'

const iconBtn =
  'inline-flex size-10 shrink-0 items-center justify-center rounded-sm text-ink-2 transition-colors hover:bg-paper-2 hover:text-ink disabled:opacity-40'

/**
 * Pemutar melayang di bawah, selebar kolom baca. Tetap tampil saat berpindah halaman
 * agar murottal tidak terputus. Dimuat terpisah (lazy) hanya ketika ada yang diputar.
 */
export function AudioBar() {
  const { surah, surahName, tracks, index, status, progress } = useAudio()
  const qari = useSettings((s) => s.qari)
  const selectId = useId()
  const ayat = tracks[index]?.ayat
  if (surah === null || ayat === undefined) return null

  const playing = status === 'playing' || status === 'loading'
  const statusText =
    status === 'loading'
      ? copy.audio.loading
      : status === 'error'
        ? copy.audio.error
        : status === 'paused'
          ? copy.audio.paused
          : null

  return (
    <section
      aria-label={copy.audio.region}
      className="fixed inset-x-3 bottom-3 z-30 mx-auto max-w-[720px] overflow-hidden rounded-md border border-rule bg-paper shadow-float"
    >
      {/* Progres ayat yang sedang diputar. */}
      <div aria-hidden="true" className="h-0.5 bg-rule">
        <div
          className="h-full bg-rubric transition-[width] duration-200 ease-linear"
          style={{ width: `${Math.round(progress * 1000) / 10}%` }}
        />
      </div>

      <div className="flex h-14 items-center gap-1 px-2">
        <button
          type="button"
          onClick={prev}
          aria-label={copy.audio.prev}
          className={`${iconBtn} max-sm:hidden`}
        >
          <SkipBack size={18} strokeWidth={1.5} aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={togglePlay}
          aria-label={playing ? copy.audio.pause : copy.audio.resume}
          className={`${iconBtn} text-rubric hover:text-rubric`}
        >
          {playing ? (
            <Pause size={20} strokeWidth={1.75} aria-hidden="true" />
          ) : (
            <Play size={20} strokeWidth={1.75} aria-hidden="true" />
          )}
        </button>
        <button
          type="button"
          onClick={() => next()}
          disabled={index + 1 >= tracks.length}
          aria-label={copy.audio.next}
          className={iconBtn}
        >
          <SkipForward size={18} strokeWidth={1.5} aria-hidden="true" />
        </button>

        <div className="min-w-0 flex-1 px-2">
          <Link
            to={`/surah/${surah}#${ayat}`}
            className="block truncate font-serif text-[16px] leading-tight text-ink hover:text-rubric"
          >
            {surahName} <span className="text-ink-3">·</span>{' '}
            <span className="font-sans text-[14px] tabular-nums">
              {copy.surah.ayah} {ayat}
            </span>
          </Link>
          <p
            role={status === 'error' ? 'alert' : undefined}
            aria-live="polite"
            className={`truncate font-sans text-[12px] ${status === 'error' ? 'text-rubric' : 'text-ink-3'}`}
          >
            {statusText ?? copy.audio.nowPlaying}
          </p>
        </div>

        <label htmlFor={selectId} className="sr-only">
          {copy.audio.chooseQari}
        </label>
        <select
          id={selectId}
          value={qari}
          onChange={(e) => changeQari(e.target.value as QariKey)}
          className="h-8 max-w-[9.5rem] shrink truncate rounded-sm border border-rule bg-paper px-1.5 font-sans text-[13px] text-ink-2 max-sm:max-w-[6.5rem]"
        >
          {MECCA_IMAMS.map((q) => (
            <option key={q.key} value={q.key}>
              {q.name}
            </option>
          ))}
        </select>

        <button type="button" onClick={stop} aria-label={copy.audio.close} className={iconBtn}>
          <X size={18} strokeWidth={1.5} aria-hidden="true" />
        </button>
      </div>
    </section>
  )
}
