import { z } from 'zod'
import { envelope, SurahSummarySchema } from '@/api/schemas'
import { buildSurahIndex } from '@/features/surah-list/filterSurahs'
import surahList from '@/test/fixtures/surah-list.json'
import { parseOpenCommand } from './parseOpenCommand'

const surahs = envelope(z.array(SurahSummarySchema)).parse(surahList).data
const index = buildSurahIndex(surahs)
const parse = (text: string) => parseOpenCommand(text, index)

describe('parseOpenCommand', () => {
  it.each([
    ['buka surah yasin', { kind: 'open', surah: 36 }],
    ['Buka surat Al-Kahfi', { kind: 'open', surah: 18 }],
    ['tolong bukain surah ar rohman dong', { kind: 'open', surah: 55 }],
    ['buka surah al-kahf ayat 10', { kind: 'open', surah: 18, ayat: 10 }],
    ['buka QS 2:255', { kind: 'open', surah: 2, ayat: 255 }],
    ['surah 112', { kind: 'open', surah: 112 }],
    ['tampilkan surah al-mulk!', { kind: 'open', surah: 67 }],
    ['buka yasin', { kind: 'open', surah: 36 }],
  ])('"%s" membuka surah', (text, expected) => {
    expect(parse(text)).toEqual(expected)
  })

  it('semua 114 surah bisa dibuka: nama persis, tanpa "Al-", dengan spasi, atau nomor', () => {
    for (const s of surahs) {
      const names = [
        s.namaLatin,
        s.namaLatin.replace(/-/g, ' '),
        s.namaLatin.replace(/^[A-Za-z]+-/, ''),
        String(s.nomor),
      ]
      for (const name of names) {
        for (const prefix of ['buka surah ', 'buka ']) {
          expect(parse(prefix + name), prefix + name).toEqual({ kind: 'open', surah: s.nomor })
        }
      }
    }
  })

  it.each([
    ['buka yaasin', 36],
    ['buka surah al ikhlash', 112],
    ['buka an naas', 114],
    ['buka surat al waqiah', 56],
    ['buka surah saff', 61],
    ["buka surah an'am", 6],
    ['buka baqarah', 2],
  ])('ejaan sehari-hari "%s"', (text, surah) => {
    expect(parse(text)).toEqual({ kind: 'open', surah })
  })

  it('ayat di luar jumlah ayat surah diabaikan, surah tetap dibuka', () => {
    expect(parse('buka surah al-ikhlas ayat 9')).toEqual({ kind: 'open', surah: 112 })
  })

  it('nama yang cocok dengan beberapa surah diarahkan ke hasil cari', () => {
    expect(parse('buka surah al')).toEqual({ kind: 'search', query: 'al' })
  })

  it.each([
    'Apa isi Ayat Kursi?',
    'baca apa sebelum tidur?',
    'buka puasa menurut Al-Quran',
    'buka surah xyzabc',
    'Apa makna surah Yasin?',
  ])('"%s" tetap dikirim ke AI', (text) => {
    expect(parse(text)).toBeNull()
  })
})
