import { copy } from '@/lib/copy'

/** Menu utama; dipakai juga oleh navigasi header lebar di AppShell. */
export const NAV_ITEMS = [
  { to: '/', label: copy.nav.home, end: true },
  { to: '/surah', label: copy.nav.surah, end: false },
  { to: '/tahlil', label: copy.tahlil.nav, end: false },
  { to: '/doa', label: copy.doa.nav, end: false },
  { to: '/jadwal-sholat', label: copy.prayer.nav, end: false },
  { to: '/tanya', label: copy.chat.nav, end: false },
]
