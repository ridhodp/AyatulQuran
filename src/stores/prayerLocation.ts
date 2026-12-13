import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

export type PrayerLocation = { provinsi: string; kabkota: string }

type PrayerLocationStore = {
  /** Nama persis seperti dari API wilayah, karena API jadwal mencocokkan nama. */
  provinsi: string | null
  kabkota: string | null
  setProvince: (provinsi: string | null) => void
  setCity: (kabkota: string | null) => void
}

export const PRAYER_STORAGE_KEY = 'aq:prayer'

export const usePrayerLocation = create<PrayerLocationStore>()(
  persist(
    (set) => ({
      provinsi: null,
      kabkota: null,
      // Kab/kota milik provinsi lama tidak berlaku lagi.
      setProvince: (provinsi) => set({ provinsi, kabkota: null }),
      setCity: (kabkota) => set({ kabkota }),
    }),
    {
      name: PRAYER_STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ provinsi: s.provinsi, kabkota: s.kabkota }),
    },
  ),
)

export const selectLocation = (s: PrayerLocationStore): PrayerLocation | null =>
  s.provinsi && s.kabkota ? { provinsi: s.provinsi, kabkota: s.kabkota } : null
