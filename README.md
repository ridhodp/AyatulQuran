# AyatulQuran

Web app untuk membaca Al-Qur'an dengan tenang: teks Arab, transliterasi, dan terjemahan Kemenag, murottal imam Masjidil Haram, serta Asisten AI yang menjawab dari terjemahan dan tafsir dengan rujukan ayat.

Tanpa login, tanpa iklan, tanpa tracker. Pengaturan tersimpan di perangkat pengguna.

**Coba langsung:** https://ayatulquran.vercel.app

## Fitur

- **Daftar surah.** Pencarian toleran ejaan ("yasin", "Yaa Siin", "al kahfi", nomor surah) dan lompat langsung ke ayat tertentu.
- **Halaman baca.** Teks Arab (Amiri Quran), transliterasi, dan terjemahan Bahasa Indonesia. Basmalah ditampilkan terpisah sesuai kaidah (tidak untuk Al-Fatihah dan At-Taubah).
- **Murottal.** Bacaan per ayat oleh imam Masjidil Haram: Abdurrahman As-Sudais (bawaan), Abdullah Al-Juhany, dan Yasser Al-Dosari.
  - Hanya diputar setelah pengguna menekan tombol.
  - Ayat yang sedang dibaca disorot dan halaman ikut bergulir.
  - Bisa dikendalikan dari lock screen HP.
- **Asisten AI.** Tanya isi Al-Qur'an dalam Bahasa Indonesia.
  - Jawaban hanya disusun dari terjemahan dan tafsir Kemenag. Setiap rujukan seperti `[QS 2:153]` diverifikasi: hanya ayat yang benar-benar dibaca AI yang dijadikan tautan.
  - Teks ayat di bawah jawaban selalu diambil dari sumber data, bukan ditulis AI.
  - Bisa bertanya dengan suara (Chrome, Edge, Safari).
  - Perintah seperti "buka surah Yasin" atau "buka QS 2:255" langsung membuka surahnya tanpa memakai kuota AI.
- **Tema terang dan gelap.** Kunjungan pertama mengikuti tema perangkat.
- **Ramah HP.** Menu hamburger di layar sempit dan bisa dipakai penuh dengan keyboard.

## Sumber data

- Teks, terjemahan, tafsir, dan audio: [EQuran.id API v2](https://equran.id/apidev), yang bersumber dari Kementerian Agama RI.
- Model AI: Google Gemini (paket gratis).

Teks ayat tidak pernah ditulis manual di kode. Semuanya diambil dari API, dan test memakai respons API asli yang disimpan di `src/test/fixtures/`.

## Menjalankan di komputer sendiri

Butuh Node.js 22 atau lebih baru. pnpm dipasang otomatis lewat corepack.

```bash
corepack enable
pnpm install
cp .env.example .env.local   # lalu isi GEMINI_API_KEY
pnpm dev                     # http://localhost:5173
```

Kunci Gemini dibuat gratis di https://aistudio.google.com/apikey. Tanpa kunci, semua fitur tetap jalan kecuali Asisten AI.

| Variabel | Wajib | Keterangan |
|---|---|---|
| `GEMINI_API_KEY` | Untuk Asisten AI | Hanya dibaca di server dan tidak pernah dikirim ke browser. |
| `GEMINI_MODEL` | Tidak | Ganti model Gemini. Bawaan: `gemini-3.5-flash-lite`. |
| `CHAT_RATE_LIMIT` | Tidak | Batas pertanyaan per IP per 10 menit. Bawaan: tanpa batas saat `pnpm dev`, 30 di Vercel. `0` berarti tanpa batas. |

### Perintah

| Perintah | Fungsi |
|---|---|
| `pnpm dev` | Dev server, sudah termasuk `/api/chat` |
| `pnpm build` | Type-check lalu build produksi ke `dist/` |
| `pnpm preview` | Menjalankan hasil build |
| `pnpm test` | Unit dan component test (Vitest) |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | TypeScript tanpa build |

## Deploy

Proyek ini siap di-deploy ke [Vercel](https://vercel.com):

1. Import repo ini di Vercel. Framework Vite terdeteksi otomatis.
2. Tambahkan `GEMINI_API_KEY` di **Settings → Environment Variables**.
3. Deploy.

Halaman web dilayani sebagai file statis. `/api/chat` berjalan sebagai Vercel Function, dan [vercel.json](vercel.json) mengatur keduanya.

## Struktur

```
src/        Aplikasi React (browser)
  api/        Satu-satunya tempat memanggil API eksternal
  features/   surah-list, reader, audio, chat
  routes/     Halaman dan layout
server/     Kode server Asisten AI (tidak pernah masuk bundle browser)
api/        Vercel Function yang meneruskan ke server/chat
```

## Teknologi

React 19, TypeScript, Vite, React Router, TanStack Query, Zustand, Tailwind CSS v4, zod, Vitest, dan Testing Library. Asisten AI memakai `@google/genai` dengan pemanggilan alat (tool calling) ke indeks terjemahan dan tafsir.

## Untuk kontributor

- [AGENTS.md](AGENTS.md): aturan kode, terutama **aturan teks Al-Qur'an** yang wajib dipatuhi: teks Arab tidak boleh diubah, dipotong, atau ditulis manual.
- [PRD.md](PRD.md): kebutuhan produk dan rencana pengembangan.
- [Panduan desain](.claude/skills/ayatulquran-ui/SKILL.md): warna, tipografi, dan checklist agar UI tidak generik.

Sebelum mengirim perubahan, jalankan `pnpm typecheck && pnpm lint && pnpm test`.
