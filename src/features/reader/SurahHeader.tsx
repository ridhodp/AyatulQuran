import { useBasmalah } from '@/api/queries'
import type { SurahDetail } from '@/api/schemas'
import { Ornament } from '@/components/Ornament'
import { SurahPlayButton } from '@/features/audio/SurahPlayButton'
import { copy } from '@/lib/copy'
import { revelationLabel, showsSeparateBasmalah } from '@/lib/surahText'

export function SurahHeader({ surah }: { surah: SurahDetail }) {
  return (
    <header className="pt-12 pb-10 text-center md:pt-16">
      <Ornament size={22} className="mx-auto mb-4 text-rubric" />
      <p lang="ar" dir="rtl" className="font-arabic text-[44px] text-rubric md:text-[56px]">
        {surah.nama}
      </p>
      <h1 className="mt-1 font-serif text-[32px] font-medium tracking-[-0.01em] md:text-[40px]">
        {surah.namaLatin}
      </h1>
      <p className="mt-2 font-sans text-[14px] text-ink-2">
        {surah.arti} · {copy.surah.ayahCount(surah.jumlahAyat)} ·{' '}
        {revelationLabel(surah.tempatTurun)}
      </p>
      <SurahPlayButton surah={surah} />
      {showsSeparateBasmalah(surah.nomor) && <Basmalah />}
    </header>
  )
}

function Basmalah() {
  const { data } = useBasmalah()
  // Tinggi dicadangkan agar tidak ada layout shift saat teks dimuat.
  return (
    <p lang="ar" dir="rtl" className="mt-10 min-h-[2.1em] text-center text-ayah text-ink">
      {data}
    </p>
  )
}

export function SurahHeaderSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex animate-pulse flex-col items-center pt-12 pb-10 md:pt-16"
    >
      <span className="mb-4 size-[22px] rounded-sm bg-paper-2" />
      <span className="h-14 w-40 rounded-sm bg-paper-2" />
      <span className="mt-4 h-9 w-56 rounded-sm bg-paper-2" />
      <span className="mt-3 h-4 w-64 rounded-sm bg-paper-2" />
    </div>
  )
}
