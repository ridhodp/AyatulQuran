import type { PrayerDay } from '@/api/schemas'
import jadwal from '@/test/fixtures/shalat-jadwal.json'
import { localDateKey, nextPrayer } from './prayerTime'

const day = jadwal.data.jadwal[12] as PrayerDay // 13 Desember 2026, Kota Jakarta

describe('prayerTime', () => {
  it('localDateKey memakai tanggal perangkat dengan nol di depan', () => {
    expect(localDateKey(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05')
  })

  it('nextPrayer memilih sholat wajib berikutnya, melewati terbit dan dhuha', () => {
    expect(day.tanggal_lengkap).toBe('2026-12-13')
    expect(nextPrayer(day, new Date(2026, 11, 13, 3, 0))).toBe('subuh')
    expect(nextPrayer(day, new Date(2026, 11, 13, 6, 30))).toBe('dzuhur')
    expect(nextPrayer(day, new Date(2026, 11, 13, 16, 0))).toBe('maghrib')
  })

  it('nextPrayer mengembalikan null setelah Isya', () => {
    expect(nextPrayer(day, new Date(2026, 11, 13, 23, 0))).toBeNull()
  })
})
