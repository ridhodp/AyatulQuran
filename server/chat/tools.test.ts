// @vitest-environment node
import tafsir1 from '../../src/test/fixtures/tafsir-1.json'
import { searchTranslations } from './quranIndex.js'
import { runTool, toolDeclarations, type ToolSession } from './tools.js'

const newSession = (): ToolSession => ({ known: new Set() })

describe('searchTranslations', () => {
  it('menemukan ayat dengan kata berimbuhan ("sabar" → "kesabaran")', () => {
    const r = searchTranslations('sabar')
    expect(r.total).toBeGreaterThan(10)
    expect(r.hits).toHaveLength(8)
    expect(r.hits.every((h) => /sabar/i.test(h.terjemahan))).toBe(true)
  })

  it('mengabaikan kata umum', () => {
    expect(searchTranslations('ayat tentang yang').terms).toEqual([])
  })

  it('ayat yang memuat lebih banyak kata kunci diurutkan lebih dulu', () => {
    const r = searchTranslations('berbuat baik kepada ibu bapak')
    const first = r.hits[0]!.terjemahan.toLowerCase()
    expect(first).toContain('ibu')
    expect(first).toContain('bapak')
  })
})

describe('runTool', () => {
  beforeEach(() => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async () => Response.json(tafsir1))
  })
  afterEach(() => vi.restoreAllMocks())

  it('deklarasi alat berupa JSON Schema objek', () => {
    expect(toolDeclarations.map((d) => d.name)).toEqual(['cari_ayat', 'baca_ayat'])
    expect(toolDeclarations[1]?.parametersJsonSchema).toMatchObject({
      type: 'object',
      required: ['surah', 'ayat_awal'],
    })
  })

  it('cari_ayat mencatat ayat yang ditemukan sebagai sudah dibaca', async () => {
    const session = newSession()
    const out = (await runTool('cari_ayat', { kata_kunci: 'riba' }, session)) as {
      hasil: { rujukan: string }[]
    }
    expect(out.hasil.length).toBeGreaterThan(0)
    expect(session.known.size).toBe(out.hasil.length)
  })

  it('baca_ayat mengembalikan terjemahan + tafsir dan mencatat rentangnya', async () => {
    const session = newSession()
    const out = (await runTool(
      'baca_ayat',
      { surah: 1, ayat_awal: 1, ayat_akhir: 3 },
      session,
    )) as {
      ayat: { rujukan: string; terjemahan: string; tafsir_kemenag: string }[]
    }
    expect(out.ayat.map((a) => a.rujukan)).toEqual(['QS 1:1', 'QS 1:2', 'QS 1:3'])
    expect(out.ayat[0]?.terjemahan).toContain('Dengan nama Allah')
    expect(out.ayat[0]?.tafsir_kemenag.length).toBeLessThanOrEqual(1800 + 20)
    expect([...session.known]).toEqual(['1:1', '1:2', '1:3'])
  })

  it('baca_ayat membatasi rentang hingga 10 ayat', async () => {
    const session = newSession()
    await runTool('baca_ayat', { surah: 2, ayat_awal: 1, ayat_akhir: 50 }, session)
    expect(session.known.size).toBe(10)
  })

  it('tetap menjawab dari terjemahan jika tafsir gagal dimuat', async () => {
    vi.mocked(fetch).mockImplementation(async () => new Response('down', { status: 503 }))
    const out = (await runTool('baca_ayat', { surah: 112, ayat_awal: 1 }, newSession())) as {
      ayat: { tafsir_kemenag: string }[]
    }
    expect(out.ayat[0]?.tafsir_kemenag).toBe('(tafsir tidak tersedia saat ini)')
  })

  it('argumen tidak valid dikembalikan sebagai galat, bukan dilempar', async () => {
    expect(await runTool('baca_ayat', { surah: 115, ayat_awal: 1 }, newSession())).toHaveProperty(
      'galat',
    )
    expect(await runTool('baca_ayat', { surah: 1, ayat_awal: 9 }, newSession())).toHaveProperty(
      'galat',
    )
    expect(await runTool('hapus_semua', {}, newSession())).toHaveProperty('galat')
  })
})
