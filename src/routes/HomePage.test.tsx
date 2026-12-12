import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { mockApi, renderApp } from '@/test/renderApp'

describe('HomePage — cari surah', () => {
  beforeEach(() => {
    mockApi()
  })
  afterEach(() => vi.restoreAllMocks())

  it('memfilter saat mengetik dan menyimpan kueri di URL', async () => {
    const user = userEvent.setup()
    const { router } = renderApp('/')
    const input = await screen.findByRole('searchbox', { name: 'Cari surah' })

    await user.type(input, 'kahfi')
    expect(screen.getAllByRole('link', { name: /Al-Kahf/ })).toHaveLength(1)
    expect(screen.getByText('1 dari 114 surah')).toBeInTheDocument()
    expect(router.state.location.search).toBe('?q=kahfi')
  })

  it('Escape menghapus pencarian', async () => {
    const user = userEvent.setup()
    renderApp('/?q=yasin')
    const input = await screen.findByRole('searchbox', { name: 'Cari surah' })
    expect(input).toHaveValue('yasin')

    await user.type(input, '{Escape}')
    expect(input).toHaveValue('')
  })

  it('menampilkan pesan dan tombol hapus saat tidak ada hasil', async () => {
    const user = userEvent.setup()
    renderApp('/?q=zzzz')
    expect(await screen.findByText('Tidak ada surah yang cocok dengan “zzzz”.')).toBeInTheDocument()

    await user.click(screen.getAllByRole('button', { name: 'Hapus pencarian' }).at(-1)!)
    expect(await screen.findAllByRole('listitem')).toHaveLength(114)
  })

  it('tombol "/" memfokuskan kolom cari', async () => {
    const user = userEvent.setup()
    renderApp('/')
    const input = await screen.findByRole('searchbox', { name: 'Cari surah' })
    await user.keyboard('/')
    expect(input).toHaveFocus()
    expect(input).toHaveValue('')
  })
})
