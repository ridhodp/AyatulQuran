import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { z } from 'zod'
import { envelope, SurahSummarySchema } from '@/api/schemas'
import surahList from '@/test/fixtures/surah-list.json'
import { SurahList } from './SurahList'

const surahs = envelope(z.array(SurahSummarySchema)).parse(surahList).data

describe('SurahList', () => {
  it('menampilkan 114 tautan surah dengan nama Arab ber-lang="ar"', () => {
    render(
      <MemoryRouter>
        <SurahList surahs={surahs} />
      </MemoryRouter>,
    )
    const links = screen.getAllByRole('link')
    expect(links).toHaveLength(114)

    const baqarah = screen.getByRole('link', { name: /Al-Baqarah/ })
    expect(baqarah).toHaveAttribute('href', '/surah/2')
    expect(baqarah).toHaveTextContent('286 ayat · Madaniyah')

    const arabic = baqarah.querySelector('[lang="ar"]')
    expect(arabic).toHaveAttribute('dir', 'rtl')
    expect(arabic?.textContent).toBe(surahs[1]?.nama)
  })
})
