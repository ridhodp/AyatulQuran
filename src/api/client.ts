import { z } from 'zod'
import { envelope } from './schemas'

const BASE_URL = 'https://equran.id/api/v2'
const TIMEOUT_MS = 15_000

export type ApiErrorKind = 'network' | 'http' | 'invalid'

export class ApiError extends Error {
  readonly kind: ApiErrorKind
  readonly status?: number

  constructor(kind: ApiErrorKind, message: string, status?: number) {
    super(message)
    this.name = 'ApiError'
    this.kind = kind
    this.status = status
  }
}

const ORIGIN = 'https://equran.id/api'

/**
 * Ambil data dari API, buka bungkus { code, message, data }, dan validasi dengan zod.
 * Respons yang tidak sesuai skema dianggap error: lebih baik gagal jelas daripada
 * menampilkan teks ayat yang salah/terpotong.
 */
export const apiGet = <T extends z.ZodType>(path: string, schema: T, signal?: AbortSignal) =>
  request(`${BASE_URL}${path}`, envelope(z.unknown()), schema, signal)

/** API Doa memakai bungkus berbeda: { status, total, data }, dan bukan bagian dari /v2. */
export const apiGetDoa = <T extends z.ZodType>(path: string, schema: T, signal?: AbortSignal) =>
  request(`${ORIGIN}${path}`, z.object({ status: z.string(), data: z.unknown() }), schema, signal)

async function request<T extends z.ZodType>(
  url: string,
  wrapper: z.ZodType<{ data: unknown }>,
  schema: T,
  signal?: AbortSignal,
): Promise<z.infer<T>> {
  const timeout = AbortSignal.timeout(TIMEOUT_MS)
  const combined = signal ? AbortSignal.any([signal, timeout]) : timeout

  let res: Response
  try {
    res = await fetch(url, { signal: combined })
  } catch (err) {
    if (signal?.aborted) throw err
    throw new ApiError('network', 'Tidak dapat terhubung ke server.')
  }

  if (!res.ok) {
    throw new ApiError('http', `Server merespons ${res.status}.`, res.status)
  }

  const json: unknown = await res.json().catch(() => null)
  const unwrapped = wrapper.safeParse(json)
  const parsed = unwrapped.success ? schema.safeParse(unwrapped.data.data) : unwrapped
  if (!parsed.success) {
    console.error('[api] respons tidak sesuai skema', url, parsed.error.issues)
    throw new ApiError('invalid', 'Format data dari server tidak dikenali.')
  }
  return parsed.data as z.infer<T>
}
