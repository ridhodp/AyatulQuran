// Membuat indeks terjemahan untuk chatbot: server/chat/data/quran-id.json
// Sumber: EQuran.id API v2 (terjemahan Kemenag). Jalankan ulang jika sumber berubah:
//   node scripts/build-quran-index.mjs
import { mkdir, writeFile } from 'node:fs/promises'

const BASE = 'https://equran.id/api/v2'
const OUT_DIR = new URL('../server/chat/data/', import.meta.url)

async function getJson(url, attempt = 1) {
  const res = await fetch(url, { signal: AbortSignal.timeout(30_000) })
  if (!res.ok) {
    if (attempt < 3) return getJson(url, attempt + 1)
    throw new Error(`${url} → HTTP ${res.status}`)
  }
  const body = await res.json()
  if (body.code !== 200 || !body.data) throw new Error(`${url} → respons tidak dikenali`)
  return body.data
}

const list = await getJson(`${BASE}/surat`)
if (list.length !== 114) throw new Error(`Daftar surah berisi ${list.length}, bukan 114`)

const surahs = []
for (const s of list) {
  const detail = await getJson(`${BASE}/surat/${s.nomor}`)
  if (detail.ayat.length !== s.jumlahAyat) {
    throw new Error(`Surah ${s.nomor}: ${detail.ayat.length} ayat, seharusnya ${s.jumlahAyat}`)
  }
  surahs.push({
    nomor: s.nomor,
    namaLatin: s.namaLatin,
    arti: s.arti,
    jumlahAyat: s.jumlahAyat,
    // Hanya terjemahan; teks Arab tidak pernah dikirim ke model.
    terjemahan: detail.ayat.map((a) => a.teksIndonesia),
  })
  process.stdout.write(`\r${s.nomor}/114`)
}

const totalAyat = surahs.reduce((n, s) => n + s.terjemahan.length, 0)
if (totalAyat !== 6236) throw new Error(`Total ayat ${totalAyat}, seharusnya 6236`)

await mkdir(OUT_DIR, { recursive: true })
const out = new URL('quran-id.json', OUT_DIR)
await writeFile(
  out,
  JSON.stringify({
    sumber: 'equran.id API v2 (terjemahan Kemenag)',
    dibuat: new Date().toISOString(),
    surahs,
  }),
)
console.log(`\nSelesai: ${totalAyat} ayat → ${out.pathname}`)
