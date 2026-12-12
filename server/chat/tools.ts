import { z } from 'zod'
import { refKey } from './citations.js'
import { ayahExists, getSurahInfo, getTranslation, searchTranslations } from './quranIndex.js'
import { getTafsir } from './tafsir.js'

/** Batas panjang tafsir per ayat yang dikirim ke model (menghemat kuota token). */
const TAFSIR_MAX_CHARS = 1800
const MAX_AYAT_PER_READ = 10

/** Ayat yang sudah dibaca model selama satu permintaan; dasar verifikasi rujukan. */
export type ToolSession = { known: Set<string> }

type ToolDef<S extends z.ZodType> = {
  name: string
  description: string
  schema: S
  run: (args: z.infer<S>, session: ToolSession) => Promise<unknown>
}

const defineTool = <S extends z.ZodType>(t: ToolDef<S>) => t

const cariAyat = defineTool({
  name: 'cari_ayat',
  description:
    "Mencari ayat berdasarkan kata kunci dalam terjemahan Al-Qur'an bahasa Indonesia (Kemenag). " +
    'Gunakan kata benda/kata kerja inti dalam bahasa Indonesia, misalnya "sabar", "orang tua", "riba". ' +
    'Mengembalikan maksimal 8 ayat paling relevan beserta terjemahannya.',
  schema: z.object({
    kata_kunci: z.string().min(2).max(80).describe('Kata kunci dalam bahasa Indonesia'),
  }),
  async run({ kata_kunci }, session) {
    const result = searchTranslations(kata_kunci)
    for (const h of result.hits) session.known.add(refKey(h.surah, h.ayat))
    return {
      kata_kunci_dipakai: result.terms,
      jumlah_cocok: result.total,
      hasil: result.hits.map((h) => ({
        rujukan: `QS ${h.surah}:${h.ayat}`,
        surah: h.namaSurah,
        terjemahan: h.terjemahan,
      })),
    }
  },
})

const bacaAyat = defineTool({
  name: 'baca_ayat',
  description:
    'Membaca terjemahan dan tafsir Kemenag untuk satu ayat atau rentang ayat (maksimal 10 ayat). ' +
    'Gunakan jika rujukan ayat sudah diketahui, misalnya Ayat Kursi = surah 2 ayat 255, ' +
    'atau untuk memperdalam hasil cari_ayat.',
  schema: z.object({
    surah: z.number().int().min(1).max(114).describe('Nomor surah 1–114'),
    ayat_awal: z.number().int().min(1).describe('Nomor ayat pertama'),
    ayat_akhir: z.number().int().min(1).optional().describe('Nomor ayat terakhir (opsional)'),
  }),
  async run({ surah, ayat_awal, ayat_akhir }, session) {
    const info = getSurahInfo(surah)!
    const last = Math.min(ayat_akhir ?? ayat_awal, ayat_awal + MAX_AYAT_PER_READ - 1)
    if (!ayahExists(surah, ayat_awal) || !ayahExists(surah, last) || last < ayat_awal) {
      return { galat: `Surah ${info.namaLatin} hanya memiliki ${info.jumlahAyat} ayat.` }
    }

    const ayat = await Promise.all(
      Array.from({ length: last - ayat_awal + 1 }, async (_, i) => {
        const n = ayat_awal + i
        session.known.add(refKey(surah, n))
        const tafsir = await getTafsir(surah, n)
        return {
          rujukan: `QS ${surah}:${n}`,
          terjemahan: getTranslation(surah, n),
          tafsir_kemenag:
            tafsir === null
              ? '(tafsir tidak tersedia saat ini)'
              : tafsir.length > TAFSIR_MAX_CHARS
                ? `${tafsir.slice(0, TAFSIR_MAX_CHARS)} …[dipotong]`
                : tafsir,
        }
      }),
    )
    return { surah: info.namaLatin, arti_nama: info.arti, jumlah_ayat_surah: info.jumlahAyat, ayat }
  },
})

export const TOOLS = [cariAyat, bacaAyat]

/** Deklarasi untuk model: nama, deskripsi, dan JSON Schema dari skema zod. */
export const toolDeclarations = TOOLS.map((t) => ({
  name: t.name,
  description: t.description,
  parametersJsonSchema: z.toJSONSchema(t.schema),
}))

/**
 * Jalankan panggilan alat dari model. Argumen divalidasi ketat; kesalahan dikembalikan
 * ke model sebagai `galat` agar ia bisa memperbaiki panggilannya, bukan melempar error.
 */
export async function runTool(name: string | undefined, args: unknown, session: ToolSession) {
  const tool = TOOLS.find((t) => t.name === name)
  if (!tool) return { galat: `Alat "${name}" tidak dikenal.` }
  const parsed = tool.schema.safeParse(args ?? {})
  if (!parsed.success) {
    return { galat: `Argumen tidak valid: ${parsed.error.issues.map((i) => i.message).join('; ')}` }
  }
  try {
    // Tipe argumen sudah dijamin oleh safeParse di atas.
    return await (tool.run as (a: unknown, s: ToolSession) => Promise<unknown>)(
      parsed.data,
      session,
    )
  } catch (err) {
    console.error(`[chat] alat ${tool.name} gagal`, err)
    return { galat: 'Terjadi kesalahan saat membaca data. Coba alat lain atau jawab seadanya.' }
  }
}
