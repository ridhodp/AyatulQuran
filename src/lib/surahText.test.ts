import {
  formatAyahRange,
  formatAyahRef,
  parseSurahNumber,
  revelationLabel,
  showsSeparateBasmalah,
} from './surahText'

describe('surahText', () => {
  it('memformat referensi ayat', () => {
    expect(formatAyahRef('Al-Baqarah', 2, 255)).toBe('QS. Al-Baqarah [2]: 255')
  })

  it('memetakan tempat turun ke istilah lazim', () => {
    expect(revelationLabel('Mekah')).toBe('Makkiyah')
    expect(revelationLabel('Madinah')).toBe('Madaniyah')
  })

  it('basmalah terpisah kecuali Al-Fatihah dan At-Taubah', () => {
    expect(showsSeparateBasmalah(1)).toBe(false)
    expect(showsSeparateBasmalah(9)).toBe(false)
    expect(showsSeparateBasmalah(2)).toBe(true)
    expect(showsSeparateBasmalah(114)).toBe(true)
  })

  it.each([
    ['1', 1],
    ['114', 114],
    ['0', null],
    ['115', null],
    ['2a', null],
    ['-1', null],
    [undefined, null],
  ])('parseSurahNumber(%s) → %s', (raw, expected) => {
    expect(parseSurahNumber(raw)).toBe(expected)
  })

  it('formatAyahRange menulis rentang dengan tanda pisah', () => {
    expect(formatAyahRange('Al-Baqarah', 2, 1, 5)).toBe('QS. Al-Baqarah [2]: 1–5')
    expect(formatAyahRange('Al-Baqarah', 2, 255, 255)).toBe('QS. Al-Baqarah [2]: 255')
  })
})
