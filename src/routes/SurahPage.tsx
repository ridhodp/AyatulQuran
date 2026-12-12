import { useEffect } from 'react'
import { useLocation, useParams } from 'react-router'
import { useSurah } from '@/api/queries'
import { Button } from '@/components/Button'
import { StatusMessage } from '@/components/StatusMessage'
import { AyahList, AyahListSkeleton } from '@/features/reader/AyahList'
import { RunningHead } from '@/features/reader/RunningHead'
import { parseAyahHash, scrollToAyah } from '@/features/reader/scrollToAyah'
import { SurahHeader, SurahHeaderSkeleton } from '@/features/reader/SurahHeader'
import { SurahPager } from '@/features/reader/SurahPager'
import { copy } from '@/lib/copy'
import { parseSurahNumber } from '@/lib/surahText'
import { NotFoundPage } from './NotFoundPage'

export function SurahPage() {
  const nomor = parseSurahNumber(useParams().nomor)
  if (nomor === null) return <NotFoundPage message={copy.notFound.invalidSurah} />
  return <SurahReader key={nomor} nomor={nomor} />
}

function SurahReader({ nomor }: { nomor: number }) {
  const { data, isPending, isError, refetch } = useSurah(nomor)
  const { hash } = useLocation()
  const targetAyah = parseAyahHash(hash)
  const loaded = data !== undefined

  // Ayat baru ada di DOM setelah data dimuat, jadi lompatan hash ditangani di sini.
  useEffect(() => {
    if (loaded && targetAyah !== null) scrollToAyah(targetAyah, { smooth: false })
  }, [loaded, targetAyah])

  return (
    <article className="mx-auto max-w-[720px]">
      {isPending && (
        <>
          <SurahHeaderSkeleton />
          <AyahListSkeleton />
        </>
      )}
      {isError && (
        <StatusMessage
          role="alert"
          action={<Button onClick={() => refetch()}>{copy.errors.retry}</Button>}
        >
          {copy.errors.surah}
        </StatusMessage>
      )}
      {data && (
        <>
          <title>{`${data.namaLatin} · ${copy.appName}`}</title>
          <SurahHeader surah={data} />
          <RunningHead surah={data} />
          <AyahList surah={data} />
          <SurahPager surah={data} />
        </>
      )}
    </article>
  )
}
