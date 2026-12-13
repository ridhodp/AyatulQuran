import surah112 from '@/test/fixtures/surah-112.json'
import { ayahAudioUrl, isQariId, QARIS } from './qaris'

const audio = surah112.data.ayat[0]!.audio

describe('qaris', () => {
  it('id qari unik', () => {
    expect(new Set(QARIS.map((q) => q.id)).size).toBe(QARIS.length)
  })

  it('qari EQuran.id memakai URL dari API', () => {
    expect(ayahAudioUrl('03', 112, 1, audio)).toBe(audio['03'])
  })

  it('qari EveryAyah memakai pola SSSAAA', () => {
    expect(ayahAudioUrl('husary', 2, 255, audio)).toBe(
      'https://everyayah.com/data/Husary_128kbps/002255.mp3',
    )
    expect(ayahAudioUrl('shuraim', 112, 1, audio)).toBe(
      'https://everyayah.com/data/Saood_ash-Shuraym_128kbps/112001.mp3',
    )
  })

  it('isQariId menolak nilai tak dikenal', () => {
    expect(isQariId('husary')).toBe(true)
    expect(isQariId('02')).toBe(false)
    expect(isQariId(undefined)).toBe(false)
  })
})
