import type { AyahRef } from '../../src/api/chatSchemas.js'
import { ayahExists } from './quranIndex.js'

/** [QS 2:255], [QS. 2:255-257], [QS 2: 255] */
export const CITATION_RE = /\[QS\.?\s*(\d{1,3})\s*:\s*(\d{1,3})(?:\s*[-–]\s*(\d{1,3}))?\]/g

export const refKey = (surah: number, ayat: number) => `${surah}:${ayat}`

/**
 * Periksa setiap rujukan di jawaban. Rujukan dianggap terverifikasi jika ayatnya ada DAN
 * semua ayat di rentangnya pernah dibaca model (lewat alat) atau sudah dirujuk di giliran
 * sebelumnya. Rujukan lain diubah jadi teks biasa agar tidak tampil sebagai tautan.
 */
export function verifyCitations(answer: string, known: ReadonlySet<string>) {
  const citations: AyahRef[] = []
  const seen = new Set<string>()
  let hasUnverified = false

  const text = answer.replace(CITATION_RE, (match, s, a, b) => {
    const surah = Number(s)
    const ayat = Number(a)
    const akhir = b === undefined ? undefined : Number(b)
    const last = akhir ?? ayat

    const valid =
      last >= ayat &&
      last - ayat <= 20 &&
      ayahExists(surah, ayat) &&
      ayahExists(surah, last) &&
      Array.from({ length: last - ayat + 1 }, (_, i) => known.has(refKey(surah, ayat + i))).every(
        Boolean,
      )

    if (!valid) {
      hasUnverified = true
      return match.slice(1, -1) // "QS 2:255" tanpa kurung: tidak dijadikan tautan
    }

    const normalized =
      akhir !== undefined && akhir !== ayat
        ? `[QS ${surah}:${ayat}-${akhir}]`
        : `[QS ${surah}:${ayat}]`
    const key = normalized
    if (!seen.has(key)) {
      seen.add(key)
      citations.push(
        akhir !== undefined && akhir !== ayat ? { surah, ayat, ayatAkhir: akhir } : { surah, ayat },
      )
    }
    return normalized
  })

  return { text, citations, hasUnverified }
}

/** Ayat yang dirujuk di teks (tanpa verifikasi), untuk memperluas `known` dari riwayat. */
export function extractRefKeys(text: string): string[] {
  const keys: string[] = []
  for (const m of text.matchAll(CITATION_RE)) {
    const surah = Number(m[1])
    const ayat = Number(m[2])
    const last = m[3] === undefined ? ayat : Number(m[3])
    for (let i = ayat; i <= last && i - ayat <= 20; i++) keys.push(refKey(surah, i))
  }
  return keys
}
