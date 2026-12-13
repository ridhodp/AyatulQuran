import type { SurahSummary } from '@/api/schemas'

/** API memakai nama kota; di UI memakai istilah yang lazim. */
export const revelationLabel = (tempat: SurahSummary['tempatTurun']) =>
  tempat === 'Mekah' ? 'Makkiyah' : 'Madaniyah'

/** Format referensi ayat: "QS. Al-Baqarah [2]: 255". */
export const formatAyahRef = (namaLatin: string, surah: number, ayat: number) =>
  `QS. ${namaLatin} [${surah}]: ${ayat}`

/** Surah 1 sudah memuat basmalah sebagai ayat 1; surah 9 tidak memiliki basmalah. */
export const showsSeparateBasmalah = (surah: number) => surah !== 1 && surah !== 9

/** Ubah parameter route menjadi nomor surah yang valid, atau null. */
export const parseSurahNumber = (raw: string | undefined): number | null => {
  if (!raw || !/^\d{1,3}$/.test(raw)) return null
  const n = Number(raw)
  return n >= 1 && n <= 114 ? n : null
}

/** Rentang ayat: "QS. Al-Baqarah [2]: 1–5"; satu ayat sama dengan formatAyahRef. */
export const formatAyahRange = (namaLatin: string, surah: number, from: number, to: number) =>
  from === to ? formatAyahRef(namaLatin, surah, from) : `QS. ${namaLatin} [${surah}]: ${from}–${to}`
