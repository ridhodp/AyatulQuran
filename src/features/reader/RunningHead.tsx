import { useId, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import type { SurahDetail } from '@/api/schemas'
import { copy } from '@/lib/copy'
import { scrollToAyah } from './scrollToAyah'

/**
 * Baris judul lengket ala buku: nama surah di kiri, lompat-ke-ayat di kanan.
 * Duduk tepat di bawah header aplikasi (tinggi 56px).
 */
export function RunningHead({ surah }: { surah: SurahDetail }) {
  const navigate = useNavigate()
  const [value, setValue] = useState('')
  const [invalid, setInvalid] = useState(false)
  const inputId = useId()
  const errorId = useId()
  const max = surah.jumlahAyat

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    const n = Number(value)
    if (!Number.isInteger(n) || n < 1 || n > max) {
      setInvalid(true)
      return
    }
    setInvalid(false)
    navigate({ hash: String(n) }, { replace: true, preventScrollReset: true })
    // Lompat langsung juga, karena hash yang sama tidak memicu navigasi baru.
    scrollToAyah(n)
    setValue('')
  }

  return (
    <div className="sticky top-14 z-10 -mx-5 border-b border-rule bg-paper px-5">
      <div className="flex h-11 items-center justify-between gap-4">
        <p className="truncate font-serif text-[15px] text-ink-2 italic">
          {surah.nomor}. {surah.namaLatin}
        </p>

        <form onSubmit={onSubmit} noValidate className="flex shrink-0 items-center gap-2">
          <label htmlFor={inputId} className="label-caps text-ink-3">
            {copy.surah.ayah}
          </label>
          <input
            id={inputId}
            inputMode="numeric"
            pattern="[0-9]*"
            autoComplete="off"
            value={value}
            onChange={(e) => {
              setValue(e.target.value.replace(/\D/g, '').slice(0, 3))
              setInvalid(false)
            }}
            placeholder="1"
            aria-label={`${copy.surah.jumpLabel} (1–${max})`}
            aria-invalid={invalid || undefined}
            aria-describedby={invalid ? errorId : undefined}
            className="h-8 w-14 rounded-sm border border-rule bg-transparent px-2 text-center font-sans text-[14px] text-ink tabular-nums outline-none placeholder:text-ink-3 focus:border-ink aria-invalid:border-rubric"
          />
          <span className="font-sans text-[13px] text-ink-3 tabular-nums" aria-hidden="true">
            / {max}
          </span>
          <button
            type="submit"
            className="h-8 rounded-sm border border-rule px-3 font-sans text-[13px] font-medium text-ink transition-colors hover:bg-paper-2"
          >
            {copy.surah.jumpGo}
          </button>
        </form>
      </div>
      {invalid && (
        <p id={errorId} role="alert" className="pb-2 text-right font-sans text-[13px] text-rubric">
          {copy.surah.jumpInvalid(max)}
        </p>
      )}
    </div>
  )
}
