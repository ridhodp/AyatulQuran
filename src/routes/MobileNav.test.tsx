import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useSettingsDialog } from '@/features/settings/settingsDialogStore'
import { mockApi, renderApp } from '@/test/renderApp'

describe('Header — menu HP dan pengaturan', () => {
  beforeEach(() => {
    mockApi()
    useSettingsDialog.setState({ isOpen: false })
  })
  afterEach(() => vi.restoreAllMocks())

  it('tombol menu membuka daftar tautan, lalu menutup setelah pindah halaman', async () => {
    const user = userEvent.setup()
    const { router } = renderApp('/')
    const toggle = await screen.findByRole('button', { name: 'Buka menu' })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')

    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(toggle).toHaveAccessibleName('Tutup menu')
    const panel = document.getElementById(toggle.getAttribute('aria-controls') ?? '')
    expect(panel).not.toBeNull()
    const links = within(panel as HTMLElement).getAllByRole('link')
    expect(links.map((l) => l.textContent)).toEqual([
      'Beranda',
      'Surah',
      'Tahlil',
      'Doa',
      'Jadwal Sholat',
      'Asisten AI',
    ])
    expect(links[0]).toHaveAttribute('aria-current', 'page')
    expect(links[0]).toHaveFocus()

    await user.click(within(panel as HTMLElement).getByRole('link', { name: 'Asisten AI' }))
    expect(router.state.location.pathname).toBe('/tanya')
    expect(screen.getByRole('button', { name: 'Buka menu' })).toHaveAttribute(
      'aria-expanded',
      'false',
    )
  })

  it('Escape menutup menu dan mengembalikan fokus ke tombolnya', async () => {
    const user = userEvent.setup()
    renderApp('/')
    const toggle = await screen.findByRole('button', { name: 'Buka menu' })
    await user.click(toggle)
    await user.keyboard('{Escape}')
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(toggle).toHaveFocus()
  })

  it('ikon gerigi di header membuka pop-up Pengaturan', async () => {
    const user = userEvent.setup()
    renderApp('/')
    await user.click(await screen.findByRole('button', { name: 'Buka pengaturan' }))
    expect(await screen.findByRole('dialog', { name: 'Pengaturan' })).toBeInTheDocument()
    // Tombol matahari/bulan sudah dipindah ke Pengaturan.
    expect(screen.queryByRole('button', { name: /tema/ })).not.toBeInTheDocument()
  })
})
