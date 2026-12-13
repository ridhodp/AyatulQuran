import { Pause, Play } from 'lucide-react'
import type { SurahDetail } from '@/api/schemas'
import { copy } from '@/lib/copy'
import { useSettingsDialog } from '@/features/settings/settingsDialogStore'
import { useSettings } from '@/stores/settings'
import { useAudio } from './audioStore'
import { playFrom, togglePlay } from './player'
import { qariName } from './qaris'

/** Tombol di header surah: putar murottal dari ayat 1, atau jeda/lanjutkan surah ini. */
export function SurahPlayButton({ surah }: { surah: SurahDetail }) {
  const isThisSurah = useAudio((s) => s.surah === surah.nomor && s.status !== 'idle')
  const isPlaying = useAudio((s) => s.status === 'playing' || s.status === 'loading')
  const qari = useSettings((s) => s.qari)
  const openSettings = useSettingsDialog((d) => d.open)
  const playing = isThisSurah && isPlaying

  return (
    <div className="mt-6 flex flex-col items-center gap-1.5">
      <button
        type="button"
        // Dipanggil langsung dari klik (syarat autoplay iOS).
        onClick={() => (isThisSurah ? togglePlay() : playFrom(surah, 1))}
        className="inline-flex h-10 items-center gap-2 rounded-sm border border-rule px-4 font-sans text-[14px] font-medium text-ink transition-colors hover:bg-paper-2"
      >
        {playing ? (
          <Pause size={16} strokeWidth={1.5} aria-hidden="true" />
        ) : (
          <Play size={16} strokeWidth={1.5} aria-hidden="true" />
        )}
        {playing ? copy.audio.pause : isThisSurah ? copy.audio.resume : copy.audio.playSurah}
      </button>
      {/* Qari hanya diatur di Pengaturan dan berlaku untuk semua surah. */}
      <span className="font-sans text-[12px] text-ink-3">
        {copy.audio.byQari(qariName(qari))} ·{' '}
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={openSettings}
          className="underline decoration-rule underline-offset-2 hover:text-rubric"
        >
          {copy.audio.changeQari}
        </button>
      </span>
    </div>
  )
}
