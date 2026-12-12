import { Fragment, type ReactNode } from 'react'
import { Link } from 'react-router'

/** Format rujukan setelah dinormalkan server: [QS 2:255] atau [QS 2:255-257]. */
const CITATION = /\[QS (\d{1,3}):(\d{1,3})(?:-(\d{1,3}))?\]/g

/** Ubah rujukan di dalam teks menjadi tautan ke ayatnya. Teks lain tetap teks biasa. */
function withCitations(text: string): ReactNode[] {
  const out: ReactNode[] = []
  let last = 0
  for (const m of text.matchAll(CITATION)) {
    const [raw, s, a, b] = m
    out.push(text.slice(last, m.index))
    out.push(
      <Link
        key={`${m.index}-${raw}`}
        to={`/surah/${s}#${a}`}
        className="font-sans text-[0.8em] font-medium whitespace-nowrap text-rubric underline decoration-rule underline-offset-2 hover:decoration-rubric"
      >
        QS {s}:{a}
        {b ? `–${b}` : ''}
      </Link>,
    )
    last = (m.index ?? 0) + raw.length
  }
  out.push(text.slice(last))
  return out
}

/**
 * Render jawaban model dengan aman (tanpa innerHTML): paragraf dipisah baris kosong,
 * baris berawalan "- " menjadi daftar. Tanda markdown yang lolos dibuang.
 */
export function AnswerText({ text }: { text: string }) {
  const blocks = text
    .replace(/\*\*|__|^#+\s*/gm, '')
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean)

  return (
    <div className="space-y-4 font-serif text-[18px] leading-[1.7] text-ink">
      {blocks.map((block, i) => {
        const lines = block.split('\n').map((l) => l.trim())
        const isList = lines.every((l) => /^[-•*]\s+/.test(l))
        if (isList) {
          return (
            <ul key={i} className="space-y-2 pl-5 [&>li]:list-['–_'] [&>li]:marker:text-ink-3">
              {lines.map((l, j) => (
                <li key={j}>{withCitations(l.replace(/^[-•*]\s+/, ''))}</li>
              ))}
            </ul>
          )
        }
        return (
          <p key={i}>
            {lines.map((l, j) => (
              <Fragment key={j}>
                {j > 0 && <br />}
                {withCitations(l)}
              </Fragment>
            ))}
          </p>
        )
      })}
    </div>
  )
}
