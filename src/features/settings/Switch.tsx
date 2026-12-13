type Props = {
  id: string
  checked: boolean
  onChange: (checked: boolean) => void
}

/** Saklar nyala/mati. Label diberikan lewat <label htmlFor={id}> di luar komponen. */
export function Switch({ id, checked, onChange }: Props) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-sm border transition-colors duration-200 ease-out ${
        checked ? 'border-rubric bg-rubric' : 'border-rule bg-paper-2'
      }`}
    >
      <span
        aria-hidden="true"
        className={`size-[18px] rounded-[2px] transition-transform duration-200 ease-out motion-reduce:transition-none ${
          checked ? 'translate-x-[22px] bg-rubric-ink' : 'translate-x-[2px] bg-ink-3'
        }`}
      />
    </button>
  )
}
