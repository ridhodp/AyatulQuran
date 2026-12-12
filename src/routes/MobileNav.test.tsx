import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useSettings } from '@/stores/settings'
import { mockApi, renderApp } from '@/test/renderApp'

describe('Header — menu HP dan tema', () => {
  beforeEach(() => {
    mockApi()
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
    expect(links.map((l) => l.textContent)).toEqual(['Surah', 'Asisten AI'])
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

  it('tombol tema hanya berganti terang ↔ gelap', async () => {
    useSettings.setState({ theme: 'light' })
    const user = userEvent.setup()
    renderApp('/')
    // Ada dua tombol tema (header lebar & header HP); jsdom tidak menerapkan media query.
    const [toDark] = await screen.findAllByRole('button', { name: 'Ganti ke tema gelap' })
    await user.click(toDark as HTMLElement)
    expect(document.documentElement.dataset.theme).toBe('dark')
    const [toLight] = screen.getAllByRole('button', { name: 'Ganti ke tema terang' })
    await user.click(toLight as HTMLElement)
    expect(document.documentElement.dataset.theme).toBe('light')
  })
})
