import { Trash2 } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { useSurahList } from '@/api/queries'
import { Button, IconButton } from '@/components/Button'
import { buildSurahIndex } from '@/features/surah-list/filterSurahs'
import { copy } from '@/lib/copy'
import { formatAyahRef, parseSurahNumber } from '@/lib/surahText'
import { useChat, type ChatContext, type Exchange } from '@/stores/chat'
import { AnswerText } from './AnswerText'
import { ChatComposer } from './ChatComposer'
import { CitedAyahList } from './CitedAyahList'
import { parseOpenCommand } from './parseOpenCommand'
import { useAsk } from './useAsk'

/** Baca ?surah=2&ayat=255 dari URL (tombol "Tanyakan ayat ini ke Asisten AI"). */
function useContextFromUrl(): ChatContext | null {
  const [params] = useSearchParams()
  const surah = parseSurahNumber(params.get('surah') ?? undefined)
  if (surah === null) return null
  const ayat = Number(params.get('ayat'))
  return Number.isInteger(ayat) && ayat >= 1 && ayat <= 286 ? { surah, ayat } : { surah }
}

const sameContext = (a: ChatContext | null, b: ChatContext | null) =>
  a?.surah === b?.surah && a?.ayat === b?.ayat

export function ChatPage() {
  const exchanges = useChat((s) => s.exchanges)
  const context = useChat((s) => s.context)
  const { ask, retry, isPending } = useAsk()
  const navigate = useNavigate()
  const { data: surahs } = useSurahList()
  const surahIndex = useMemo(() => (surahs ? buildSurahIndex(surahs) : null), [surahs])

  // "Buka surah Yasin" langsung membuka surahnya; selain perintah itu, dikirim ke AI.
  const submit = (question: string) => {
    const command = surahIndex && parseOpenCommand(question, surahIndex)
    if (command?.kind === 'open') {
      navigate(`/surah/${command.surah}${command.ayat ? `#${command.ayat}` : ''}`)
    } else if (command?.kind === 'search') {
      navigate(`/?q=${encodeURIComponent(command.query)}`)
    } else {
      ask(question)
    }
  }
  const urlContext = useContextFromUrl()
  const endRef = useRef<HTMLDivElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)

  // Setelah menghapus, fokus dipindah ke judul agar pengguna keyboard tidak kehilangan posisi.
  const removeExchange = (id: string) => {
    useChat.getState().remove(id)
    headingRef.current?.focus()
  }

  // Datang dari ayat lain → mulai percakapan baru dengan konteks ayat itu.
  useEffect(() => {
    if (urlContext && !sameContext(urlContext, useChat.getState().context)) {
      useChat.getState().reset()
      useChat.getState().setContext(urlContext)
    }
  }, [urlContext?.surah, urlContext?.ayat]) // eslint-disable-line react-hooks/exhaustive-deps

  // Gulir ke tanya-jawab terbaru.
  useEffect(() => {
    if (exchanges.length > 0) endRef.current?.scrollIntoView({ block: 'end' })
  }, [exchanges.length])

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-56px-7rem)] max-w-[720px] flex-col pt-10 md:pt-16">
      <title>{`${copy.chat.heading} · ${copy.appName}`}</title>

      <header className="border-b border-ink pb-3">
        <div className="flex items-center justify-between gap-4">
          <h1
            ref={headingRef}
            tabIndex={-1}
            className="font-serif text-[32px] font-medium tracking-[-0.01em] outline-none"
          >
            {copy.chat.heading}
          </h1>
          {exchanges.length > 0 && <DeleteAll onDeleted={() => headingRef.current?.focus()} />}
        </div>
        {context && <ContextLine context={context} />}
      </header>

      <div className="flex-1">
        {exchanges.length > 0 && (
          <ol>
            {exchanges.map((e) => (
              <li key={e.id}>
                <ExchangeView
                  exchange={e}
                  onRetry={() => retry(e.id)}
                  retryDisabled={isPending}
                  onRemove={() => removeExchange(e.id)}
                />
              </li>
            ))}
          </ol>
        )}
        <div ref={endRef} />
      </div>

      <ChatComposer onSubmit={submit} disabled={isPending} />
    </div>
  )
}

