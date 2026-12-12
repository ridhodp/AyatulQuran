import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ChatComposer } from './ChatComposer'

type Handler = ((e: unknown) => void) | null

class FakeRecognition {
  static last: FakeRecognition | null = null
  lang = ''
  interimResults = false
  continuous = false
  maxAlternatives = 1
  onresult: Handler = null
  onerror: Handler = null
  onend: (() => void) | null = null
  start = vi.fn()
  stop = vi.fn(() => this.onend?.())
  abort = vi.fn()
  constructor() {
    FakeRecognition.last = this
  }
  say(text: string, isFinal: boolean) {
    const result = Object.assign([{ transcript: text }], { isFinal })
    this.onresult?.({ resultIndex: 0, results: [result] })
  }
}

const w = window as unknown as { webkitSpeechRecognition?: unknown }

describe('ChatComposer — input suara', () => {
  afterEach(() => {
    delete w.webkitSpeechRecognition
    FakeRecognition.last = null
  })

  it('tanpa dukungan browser, tombol mikrofon tidak tampil', () => {
    render(<ChatComposer onSubmit={vi.fn()} disabled={false} />)
    expect(screen.queryByRole('button', { name: 'Tanya dengan suara' })).not.toBeInTheDocument()
  })

  it('ucapan tampil saat bicara, lalu terkirim setelah selesai', async () => {
    w.webkitSpeechRecognition = FakeRecognition
    const onSubmit = vi.fn()
    const user = userEvent.setup()
    render(<ChatComposer onSubmit={onSubmit} disabled={false} />)

    const mic = screen.getByRole('button', { name: 'Tanya dengan suara' })
    await user.click(mic)
    const rec = FakeRecognition.last!
    expect(rec.lang).toBe('id-ID')
    expect(mic).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText(/Mendengarkan/)).toBeInTheDocument()

    act(() => rec.say('buka surah', false))
    expect(screen.getByLabelText("Pertanyaan tentang Al-Qur'an")).toHaveValue('buka surah')

    act(() => {
      rec.say('buka surah yasin', true)
      rec.onend?.()
    })
    expect(onSubmit).toHaveBeenCalledWith('buka surah yasin')
    expect(screen.getByLabelText("Pertanyaan tentang Al-Qur'an")).toHaveValue('')
    expect(screen.getByRole('button', { name: 'Tanya dengan suara' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
  })

  it('izin mikrofon ditolak → pesan yang jelas, tidak ada yang terkirim', async () => {
    w.webkitSpeechRecognition = FakeRecognition
    const onSubmit = vi.fn()
    const user = userEvent.setup()
    render(<ChatComposer onSubmit={onSubmit} disabled={false} />)

    await user.click(screen.getByRole('button', { name: 'Tanya dengan suara' }))
    const rec = FakeRecognition.last!
    act(() => {
      rec.onerror?.({ error: 'not-allowed' })
      rec.onend?.()
    })
    expect(screen.getByText(/Izin mikrofon ditolak/)).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })
})
