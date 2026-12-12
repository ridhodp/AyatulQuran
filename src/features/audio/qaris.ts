import type { QariKey } from '@/api/schemas'

/**
 * Qari yang dipakai aplikasi: imam Masjidil Haram, Mekkah. Kunci mengikuti EQuran.id API
 * ("01".."06"). Qari lain dari API (Al-Qasim = imam Masjid Nabawi, Al-Afasi, Ibrahim
 * Al-Dossari) sengaja tidak ditawarkan.
 */
export const MECCA_IMAMS: readonly { key: QariKey; name: string }[] = [
  { key: '03', name: 'Abdurrahman As-Sudais' },
  { key: '01', name: 'Abdullah Al-Juhany' },
  { key: '06', name: 'Yasser Al-Dosari' },
]

/** Imam besar Masjidil Haram. */
export const DEFAULT_QARI: QariKey = '03'

export const isMeccaImam = (key: string): key is QariKey => MECCA_IMAMS.some((q) => q.key === key)

export const qariName = (key: QariKey) =>
  MECCA_IMAMS.find((q) => q.key === key)?.name ?? MECCA_IMAMS[0]!.name
