// @vitest-environment node
import { extractRefKeys, verifyCitations } from './citations.js'

const known = new Set(['2:255', '2:256', '2:257', '103:1', '103:2', '103:3'])

describe('verifyCitations', () => {
  it('mempertahankan rujukan yang sudah dibaca dan menormalkan formatnya', () => {
    const r = verifyCitations('Ayat Kursi [QS. 2: 255] dan [QS 103:1–3].', known)
    expect(r.text).toBe('Ayat Kursi [QS 2:255] dan [QS 103:1-3].')
    expect(r.citations).toEqual([
      { surah: 2, ayat: 255 },
      { surah: 103, ayat: 1, ayatAkhir: 3 },
    ])
    expect(r.hasUnverified).toBe(false)
  })

  it('rujukan yang tidak pernah dibaca diubah jadi teks biasa', () => {
    const r = verifyCitations('Lihat [QS 2:255] dan [QS 3:200].', known)
    expect(r.text).toBe('Lihat [QS 2:255] dan QS 3:200.')
    expect(r.citations).toEqual([{ surah: 2, ayat: 255 }])
    expect(r.hasUnverified).toBe(true)
  })

  it('menolak ayat yang tidak ada dan rentang yang sebagian belum dibaca', () => {
    const all = new Set([...known, '1:8'])
    expect(verifyCitations('[QS 1:8]', all).hasUnverified).toBe(true) // Al-Fatihah hanya 7 ayat
    expect(verifyCitations('[QS 2:255-258]', known).hasUnverified).toBe(true)
    expect(verifyCitations('[QS 2:257-255]', known).hasUnverified).toBe(true)
  })

  it('rujukan ganda hanya dicatat sekali', () => {
    const r = verifyCitations('[QS 2:255] ... [QS 2:255]', known)
    expect(r.citations).toHaveLength(1)
  })
})

describe('extractRefKeys', () => {
  it('membuka rentang menjadi kunci per ayat', () => {
    expect(extractRefKeys('[QS 103:1-3] dan [QS 2:255]')).toEqual([
      '103:1',
      '103:2',
      '103:3',
      '2:255',
    ])
  })
})
