import { Mic } from 'lucide-react'
import { useId, useLayoutEffect, useRef, useState, type FormEvent } from 'react'
import { CHAT_LIMITS } from '@/api/chatSchemas'
import { copy } from '@/lib/copy'
import { useSpeechInput } from './useSpeechInput'

type Props = { onSubmit: (question: string) => void; disabled: boolean }

/** Kolom pertanyaan menempel di bawah. Enter = kirim, Shift+Enter = baris baru. */
export function ChatComposer({ onSubmit, disabled }: Props) {
  const [value, setValue] = useState('')
  const ref = useRef<HTMLTextAreaElement>(null)
  const counterId = useId()
  const max = CHAT_LIMITS.maxQuestionChars
  const trimmed = value.trim()

  // Tinggi menyesuaikan isi, maksimal ±5 baris.
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`
  }, [value])

  const speech = useSpeechInput({
    onInterim: (text) => setValue(text.slice(0, max)),
    // Selesai bicara → langsung dikirim, sama seperti menekan Enter.
    onFinal: (text) => {
      const q = text.slice(0, max).trim()
      if (disabled || !q) {
        setValue(q)
        return
      }
      onSubmit(q)
      setValue('')
    },
  })

  const hint = speech.listening
    ? copy.chat.voice.listening
    : speech.error
      ? speech.error
      : value.length > max - 100
        ? copy.chat.charsLeft(max - value.length)
        : null

  const submit = (e?: FormEvent) => {
    e?.preventDefault()
    if (disabled || !trimmed || trimmed.length > max) return
    onSubmit(trimmed)
    setValue('')
  }

  return (
    <form
      onSubmit={submit}
      // Naik di atas pemutar murottal jika sedang tampil (--audio-bar-space diatur AppShell).
      className="sticky bottom-[var(--audio-bar-space,0px)] -mx-5 border-t border-rule bg-paper px-5 pt-3 pb-[max(12px,env(safe-area-inset-bottom))]"
    >
      <label htmlFor="pertanyaan" className="sr-only">
        {copy.chat.inputLabel}
      </label>
      <div className="flex items-end gap-3">
        <textarea
          ref={ref}
          id="pertanyaan"
          rows={1}
          value={value}
          maxLength={max}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault()
              submit()
            }
          }}
          placeholder={copy.chat.placeholder}
          aria-describedby={counterId}
          className="min-h-11 flex-1 resize-none border-b border-rule bg-transparent py-2 font-serif text-[18px] leading-snug text-ink outline-none placeholder:text-ink-3 focus:border-ink"
        />
        {speech.supported && (
          <button
            type="button"
            onClick={speech.listening ? speech.stop : speech.start}
            disabled={disabled && !speech.listening}
            aria-pressed={speech.listening}
            aria-label={speech.listening ? copy.chat.voice.stop : copy.chat.voice.start}
            title={speech.listening ? copy.chat.voice.stop : copy.chat.voice.start}
            className={`relative inline-flex size-10 shrink-0 items-center justify-center rounded-sm transition-colors disabled:opacity-40 ${
              speech.listening
                ? 'bg-highlight text-rubric'
                : 'text-ink-2 hover:bg-paper-2 hover:text-ink'
            }`}
          >
            <Mic size={20} strokeWidth={1.5} aria-hidden="true" />
            {speech.listening && (
              <span
                aria-hidden="true"
                className="absolute top-2 right-2 size-1.5 rounded-full bg-rubric motion-safe:animate-pulse"
              />
            )}
          </button>
        )}
        <button
          type="submit"
          disabled={disabled || !trimmed}
          className="h-10 shrink-0 rounded-sm bg-rubric px-4 font-sans text-[14px] font-medium text-rubric-ink transition-opacity hover:opacity-90 disabled:opacity-40"
        >
          {copy.chat.submit}
        </button>
      </div>
      <p
        id={counterId}
        aria-live="polite"
        // Tetap dirender (kosong) agar pengumuman aria-live terbaca saat isinya muncul.
        className={`mt-1.5 font-sans text-[12px] empty:mt-0 ${speech.error && !speech.listening ? 'text-rubric' : 'text-ink-3'}`}
      >
        {hint}
      </p>
    </form>
  )
}
