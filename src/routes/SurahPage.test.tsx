import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { mockApi, renderApp } from '@/test/renderApp'
import surah1 from '@/test/fixtures/surah-1.json'
import surah112 from '@/test/fixtures/surah-112.json'
import { DEFAULT_SETTINGS, useSettings } from '@/stores/settings'

describe('SurahPage', () => {
  beforeEach(() => {
    mockApi()
    useSettings.setState(DEFAULT_SETTINGS)
    vi.mocked(Element.prototype.scrollIntoView).mockClear()
  })
  afterEach(() => vi.restoreAllMocks())

  it('menampilkan semua ayat dengan teks Arab persis dari sumber', async () => {
    renderApp('/surah/112')
    expect(await screen.findByRole('heading', { level: 1, name: 'Al-Ikhlas' })).toBeInTheDocument()

    const articles = screen.getAllByRole('article', { name: /^Ayat \d+$/ })
    expect(articles).toHaveLength(4)

    articles.forEach((article, i) => {
      const arabic = article.querySelector('[lang="ar"]')
      expect(arabic).toHaveAttribute('dir', 'rtl')
      expect(arabic?.textContent).toBe(surah112.data.ayat[i]?.teksArab)
    })
  })

  it('basmalah terpisah diambil dari ayat 1 Al-Fatihah', async () => {
    renderApp('/surah/112')
    const basmalah = surah1.data.ayat[0]?.teksArab ?? ''
    await waitFor(() => expect(screen.getByText(basmalah)).toBeInTheDocument())
  })

  it('Al-Fatihah tidak menampilkan basmalah terpisah', async () => {
    renderApp('/surah/1')
    await screen.findByRole('heading', { level: 1, name: 'Al-Fatihah' })
    const basmalah = surah1.data.ayat[0]?.teksArab ?? ''
    // Hanya sekali: sebagai ayat 1.
    expect(screen.getAllByText(basmalah)).toHaveLength(1)
  })

  it('URL #3 menggulir ke ayat 3', async () => {
    renderApp('/surah/112#3')
    await screen.findByRole('heading', { level: 1, name: 'Al-Ikhlas' })
    await waitFor(() => expect(Element.prototype.scrollIntoView).toHaveBeenCalled())
    const target = vi.mocked(Element.prototype.scrollIntoView).mock.contexts.at(-1) as Element
    expect(target.id).toBe('3')
  })

  it('formulir lompat menolak nomor di luar rentang', async () => {
    const user = userEvent.setup()
    renderApp('/surah/112')
    const input = await screen.findByLabelText(/Lompat ke ayat/)
    await user.type(input, '9{Enter}')
    expect(screen.getByRole('alert')).toHaveTextContent('Masukkan angka 1–4.')
    expect(Element.prototype.scrollIntoView).not.toHaveBeenCalled()

    await user.clear(input)
    await user.type(input, '2{Enter}')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    const target = vi.mocked(Element.prototype.scrollIntoView).mock.contexts.at(-1) as Element
    expect(target.id).toBe('2')
  })

  it('menyembunyikan transliterasi sesuai pengaturan', async () => {
    useSettings.setState({ showLatin: false })
    renderApp('/surah/112')
    const first = (await screen.findAllByRole('article', { name: /^Ayat \d+$/ }))[0]!
    const latin = surah112.data.ayat[0]?.teksLatin.trim() ?? ''
    expect(within(first).queryByText(latin)).not.toBeInTheDocument()
    expect(within(first).getByText(surah112.data.ayat[0]!.teksIndonesia)).toBeInTheDocument()
  })

  it('nomor surah tidak valid menampilkan pesan yang jelas', async () => {
    renderApp('/surah/115')
    expect(await screen.findByText('Nomor surah harus antara 1 dan 114.')).toBeInTheDocument()
  })
})
