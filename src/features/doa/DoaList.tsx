import { Link } from 'react-router'
import type { Doa } from '@/api/schemas'
import { groupDoa } from './filterDoa'

/** Daftar doa per kelompok, bergaya daftar isi: baris bergaris, bukan kartu. */
export function DoaList({ list }: { list: Doa[] }) {
  return (
    <div className="space-y-10">
      {groupDoa(list).map((g) => (
        <section key={`${g.grup}-${g.items[0]?.id}`}>
          <h2 className="mb-1 label-caps text-ink-3">{g.grup}</h2>
          <ol>
            {g.items.map((d) => (
              <li key={d.id} className="border-b border-rule">
                <DoaRow doa={d} />
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  )
}

export function DoaRow({ doa }: { doa: Doa }) {
  return (
    <Link
      to={`/doa/${doa.id}`}
      className="group -mx-3 grid grid-cols-[2.5rem_1fr] items-baseline gap-x-3 rounded-sm px-3 py-3 transition-colors hover:bg-paper-2"
    >
      <span className="font-sans text-[14px] text-ink-3 tabular-nums transition-colors group-hover:text-rubric">
        {doa.id}
      </span>
      <span className="font-serif text-[18px] leading-snug text-ink">{doa.nama}</span>
    </Link>
  )
}

export function DoaListSkeleton({ rows = 12 }: { rows?: number }) {
  return (
    <ol aria-hidden="true" className="animate-pulse">
      {Array.from({ length: rows }, (_, i) => (
        <li key={i} className="flex h-[52px] items-center gap-3 border-b border-rule">
          <span className="h-3 w-6 rounded-sm bg-paper-2" />
          <span className="h-4 w-64 max-w-[70%] rounded-sm bg-paper-2" />
        </li>
      ))}
    </ol>
  )
}
