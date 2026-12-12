/**
 * Normalisasi teks Latin untuk pencarian surah yang toleran ejaan:
 * "Ya-Sin" → "yasin", "Al-Mu'minun" → "almuminun", "Āli 'Imrān" → "aliimran".
 */
export const normalizeSearch = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')

/**
 * Lipatan fonetik untuk ejaan Indonesia yang beragam. Diterapkan ke kueri DAN ke nama
 * surah, jadi hanya perlu konsisten, bukan benar secara linguistik:
 * "Yaasiin" ≈ "Yasin", "Ar-Rohman" ≈ "Ar-Rahman", "Al-Ikhlash" ≈ "Al-Ikhlas",
 * "surat al kahfi" ≈ "Al-Kahf".
 */
export const foldSearch = (text: string) => {
  const folded = normalizeSearch(text)
    .replace(/^(surah|surat|qs)(?=[a-z])/, '')
    .replace(/o/g, 'a')
    .replace(/sh/g, 's')
    .replace(/(.)\1+/g, '$1')
  // "kahfi" → "kahf"; kata pendek ("ali") dibiarkan agar tidak cocok dengan semua "Al-".
  return folded.length > 4 ? folded.replace(/(?<=[^aiu])i$/, '') : folded
}
