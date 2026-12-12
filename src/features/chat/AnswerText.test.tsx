import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { AnswerText } from './AnswerText'

const renderText = (text: string) =>
  render(
    <MemoryRouter>
      <AnswerText text={text} />
    </MemoryRouter>,
  )

describe('AnswerText', () => {
  it('mengubah rujukan menjadi tautan, termasuk rentang', () => {
    renderText('Lihat [QS 2:255] dan [QS 103:1-3].')
    expect(screen.getByRole('link', { name: 'QS 2:255' })).toHaveAttribute('href', '/surah/2#255')
    expect(screen.getByRole('link', { name: 'QS 103:1–3' })).toHaveAttribute('href', '/surah/103#1')
  })

  it('paragraf dan daftar', () => {
    const { container } = renderText('Pembuka.\n\n- satu\n- dua\n\nPenutup.')
    expect(container.querySelectorAll('p')).toHaveLength(2)
    expect(screen.getAllByRole('listitem').map((li) => li.textContent)).toEqual(['satu', 'dua'])
  })

  it('tidak merender HTML dari model', () => {
    const { container } = renderText('<img src=x onerror=alert(1)> **tebal**')
    expect(container.querySelector('img')).toBeNull()
    expect(container.textContent).toBe('<img src=x onerror=alert(1)> tebal')
  })
})
