import { useEffect } from 'react'
import { useLocation } from 'react-router'
import { useDoaList, useSurah } from '@/api/queries'
import { Button } from '@/components/Button'
import { DoaText } from '@/features/doa/DoaText'
import { AyahMarker } from '@/features/reader/AyahMarker'
import { copy } from '@/lib/copy'
import { formatAyahRange } from '@/lib/surahText'
import { useSettings } from '@/stores/settings'
import { TAHLIL_STEPS, type TahlilStep } from './tahlilSteps'

export function TahlilPage() {
  const { hash } = useLocation()
  const doa = useDoaList()
  const loaded = doa.data !== undefined

  // Lompat ke bagian dari hasil cari beranda (#ayat-kursi) setelah konten ada.
  useEffect(() => {
    if (!hash || !loaded) return
    document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView()
  }, [hash, loaded])

  return (
    <article className="mx-auto max-w-[720px] pt-10 md:pt-16">
      <title>{`${copy.tahlil.heading} · ${copy.appName}`}</title>
      <header className="mb-4 border-b border-ink pb-3">
        <h1 className="font-serif text-[32px] font-medium tracking-[-0.01em]">
          {copy.tahlil.heading}
        </h1>
      </header>
      <p className="max-w-[60ch] font-sans text-[14px] leading-relaxed text-ink-2">
        {copy.tahlil.intro}
      </p>

      <ol>
        {TAHLIL_STEPS.map((step, i) => (
          <li
            key={step.id}
            id={step.id}
            className="scroll-mt-20 border-b border-rule py-10 last:border-b-0"
          >
            <StepHeading step={step} index={i + 1} />
            {step.kind === 'ayah' ? <AyahStep step={step} /> : <DoaStep step={step} query={doa} />}
          </li>
        ))}
      </ol>
    </article>
  )
}

function StepHeading({ step, index }: { step: TahlilStep; index: number }) {
  return (
    <div className="mb-6 flex items-baseline gap-3">
      <span className="w-6 shrink-0 font-sans text-[14px] text-ink-3 tabular-nums">{index}</span>
      <h2 className="font-serif text-[22px] font-medium text-ink">{step.title}</h2>
      {step.repeat && (
        <span className="ml-auto shrink-0 label-caps text-rubric">
          {copy.tahlil.repeat(step.repeat)}
        </span>
      )}
    </div>
  )
}

function AyahStep({ step }: { step: Extract<TahlilStep, { kind: 'ayah' }> }) {
  const { data, isPending, isError, refetch } = useSurah(step.surah)
  const showLatin = useSettings((s) => s.showLatin)
  const showTranslation = useSettings((s) => s.showTranslation)

  if (isPending) return <StepSkeleton />
  if (isError) return <StepError onRetry={() => refetch()} />

  const ayat = data.ayat.filter((a) => a.nomorAyat >= step.from && a.nomorAyat <= step.to)
  return (
    <>
      <p className="mb-6 font-sans text-[13px] text-ink-3">
        {formatAyahRange(data.namaLatin, data.nomor, step.from, step.to)}
      </p>
      <div className="space-y-8">
        {ayat.map((a) => (
          <div key={a.nomorAyat} aria-label={`${copy.surah.ayah} ${a.nomorAyat}`} role="group">
            <div className="flex items-start gap-3" dir="rtl">
              <AyahMarker number={a.nomorAyat} />
              {/* Teks Arab ditampilkan persis dari sumber. */}
              <p
                lang="ar"
                dir="rtl"
                className="flex-1 text-right font-arabic text-ayah leading-[2.1] text-ink"
              >
                {a.teksArab}
              </p>
            </div>
            {showLatin && (
              <p className="mt-4 font-serif text-[16px] leading-relaxed text-ink-3 italic">
                {a.teksLatin}
              </p>
            )}
            {showTranslation && (
              <p
                className={`max-w-[65ch] font-serif text-[18px] leading-[1.65] text-ink-2 ${
                  showLatin ? 'mt-3' : 'mt-4'
                }`}
              >
                {a.teksIndonesia}
              </p>
            )}
          </div>
        ))}
      </div>
    </>
  )
}

function DoaStep({
  step,
  query,
}: {
  step: Extract<TahlilStep, { kind: 'doa' }>
  query: ReturnType<typeof useDoaList>
}) {
  if (query.isPending) return <StepSkeleton />
  if (query.isError) return <StepError onRetry={() => query.refetch()} />
  const doa = query.data.find((d) => d.id === step.doaId)
  if (!doa) return <StepError onRetry={() => query.refetch()} />
  return (
    <>
      <DoaText doa={doa} />
      <p className="mt-4 font-sans text-[13px] text-ink-3">{copy.tahlil.sourceDoa(doa.id)}</p>
    </>
  )
}

function StepError({ onRetry }: { onRetry: () => void }) {
  return (
    <div role="alert" className="flex flex-wrap items-center gap-4">
      <p className="font-serif text-[17px] text-ink-2">{copy.tahlil.error}</p>
      <Button onClick={onRetry}>{copy.errors.retry}</Button>
    </div>
  )
}

function StepSkeleton() {
  return (
    <div aria-hidden="true" className="animate-pulse space-y-3">
      <span className="block h-3 w-40 rounded-sm bg-paper-2" />
      <span className="ml-auto block h-14 w-full rounded-sm bg-paper-2" />
      <span className="block h-4 w-3/4 rounded-sm bg-paper-2" />
    </div>
  )
}
