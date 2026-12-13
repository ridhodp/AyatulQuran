import type { QariKey } from '@/api/schemas'

/**
 * Daftar qari. Sumber audio per ayat:
 * - `equran`: URL dari respons API EQuran.id (`ayat[].audio[key]`, kunci "01".."06").
 * - `everyayah`: https://everyayah.com/data/<folder>/<SSSAAA>.mp3 (CORS terbuka), untuk qari
 *   yang tidak ada di EQuran.id.
 * Id qari EQuran.id sengaja sama dengan kuncinya agar pilihan lama di localStorage tetap berlaku.
 */
type QariSource = { kind: 'equran'; key: QariKey } | { kind: 'everyayah'; folder: string }

export const QARIS = [
  { id: '03', name: 'Abdurrahman As-Sudais', source: { kind: 'equran', key: '03' } },
  {
    id: 'shuraim',
    name: 'Saud Asy-Syuraim',
    source: { kind: 'everyayah', folder: 'Saood_ash-Shuraym_128kbps' },
  },
  { id: '01', name: 'Abdullah Al-Juhany', source: { kind: 'equran', key: '01' } },
  { id: '06', name: 'Yasser Al-Dosari', source: { kind: 'equran', key: '06' } },
  {
    id: 'abdulbasit',
    name: 'Abdul Basit',
    source: { kind: 'everyayah', folder: 'Abdul_Basit_Murattal_192kbps' },
  },
  { id: 'husary', name: 'Al Husary', source: { kind: 'everyayah', folder: 'Husary_128kbps' } },
  {
    id: 'minshawi-mujawwad',
    name: 'Al Minshawi Mujawwad',
    source: { kind: 'everyayah', folder: 'Minshawy_Mujawwad_192kbps' },
  },
  {
    id: 'hudzaifi',
    name: 'Ali bin Abdurrahman Al-Hudzaifi',
    source: { kind: 'everyayah', folder: 'Hudhaify_128kbps' },
  },
  { id: 'alili', name: 'Aziz Alili', source: { kind: 'everyayah', folder: 'Aziz_Alili_128kbps' } },
  { id: '05', name: 'Mishari Alafasy', source: { kind: 'equran', key: '05' } },
  {
    id: 'ghamidi',
    name: 'Saad Al-Ghamidi',
    source: { kind: 'everyayah', folder: 'Ghamadi_40kbps' },
  },
] as const satisfies readonly { id: string; name: string; source: QariSource }[]

export type QariId = (typeof QARIS)[number]['id']

/** Imam besar Masjidil Haram. */
export const DEFAULT_QARI: QariId = '03'

export const isQariId = (id: unknown): id is QariId => QARIS.some((q) => q.id === id)

const findQari = (id: QariId) => QARIS.find((q) => q.id === id) ?? QARIS[0]

export const qariName = (id: QariId) => findQari(id).name

const pad3 = (n: number) => String(n).padStart(3, '0')

/** URL audio satu ayat untuk qari tertentu. `apiAudio` adalah peta audio dari API EQuran.id. */
export function ayahAudioUrl(
  id: QariId,
  surah: number,
  ayat: number,
  apiAudio: Record<string, string>,
): string {
  const { source } = findQari(id)
  if (source.kind === 'everyayah')
    return `https://everyayah.com/data/${source.folder}/${pad3(surah)}${pad3(ayat)}.mp3`
  return apiAudio[source.key] ?? Object.values(apiAudio)[0] ?? ''
}
