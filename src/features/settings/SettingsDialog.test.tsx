import { fireEvent, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { DEFAULT_SETTINGS, useSettings } from '@/stores/settings'
import { mockApi, renderApp } from '@/test/renderApp'
import { useSettingsDialog } from './settingsDialogStore'

/** Buka pop-up lewat ikon gerigi di header. */
async function openSettings(user: ReturnType<typeof userEvent.setup>) {
  await user.click(await screen.findByRole('button', { name: 'Buka pengaturan' }))
  return screen.findByRole('dialog', { name: 'Pengaturan' })
}

describe('Pop-up Pengaturan', () => {
  beforeEach(() => {
    mockApi()
    useSettings.setState({ ...DEFAULT_SETTINGS, theme: 'light' })
    useSettingsDialog.setState({ isOpen: false })
  })
  afterEach(() => vi.restoreAllMocks())

  it('dibuka dari ikon gerigi tanpa berpindah halaman', async () => {
    const user = userEvent.setup()
    const { router } = renderApp('/doa')
    const dialog = await openSettings(user)
    expect(dialog).toHaveAttribute('open')
    expect(router.state.location.pathname).toBe('/doa')
  })

  it('saklar mengubah tema, transliterasi, dan terjemahan', async () => {
    const user = userEvent.setup()
    renderApp('/')
    const dialog = await openSettings(user)

    const dark = within(dialog).getByRole('switch', { name: 'Mode gelap' })
    expect(dark).toHaveAttribute('aria-checked', 'false')
    await user.click(dark)
    expect(dark).toHaveAttribute('aria-checked', 'true')
    expect(document.documentElement.dataset.theme).toBe('dark')

    await user.click(within(dialog).getByRole('switch', { name: 'Transliterasi' }))
    expect(useSettings.getState().showLatin).toBe(false)

    await user.click(within(dialog).getByRole('switch', { name: 'Terjemahan' }))
    expect(useSettings.getState().showTranslation).toBe(false)
  })

  it('slider mengubah ukuran teks Arab', async () => {
    const user = userEvent.setup()
    renderApp('/')
    const dialog = await openSettings(user)
    const slider = within(dialog).getByRole('slider', { name: 'Ukuran teks Arab' })
    expect(slider).toHaveValue('3')

    // jsdom tidak menggeser input range lewat tombol panah; ubah nilainya langsung.
    fireEvent.change(slider, { target: { value: '4' } })
    expect(useSettings.getState().arabicSize).toBe(4)
    expect(document.documentElement.style.getPropertyValue('--arabic-size')).toBe('42px')
  })

  it('memilih qari tanpa memutar apa pun', async () => {
    const user = userEvent.setup()
    renderApp('/')
    const dialog = await openSettings(user)
    await user.selectOptions(within(dialog).getByRole('combobox', { name: 'Qari' }), 'Al Husary')
    expect(useSettings.getState().qari).toBe('husary')
    expect(screen.queryByRole('region', { name: 'Pemutar murottal' })).not.toBeInTheDocument()
  })

  it('tombol X menutup dan mengembalikan fokus ke ikon gerigi', async () => {
    const user = userEvent.setup()
    renderApp('/')
    const dialog = await openSettings(user)
    await user.click(within(dialog).getByRole('button', { name: 'Tutup pengaturan' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    await vi.waitFor(() =>
      expect(screen.getByRole('button', { name: 'Buka pengaturan' })).toHaveFocus(),
    )
  })

  it('Esc dan klik di luar kotak menutup', async () => {
    const user = userEvent.setup()
    renderApp('/')
    let dialog = await openSettings(user)
    fireEvent(dialog, new Event('cancel', { cancelable: true })) // dikirim browser saat Esc
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    dialog = await openSettings(user)
    await user.click(dialog) // target = <dialog> itu sendiri = latar di luar kotak
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
