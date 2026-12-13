import { Link } from 'react-router'
import type { SurahSummary } from '@/api/schemas'
import { copy } from '@/lib/copy'
import { revelationLabel } from '@/lib/surahText'

/**
 * Daftar surah bergaya daftar isi buku: baris dengan garis pemisah, bukan kartu.
 * Di layar lebar dibagi 2 kolom yang dibaca dari atas ke bawah (1–57, 58–114).
 */
export function SurahList({ surahs, columns = 2 }: { surahs: SurahSummary[]; columns?: 1 | 2 }) {
  return (
    <ol className={columns === 2 ? 'lg:columns-2 lg:gap-16' : undefined}>
      {surahs.map((s) => (
        <li key={s.nomor} className="break-inside-avoid border-b border-rule">
          <SurahRow surah={s} />
        </li>
      ))}
    </ol>
  )
}

function SurahRow({ surah: s }: { surah: SurahSummary }) {
  return (
    <Link
      to={`/surah/${s.nomor}`}
      className="group -mx-3 grid grid-cols-[2.5rem_1fr_auto] items-center gap-x-3 rounded-sm px-3 py-3 transition-colors hover:bg-paper-2"
    >
      <span className="font-sans text-[14px] text-ink-3 tabular-nums transition-colors group-hover:text-rubric">
        {s.nomor}
      </span>

      <span className="min-w-0">
        <span className="block font-serif text-[19px] leading-snug text-ink">{s.namaLatin}</span>
        <span className="mt-0.5 block font-sans text-[13px] text-ink-2">
          {s.arti} · {copy.surah.ayahCount(s.jumlahAyat)} · {revelationLabel(s.tempatTurun)}
        </span>
      </span>

      <span lang="ar" dir="rtl" className="font-arabic text-[26px] leading-[2.1] text-ink">
        {s.nama}
      </span>
    </Link>
  )
}

/** Kerangka dengan tinggi baris yang sama agar tidak ada layout shift. */
export function SurahListSkeleton({ rows = 14 }: { rows?: number }) {
  return (
    <ol aria-hidden="true" className="animate-pulse lg:columns-2 lg:gap-16">
      {Array.from({ length: rows }, (_, i) => (
        <li
          key={i}
          className="grid h-[79px] break-inside-avoid grid-cols-[2.5rem_1fr_auto] items-center gap-x-3 border-b border-rule"
        >
          <span className="h-3 w-5 rounded-sm bg-paper-2" />
          <span className="space-y-2">
            <span className="block h-4 w-32 rounded-sm bg-paper-2" />
            <span className="block h-3 w-48 rounded-sm bg-paper-2" />
          </span>
          <span className="h-6 w-16 rounded-sm bg-paper-2" />
        </li>
      ))}
    </ol>
  )
}
