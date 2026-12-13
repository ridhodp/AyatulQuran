import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import fixture from '@/test/fixtures/doa-list.json'
import { DEFAULT_SETTINGS, useSettings } from '@/stores/settings'
import { mockApi, renderApp } from '@/test/renderApp'

const doa1 = fixture.data[0]!

describe('Doa', () => {
  beforeEach(() => {
    mockApi()
    useSettings.setState(DEFAULT_SETTINGS)
  })
  afterEach(() => vi.restoreAllMocks())

  it('daftar dikelompokkan dan bisa dicari', async () => {
    const user = userEvent.setup()
    const { router } = renderApp('/doa')
    expect(await screen.findByText('Doa Sebelum dan Sesudah Tidur')).toBeInTheDocument()

    await user.type(screen.getByRole('searchbox', { name: 'Cari doa' }), 'istighfar')
    expect(router.state.location.search).toBe('?q=istighfar')
    expect(screen.getByRole('link', { name: /Doa Istighfar\/Taubat 1/ })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /Doa Sebelum Tidur 1/ })).not.toBeInTheDocument()
  })

  it('halaman doa menampilkan teks Arab persis dari API, latin, arti, dan riwayat', async () => {
    renderApp('/doa/1')
    expect(await screen.findByRole('heading', { level: 1, name: doa1.nama })).toBeInTheDocument()
    const arabic = document.querySelector('[lang="ar"]')
    expect(arabic).toHaveAttribute('dir', 'rtl')
    expect(arabic?.textContent).toBe(doa1.ar)
    expect(screen.getByText(doa1.tr)).toBeInTheDocument()
    expect(screen.getByText(/HR\. Al-Bukhari 11\/126/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Doa berikutnya/ })).toHaveAttribute('href', '/doa/2')
  })

  it('latin disembunyikan jika dimatikan di Pengaturan', async () => {
    useSettings.setState({ showLatin: false })
    renderApp('/doa/1')
    await screen.findByRole('heading', { level: 1, name: doa1.nama })
    expect(screen.queryByText(doa1.tr)).not.toBeInTheDocument()
  })

  it('id yang tidak ada menampilkan pesan', async () => {
    renderApp('/doa/9999')
    expect(await screen.findByText('Doa ini tidak ditemukan.')).toBeInTheDocument()
  })
})
