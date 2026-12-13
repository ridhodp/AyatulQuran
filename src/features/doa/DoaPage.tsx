import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { useDoaList } from '@/api/queries'
import { Button } from '@/components/Button'
import { StatusMessage } from '@/components/StatusMessage'
import { copy } from '@/lib/copy'
import { NotFoundPage } from '@/routes/NotFoundPage'
import { DoaText } from './DoaText'

const pagerLink =
  'inline-flex min-h-10 items-center gap-2 font-sans text-[14px] text-ink-2 transition-colors hover:text-rubric'

export function DoaPage() {
  const id = Number(useParams().id)
  const { data, isPending, isError, refetch } = useDoaList()

  if (isPending) return <DoaPageSkeleton />
  if (isError)
    return (
      <div className="mx-auto max-w-[720px] pt-10">
        <StatusMessage
          role="alert"
          action={<Button onClick={() => refetch()}>{copy.errors.retry}</Button>}
        >
          {copy.doa.error}
        </StatusMessage>
      </div>
    )

  const i = data.findIndex((d) => d.id === id)
  const doa = data[i]
  if (!doa) return <NotFoundPage message={copy.doa.notFound} />
  const prev = data[i - 1]
  const next = data[i + 1]

  return (
    <article className="mx-auto max-w-[720px] pt-10 md:pt-16">
      <title>{`${doa.nama} · ${copy.appName}`}</title>
      <Link to="/doa" className={pagerLink}>
        <ArrowLeft size={16} strokeWidth={1.5} aria-hidden="true" />
        {copy.doa.back}
      </Link>
      <header className="mt-6 mb-10 border-b border-ink pb-4">
        <p className="label-caps text-rubric">{doa.grup}</p>
        <h1 className="mt-2 font-serif text-[30px] leading-tight font-medium tracking-[-0.01em] text-ink">
          {doa.nama}
        </h1>
      </header>

      <DoaText doa={doa} />

      <section className="mt-12 border-t border-rule pt-6">
        <h2 className="mb-3 label-caps text-ink-3">{copy.doa.source}</h2>
        <p className="max-w-[65ch] font-sans text-[14px] leading-relaxed whitespace-pre-line text-ink-2">
          {doa.tentang.trim()}
        </p>
      </section>

      <nav className="mt-12 flex justify-between gap-4 border-t border-rule pt-4">
        {prev ? (
          <Link
            to={`/doa/${prev.id}`}
            className={pagerLink}
            aria-label={`${copy.doa.prev}: ${prev.nama}`}
          >
            <ArrowLeft size={16} strokeWidth={1.5} aria-hidden="true" />
            {copy.doa.prev}
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link
            to={`/doa/${next.id}`}
            className={pagerLink}
            aria-label={`${copy.doa.next}: ${next.nama}`}
          >
            {copy.doa.next}
            <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" />
          </Link>
        )}
      </nav>
    </article>
  )
}

function DoaPageSkeleton() {
  return (
    <div aria-hidden="true" className="mx-auto max-w-[720px] animate-pulse pt-10 md:pt-16">
      <span className="block h-4 w-24 rounded-sm bg-paper-2" />
      <div className="mt-6 mb-10 border-b border-rule pb-4">
        <span className="block h-3 w-40 rounded-sm bg-paper-2" />
        <span className="mt-3 block h-8 w-72 max-w-full rounded-sm bg-paper-2" />
      </div>
      <span className="ml-auto block h-16 w-full rounded-sm bg-paper-2" />
      <span className="mt-6 block h-4 w-3/4 rounded-sm bg-paper-2" />
      <span className="mt-3 block h-4 w-full rounded-sm bg-paper-2" />
    </div>
  )
}
