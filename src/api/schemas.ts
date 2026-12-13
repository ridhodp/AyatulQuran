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

/** Doa & dzikir dari https://equran.id/api/doa. Sumber riwayat ada di dalam `tentang`. */
export const DoaSchema = z.object({
  id: z.number().int().positive(),
  grup: z.string(),
  nama: z.string(),
  ar: z.string(),
  tr: z.string(),
  idn: z.string(),
  tentang: z.string(),
  tag: z.array(z.string()),
})
export type Doa = z.infer<typeof DoaSchema>

/** Jam "HH:mm" waktu setempat kota yang dipilih (data Bimas Islam Kemenag). */
const ClockSchema = z.string().regex(/^\d{2}:\d{2}$/)

export const PrayerDaySchema = z.object({
  tanggal: z.number().int(),
  tanggal_lengkap: z.string(),
  hari: z.string(),
  imsak: ClockSchema,
  subuh: ClockSchema,
  terbit: ClockSchema,
  dhuha: ClockSchema,
  dzuhur: ClockSchema,
  ashar: ClockSchema,
  maghrib: ClockSchema,
  isya: ClockSchema,
})
export type PrayerDay = z.infer<typeof PrayerDaySchema>

export const PrayerMonthSchema = z.object({
  provinsi: z.string(),
  kabkota: z.string(),
  bulan: z.number().int(),
  tahun: z.number().int(),
  bulan_nama: z.string(),
  jadwal: z.array(PrayerDaySchema),
})
export type PrayerMonth = z.infer<typeof PrayerMonthSchema>

/** Bungkus standar respons: { code, message, data }. */
export const envelope = <T extends z.ZodType>(data: T) =>
  z.object({ code: z.number(), message: z.string(), data })
