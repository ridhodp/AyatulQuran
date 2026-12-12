import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ChatRequest } from '@/api/chatSchemas'
import { useChat } from '@/stores/chat'
import surah112 from '@/test/fixtures/surah-112.json'
import { mockApi, renderApp } from '@/test/renderApp'

const answer = {
  answer: 'Surah ini menegaskan keesaan Allah [QS 112:1]. Rujukan lain QS 2:255.',
  citations: [{ surah: 112, ayat: 1 }],
  hasUnverified: true,
}

describe('ChatPage', () => {
  beforeEach(() => {
    useChat.getState().reset()
    sessionStorage.clear()
  })
  afterEach(() => vi.restoreAllMocks())

  it('mengirim pertanyaan dan menampilkan jawaban, tautan rujukan, dan teks ayat dari sumber', async () => {
    const requests: ChatRequest[] = []
    mockApi((body) => {
      requests.push(body as ChatRequest)
      return Response.json(answer)
    })
    const user = userEvent.setup()
    renderApp('/tanya')

    await user.type(
      screen.getByLabelText("Pertanyaan tentang Al-Qur'an"),
      'Apa isi Al-Ikhlas?{Enter}',
    )

    expect(await screen.findByText(/menegaskan keesaan Allah/)).toBeInTheDocument()
    expect(requests[0]).toEqual({ turns: [{ role: 'user', text: 'Apa isi Al-Ikhlas?' }] })

    // Rujukan terverifikasi menjadi tautan; yang tidak, tetap teks + catatan.
    expect(screen.getByRole('link', { name: 'QS 112:1' })).toHaveAttribute('href', '/surah/112#1')
    expect(screen.queryByRole('link', { name: 'QS 2:255' })).not.toBeInTheDocument()
    expect(screen.getByText(/tidak dijadikan tautan/)).toBeInTheDocument()

    // Teks terjemahan ayat rujukan diambil dari API, bukan dari model.
    const cited = screen.getByRole('region', { name: 'Ayat rujukan' })
    expect(await within(cited).findByText(surah112.data.ayat[0]!.teksIndonesia)).toBeInTheDocument()
  })

  it('mengirim riwayat dan konteks ayat dari URL', async () => {
    const requests: ChatRequest[] = []
    mockApi((body) => {
      requests.push(body as ChatRequest)
      return Response.json(answer)
    })
    const user = userEvent.setup()
    renderApp('/tanya?surah=112&ayat=1')

    expect(await screen.findByRole('link', { name: /Al-Ikhlas \[112\]: 1/ })).toBeInTheDocument()
    await user.type(
      screen.getByLabelText("Pertanyaan tentang Al-Qur'an"),
      'Apa makna ayat ini?{Enter}',
    )
    await screen.findByText(/menegaskan keesaan Allah/)

    await user.type(screen.getByLabelText("Pertanyaan tentang Al-Qur'an"), 'Lanjutkan{Enter}')
    await screen.findAllByText(/menegaskan keesaan Allah/)

    expect(requests[1]).toEqual({
      turns: [
        { role: 'user', text: 'Apa makna ayat ini?' },
        { role: 'model', text: answer.answer },
        { role: 'user', text: 'Lanjutkan' },
      ],
      context: { surah: 112, ayat: 1 },
    })
  })

  it('menampilkan pesan kuota habis dengan tombol coba lagi', async () => {
    let calls = 0
    mockApi(() => {
      calls++
      return calls === 1
        ? Response.json(
            { error: 'quota_exhausted', message: 'Kuota harian chatbot sudah habis.' },
            { status: 503 },
          )
        : Response.json(answer)
    })
    const user = userEvent.setup()
    renderApp('/tanya')

    await user.type(
      await screen.findByLabelText("Pertanyaan tentang Al-Qur'an"),
      'Apa isi Ayat Kursi?{Enter}',
    )
    expect(await screen.findByRole('alert')).toHaveTextContent('Kuota harian chatbot sudah habis.')

    await user.click(screen.getByRole('button', { name: 'Coba lagi' }))
    expect(await screen.findByText(/menegaskan keesaan Allah/)).toBeInTheDocument()
  })

  it('tombol kirim nonaktif untuk pertanyaan kosong', async () => {
    mockApi(() => Response.json(answer))
    renderApp('/tanya')
    expect(await screen.findByRole('button', { name: 'Kirim' })).toBeDisabled()
  })

  it('menghapus satu tanya-jawab tanpa menyentuh yang lain', async () => {
    mockApi(() => Response.json(answer))
    useChat.setState({
      exchanges: [
        { id: 'a', question: 'Pertanyaan pertama', status: 'done', answer },
        { id: 'b', question: 'Pertanyaan kedua', status: 'done', answer },
      ],
    })
    const user = userEvent.setup()
    renderApp('/tanya')

    await user.click(
      await screen.findByRole('button', { name: 'Hapus pertanyaan: Pertanyaan pertama' }),
    )
    expect(screen.queryByText('Pertanyaan pertama')).not.toBeInTheDocument()
    expect(screen.getByText('Pertanyaan kedua')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus()
    expect(JSON.parse(sessionStorage.getItem('aq:chat') ?? '{}').state.exchanges).toHaveLength(1)
  })

  it('hapus semua meminta konfirmasi; Batal tidak menghapus apa pun', async () => {
    mockApi(() => Response.json(answer))
    useChat.setState({
      exchanges: [{ id: 'a', question: 'Pertanyaan pertama', status: 'done', answer }],
    })
    const user = userEvent.setup()
    renderApp('/tanya')

    const trigger = await screen.findByRole('button', { name: 'Hapus semua' })
    await user.click(trigger)
    const cancel = screen.getByRole('button', { name: 'Batal' })
    expect(cancel).toHaveFocus()
    await user.click(cancel)
    expect(screen.getByText('Pertanyaan pertama')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Hapus semua' })).toHaveFocus()

    await user.click(screen.getByRole('button', { name: 'Hapus semua' }))
    await user.click(screen.getByRole('button', { name: 'Ya, Hapus' }))
    expect(screen.queryByText('Pertanyaan pertama')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Hapus semua' })).not.toBeInTheDocument()
  })

  it('"buka surah ..." langsung membuka surah tanpa mengirim ke AI', async () => {
    const requests: unknown[] = []
    mockApi((body) => {
      requests.push(body)
      return Response.json(answer)
    })
    const user = userEvent.setup()
    const { router } = renderApp('/tanya')
    await screen.findByLabelText("Pertanyaan tentang Al-Qur'an")
    // Tunggu daftar surah dimuat agar nama surah bisa dikenali.
    await vi.waitFor(() => expect(router.state.navigation.state).toBe('idle'))

    await user.type(
      screen.getByLabelText("Pertanyaan tentang Al-Qur'an"),
      'buka surah al-ikhlas ayat 1{Enter}',
    )
    await vi.waitFor(() => expect(router.state.location.pathname).toBe('/surah/112'))
    expect(router.state.location.hash).toBe('#1')
    expect(requests).toHaveLength(0)
  })
})
