import type { SurahSummary } from '@/api/schemas'
import { foldSearch, normalizeSearch } from '@/lib/normalizeSearch'

export type SurahIndexEntry = {
  surah: SurahSummary
  /** Nama Latin yang dinormalisasi: "almuminun". */
  plainName: string
  /** Nama Latin yang dilipat secara fonetik (ejaan transliterasi beragam). */
  foldedName: string
  /** Arti dalam bahasa Indonesia biasa, cukup dinormalisasi. */
  meaning: string
}

/** Siapkan indeks sekali agar filter saat mengetik tetap ringan. */
export const buildSurahIndex = (surahs: SurahSummary[]): SurahIndexEntry[] =>
  surahs.map((surah) => ({
    surah,
    plainName: normalizeSearch(surah.namaLatin),
    foldedName: foldSearch(surah.namaLatin),
    meaning: normalizeSearch(surah.arti),
  }))

/** Di bawah panjang ini, pencocokan "mengandung" terlalu banyak kebetulan. */
const MIN_CONTAINS = 3

/**
 * - Angka saja → nomor surah persis.
 * - Kueri pendek (< 3 huruf) → awal nama surah ("al" → semua Al-).
 * - Selain itu → bagian nama (lipatan fonetik) atau bagian arti.
 * Urutan hasil tetap urutan mushaf.
 */
export function filterSurahs(index: SurahIndexEntry[], query: string): SurahSummary[] {
  const trimmed = query.trim()
  if (/^\d+$/.test(trimmed)) {
    const n = Number(trimmed)
    return index.filter((e) => e.surah.nomor === n).map((e) => e.surah)
  }

  const plain = normalizeSearch(trimmed)
  if (!plain) return index.map((e) => e.surah)

  const folded = foldSearch(trimmed)
  const matches = (e: SurahIndexEntry) =>
    plain.length < MIN_CONTAINS
      ? e.plainName.startsWith(plain)
      : (folded.length >= MIN_CONTAINS && e.foldedName.includes(folded)) ||
        e.plainName.includes(plain) ||
        e.meaning.includes(plain)

  return index.filter(matches).map((e) => e.surah)
}
