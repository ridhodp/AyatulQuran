import surah112 from '@/test/fixtures/surah-112.json'
import { ApiError } from './client'
import { getSurah } from './surah'

const mockFetch = (impl: () => Promise<Response>) =>
  vi.spyOn(globalThis, 'fetch').mockImplementation(impl)

describe('apiGet', () => {
  afterEach(() => vi.restoreAllMocks())

  it('membuka bungkus dan mengembalikan data tervalidasi', async () => {
    mockFetch(async () => Response.json(surah112))
    const data = await getSurah(112)
    expect(data.namaLatin).toBe('Al-Ikhlas')
  })

  it('error jaringan menjadi ApiError "network"', async () => {
    mockFetch(async () => {
      throw new TypeError('Failed to fetch')
    })
    await expect(getSurah(1)).rejects.toMatchObject({ name: 'ApiError', kind: 'network' })
  })

  it('status non-2xx menjadi ApiError "http"', async () => {
    mockFetch(async () => new Response('nope', { status: 503 }))
    await expect(getSurah(1)).rejects.toMatchObject({ kind: 'http', status: 503 })
  })

  it('respons di luar skema menjadi ApiError "invalid"', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    mockFetch(async () => Response.json({ code: 200, message: 'ok', data: { foo: 1 } }))
    const err = await getSurah(1).catch((e: unknown) => e)
    expect(err).toBeInstanceOf(ApiError)
    expect(err).toMatchObject({ kind: 'invalid' })
  })
})
