/**
 * Susunan bacaan tahlil. Hanya URUTAN dan RUJUKAN yang ditulis di sini; teks Arab,
 * latin, dan arti selalu diambil dari API (ayat dari API Al-Qur'an, dzikir dari API doa).
 * Jangan menambah teks bacaan langsung di file ini (aturan AGENTS.md).
 *
 * Dzikir yang tidak ada di API doa (mis. lafaz shalawat dan doa tahlil penutup yang
 * panjang) sengaja tidak dimasukkan sampai ada sumber data.
 */
export type TahlilStep =
  | {
      id: string
      kind: 'ayah'
      title: string
      surah: number
      from: number
      to: number
      repeat?: number
    }
  | { id: string; kind: 'doa'; title: string; doaId: number; repeat?: number }

export const TAHLIL_STEPS: readonly TahlilStep[] = [
  { id: 'al-fatihah', kind: 'ayah', title: 'Al-Fatihah', surah: 1, from: 1, to: 7 },
  { id: 'al-ikhlas', kind: 'ayah', title: 'Al-Ikhlas', surah: 112, from: 1, to: 4, repeat: 3 },
  { id: 'al-falaq', kind: 'ayah', title: 'Al-Falaq', surah: 113, from: 1, to: 5 },
  { id: 'an-nas', kind: 'ayah', title: 'An-Nas', surah: 114, from: 1, to: 6 },
  { id: 'al-baqarah-awal', kind: 'ayah', title: 'Awal Al-Baqarah', surah: 2, from: 1, to: 5 },
  { id: 'al-baqarah-163', kind: 'ayah', title: 'Al-Baqarah 163', surah: 2, from: 163, to: 163 },
  { id: 'ayat-kursi', kind: 'ayah', title: 'Ayat Kursi', surah: 2, from: 255, to: 255 },
  { id: 'al-baqarah-akhir', kind: 'ayah', title: 'Akhir Al-Baqarah', surah: 2, from: 284, to: 286 },
  { id: 'istighfar', kind: 'doa', title: 'Istighfar', doaId: 201, repeat: 3 },
  { id: 'hud-73', kind: 'ayah', title: 'Hud 73', surah: 11, from: 73, to: 73 },
  { id: 'al-ahzab-33', kind: 'ayah', title: 'Al-Ahzab 33', surah: 33, from: 33, to: 33 },
  {
    id: 'al-ahzab-56',
    kind: 'ayah',
    title: 'Al-Ahzab 56 (perintah shalawat)',
    surah: 33,
    from: 56,
    to: 56,
  },
  { id: 'tahlil', kind: 'doa', title: 'Kalimat tahlil', doaId: 29, repeat: 33 },
  { id: 'tasbih', kind: 'doa', title: 'Tasbih', doaId: 206, repeat: 33 },
  { id: 'doa-mayit', kind: 'doa', title: 'Doa untuk mayit', doaId: 33 },
]
