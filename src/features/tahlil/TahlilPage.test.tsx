import { screen, within } from '@testing-library/react'
import doaFixture from '@/test/fixtures/doa-list.json'
import surah112 from '@/test/fixtures/surah-112.json'
import { mockApi, renderApp } from '@/test/renderApp'
import { TAHLIL_STEPS } from './tahlilSteps'

describe('Tahlil', () => {
  beforeEach(() => {
    mockApi()
  })
  afterEach(() => vi.restoreAllMocks())

  it('menampilkan semua bagian sesuai urutan susunan', async () => {
    renderApp('/tahlil')
    const headings = await screen.findAllByRole('heading', { level: 2 })
    expect(headings.map((h) => h.textContent)).toEqual(TAHLIL_STEPS.map((s) => s.title))
  })

  it('teks ayat dan dzikir diambil dari API, bukan ditulis di kode', async () => {
    renderApp('/tahlil')
    const ikhlas = document.getElementById('al-ikhlas') as HTMLElement
    expect(await within(ikhlas).findByText('QS. Al-Ikhlas [112]: 1–4')).toBeInTheDocument()
    expect(within(ikhlas).getByText('Dibaca 3×')).toBeInTheDocument()
    const arabic = [...ikhlas.querySelectorAll('[lang="ar"]')].map((e) => e.textContent)
    expect(arabic).toEqual(surah112.data.ayat.map((a) => a.teksArab))

    const istighfar = document.getElementById('istighfar') as HTMLElement
    const doa201 = doaFixture.data.find((d) => d.id === 201)!
    expect((await within(istighfar).findByText(doa201.tr)).textContent).toBe(doa201.tr)
    expect(istighfar.querySelector('[lang="ar"]')?.textContent).toBe(doa201.ar)
  })

  it('bagian yang gagal dimuat punya tombol coba lagi tanpa merusak bagian lain', async () => {
    renderApp('/tahlil')
    // Fixture surah 2 tidak ada → mock mengembalikan 404.
    const ayatKursi = document.getElementById('ayat-kursi') as HTMLElement
    expect(await within(ayatKursi).findByRole('button', { name: 'Coba lagi' })).toBeInTheDocument()
    const ikhlas = document.getElementById('al-ikhlas') as HTMLElement
    expect(await within(ikhlas).findByText('QS. Al-Ikhlas [112]: 1–4')).toBeInTheDocument()
  })
})
