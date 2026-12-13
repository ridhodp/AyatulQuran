import { useMemo, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router'
import { useDoaList, useSurahList } from '@/api/queries'
import { Button } from '@/components/Button'
import { SearchField } from '@/components/SearchField'
import { StatusMessage } from '@/components/StatusMessage'
import { DoaRow } from '@/features/doa/DoaList'
import { buildDoaIndex, filterDoa } from '@/features/doa/filterDoa'
import { buildSurahIndex, filterSurahs } from '@/features/surah-list/filterSurahs'
import { SurahList } from '@/features/surah-list/SurahList'
import { TAHLIL_STEPS } from '@/features/tahlil/tahlilSteps'
import { copy } from '@/lib/copy'
import { normalizeSearch } from '@/lib/normalizeSearch'
import { HomeMasthead } from './HomeMasthead'

/** Hasil per kelompok dibatasi; sisanya lewat tautan "Lihat semua". */
const PREVIEW = 5

export function HomePage() {
  const [params, setParams] = useSearchParams()
  const query = params.get('q') ?? ''
  const searching = query.trim() !== ''
  const results = useHomeSearch(query, searching)

  const setQuery = (q: string) =>
    setParams(q ? { q } : {}, { replace: true, preventScrollReset: true })

  return (
    <>
      <title>{copy.appName}</title>
      <section aria-labelledby="judul-beranda" className="mx-auto max-w-[720px] pt-4">
        <h1 id="judul-beranda" className="sr-only">
          {copy.home.heading}
        </h1>
        <HomeMasthead />
        {/* Satu kolom cari untuk kedua keadaan, supaya fokus tidak hilang saat mulai mengetik. */}
        <SearchField
          value={query}
          onChange={setQuery}
          label={copy.home.searchLabel}
          placeholder={copy.home.searchPlaceholder}
          status={
            !searching
              ? ''
              : results.loading
                ? copy.home.loading
                : copy.home.resultCount(results.total)
          }
        />
        {searching && <SearchResults query={query} setQuery={setQuery} results={results} />}
      </section>
    </>
  )
}

/** Data doa (±280 KB) baru diambil ketika pengguna benar-benar mencari. */
function useHomeSearch(query: string, searching: boolean) {
  const surahs = useSurahList()
  const doa = useDoaList(searching)

  const surahIndex = useMemo(() => (surahs.data ? buildSurahIndex(surahs.data) : []), [surahs.data])
  const doaIndex = useMemo(() => (doa.data ? buildDoaIndex(doa.data) : []), [doa.data])

  const surahHits = useMemo(() => filterSurahs(surahIndex, query), [surahIndex, query])
  const doaHits = useMemo(() => filterDoa(doaIndex, query), [doaIndex, query])
  const tahlilHits = useMemo(() => {
    const q = normalizeSearch(query)
    return q ? TAHLIL_STEPS.filter((s) => normalizeSearch(s.title).includes(q)) : []
  }, [query])

  return {
    surahs,
    doa,
    surahHits,
    doaHits,
    tahlilHits,
    loading: surahs.isPending || doa.isPending,
    failed: surahs.isError || doa.isError,
    total: surahHits.length + doaHits.length + tahlilHits.length,
  }
}

function SearchResults({
  query,
  setQuery,
  results,
}: {
  query: string
  setQuery: (q: string) => void
  results: ReturnType<typeof useHomeSearch>
}) {
  const { surahs, doa, surahHits, doaHits, tahlilHits, loading, failed, total } = results
  const q = encodeURIComponent(query)

  return (
    <>
      {failed && (
        <StatusMessage
          role="alert"
          action={
            <Button
              onClick={() => {
                if (surahs.isError) void surahs.refetch()
                if (doa.isError) void doa.refetch()
              }}
            >
              {copy.errors.retry}
            </Button>
          }
        >
          {surahs.isError ? copy.errors.surahList : copy.doa.error}
        </StatusMessage>
      )}

      {surahHits.length > 0 && (
        <ResultGroup
          title={copy.nav.surah}
          more={surahHits.length > PREVIEW ? { to: `/surah?q=${q}`, n: surahHits.length } : null}
        >
          <SurahList surahs={surahHits.slice(0, PREVIEW)} columns={1} />
        </ResultGroup>
      )}

      {tahlilHits.length > 0 && (
        <ResultGroup title={copy.tahlil.nav} more={null}>
          <ol>
            {tahlilHits.map((s) => (
              <li key={s.id} className="border-b border-rule">
                <Link
                  to={`/tahlil#${s.id}`}
                  className="-mx-3 block rounded-sm px-3 py-3 font-serif text-[18px] text-ink transition-colors hover:bg-paper-2"
                >
                  {s.title}
                </Link>
              </li>
            ))}
          </ol>
        </ResultGroup>
      )}

      {doaHits.length > 0 && (
        <ResultGroup
          title={copy.doa.nav}
          more={doaHits.length > PREVIEW ? { to: `/doa?q=${q}`, n: doaHits.length } : null}
        >
          <ol>
            {doaHits.slice(0, PREVIEW).map((d) => (
              <li key={d.id} className="border-b border-rule">
                <DoaRow doa={d} />
              </li>
            ))}
          </ol>
        </ResultGroup>
      )}

      {!loading && !failed && total === 0 && (
        <StatusMessage action={<Button onClick={() => setQuery('')}>{copy.search.clear}</Button>}>
          {copy.home.empty(query)}
        </StatusMessage>
      )}
    </>
  )
}

function ResultGroup({
  title,
  more,
  children,
}: {
  title: string
  more: { to: string; n: number } | null
  children: ReactNode
}) {
  return (
    <section className="mt-8">
      <h2 className="mb-1 label-caps text-ink-3">{title}</h2>
      {children}
      {more && (
        <Link
          to={more.to}
          className="mt-3 inline-flex min-h-10 items-center font-sans text-[14px] text-ink underline decoration-rubric underline-offset-4"
        >
          {copy.home.seeAll(more.n)}
        </Link>
      )}
    </section>
  )
}
