import { normalizeSearch } from './normalizeSearch'

describe('normalizeSearch', () => {
  it.each([
    ['Ya-Sin', 'yasin'],
    ["Al-Mu'minun", 'almuminun'],
    ["Āli 'Imrān", 'aliimran'],
    ['  AL FATIHAH ', 'alfatihah'],
    ['36', '36'],
  ])('%s → %s', (input, expected) => {
    expect(normalizeSearch(input)).toBe(expected)
  })
})
