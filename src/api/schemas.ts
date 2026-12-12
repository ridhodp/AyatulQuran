import { z } from 'zod'

/**
 * Skema respons EQuran.id API v2 (https://equran.id/apidev).
 * Diverifikasi terhadap respons asli; contohnya disimpan di src/test/fixtures/.
 */

/** Kunci qari dari API: "01".."06". */
export const QariKeySchema = z.enum(['01', '02', '03', '04', '05', '06'])
export type QariKey = z.infer<typeof QariKeySchema>

const AudioMapSchema = z.record(z.string(), z.url())

export const SurahSummarySchema = z.object({
  nomor: z.number().int().min(1).max(114),
  nama: z.string(),
  namaLatin: z.string(),
  jumlahAyat: z.number().int().positive(),
  tempatTurun: z.enum(['Mekah', 'Madinah']),
  arti: z.string(),
  /** Mengandung HTML sederhana (<i>, <br>) dari sumber. Jangan render dengan innerHTML. */
  deskripsi: z.string(),
  audioFull: AudioMapSchema,
})
export type SurahSummary = z.infer<typeof SurahSummarySchema>

export const AyahSchema = z.object({
  nomorAyat: z.number().int().positive(),
  teksArab: z.string(),
  teksLatin: z.string(),
  teksIndonesia: z.string(),
  audio: AudioMapSchema,
})
export type Ayah = z.infer<typeof AyahSchema>

/** API mengembalikan `false` jika tidak ada surah sebelum/sesudahnya. */
const SurahLinkSchema = z
  .union([
    z.object({
      nomor: z.number().int(),
      nama: z.string(),
      namaLatin: z.string(),
      jumlahAyat: z.number().int(),
    }),
    z.literal(false),
  ])
  .transform((v) => (v === false ? null : v))
export type SurahLink = NonNullable<z.infer<typeof SurahLinkSchema>>

export const SurahDetailSchema = SurahSummarySchema.extend({
  ayat: z.array(AyahSchema),
  suratSelanjutnya: SurahLinkSchema,
  suratSebelumnya: SurahLinkSchema,
})
export type SurahDetail = z.infer<typeof SurahDetailSchema>

export const TafsirDetailSchema = SurahSummarySchema.extend({
  tafsir: z.array(z.object({ ayat: z.number().int().positive(), teks: z.string() })),
  suratSelanjutnya: SurahLinkSchema,
  suratSebelumnya: SurahLinkSchema,
})
export type TafsirDetail = z.infer<typeof TafsirDetailSchema>

/** Bungkus standar respons: { code, message, data }. */
export const envelope = <T extends z.ZodType>(data: T) =>
  z.object({ code: z.number(), message: z.string(), data })
