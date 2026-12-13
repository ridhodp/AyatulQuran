import type { Doa } from '@/api/schemas'
import fixture from '@/test/fixtures/doa-list.json'
import { buildDoaIndex, filterDoa, groupDoa } from './filterDoa'

const list = fixture.data as Doa[]
const index = buildDoaIndex(list)
const ids = (q: string) => filterDoa(index, q).map((d) => d.id)

describe('filterDoa', () => {
  it('kueri kosong mengembalikan semua doa sesuai urutan API', () => {
    expect(ids('  ')).toEqual(list.map((d) => d.id))
  })

  it('mencocokkan judul, kelompok, dan tag tanpa peduli huruf besar & tanda baca', () => {
    expect(ids('Sebelum Tidur')).toContain(1)
    expect(ids('jenazah')).toEqual(expect.arrayContaining([29, 33]))
    expect(ids('ISTIGHFAR')).toContain(201)
  })

  it('semua kata kueri harus ada', () => {
    expect(ids('tidur jenazah')).toEqual([])
  })

  it('kata pendek hanya cocok dengan awal kata', () => {
    expect(ids('wu')).toEqual([11])
  })
})

describe('groupDoa', () => {
  it('mengelompokkan doa yang berurutan dengan grup sama', () => {
    const groups = groupDoa(list)
    expect(groups[0]?.grup).toBe('Doa Sebelum dan Sesudah Tidur')
    expect(groups.flatMap((g) => g.items)).toHaveLength(list.length)
  })
})
