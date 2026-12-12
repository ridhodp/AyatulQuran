import { z } from 'zod'
import { envelope, TafsirDetailSchema } from '../../src/api/schemas.js'

const cache = new Map<number, Promise<Map<number, string>>>()

async function fetchTafsir(surah: number): Promise<Map<number, string>> {
  const res = await fetch(`https://equran.id/api/v2/tafsir/${surah}`, {
    signal: AbortSignal.timeout(10_000),
  })
  if (!res.ok) throw new Error(`tafsir ${surah}: HTTP ${res.status}`)
  const parsed = envelope(z.unknown()).parse(await res.json())
  const data = TafsirDetailSchema.parse(parsed.data)
  return new Map(data.tafsir.map((t) => [t.ayat, t.teks]))
}

/**
 * Tafsir Kemenag per ayat, di-cache per instance function.
 * Mengembalikan null jika gagal, agar chatbot tetap bisa menjawab dari terjemahan.
 */
export async function getTafsir(surah: number, ayat: number): Promise<string | null> {
  let pending = cache.get(surah)
  if (!pending) {
    pending = fetchTafsir(surah)
    cache.set(surah, pending)
    pending.catch(() => cache.delete(surah))
  }
  try {
    return (await pending).get(ayat) ?? null
  } catch {
    return null
  }
}
