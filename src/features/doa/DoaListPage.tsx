import { useMemo } from 'react'
import { useSearchParams } from 'react-router'
import { useDoaList } from '@/api/queries'
import { Button } from '@/components/Button'
import { SearchField } from '@/components/SearchField'
import { StatusMessage } from '@/components/StatusMessage'
import { copy } from '@/lib/copy'
import { DoaList, DoaListSkeleton } from './DoaList'
import { buildDoaIndex, filterDoa } from './filterDoa'

export function DoaListPage() {
  const { data, isPending, isError, refetch } = useDoaList()
  const [params, setParams] = useSearchParams()
  const query = params.get('q') ?? ''

  const index = useMemo(() => (data ? buildDoaIndex(data) : []), [data])
  const results = useMemo(() => filterDoa(index, query), [index, query])

  const setQuery = (q: string) =>
    setParams(q ? { q } : {}, { replace: true, preventScrollReset: true })

  return (
    <>
      <title>{`${copy.doa.heading} · ${copy.appName}`}</title>
      <section aria-labelledby="judul-doa" className="mx-auto max-w-[720px] pt-10 md:pt-16">
        <div className="mb-6 flex items-baseline justify-between gap-4 border-b border-ink pb-3">
          <h1 id="judul-doa" className="font-serif text-[32px] font-medium tracking-[-0.01em]">
            {copy.doa.heading}
          </h1>
          {data && (
            <span className="label-caps text-ink-3 tabular-nums">
              {copy.doa.count(data.length)}
            </span>
          )}
        </div>

        {isPending && <DoaListSkeleton />}
        {isError && (
          <StatusMessage
            role="alert"
            action={<Button onClick={() => refetch()}>{copy.errors.retry}</Button>}
          >
            {copy.doa.error}
          </StatusMessage>
        )}
        {data && (
          <>
            <SearchField
              value={query}
              onChange={setQuery}
              label={copy.doa.searchLabel}
              placeholder={copy.doa.searchPlaceholder}
              status={query ? copy.doa.resultCount(results.length, data.length) : ''}
            />
            {results.length > 0 ? (
              <DoaList list={results} />
            ) : (
              <StatusMessage
                action={<Button onClick={() => setQuery('')}>{copy.search.clear}</Button>}
              >
                {copy.doa.empty(query)}
              </StatusMessage>
            )}
          </>
        )}
      </section>
    </>
  )
}
