import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { PRAYER_STORAGE_KEY, usePrayerLocation } from '@/stores/prayerLocation'
import { mockApi, renderApp } from '@/test/renderApp'

describe('Jadwal Sholat', () => {
  beforeEach(() => {
    mockApi()
    usePrayerLocation.setState({ provinsi: null, kabkota: null })
    // Hanya Date yang dipalsukan, supaya timer userEvent tetap berjalan.
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 11, 13, 14, 0))
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('meminta lokasi, lalu menampilkan jadwal hari ini dengan sholat berikutnya', async () => {
    const user = userEvent.setup()
    renderApp('/jadwal-sholat')
    expect(
      screen.getByText('Pilih provinsi dan kabupaten/kota untuk melihat jadwal sholat.'),
    ).toBeInTheDocument()

    const province = await screen.findByRole('combobox', { name: 'Provinsi' })
    await screen.findByRole('option', { name: 'DKI Jakarta' })
    await user.selectOptions(province, 'DKI Jakarta')
    const city = screen.getByRole('combobox', { name: 'Kabupaten/kota' })
    await screen.findByRole('option', { name: 'Kota Jakarta' })
    await user.selectOptions(city, 'Kota Jakarta')

    const today = await screen.findByRole('region', { name: /Hari ini/ })
    expect(within(today).getByText(/Minggu, 13 Desember 2026 · Kota Jakarta/)).toBeInTheDocument()
    const next = today.querySelector('[aria-current="time"]')
    expect(next).toHaveTextContent('Ashar')

    const table = screen.getByRole('table')
    expect(within(table).getAllByRole('row')).toHaveLength(32) // header + 31 hari
    expect(table.querySelector('[aria-current="date"]')).toHaveTextContent('13')

    expect(JSON.parse(localStorage.getItem(PRAYER_STORAGE_KEY) ?? '{}').state).toEqual({
      provinsi: 'DKI Jakarta',
      kabkota: 'Kota Jakarta',
    })
  })

  it('mengganti provinsi mengosongkan kab/kota', () => {
    usePrayerLocation.setState({ provinsi: 'DKI Jakarta', kabkota: 'Kota Jakarta' })
    usePrayerLocation.getState().setProvince('Bali')
    expect(usePrayerLocation.getState().kabkota).toBeNull()
  })
})
