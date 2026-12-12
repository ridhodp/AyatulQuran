/**
 * Pembatas permintaan per IP dengan jendela geser, disimpan di memori.
 *
 * Catatan: setiap instance Vercel Function punya memori sendiri dan bisa di-restart, jadi
 * ini hanya rem darurat untuk mencegah satu pengguna menghabiskan kuota harian bersama.
 * Untuk pembatasan yang pasti, ganti dengan penyimpanan bersama (mis. Upstash Redis).
 */
export function createRateLimiter({ limit, windowMs }: { limit: number; windowMs: number }) {
  const hits = new Map<string, number[]>()

  return {
    /** true jika diizinkan; mencatat permintaan. */
    take(key: string, now = Date.now()): boolean {
      const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs)
      if (recent.length >= limit) {
        hits.set(key, recent)
        return false
      }
      recent.push(now)
      hits.set(key, recent)
      if (hits.size > 10_000) {
        // Bersihkan kunci lama agar memori tidak terus tumbuh.
        for (const [k, ts] of hits) if (ts.every((t) => now - t >= windowMs)) hits.delete(k)
      }
      return true
    },
  }
}

export type RateLimiter = ReturnType<typeof createRateLimiter>
