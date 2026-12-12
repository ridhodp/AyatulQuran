import { Link } from 'react-router'
import type { AyahRef } from '@/api/chatSchemas'
import { useSurah } from '@/api/queries'
import { copy } from '@/lib/copy'

const MAX_SHOWN = 5

/**
 * Teks ayat yang dirujuk jawaban, diambil dari API kita sendiri — bukan dari model —
 * sehingga terjemahan yang tampil selalu persis sumber.
 */
export function CitedAyahList({ citations }: { citations: AyahRef[] }) {
  if (citations.length === 0) return null
  const shown = citations.slice(0, MAX_SHOWN)
  const rest = citations.length - shown.length

  return (
    <section aria-label={copy.chat.citedHeading} className="mt-8">
      <h3 className="label-caps text-ink-3">{copy.chat.citedHeading}</h3>
      <ol className="mt-3 border-t border-rule">
        {shown.map((c) => (
          <li
            key={`${c.surah}:${c.ayat}-${c.ayatAkhir ?? ''}`}
            className="border-b border-rule py-4"
          >
            <CitedAyah citation={c} />
          </li>
        ))}
      </ol>
      {rest > 0 && (
        <p className="mt-3 font-sans text-[13px] text-ink-3">{copy.chat.moreCited(rest)}</p>
      )}
    </section>
  )
}

function CitedAyah({ citation: c }: { citation: AyahRef }) {
  const { data, isError } = useSurah(c.surah)
  const last = c.ayatAkhir ?? c.ayat
  const ayat = data?.ayat.filter((a) => a.nomorAyat >= c.ayat && a.nomorAyat <= last) ?? []
  const range = last === c.ayat ? `${c.ayat}` : `${c.ayat}–${last}`

  return (
    <>
      <Link
        to={`/surah/${c.surah}#${c.ayat}`}
        className="font-sans text-[14px] font-medium text-ink underline decoration-rubric underline-offset-4"
      >
        {data ? `QS. ${data.namaLatin} [${c.surah}]: ${range}` : `QS ${c.surah}:${range}`}
      </Link>
      {data ? (
        <div className="mt-2 space-y-2">
          {ayat.map((a) => (
            <p key={a.nomorAyat} className="font-serif text-[16px] leading-relaxed text-ink-2">
              {last !== c.ayat && (
                <span className="mr-1.5 font-sans text-[12px] text-ink-3 tabular-nums">
                  {a.nomorAyat}
                </span>
              )}
              {a.teksIndonesia}
            </p>
          ))}
        </div>
      ) : (
        !isError && (
          <span
            aria-hidden="true"
            className="mt-2 block h-4 w-3/4 animate-pulse rounded-sm bg-paper-2"
          />
        )
      )}
    </>
  )
}
