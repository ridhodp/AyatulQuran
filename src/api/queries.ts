import { queryOptions, useQuery } from '@tanstack/react-query'
import { getDoaList } from './doa'
import { getCities, getPrayerMonth, getProvinces } from './prayer'
import { getSurah, getSurahList, getTafsir } from './surah'

/** Teks Al-Qur'an tidak berubah, jadi data dianggap selalu segar. */
const FOREVER = { staleTime: Infinity, gcTime: 1000 * 60 * 60 * 24 } as const

export const queryKeys = {
  surahList: ['surah', 'list'] as const,
  surah: (nomor: number) => ['surah', nomor] as const,
  tafsir: (nomor: number) => ['tafsir', nomor] as const,
  doaList: ['doa', 'list'] as const,
  provinces: ['shalat', 'provinsi'] as const,
  cities: (provinsi: string) => ['shalat', 'kabkota', provinsi] as const,
  prayerMonth: (provinsi: string, kabkota: string, tahun: number, bulan: number) =>
    ['shalat', 'jadwal', provinsi, kabkota, tahun, bulan] as const,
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

/** Teks doa juga tidak berubah. */
export const useDoaList = (enabled = true) =>
  useQuery({
    queryKey: queryKeys.doaList,
    queryFn: ({ signal }) => getDoaList(signal),
    enabled,
    ...FOREVER,
  })

/** Daftar wilayah jarang berubah; satu hari sudah cukup segar. */
const DAY = { staleTime: 1000 * 60 * 60 * 24, gcTime: 1000 * 60 * 60 * 24 } as const

export const useProvinces = () =>
  useQuery({ queryKey: queryKeys.provinces, queryFn: ({ signal }) => getProvinces(signal), ...DAY })

export const useCities = (provinsi: string | null) =>
  useQuery({
    queryKey: queryKeys.cities(provinsi ?? ''),
    queryFn: ({ signal }) => getCities(provinsi ?? '', signal),
    enabled: provinsi !== null,
    ...DAY,
  })

export const usePrayerMonth = (
  location: { provinsi: string; kabkota: string } | null,
  tahun: number,
  bulan: number,
) =>
  useQuery({
    queryKey: queryKeys.prayerMonth(
      location?.provinsi ?? '',
      location?.kabkota ?? '',
      tahun,
      bulan,
    ),
    queryFn: ({ signal }) =>
      getPrayerMonth(
        { provinsi: location!.provinsi, kabkota: location!.kabkota, tahun, bulan },
        signal,
      ),
    enabled: location !== null,
    ...DAY,
  })
