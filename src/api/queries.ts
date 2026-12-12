import { queryOptions, useQuery } from '@tanstack/react-query'
import { getSurah, getSurahList, getTafsir } from './surah'

/** Teks Al-Qur'an tidak berubah, jadi data dianggap selalu segar. */
const FOREVER = { staleTime: Infinity, gcTime: 1000 * 60 * 60 * 24 } as const

export const queryKeys = {
  surahList: ['surah', 'list'] as const,
  surah: (nomor: number) => ['surah', nomor] as const,
  tafsir: (nomor: number) => ['tafsir', nomor] as const,
}

export const surahListQuery = () =>
  queryOptions({
    queryKey: queryKeys.surahList,
    queryFn: ({ signal }) => getSurahList(signal),
    ...FOREVER,
  })

export const surahQuery = (nomor: number) =>
  queryOptions({
    queryKey: queryKeys.surah(nomor),
    queryFn: ({ signal }) => getSurah(nomor, signal),
    ...FOREVER,
  })

export const tafsirQuery = (nomor: number) =>
  queryOptions({
    queryKey: queryKeys.tafsir(nomor),
    queryFn: ({ signal }) => getTafsir(nomor, signal),
    ...FOREVER,
  })

export const useSurahList = () => useQuery(surahListQuery())
export const useSurah = (nomor: number) => useQuery(surahQuery(nomor))
export const useTafsir = (nomor: number, enabled = true) =>
  useQuery({ ...tafsirQuery(nomor), enabled })

/**
 * Teks basmalah diambil dari ayat 1 Al-Fatihah di API, bukan ditulis manual
 * (aturan AGENTS.md: data ayat hanya dari sumber).
 */
export const useBasmalah = (enabled = true) =>
  useQuery({ ...surahQuery(1), enabled, select: (s) => s.ayat[0]?.teksArab ?? null })
