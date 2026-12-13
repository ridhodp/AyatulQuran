import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { mockApi, renderApp } from '@/test/renderApp'

describe('Beranda — pencarian gabungan', () => {
  let api: ReturnType<typeof mockApi>
  beforeEach(() => {
    api = mockApi()
  })
  afterEach(() => vi.restoreAllMocks())

  it('tanpa kueri hanya berisi kolom cari, dan belum mengambil data doa', async () => {
    renderApp('/')
    await screen.findByRole('searchbox', { name: 'Cari surah, doa, atau bacaan tahlil' })
    expect(screen.queryByRole('navigation', { name: 'Menu' })).not.toBeInTheDocument()
    expect(within(screen.getByRole('main')).queryAllByRole('link')).toHaveLength(0)
    expect(api.mock.calls.some(([u]) => String(u).includes('/api/doa'))).toBe(false)
  })

  it('baris di bawah nama aplikasi sama persis dengan menu di header', async () => {
    renderApp('/')
    expect(
      await screen.findByText('Surah · Tahlil · Doa · Jadwal Sholat · Asisten AI'),
    ).toBeInTheDocument()
  })

  it('mencari surah, doa, dan bacaan tahlil sekaligus', async () => {
    const user = userEvent.setup()
    const { router } = renderApp('/')
    const input = await screen.findByRole('searchbox', {
      name: 'Cari surah, doa, atau bacaan tahlil',
    })

    await user.type(input, 'ikhlas')
    expect(input).toHaveFocus()
    expect(router.state.location.search).toBe('?q=ikhlas')
    expect(await screen.findByRole('link', { name: /Al-Ikhlas.*Ikhlas/ })).toHaveAttribute(
      'href',
      '/surah/112',
    )
    expect(screen.getByRole('link', { name: 'Al-Ikhlas' })).toHaveAttribute(
      'href',
      '/tahlil#al-ikhlas',
    )

    await user.clear(input)
    await user.type(input, 'tidur')
    expect(await screen.findByRole('link', { name: /Doa Sebelum Tidur 1/ })).toHaveAttribute(
      'href',
      '/doa/1',
    )
  })

  it('menampilkan pesan saat tidak ada hasil', async () => {
    renderApp('/?q=zzzz')
    expect(
      await screen.findByText('Tidak ada surah, doa, atau bacaan tahlil yang cocok dengan “zzzz”.'),
    ).toBeInTheDocument()
  })
})
