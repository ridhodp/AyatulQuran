import type { Doa } from '@/api/schemas'
import { normalizeSearch } from '@/lib/normalizeSearch'

export type DoaIndexEntry = { doa: Doa; haystack: string; words: string[] }

/** Judul, kelompok, tag, dan arti dinormalisasi sekali agar pencarian saat mengetik ringan. */
export const buildDoaIndex = (list: Doa[]): DoaIndexEntry[] =>
  list.map((doa) => {
    const words = `${doa.nama} ${doa.grup} ${doa.tag.join(' ')} ${doa.idn}`
      .split(/\s+/)
      .map(normalizeSearch)
      .filter(Boolean)
    return { doa, haystack: words.join(''), words }
  })

/**
 * Setiap kata kueri harus muncul (urutan bebas). Kata pendek (< 3 huruf) dicocokkan
 * dengan awal kata, supaya "di" tidak mencocokkan hampir semua doa.
 */
export function filterDoa(index: DoaIndexEntry[], query: string): Doa[] {
  const terms = query.split(/\s+/).map(normalizeSearch).filter(Boolean)
  if (terms.length === 0) return index.map((e) => e.doa)
  return index
    .filter((e) =>
      terms.every((t) =>
        t.length < 3 ? e.words.some((w) => w.startsWith(t)) : e.haystack.includes(t),
      ),
    )
    .map((e) => e.doa)
}

/** Kelompokkan berurutan menurut `grup`, mempertahankan urutan id dari API. */
export function groupDoa(list: Doa[]): { grup: string; items: Doa[] }[] {
  const groups: { grup: string; items: Doa[] }[] = []
  for (const doa of list) {
    const last = groups.at(-1)
    if (last && last.grup === doa.grup) last.items.push(doa)
    else groups.push({ grup: doa.grup, items: [doa] })
  }
  return groups
}
