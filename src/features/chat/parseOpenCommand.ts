import { filterSurahs, type SurahIndexEntry } from '@/features/surah-list/filterSurahs'
import { foldSearch, normalizeSearch } from '@/lib/normalizeSearch'

export type OpenCommand =
  | { kind: 'open'; surah: number; ayat?: number }
  /** Perintah dikenali tapi nama surahnya cocok dengan beberapa surah: tampilkan hasil cari. */
  | { kind: 'search'; query: string }

const VERB = '(?:buka|bukakan|bukain|tampilkan|tunjukkan|tunjukin|lihat|baca|ke|pergi ke|menuju)'
const KEYWORD = '(?:qs\\.?|surah|surat)'
const POLITE_START = /^(?:tolong|coba|mohon|bisa|please|pls)\s+/
const POLITE_END = /\s+(?:dong|donk|ya+|yuk|deh|aja|saja|please|pls|gak|nggak|ga|kah)$/

/** "surah yasin ayat 9", "2:255", "al-kahf 10" → nama/nomor + ayat opsional. */
const TARGET = /^(.+?)(?:\s*:\s*(\d+)|\s+(?:ayat|ayah|ay\.?)\s*(\d+)|\s+(\d+))?$/

function clean(text: string) {
  let s = text
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[.!?,]+$/, '')
    .trim()
  for (let prev = ''; prev !== s;) {
    prev = s
    s = s.replace(POLITE_START, '').replace(POLITE_END, '').trim()
  }
  return s
}

/** Awalan kata sandang Arab yang sering tidak diucapkan: "Al-Baqarah" → "Baqarah". */
const ARTICLE = /^(?:al|an|ar|as|at|az|ad|adz|asy|ash|ath)[\s'-]+/i

/** Semua bentuk kunci sebuah nama: dengan/tanpa kata sandang, ejaan persis/dilipat. */
function nameKeys(name: string): string[] {
  const bare = name.replace(ARTICLE, '')
  return [...new Set([name, bare].flatMap((n) => [normalizeSearch(n), foldSearch(n)]))].filter(
    Boolean,
  )
}

const keyCache = new WeakMap<SurahIndexEntry[], Map<string, Set<number>>>()

/** Kunci nama → nomor surah, dibangun sekali per indeks. */
function keyMap(index: SurahIndexEntry[]) {
  let map = keyCache.get(index)
  if (!map) {
    map = new Map()
    for (const e of index) {
      for (const key of nameKeys(e.surah.namaLatin)) {
        if (!map.has(key)) map.set(key, new Set())
        map.get(key)!.add(e.surah.nomor)
      }
    }
    keyCache.set(index, map)
  }
  return map
}

/** Nama yang persis sama (dengan atau tanpa "Al-", ejaan bebas), atau nomor surah. */
function exactMatches(name: string, index: SurahIndexEntry[]): SurahIndexEntry[] {
  if (/^\d+$/.test(name)) {
    const n = Number(name)
    return index.filter((e) => e.surah.nomor === n)
  }
  const map = keyMap(index)
  const found = new Set(nameKeys(name).flatMap((k) => [...(map.get(k) ?? [])]))
  return index.filter((e) => found.has(e.surah.nomor))
}

/**
 * Kenali perintah membuka surah di kolom Asisten AI, supaya bisa langsung dibuka tanpa
 * bertanya ke model (instan, tanpa kuota, dan tidak mungkin salah surah).
 *
 * Kata "surah/surat/QS" wajib, kecuali nama surahnya persis ("buka yasin"), agar pertanyaan
 * biasa seperti "baca apa sebelum tidur?" tetap dikirim ke AI.
 */
export function parseOpenCommand(text: string, index: SurahIndexEntry[]): OpenCommand | null {
  const s = clean(text)
  const withKeyword = new RegExp(`^(?:${VERB}\\s+)?${KEYWORD}\\s*(.+)$`).exec(s)
  const verbOnly = withKeyword ? null : new RegExp(`^${VERB}\\s+(.+)$`).exec(s)
  const rest = (withKeyword ?? verbOnly)?.[1]
  if (!rest) return null

  const target = TARGET.exec(rest.trim())
  if (!target) return null
  const name = target[1]!.trim()
  const ayatText = target[2] ?? target[3] ?? target[4]

  const exact = exactMatches(name, index)
  let matches = exact
  if (matches.length === 0) {
    // Tanpa kata "surah", hanya nama persis yang dianggap perintah agar "buka puasa" tetap ke AI.
    if (verbOnly) return null
    const partial = new Set(filterSurahs(index, name).map((x) => x.nomor))
    matches = index.filter((e) => partial.has(e.surah.nomor))
  }

  if (matches.length === 0) return null
  if (matches.length > 1) return { kind: 'search', query: name }

  const surah = matches[0]!.surah
  const ayat = ayatText === undefined ? undefined : Number(ayatText)
  return ayat !== undefined && ayat >= 1 && ayat <= surah.jumlahAyat
    ? { kind: 'open', surah: surah.nomor, ayat }
    : { kind: 'open', surah: surah.nomor }
}
