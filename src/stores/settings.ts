import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { DEFAULT_QARI, isQariId, type QariId } from '@/features/audio/qaris'

export type ThemePreference = 'light' | 'dark'
export type ArabicSize = 1 | 2 | 3 | 4 | 5

/** Ukuran teks Arab per tingkat (px), sesuai SKILL.md. */
export const ARABIC_SIZES: Record<ArabicSize, number> = { 1: 28, 2: 32, 3: 36, 4: 42, 5: 48 }

export type Settings = {
  arabicSize: ArabicSize
  showLatin: boolean
  showTranslation: boolean
  theme: ThemePreference
  qari: QariId
  autoScroll: boolean
}

type SettingsStore = Settings & {
  update: (patch: Partial<Settings>) => void
  toggleTheme: () => void
}

/** Tema awal untuk pengunjung baru mengikuti perangkat; setelah itu pilihan pengguna yang dipakai. */
export function deviceTheme(): ThemePreference {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light'
}

export const DEFAULT_SETTINGS: Settings = {
  arabicSize: 3,
  showLatin: true,
  showTranslation: true,
  theme: 'light',
  qari: DEFAULT_QARI, // Abdurrahman As-Sudais, imam besar Masjidil Haram
  autoScroll: true,
}

/**
 * v1 → v2: aplikasi kini hanya menawarkan imam Masjidil Haram. Qari lain yang tersimpan
 * (default v1 adalah Al-Afasi) diganti ke default.
 * v2 → v3: pilihan tema 'system' dihapus; dikunci ke tema perangkat saat migrasi.
 * v3 → v4: daftar qari diperluas (sumber EveryAyah); id yang tidak dikenal kembali ke default.
 */
export function migrateSettings(persisted: unknown, version: number): Settings {
  const s = { ...DEFAULT_SETTINGS, ...(persisted as Partial<Settings>) }
  // v1 memakai Al-Afasi sebagai bawaan; saat itu diganti ke As-Sudais, tetap dipertahankan.
  if (version < 2 && !['01', '03', '06'].includes(s.qari)) s.qari = DEFAULT_QARI
  if (!isQariId(s.qari)) s.qari = DEFAULT_QARI
  if (s.theme !== 'light' && s.theme !== 'dark') s.theme = deviceTheme()
  return s
}

/** Kunci & bentuk data juga dibaca oleh skrip tema di index.html. */
export const SETTINGS_STORAGE_KEY = 'aq:settings'

export const useSettings = create<SettingsStore>()(
  persist(
    (set, get) => ({
      ...DEFAULT_SETTINGS,
      theme: deviceTheme(),
      update: (patch) => set(patch),
      toggleTheme: () => set({ theme: get().theme === 'dark' ? 'light' : 'dark' }),
    }),
    {
      name: SETTINGS_STORAGE_KEY,
      version: 4,
      migrate: migrateSettings,
      storage: createJSONStorage(() => localStorage),
      partialize: (s): Settings => ({
        arabicSize: s.arabicSize,
        showLatin: s.showLatin,
        showTranslation: s.showTranslation,
        theme: s.theme,
        qari: s.qari,
        autoScroll: s.autoScroll,
      }),
    },
  ),
)
