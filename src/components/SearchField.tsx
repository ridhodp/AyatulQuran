import { Search, X } from 'lucide-react'
import { useEffect, useId, useRef } from 'react'
import { copy } from '@/lib/copy'

type Props = {
  value: string
  onChange: (value: string) => void
  label: string
  placeholder: string
  /** Teks status di bawah kolom (jumlah hasil); diumumkan ke pembaca layar. */
  status: string
}

/** Kolom cari bergaris bawah (bukan kotak). Tekan "/" di mana saja untuk fokus. */
export function SearchField({ value, onChange, label, placeholder, status }: Props) {
  const inputId = useId()
  const statusId = useId()
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return
      const target = e.target as HTMLElement
      if (target.closest('input, textarea, [contenteditable="true"]')) return
      e.preventDefault()
      inputRef.current?.focus()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div role="search" className="mb-4">
      <label htmlFor={inputId} className="sr-only">
        {label}
      </label>
      <div className="flex items-center gap-3 border-b border-rule transition-colors focus-within:border-ink">
        <Search size={18} strokeWidth={1.5} aria-hidden="true" className="shrink-0 text-ink-3" />
        <input
          ref={inputRef}
          id={inputId}
          type="search"
          autoComplete="off"
          spellCheck={false}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape' && value) {
              e.preventDefault()
              onChange('')
            }
          }}
          placeholder={placeholder}
          aria-describedby={statusId}
          className="h-12 min-w-0 flex-1 bg-transparent font-serif text-[19px] text-ink outline-none placeholder:text-ink-3 [&::-webkit-search-cancel-button]:hidden"
        />
        {value ? (
          <button
            type="button"
            onClick={() => {
              onChange('')
              inputRef.current?.focus()
            }}
            aria-label={copy.search.clear}
            className="inline-flex size-8 items-center justify-center rounded-sm text-ink-3 hover:bg-paper-2 hover:text-ink"
          >
            <X size={16} strokeWidth={1.5} aria-hidden="true" />
          </button>
        ) : (
          <kbd
            aria-hidden="true"
            className="hidden rounded-sm border border-rule px-1.5 font-sans text-[12px] text-ink-3 md:inline"
          >
            /
          </kbd>
        )}
      </div>
      <p id={statusId} aria-live="polite" className="mt-2 font-sans text-[13px] text-ink-3">
        {status || ' '}
      </p>
    </div>
  )
}
