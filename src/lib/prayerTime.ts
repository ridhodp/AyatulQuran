import type { PrayerDay } from '@/api/schemas'

/** Kolom jadwal sesuai urutan waktu. */
export const PRAYER_KEYS = [
  'imsak',
  'subuh',
  'terbit',
  'dhuha',
  'dzuhur',
  'ashar',
  'maghrib',
  'isya',
] as const
export type PrayerKey = (typeof PRAYER_KEYS)[number]

/** Lima waktu sholat wajib; imsak, terbit, dan dhuha hanya penanda waktu. */
const FARDH: readonly PrayerKey[] = ['subuh', 'dzuhur', 'ashar', 'maghrib', 'isya']

/** "2026-12-13" menurut jam perangkat, sama dengan format `tanggal_lengkap` API. */
export const localDateKey = (now: Date) =>
  `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`

const minutes = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number)
  return (h ?? 0) * 60 + (m ?? 0)
}

/** Sholat wajib berikutnya hari ini, atau null jika Isya sudah lewat. */
export function nextPrayer(day: PrayerDay, now: Date): PrayerKey | null {
  const current = now.getHours() * 60 + now.getMinutes()
  return FARDH.find((k) => minutes(day[k]) > current) ?? null
}
