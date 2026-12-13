// @vitest-environment node
import { createChatHandler } from './handler.js'
import { ProviderError, type ChatProvider } from './provider.js'
import { createRateLimiter } from './rateLimit.js'

const post = (body: unknown, ip = '1.1.1.1') =>
  new Request('http://localhost/api/chat', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-forwarded-for': ip },
    body: JSON.stringify(body),
  })

const ask = (text: string) => ({ turns: [{ role: 'user', text }] })

/** Provider palsu: "membaca" ayat tertentu lalu mengembalikan jawaban yang ditentukan. */
const fakeProvider = (answer: string, reads: string[] = []): ChatProvider => ({
  answer: vi.fn(async ({ session }) => {
    reads.forEach((k) => session.known.add(k))
    return answer
  }),
})

const makeHandler = (provider: ChatProvider | null, limit = 100) =>
  createChatHandler({ provider, rateLimiter: createRateLimiter({ limit, windowMs: 60_000 }) })

describe('POST /api/chat', () => {
  it('mengembalikan jawaban dengan rujukan terverifikasi', async () => {
    const handler = makeHandler(fakeProvider('Ayat Kursi [QS 2:255] dan [QS 9:999].', ['2:255']))
    const res = await handler(post(ask('Apa isi Ayat Kursi?')))
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({
      answer: 'Ayat Kursi [QS 2:255] dan QS 9:999.',
      citations: [{ surah: 2, ayat: 255 }],
      hasUnverified: true,
    })
  })

  it('rujukan dari jawaban sebelumnya boleh dirujuk lagi', async () => {
    const handler = makeHandler(fakeProvider('Seperti tadi, [QS 2:255].'))
    const res = await handler(
      post({
        turns: [
          { role: 'user', text: 'Ayat Kursi?' },
          { role: 'model', text: 'Isinya ... [QS 2:255]' },
          { role: 'user', text: 'Ulangi intinya' },
        ],
      }),
    )
    expect((await res.json()).hasUnverified).toBe(false)
  })

  it('menyisipkan konteks ayat yang sedang dibuka', async () => {
    const provider = fakeProvider('ok')
    await makeHandler(provider)(
      post({ ...ask('Apa maksud ayat ini?'), context: { surah: 2, ayat: 255 } }),
    )
    expect(vi.mocked(provider.answer).mock.calls[0]?.[0].contextNote).toContain('QS 2:255')
  })

  it.each([
    ['tanpa giliran', { turns: [] }],
    ['giliran terakhir bukan pengguna', { turns: [{ role: 'model', text: 'hai' }] }],
    ['pertanyaan terlalu panjang', ask('a'.repeat(601))],
    ['bukan JSON', 'xxx'],
  ])('400 untuk permintaan tidak valid: %s', async (_, body) => {
    const res = await makeHandler(fakeProvider('x'))(post(body))
    expect(res.status).toBe(400)
    expect((await res.json()).error).toBe('bad_request')
  })

  it('menolak kata kasar tanpa memanggil model', async () => {
    const provider = fakeProvider('tidak boleh terpanggil')
    const res = await makeHandler(provider)(post(ask('dasar goblok, jawab!')))
    expect(res.status).toBe(422)
    expect(await res.json()).toMatchObject({ error: 'inappropriate' })
    expect(provider.answer).not.toHaveBeenCalled()
  })

  it('pertanyaan sah tentang topik sensitif tetap diteruskan ke model', async () => {
    const provider = fakeProvider('Penjelasan.')
    const res = await makeHandler(provider)(post(ask('Apa hukum memelihara anjing?')))
    expect(res.status).toBe(200)
    expect(provider.answer).toHaveBeenCalled()
  })

  it('405 untuk selain POST', async () => {
    const res = await makeHandler(fakeProvider('x'))(new Request('http://localhost/api/chat'))
    expect(res.status).toBe(405)
  })

  it('membatasi permintaan per IP', async () => {
    const handler = makeHandler(fakeProvider('ok'), 2)
    expect((await handler(post(ask('a')))).status).toBe(200)
    expect((await handler(post(ask('b')))).status).toBe(200)
    const third = await handler(post(ask('c')))
    expect(third.status).toBe(429)
    expect((await third.json()).error).toBe('rate_limited')
    expect((await handler(post(ask('d'), '2.2.2.2'))).status).toBe(200)
  })

  it('memetakan kuota habis dari provider', async () => {
    const provider: ChatProvider = {
      answer: async () => {
        throw new ProviderError('quota_exhausted', 'habis')
      },
    }
    const res = await makeHandler(provider)(post(ask('a')))
    expect(res.status).toBe(503)
    expect((await res.json()).error).toBe('quota_exhausted')
  })

  it('belum dikonfigurasi jika kunci API tidak ada', async () => {
    const res = await makeHandler(null)(post(ask('a')))
    expect((await res.json()).error).toBe('not_configured')
  })
})
