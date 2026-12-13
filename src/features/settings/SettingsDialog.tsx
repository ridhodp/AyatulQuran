import { X } from 'lucide-react'
import { useEffect, useId, useRef, type ReactNode } from 'react'
import { useBasmalah } from '@/api/queries'
import { changeQari } from '@/features/audio/player'
import { QARIS, type QariId } from '@/features/audio/qaris'
import { IconButton } from '@/components/Button'
import { copy } from '@/lib/copy'
import { type ArabicSize, useSettings } from '@/stores/settings'
import { useSettingsDialog } from './settingsDialogStore'
import { Switch } from './Switch'

const rowClass = 'flex min-h-14 items-center justify-between gap-4 py-2'
const labelClass = 'font-sans text-[15px] text-ink'

function Section({ title, children }: { title: string; children: ReactNode }) {
  const headingId = useId()
  return (
    <section aria-labelledby={headingId} className="border-b border-rule py-5 last:border-b-0">
      <h3 id={headingId} className="mb-2 label-caps text-ink-3">
        {title}
      </h3>
      {children}
    </section>
  )
}

function SwitchRow({
  label,
  checked,
  onChange,
}: {
  label: string
  checked: boolean
  onChange: (v: boolean) => void
}) {
  const id = useId()
  return (
    <div className={rowClass}>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <Switch id={id} checked={checked} onChange={onChange} />
    </div>
  )
}

/**
 * Pengaturan sebagai pop-up (<dialog> modal bawaan browser: fokus terkunci di dalam,
 * Esc menutup, fokus kembali ke tombol pembuka). Dimuat terpisah (lazy) hanya saat dibuka.
 */
export function SettingsDialog() {
  const s = useSettings()
  const sizeId = useId()
  const qariId = useId()
  const { data: basmalah } = useBasmalah()
  const close = useSettingsDialog((d) => d.close)
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      // Esc: <dialog> mengirim 'cancel'; ditangani sendiri agar state ikut tertutup.
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      // Klik di latar gelap (di luar kotak) menutup; klik di dalam kotak tidak.
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
      className="m-auto max-h-[85dvh] w-[calc(100%-2rem)] max-w-[480px] overflow-hidden rounded-md border border-rule bg-paper p-0 text-ink shadow-float backdrop:bg-ink/40"
    >
      <div className="flex items-center justify-between gap-4 border-b border-rule px-5 py-3">
        <h2 id={titleId} className="font-serif text-[24px] font-medium tracking-[-0.01em]">
          {copy.settings.heading}
        </h2>
        <IconButton aria-label={copy.settings.close} title={copy.settings.close} onClick={close}>
          <X size={20} strokeWidth={1.5} aria-hidden="true" />
        </IconButton>
      </div>
      <div className="max-h-[calc(85dvh-65px)] overflow-y-auto px-5">
        <Section title={copy.settings.display}>
          <SwitchRow
            label={copy.settings.darkMode}
            checked={s.theme === 'dark'}
            onChange={(v) => s.update({ theme: v ? 'dark' : 'light' })}
          />
        </Section>

        <Section title={copy.settings.reading}>
          <div className={rowClass}>
            <label htmlFor={sizeId} className={labelClass}>
              {copy.settings.arabicSize}
            </label>
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="font-sans text-[13px] text-ink-3">
                A
              </span>
              <input
                id={sizeId}
                type="range"
                min={1}
                max={5}
                step={1}
                value={s.arabicSize}
                aria-valuetext={copy.settings.arabicSizeValue(s.arabicSize)}
                onChange={(e) => s.update({ arabicSize: Number(e.target.value) as ArabicSize })}
                className="w-32 accent-rubric sm:w-40"
              />
              <span aria-hidden="true" className="font-sans text-[20px] text-ink-3">
                A
              </span>
            </div>
          </div>
          {/* Pratinjau memakai basmalah dari API supaya perubahan ukuran langsung terlihat. */}
          <p
            lang="ar"
            dir="rtl"
            className="mt-2 mb-4 min-h-[2.1em] text-center font-arabic text-ayah leading-[2.1] text-ink"
          >
            {basmalah}
          </p>
          <SwitchRow
            label={copy.settings.latin}
            checked={s.showLatin}
            onChange={(v) => s.update({ showLatin: v })}
          />
          <SwitchRow
            label={copy.settings.translation}
            checked={s.showTranslation}
            onChange={(v) => s.update({ showTranslation: v })}
          />
        </Section>

        <Section title={copy.settings.audio}>
          <div className="py-2">
            <label htmlFor={qariId} className={`${labelClass} mb-1 block`}>
              {copy.settings.qari}
            </label>
            <p className="mb-3 font-sans text-[13px] text-ink-3">{copy.settings.qariHint}</p>
            <select
              id={qariId}
              value={s.qari}
              onChange={(e) => changeQari(e.target.value as QariId)}
              className="h-11 w-full rounded-sm border border-rule bg-paper px-3 font-sans text-[15px] text-ink"
            >
              {QARIS.map((q) => (
                <option key={q.id} value={q.id}>
                  {q.name}
                </option>
              ))}
            </select>
          </div>
        </Section>
      </div>
    </dialog>
  )
}
