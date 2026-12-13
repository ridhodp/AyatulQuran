import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useSettingsDialog } from '@/features/settings/settingsDialogStore'
import { DEFAULT_SETTINGS, useSettings } from '@/stores/settings'
import { mockApi, renderApp } from '@/test/renderApp'
import { stop } from './player'

/** Elemen audio yang terakhir diminta memutar (elemen preload tidak pernah diputar). */
const playingElement = () =>
  vi.mocked(HTMLMediaElement.prototype.play).mock.contexts.at(-1) as HTMLAudioElement

const activeAyat = () =>
  screen
    .getAllByRole('article', { name: /^Ayat \d+$/ })
    .filter((a) => a.getAttribute('aria-current') === 'true')
    .map((a) => a.id)

describe('Murottal', () => {
  beforeEach(() => {
    mockApi()
    useSettings.setState(DEFAULT_SETTINGS)
    useSettingsDialog.setState({ isOpen: false })
    vi.mocked(HTMLMediaElement.prototype.play).mockClear()
  })
  afterEach(() => {
    act(() => stop())
    vi.restoreAllMocks()
  })

  it('tidak memutar apa pun sebelum pengguna menekan tombol', async () => {
    renderApp('/surah/112')
    await screen.findByRole('heading', { level: 1, name: 'Al-Ikhlas' })
    expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled()
    expect(screen.queryByRole('region', { name: 'Pemutar murottal' })).not.toBeInTheDocument()
    expect(screen.getByText(/Qari: Abdurrahman As-Sudais/)).toBeInTheDocument()
  })

  it('memutar surah dengan suara As-Sudais, menyorot ayat, lalu lanjut ke ayat berikutnya', async () => {
    const user = userEvent.setup()
    renderApp('/surah/112')
    await user.click(await screen.findByRole('button', { name: 'Putar murottal' }))

    expect(playingElement().src).toBe(
      'https://cdn.equran.id/audio-partial/Abdurrahman-as-Sudais/112001.mp3',
    )
    expect(activeAyat()).toEqual(['1'])

    const bar = await screen.findByRole('region', { name: 'Pemutar murottal' })
    expect(within(bar).getByRole('link', { name: /Al-Ikhlas · Ayat 1/ })).toBeInTheDocument()

    // Ayat selesai → otomatis ke ayat 2.
    act(() => {
      playingElement().dispatchEvent(new Event('ended'))
    })
    expect(playingElement().src).toMatch(/Abdurrahman-as-Sudais\/112002\.mp3$/)
    expect(activeAyat()).toEqual(['2'])
  })

  it('tombol di ayat memutar mulai ayat itu, dan menekannya lagi menjeda', async () => {
    const user = userEvent.setup()
    renderApp('/surah/112')
    await user.click(await screen.findByRole('button', { name: 'Putar murottal mulai ayat 3' }))
    expect(playingElement().src).toMatch(/112003\.mp3$/)

    const article = screen.getByRole('article', { name: 'Ayat 3' })
    await user.click(within(article).getByRole('button', { name: 'Jeda' }))
    expect(HTMLMediaElement.prototype.pause).toHaveBeenCalled()
    expect(
      within(article).getByRole('button', { name: 'Putar murottal mulai ayat 3' }),
    ).toBeInTheDocument()
  })

  it('mengganti qari di Pengaturan memutar ulang ayat yang sama dan menyimpan pilihan', async () => {
    const user = userEvent.setup()
    renderApp('/surah/112')
    await user.click(await screen.findByRole('button', { name: 'Putar murottal mulai ayat 2' }))
    await screen.findByRole('region', { name: 'Pemutar murottal' })

    await user.click(screen.getByRole('button', { name: 'Ganti qari di Pengaturan' }))
    const dialog = await screen.findByRole('dialog', { name: 'Pengaturan' })
    const select = within(dialog).getByRole('combobox', { name: 'Qari' })
    expect(within(select).getAllByRole('option')).toHaveLength(11)

    await user.selectOptions(select, 'Abdullah Al-Juhany')
    expect(playingElement().src).toMatch(/Abdullah-Al-Juhany\/112002\.mp3$/)
    expect(useSettings.getState().qari).toBe('01')
  })

  it('qari dari EveryAyah memutar URL EveryAyah untuk ayat yang sama', async () => {
    useSettings.setState({ qari: 'shuraim' })
    const user = userEvent.setup()
    renderApp('/surah/112')
    expect(await screen.findByText(/Qari: Saud Asy-Syuraim/)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Putar murottal mulai ayat 2' }))
    expect(playingElement().src).toBe(
      'https://everyayah.com/data/Saood_ash-Shuraym_128kbps/112002.mp3',
    )
  })

  it('tombol di bawah tombol putar membuka pop-up Pengaturan tanpa pindah halaman', async () => {
    const user = userEvent.setup()
    const { router } = renderApp('/surah/112')
    await user.click(await screen.findByRole('button', { name: 'Ganti qari di Pengaturan' }))
    expect(await screen.findByRole('dialog', { name: 'Pengaturan' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/surah/112')
  })

  it('menutup pemutar menghentikan audio dan menghapus sorotan', async () => {
    const user = userEvent.setup()
    renderApp('/surah/112')
    await user.click(await screen.findByRole('button', { name: 'Putar murottal' }))
    const bar = await screen.findByRole('region', { name: 'Pemutar murottal' })

    await user.click(within(bar).getByRole('button', { name: 'Tutup pemutar' }))
    await waitFor(() =>
      expect(screen.queryByRole('region', { name: 'Pemutar murottal' })).not.toBeInTheDocument(),
    )
    expect(activeAyat()).toEqual([])
  })
})
