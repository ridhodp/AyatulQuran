/** Penanda nomor ayat: medali bintang 8 sudut bergaris tipis dengan nomor di tengah. */
export function AyahMarker({ number }: { number: number }) {
  return (
    <span className="relative inline-flex size-10 shrink-0 items-center justify-center text-rubric">
      <svg
        viewBox="0 0 40 40"
        aria-hidden="true"
        className="absolute inset-0"
        fill="none"
        stroke="currentColor"
        strokeWidth={1}
      >
        <rect x="8.5" y="8.5" width="23" height="23" />
        <rect x="8.5" y="8.5" width="23" height="23" transform="rotate(45 20 20)" />
      </svg>
      {/* Nomor dibacakan lewat label "Ayat N" di AyahItem, jadi di sini disembunyikan. */}
      <span
        aria-hidden="true"
        className="relative font-sans text-[11px] font-semibold text-ink tabular-nums"
      >
        {number}
      </span>
    </span>
  )
}
