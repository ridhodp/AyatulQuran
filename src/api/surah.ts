import { z } from 'zod'
import { apiGet } from './client'
import { SurahDetailSchema, SurahSummarySchema, TafsirDetailSchema } from './schemas'

export const getSurahList = (signal?: AbortSignal) =>
  apiGet('/surat', z.array(SurahSummarySchema), signal)

export const getSurah = (nomor: number, signal?: AbortSignal) =>
  apiGet(`/surat/${nomor}`, SurahDetailSchema, signal)

export const getTafsir = (nomor: number, signal?: AbortSignal) =>
  apiGet(`/tafsir/${nomor}`, TafsirDetailSchema, signal)
