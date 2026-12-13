import { useBasmalah } from '@/api/queries'
import { Ornament } from '@/components/Ornament'
import { copy } from '@/lib/copy'
import { NAV_ITEMS } from './navItems'

/** Diambil dari menu utama (tanpa Beranda) agar selalu sama persis dengan menu di header. */
const TAGLINE = NAV_ITEMS.filter((item) => item.to !== '/')
  .map((item) => item.label)
  .join(' · ')

/**
 * Kepala beranda bergaya halaman pembuka mushaf: pita bintang 8 sudut (satu motif yang
 * diizinkan SKILL.md, hanya diulang), nama aplikasi dalam Arab & Latin, lalu basmalah.
 * Nama Arab adalah nama aplikasi, bukan ayat; basmalah tetap diambil dari API.
 */
export function HomeMasthead() {
  const { data: basmalah } = useBasmalah()

  return (
    <header className="pt-6 pb-10 text-center md:pt-10">
      <StarBand />
      <Ornament size={28} className="mx-auto mt-8 text-rubric" />
      <p
        lang="ar"
        dir="rtl"
        className="mt-4 font-arabic text-[48px] leading-[2] text-rubric md:text-[60px]"
      >
        آيَاتُ الْقُرْآنِ
      </p>
      <p className="font-serif text-[34px] leading-tight font-medium tracking-[-0.01em] text-ink md:text-[40px]">
        {copy.appName}
      </p>
      <p className="mt-3 label-caps text-ink-3">{TAGLINE}</p>

      {/* Tinggi dicadangkan agar tidak ada layout shift saat basmalah dimuat. */}
      <p
        lang="ar"
        dir="rtl"
        className="mt-10 min-h-[2.1em] font-arabic text-[30px] leading-[2.1] text-ink md:text-[34px]"
      >
        {basmalah}
      </p>
      <StarBand className="mt-6" />
    </header>
  )
}

/** Garis tipis dengan deretan bintang 8 sudut kecil, seperti bingkai halaman mushaf. */
function StarBand({ className = '' }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`flex items-center gap-3 text-rule ${className}`}>
      <span className="h-px flex-1 bg-rule" />
      <svg width="176" height="16" viewBox="0 0 176 16" fill="none" stroke="currentColor">
        {Array.from({ length: 11 }, (_, i) => {
          const cx = 8 + i * 16
          return (
            <g key={i} strokeWidth={1}>
              <rect x={cx - 4.5} y={3.5} width="9" height="9" />
              <rect x={cx - 4.5} y={3.5} width="9" height="9" transform={`rotate(45 ${cx} 8)`} />
            </g>
          )
        })}
      </svg>
      <span className="h-px flex-1 bg-rule" />
    </div>
  )
}
