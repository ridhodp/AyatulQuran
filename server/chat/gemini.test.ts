// @vitest-environment node
import { ApiError, FinishReason } from '@google/genai'
import { createGeminiProvider } from './gemini.js'
import { ProviderError } from './provider.js'
import type { ToolSession } from './tools.js'

const generateContent = vi.fn()

vi.mock('@google/genai', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@google/genai')>()
  return {
    ...actual,
    GoogleGenAI: class {
      models = { generateContent }
    },
  }
})

/** Bentuk minimal GenerateContentResponse yang dibaca provider. */
const response = (opts: {
  text?: string
  calls?: { id: string; name: string; args: Record<string, unknown> }[]
  finishReason?: FinishReason
}) => {
  const parts = opts.calls
    ? opts.calls.map((c) => ({ functionCall: c, thoughtSignature: 'sig' }))
    : [{ text: opts.text }]
  return {
    candidates: [
      { content: { role: 'model', parts }, finishReason: opts.finishReason ?? FinishReason.STOP },
    ],
    functionCalls: opts.calls,
    text: opts.text,
  }
}

const run = (session: ToolSession = { known: new Set() }) =>
  createGeminiProvider({ apiKey: 'test' }).answer({
    turns: [{ role: 'user', text: 'Apa itu riba?' }],
    contextNote: '(konteks)',
    session,
  })

describe('Gemini provider', () => {
  beforeEach(() => {
    generateContent.mockReset()
  })

  it('menjalankan alat, mengirim hasilnya kembali, lalu mengembalikan jawaban', async () => {
    generateContent
      .mockResolvedValueOnce(
        response({ calls: [{ id: 'c1', name: 'cari_ayat', args: { kata_kunci: 'riba' } }] }),
      )
      .mockResolvedValueOnce(response({ text: 'Riba dilarang [QS 2:275].' }))

    const session: ToolSession = { known: new Set() }
    expect(await run(session)).toBe('Riba dilarang [QS 2:275].')
    expect(session.known.size).toBeGreaterThan(0)

    const second = generateContent.mock.calls[1]![0]
    const [first, modelTurn, toolTurn] = second.contents
    expect(first.parts.map((p: { text: string }) => p.text)).toEqual(['(konteks)', 'Apa itu riba?'])
    // Konten model dikirim balik apa adanya, termasuk thoughtSignature.
    expect(modelTurn.parts[0].thoughtSignature).toBe('sig')
    expect(toolTurn.role).toBe('user')
    expect(toolTurn.parts[0].functionResponse).toMatchObject({ id: 'c1', name: 'cari_ayat' })
    expect(toolTurn.parts[0].functionResponse.response.output.hasil.length).toBeGreaterThan(0)
  })

  it('memaksa jawaban setelah batas putaran alat', async () => {
    // Model terus meminta alat; pada putaran terakhir (mode NONE) ia harus menjawab teks.
    generateContent.mockImplementation(async (req) =>
      req.config.toolConfig.functionCallingConfig.mode === 'NONE'
        ? response({ text: 'Jawaban akhir.' })
        : response({ calls: [{ id: 'c', name: 'cari_ayat', args: { kata_kunci: 'sabar' } }] }),
    )
    expect(await run()).toBe('Jawaban akhir.')
    expect(generateContent).toHaveBeenCalledTimes(5)
  })

  it.each([
    [new ApiError({ message: 'Resource exhausted', status: 429 }), 'quota_exhausted'],
    [new ApiError({ message: 'API key not valid', status: 400 }), 'not_configured'],
    [new ApiError({ message: 'boom', status: 500 }), 'unavailable'],
  ])('memetakan error API %#', async (err, code) => {
    generateContent.mockRejectedValue(err)
    vi.spyOn(console, 'error').mockImplementation(() => {})
    await expect(run()).rejects.toMatchObject({ code })
  })

  it('jawaban yang diblokir (mis. RECITATION) menjadi galat "blocked"', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    generateContent.mockResolvedValue(response({ text: '', finishReason: FinishReason.RECITATION }))
    await expect(run()).rejects.toBeInstanceOf(ProviderError)
    await expect(run()).rejects.toMatchObject({ code: 'blocked' })
  })
})
