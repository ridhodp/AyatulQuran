import type { Doa } from '@/api/schemas'
import { useSettings } from '@/stores/settings'

/**
 * Teks doa: Arab, latin, arti (latin & arti mengikuti Pengaturan). Dipakai halaman doa dan tahlil.
 * Teks Arab ditampilkan persis dari API.
 */
export function DoaText({ doa }: { doa: Pick<Doa, 'ar' | 'tr' | 'idn'> }) {
  const showLatin = useSettings((s) => s.showLatin)
  const showTranslation = useSettings((s) => s.showTranslation)
  return (
    <>
      <p lang="ar" dir="rtl" className="text-right font-arabic text-ayah leading-[2.1] text-ink">
        {doa.ar}
      </p>
      {showLatin && (
        <p className="mt-6 font-serif text-[16px] leading-relaxed whitespace-pre-line text-ink-3 italic">
          {doa.tr}
        </p>
      )}
      {showTranslation && (
        <p
          className={`max-w-[65ch] font-serif text-[18px] leading-[1.65] whitespace-pre-line text-ink-2 ${
            showLatin ? 'mt-3' : 'mt-6'
          }`}
        >
          {doa.idn}
        </p>
      )}
    </>
  )
}
