import data from './data/quran-id.json' with { type: 'json' }

/** Indeks terjemahan Kemenag (tanpa teks Arab), dibuat oleh scripts/build-quran-index.mjs. */
type IndexedSurah = {
  nomor: number
  namaLatin: string
  arti: string
  jumlahAyat: number
  terjemahan: string[]
}

const surahs = data.surahs as IndexedSurah[]

export const getSurahInfo = (nomor: number): IndexedSurah | undefined => surahs[nomor - 1]

export const ayahExists = (surah: number, ayat: number) => {
  const s = getSurahInfo(surah)
  return s !== undefined && Number.isInteger(ayat) && ayat >= 1 && ayat <= s.jumlahAyat
}

export const getTranslation = (surah: number, ayat: number) =>
  getSurahInfo(surah)?.terjemahan[ayat - 1]

/* ---------- Pencarian kata kunci ---------- */

const normalize = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9\s-]/g, ' ')

/** Kata umum yang tidak membantu pencarian. */
const STOPWORDS = new Set(
  'yang dan di ke dari dalam untuk dengan pada ini itu adalah atau tentang ayat surah surat apa bagaimana mengapa kenapa siapa tidak akan kami kamu mereka dia ia oleh bagi juga serta telah sudah agar supaya maka jika apabila kepada karena sebagai'.split(
    ' ',
  ),
)

const terms = (query: string) =>
  [...new Set(normalize(query).split(/[\s-]+/))].filter((t) => t.length >= 3 && !STOPWORDS.has(t))

type Entry = { surah: number; ayat: number; text: string }
const entries: Entry[] = surahs.flatMap((s) =>
  s.terjemahan.map((t, i) => ({ surah: s.nomor, ayat: i + 1, text: normalize(t) })),
)

export type SearchHit = { surah: number; namaSurah: string; ayat: number; terjemahan: string }

/**
 * Skor = jumlah kata kunci berbeda yang muncul (bobot utama) + jumlah kemunculan.
 * Pencocokan substring, jadi "sabar" juga menemukan "kesabaran".
 */
export function searchTranslations(query: string, limit = 8) {
  const ts = terms(query)
  if (ts.length === 0) return { terms: ts, total: 0, hits: [] as SearchHit[] }

  const scored: { e: Entry; score: number }[] = []
  for (const e of entries) {
    let distinct = 0
    let count = 0
    for (const t of ts) {
      const n = e.text.split(t).length - 1
      if (n > 0) {
        distinct++
        count += n
      }
    }
    if (distinct > 0) scored.push({ e, score: distinct * 100 + count })
  }
  scored.sort((a, b) => b.score - a.score || a.e.surah - b.e.surah || a.e.ayat - b.e.ayat)

  const hits = scored.slice(0, limit).map(({ e }) => ({
    surah: e.surah,
    namaSurah: getSurahInfo(e.surah)!.namaLatin,
    ayat: e.ayat,
    terjemahan: getTranslation(e.surah, e.ayat)!,
  }))
  return { terms: ts, total: scored.length, hits }
}
