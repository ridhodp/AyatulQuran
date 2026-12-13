import { useMemo } from 'react'
import { useSearchParams } from 'react-router'
import { useSurahList } from '@/api/queries'
import { Button } from '@/components/Button'
import { StatusMessage } from '@/components/StatusMessage'
import { buildSurahIndex, filterSurahs } from '@/features/surah-list/filterSurahs'
import { SurahList, SurahListSkeleton } from '@/features/surah-list/SurahList'
import { SurahSearch } from '@/features/surah-list/SurahSearch'
import { copy } from '@/lib/copy'

export function SurahListPage() {
  const { data, isPending, isError, refetch } = useSurahList()
  const [params, setParams] = useSearchParams()
  const query = params.get('q') ?? ''

  const index = useMemo(() => (data ? buildSurahIndex(data) : []), [data])
  const results = useMemo(() => filterSurahs(index, query), [index, query])

  // Kueri disimpan di URL agar tombol kembali dari halaman surah mempertahankan hasil cari.
  const setQuery = (q: string) =>
    setParams(q ? { q } : {}, { replace: true, preventScrollReset: true })

  return (
    <>
      <title>{`${copy.surahList.heading} · ${copy.appName}`}</title>
      <section aria-labelledby="judul-daftar-surah" className="pt-10 md:pt-16">
        <div className="mb-6 flex items-baseline justify-between gap-4 border-b border-ink pb-3">
          <h1
            id="judul-daftar-surah"
            className="font-serif text-[32px] font-medium tracking-[-0.01em]"
          >
            {copy.surahList.heading}
          </h1>
          {data && (
            <span className="label-caps text-ink-3 tabular-nums">
              {copy.surahList.count(data.length)}
            </span>
          )}
        </div>

        {isPending && <SurahListSkeleton />}
        {isError && (
          <StatusMessage
            role="alert"
            action={<Button onClick={() => refetch()}>{copy.errors.retry}</Button>}
          >
            {copy.errors.surahList}
          </StatusMessage>
        )}
        {data && (
          <>
            <SurahSearch
              value={query}
              onChange={setQuery}
              resultCount={results.length}
              total={data.length}
            />
            {results.length > 0 ? (
              <SurahList surahs={results} />
            ) : (
              <StatusMessage
                action={<Button onClick={() => setQuery('')}>{copy.search.clear}</Button>}
              >
                {copy.search.empty(query)}
              </StatusMessage>
            )}
          </>
        )}
      </section>
    </>
  )
}
