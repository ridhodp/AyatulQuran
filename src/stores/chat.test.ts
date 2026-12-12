import { buildTurns, type Exchange } from './chat'

const done = (id: string, q: string, a: string): Exchange => ({
  id,
  question: q,
  status: 'done',
  answer: { answer: a, citations: [], hasUnverified: false },
})

describe('buildTurns', () => {
  it('menyertakan tanya-jawab sukses sebelumnya dan melewati yang gagal', () => {
    const exchanges: Exchange[] = [
      done('1', 'q1', 'a1'),
      { id: '2', question: 'q2', status: 'error', error: { code: 'unavailable', message: 'x' } },
      { id: '3', question: 'q3', status: 'pending' },
    ]
    expect(buildTurns(exchanges, '3')).toEqual([
      { role: 'user', text: 'q1' },
      { role: 'model', text: 'a1' },
      { role: 'user', text: 'q3' },
    ])
  })

  it('membatasi riwayat agar sesuai batas server dan tetap diawali pengguna', () => {
    const exchanges = Array.from({ length: 10 }, (_, i) => done(String(i), `q${i}`, `a${i}`))
    exchanges.push({ id: 'last', question: 'akhir', status: 'pending' })
    const turns = buildTurns(exchanges, 'last')
    expect(turns.length).toBeLessThanOrEqual(12)
    expect(turns[0]?.role).toBe('user')
    expect(turns.at(-1)).toEqual({ role: 'user', text: 'akhir' })
  })
})
