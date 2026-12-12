import { z } from 'zod'
import { envelope, SurahSummarySchema } from '@/api/schemas'
import surahList from '@/test/fixtures/surah-list.json'
import { buildSurahIndex, filterSurahs } from './filterSurahs'

const index = buildSurahIndex(envelope(z.array(SurahSummarySchema)).parse(surahList).data)
const names = (q: string) => filterSurahs(index, q).map((s) => s.namaLatin)

describe('filterSurahs', () => {
  it('kueri kosong menampilkan semua surah', () => {
    expect(filterSurahs(index, '   ')).toHaveLength(114)
  })

  it.each([
    ['kahf', 'Al-Kahf'],
    ['al kahfi', 'Al-Kahf'],
    ['surat yasin', 'Yasin'],
    ['yaasiin', 'Yasin'],
    ['ar rohman', 'Ar-Rahman'],
    ['al ikhlash', 'Al-Ikhlas'],
    ['ali imran', "Ali 'Imran"],
    ['abasa', "'Abasa"],
    ['MULK', 'Al-Mulk'],
  ])('"%s" menemukan %s', (query, expected) => {
    expect(names(query)).toContain(expected)
  })

  it('mencocokkan arti surah', () => {
    expect(names('goa')).toEqual(['Al-Kahf'])
  })

  it('kueri pendek mencocokkan awal nama saja', () => {
    const result = names('al')
    expect(result).toContain('Al-Baqarah')
    expect(result).not.toContain('Yasin')
    expect(result.every((n) => n.toLowerCase().startsWith('al'))).toBe(true)
  })

  it('angka mencocokkan nomor surah persis', () => {
    expect(names('36')).toEqual(['Yasin'])
    expect(names('115')).toEqual([])
  })

  it('kata pendek "ali" tidak mencocokkan semua surah berawalan Al-', () => {
    const result = names('ali')
    expect(result).toContain("Ali 'Imran")
    expect(result).not.toContain('Al-Baqarah')
    expect(result).not.toContain('Al-Kahf')
  })
})
