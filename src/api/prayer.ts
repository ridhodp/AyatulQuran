import { z } from 'zod'
import { apiGet } from './client'
import { PrayerMonthSchema } from './schemas'

const qs = (params: Record<string, string | number>) =>
  new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)])).toString()

export const getProvinces = (signal?: AbortSignal) =>
  apiGet('/shalat/provinsi', z.array(z.string()), signal)

export const getCities = (provinsi: string, signal?: AbortSignal) =>
  apiGet(`/shalat/kabkota?${qs({ provinsi })}`, z.array(z.string()), signal)

export const getPrayerMonth = (
  p: { provinsi: string; kabkota: string; tahun: number; bulan: number },
  signal?: AbortSignal,
) => apiGet(`/shalat?${qs(p)}`, PrayerMonthSchema, signal)