/** Hapus seluruh percakapan, dengan konfirmasi agar tidak terhapus karena salah ketuk. */
function DeleteAll({ onDeleted }: { onDeleted: () => void }) {
  const [confirming, setConfirming] = useState(false)
  const cancelRef = useRef<HTMLButtonElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)

  const wasConfirming = useRef(false)

  // Fokus pindah ke "Batal" saat konfirmasi muncul, dan kembali ke tombol semula saat dibatalkan.
  useEffect(() => {
    if (confirming) cancelRef.current?.focus()
    else if (wasConfirming.current) triggerRef.current?.focus()
    wasConfirming.current = confirming
  }, [confirming])

  const smallButton =
    'inline-flex h-9 shrink-0 items-center gap-1.5 rounded-sm px-3 font-sans text-[13px] font-medium transition-colors'

  if (!confirming) {
    return (
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setConfirming(true)}
        className={`${smallButton} border border-rule text-ink hover:bg-paper-2`}
      >
        <Trash2 size={16} strokeWidth={1.5} aria-hidden="true" />
        {copy.chat.deleteAll}
      </button>
    )
  }

  return (
    <div
      role="group"
      aria-label={copy.chat.confirmDeleteAll}
      className="flex shrink-0 items-center gap-2"
      onKeyDown={(e) => {
        if (e.key === 'Escape') setConfirming(false)
      }}
    >
      <span className="font-sans text-[13px] text-ink-2 max-sm:sr-only">
        {copy.chat.confirmDeleteAll}
      </span>
      <button
        ref={cancelRef}
        type="button"
        onClick={() => setConfirming(false)}
        className={`${smallButton} border border-rule text-ink hover:bg-paper-2`}
      >
        {copy.chat.cancel}
      </button>
      <button
        type="button"
        onClick={() => {
          useChat.getState().reset()
          onDeleted()
        }}
        className={`${smallButton} bg-rubric text-rubric-ink hover:opacity-90`}
      >
        {copy.chat.confirmDelete}
      </button>
    </div>
  )
}

function ContextLine({ context }: { context: ChatContext }) {
  const { data } = useSurahList()
  const name = data?.[context.surah - 1]?.namaLatin
  const label = name
    ? context.ayat
      ? formatAyahRef(name, context.surah, context.ayat)
      : `QS. ${name} [${context.surah}]`
    : `QS ${context.surah}${context.ayat ? `:${context.ayat}` : ''}`

  return (
    <p className="mt-2 font-sans text-[14px] text-ink-2">
      {copy.chat.contextPrefix}{' '}
      <Link
        to={`/surah/${context.surah}${context.ayat ? `#${context.ayat}` : ''}`}
        className="text-ink underline decoration-rubric underline-offset-4"
      >
        {label}
      </Link>
      <span aria-hidden="true"> · </span>
      <button
        type="button"
        onClick={() => useChat.getState().setContext(null)}
        className="text-ink-3 underline decoration-rule underline-offset-4 hover:text-ink"
      >
        {copy.chat.clearContext}
      </button>
    </p>
  )
}

function ExchangeView({
  exchange: e,
  onRetry,
  retryDisabled,
  onRemove,
}: {
  exchange: Exchange
  onRetry: () => void
  retryDisabled: boolean
  onRemove: () => void
}) {
  return (
    <article className="border-b border-rule py-8">
      <div className="flex items-center justify-between gap-4">
        <h2 className="label-caps text-ink-3">{copy.chat.questionLabel}</h2>
        <IconButton
          aria-label={copy.chat.deleteOne(e.question)}
          title={copy.chat.deleteOne(e.question)}
          onClick={onRemove}
          className="-my-2 -mr-2 text-ink-3"
        >
          <Trash2 size={18} strokeWidth={1.5} aria-hidden="true" />
        </IconButton>
      </div>
      <p className="mt-2 font-serif text-[20px] leading-snug whitespace-pre-line text-ink">
        {e.question}
      </p>

      <h3 className="mt-6 label-caps text-rubric">{copy.chat.answerLabel}</h3>
      <div className="mt-2" aria-live="polite" aria-busy={e.status === 'pending'}>
        {e.status === 'pending' && (
          <p className="animate-pulse font-serif text-[17px] text-ink-3 italic">
            {copy.chat.thinking}
          </p>
        )}
        {e.status === 'error' && e.error && (
          <div role="alert">
            <p className="font-serif text-[17px] text-ink-2">{e.error.message}</p>
            {['rate_limited', 'quota_exhausted', 'unavailable'].includes(e.error.code) && (
              <Button className="mt-4" onClick={onRetry} disabled={retryDisabled}>
                {copy.errors.retry}
              </Button>
            )}
          </div>
        )}
        {e.status === 'done' && e.answer && (
          <>
            <AnswerText text={e.answer.answer} />
            {e.answer.hasUnverified && (
              <p className="mt-4 font-sans text-[13px] text-ink-3">{copy.chat.unverifiedNote}</p>
            )}
            <CitedAyahList citations={e.answer.citations} />
          </>
        )}
      </div>
    </article>
  )
}
