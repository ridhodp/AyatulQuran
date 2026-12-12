import { z } from 'zod'
import surah1 from '@/test/fixtures/surah-1.json'
import surah112 from '@/test/fixtures/surah-112.json'
import surahList from '@/test/fixtures/surah-list.json'
import tafsir1 from '@/test/fixtures/tafsir-1.json'
import { envelope, SurahDetailSchema, SurahSummarySchema, TafsirDetailSchema } from './schemas'

describe('skema API terhadap respons asli', () => {
  it('daftar surah: 114 surah', () => {
    const data = envelope(z.array(SurahSummarySchema)).parse(surahList).data
    expect(data).toHaveLength(114)
    expect(data[0]?.namaLatin).toBe('Al-Fatihah')
  })

  it('detail surah: suratSebelumnya `false` menjadi null', () => {
    const data = envelope(SurahDetailSchema).parse(surah1).data
    expect(data.suratSebelumnya).toBeNull()
    expect(data.suratSelanjutnya?.nomor).toBe(2)
    expect(data.ayat).toHaveLength(data.jumlahAyat)
  })

  it('teks Arab tidak diubah oleh parsing', () => {
    const data = envelope(SurahDetailSchema).parse(surah112).data
    expect(data.ayat[0]?.teksArab).toBe(surah112.data.ayat[0]?.teksArab)
  })

  it('tafsir: satu entri per ayat', () => {
    const data = envelope(TafsirDetailSchema).parse(tafsir1).data
    expect(data.tafsir).toHaveLength(data.jumlahAyat)
  })

  it('menolak respons yang bentuknya berubah', () => {
    const broken = { ...surah1, data: { ...surah1.data, ayat: 'bukan array' } }
    expect(envelope(SurahDetailSchema).safeParse(broken).success).toBe(false)
  })
})
