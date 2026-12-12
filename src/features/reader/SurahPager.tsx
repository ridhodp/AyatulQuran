import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Link } from 'react-router'
import type { SurahDetail } from '@/api/schemas'
import { copy } from '@/lib/copy'

const linkClass =
  'group flex items-center gap-2 py-6 font-serif text-[18px] text-ink transition-colors hover:text-rubric'

export function SurahPager({ surah }: { surah: SurahDetail }) {
  const prev = surah.suratSebelumnya
  const next = surah.suratSelanjutnya

  return (
    <nav aria-label={copy.surah.otherSurahs} className="flex justify-between gap-4">
      {prev ? (
        <Link to={`/surah/${prev.nomor}`} className={linkClass}>
          <ChevronLeft size={18} strokeWidth={1.5} aria-hidden="true" />
          <span>
            <span className="block label-caps text-ink-3">{copy.surah.prev}</span>
            {prev.namaLatin}
          </span>
        </Link>
      ) : (
        <span />
      )}
      {next && (
        <Link to={`/surah/${next.nomor}`} className={`${linkClass} text-right`}>
          <span>
            <span className="block label-caps text-ink-3">{copy.surah.next}</span>
            {next.namaLatin}
          </span>
          <ChevronRight size={18} strokeWidth={1.5} aria-hidden="true" />
        </Link>
      )}
    </nav>
  )
}
