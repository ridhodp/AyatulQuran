import { DEFAULT_SETTINGS, migrateSettings, SETTINGS_STORAGE_KEY, useSettings } from './settings'

describe('settings store', () => {
  beforeEach(() => useSettings.setState(DEFAULT_SETTINGS))

  it('qari default adalah imam besar Masjidil Haram (As-Sudais, "03")', () => {
    expect(DEFAULT_SETTINGS.qari).toBe('03')
  })

  it('tema hanya berganti terang ↔ gelap', () => {
    useSettings.setState({ theme: 'light' })
    const { toggleTheme } = useSettings.getState()
    toggleTheme()
    expect(useSettings.getState().theme).toBe('dark')
    toggleTheme()
    expect(useSettings.getState().theme).toBe('light')
  })

  it('menyimpan dengan bentuk yang dibaca skrip tema di index.html', () => {
    useSettings.getState().update({ theme: 'dark' })
    const raw = JSON.parse(localStorage.getItem(SETTINGS_STORAGE_KEY) ?? '{}')
    expect(raw.state.theme).toBe('dark')
    expect(raw.version).toBe(4)
    expect(raw.state).not.toHaveProperty('update')
  })
})

describe('migrateSettings v1 → v2', () => {
  it('qari selain imam Masjidil Haram diganti ke As-Sudais, pengaturan lain dipertahankan', () => {
    const migrated = migrateSettings({ ...DEFAULT_SETTINGS, qari: '05', theme: 'dark' }, 1)
    expect(migrated.qari).toBe('03')
    expect(migrated.theme).toBe('dark')
  })

  it('imam Masjidil Haram yang sudah dipilih tidak diubah', () => {
    expect(migrateSettings({ ...DEFAULT_SETTINGS, qari: '06' }, 1).qari).toBe('06')
  })
})

describe('migrateSettings v2 → v3', () => {
  it("tema 'system' lama dikunci ke tema perangkat", () => {
    const old = { ...DEFAULT_SETTINGS, theme: 'system' }
    expect(migrateSettings(old, 2).theme).toBe('light') // matchMedia di test = terang
  })

  it('tema terang/gelap yang sudah dipilih tidak diubah', () => {
    expect(migrateSettings({ ...DEFAULT_SETTINGS, theme: 'dark' }, 2).theme).toBe('dark')
  })
})

describe('migrateSettings v3 → v4', () => {
  it('qari baru dari EveryAyah dipertahankan', () => {
    expect(migrateSettings({ ...DEFAULT_SETTINGS, qari: 'husary' }, 3).qari).toBe('husary')
  })

  it('id qari yang tidak dikenal kembali ke As-Sudais', () => {
    expect(migrateSettings({ ...DEFAULT_SETTINGS, qari: '02' }, 3).qari).toBe('03')
  })
})
