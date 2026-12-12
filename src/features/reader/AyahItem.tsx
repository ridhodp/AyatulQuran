import { MessageCircleQuestion, Pause, Play } from 'lucide-react'
import { memo } from 'react'
import { Link } from 'react-router'
import type { Ayah } from '@/api/schemas'
import { copy } from '@/lib/copy'
import { AyahMarker } from './AyahMarker'

type Props = {
  ayah: Ayah
  surah: number
  showLatin: boolean
  showTranslation: boolean
  /** Ayat ini sedang dimainkan (diputar atau dijeda) oleh pemutar murottal. */
  isActive: boolean
  isPlaying: boolean
  /** Putar mulai ayat ini, atau jeda/lanjutkan jika ayat ini yang aktif. */
  onPlay: (ayat: number) => void
}

const actionClass =
  'inline-flex size-10 items-center justify-center rounded-sm text-ink-3 transition-colors hover:bg-paper-2 hover:text-ink'

/**
 * Satu ayat. Dipisah dengan garis tipis, bukan kartu.
 * `id` = nomor ayat agar /surah/2#255 langsung menunjuk ke sini.
 * Saat diputar: latar `highlight` + garis rubrik di sisi kanan (awal baris teks Arab).
 */
export const AyahItem = memo(function AyahItem({
  ayah,
  surah,
  showLatin,
  showTranslation,
  isActive,
  isPlaying,
  onPlay,
}: Props) {
  const headingId = `ayat-${ayah.nomorAyat}-label`
  const n = ayah.nomorAyat

  return (
    <article
      id={String(n)}
      tabIndex={-1}
      aria-labelledby={headingId}
      aria-current={isActive || undefined}
      className={`group relative -mx-4 scroll-mt-28 border-b border-rule px-4 py-10 transition-colors duration-200 outline-none md:-mx-6 md:px-6 md:py-12 ${
        isActive
          ? 'bg-highlight before:absolute before:inset-y-0 before:right-0 before:w-0.5 before:bg-rubric'
          : ''
      }`}
    >
      <div className="mb-5 flex items-center justify-between gap-4">
        <h2 id={headingId} className="flex items-center gap-3">
          <AyahMarker number={n} />
          <span className="sr-only">
            {copy.surah.ayah} {n}
          </span>
          <span aria-hidden="true" className="font-sans text-[13px] text-ink-3 tabular-nums">
            {surah}:{n}
          </span>
        </h2>
        {/* Di desktop aksi muncul saat hover/fokus; ayat yang aktif selalu menampilkannya. */}
        <div
          className={`flex items-center gap-1 transition-opacity ${
            isActive
              ? ''
              : 'md:opacity-0 md:group-focus-within:opacity-100 md:group-hover:opacity-100'
          }`}
        >
          <button
            type="button"
            onClick={() => onPlay(n)}
            aria-label={isActive && isPlaying ? copy.audio.pause : copy.audio.playFromAyah(n)}
            title={isActive && isPlaying ? copy.audio.pause : copy.audio.playFromHere}
            className={`${actionClass} ${isActive ? 'text-rubric' : ''}`}
          >
            {isActive && isPlaying ? (
              <Pause size={18} strokeWidth={1.5} aria-hidden="true" />
            ) : (
              <Play size={18} strokeWidth={1.5} aria-hidden="true" />
            )}
          </button>
          <Link
            to={`/tanya?surah=${surah}&ayat=${n}`}
            aria-label={`${copy.chat.askAboutAyah} (${surah}:${n})`}
            title={copy.chat.askAboutAyah}
            className={actionClass}
          >
            <MessageCircleQuestion size={18} strokeWidth={1.5} aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Teks Arab ditampilkan persis dari sumber: tanpa trim, truncate, atau letter-spacing. */}
      <p lang="ar" dir="rtl" className="text-right text-ayah text-ink">
        {ayah.teksArab}
      </p>

      {showLatin && (
        <p className="mt-6 font-serif text-[16px] leading-relaxed text-ink-3 italic">
          {ayah.teksLatin}
        </p>
      )}
      {showTranslation && (
        <p
          className={`max-w-[65ch] font-serif text-[18px] leading-[1.65] text-ink-2 ${
            showLatin ? 'mt-3' : 'mt-6'
          }`}
        >
          {ayah.teksIndonesia}
        </p>
      )}
    </article>
  )
})
