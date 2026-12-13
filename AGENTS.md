# AGENTS.md — AyatulQuran

Panduan untuk AI coding agent (Claude Code, Codex, Qodo, Cursor, dll.) yang bekerja di repo ini.
Baca file ini sebelum menulis kode. Untuk kebutuhan produk, lihat [PRD.md](PRD.md). Untuk pekerjaan UI, **wajib** ikuti [.claude/skills/ayatulquran-ui/SKILL.md](.claude/skills/ayatulquran-ui/SKILL.md).

---

## Tentang Proyek

Web app untuk membaca Al-Qur'an: beranda dengan pencarian gabungan, daftar surah, baca ayat (Arab + Latin + terjemahan Indonesia), audio murottal, tafsir, tahlil, doa & dzikir, jadwal sholat, chatbot, dan terakhir dibaca. Tidak ada fitur bookmark/penanda (dihapus atas permintaan pemilik). Pengaturan adalah **pop-up** (`features/settings/SettingsDialog.tsx`, `<dialog>` modal) yang dibuka lewat ikon gerigi di header atau tautan "Ganti qari" di header surah; ditutup dengan X, Esc, atau klik di luar kotak. Tidak ada rute `/pengaturan`. Isinya: tema, ukuran teks Arab, transliterasi, terjemahan, dan qari; tema dan imam hanya diatur di sana, tidak di header atau pemutar.

Rute: `/` beranda (hanya kolom cari gabungan: surah, doa, tahlil), `/surah`, `/surah/:nomor`, `/tahlil`, `/doa`, `/doa/:id`, `/jadwal-sholat`, `/tanya`. Tanpa login, dan semua data pengguna disimpan di perangkat.

**Prinsip utama:** teks Al-Qur'an adalah konten utama. Semua keputusan UI dan teknis harus mendukung kenyamanan membaca dan ketepatan teks.

## Stack

| Kebutuhan       | Pilihan                                                             |
| --------------- | ------------------------------------------------------------------- |
| Build           | Vite                                                                |
| UI              | React 19 + TypeScript (`strict: true`)                              |
| Routing         | React Router                                                        |
| Data server     | TanStack Query                                                      |
| State lokal     | Zustand + middleware `persist`                                      |
| Styling         | Tailwind CSS v4 (palet default dimatikan, hanya pakai token proyek) |
| Validasi        | zod                                                                 |
| Ikon            | lucide-react (stroke 1.5, dipakai seperlunya)                       |
| Test            | Vitest + @testing-library/react, Playwright (E2E)                   |
| Lint/format     | ESLint (flat config) + Prettier                                     |
| Package manager | pnpm                                                                |

Jangan menambah dependency baru tanpa alasan yang jelas. Jangan pakai component library siap pakai (MUI, Chakra, Ant, shadcn preset apa adanya). Komponen dibangun sendiri supaya desainnya punya identitas.

## Perintah

pnpm dipasang lewat corepack (versi dikunci di `packageManager` pada package.json). Jika `pnpm` belum ada di PATH, jalankan `corepack enable` sekali, atau ganti `pnpm` dengan `corepack pnpm`.

Catatan versi: TypeScript dikunci di 6.0 karena typescript-eslint belum mendukung TS 7.

```bash
pnpm install        # install dependency
pnpm dev            # dev server (http://localhost:5173)
pnpm build          # type-check + build produksi
pnpm preview        # preview hasil build
pnpm lint           # ESLint
pnpm typecheck      # tsc --noEmit
pnpm test           # Vitest
pnpm test:e2e       # Playwright (belum dipasang; ditambahkan di M4)
```

Design token ada di `src/styles/index.css` (sumber kebenaran untuk nilai warna). Basmalah diambil dari ayat 1 Al-Fatihah lewat `useBasmalah()`, jangan ditulis manual.

Sebelum menyatakan tugas selesai: jalankan `pnpm typecheck && pnpm lint && pnpm test`.

## Struktur Folder

```
src/
  api/              # SATU-SATUNYA tempat fetch ke API eksternal (dijaga aturan ESLint)
    client.ts       # fetch wrapper (base URL, timeout, error)
    schemas.ts      # skema zod untuk respons API
    surah.ts        # getSurahList(), getSurah(n), getTafsir(n)
    doa.ts          # getDoaList() — https://equran.id/api/doa (bungkus { status, data })
    prayer.ts       # provinsi, kab/kota, jadwal sholat bulanan (data Kemenag via EQuran.id)
    queries.ts      # query key + hook TanStack Query (useSurahList, useSurah, ...)
  features/
    surah-list/     # daftar + pencarian surah
    reader/         # halaman baca, komponen ayat, navigasi
    audio/          # player global, antrean, hook useAudio
    settings/       # pop-up Pengaturan + store buka/tutup
    doa/            # daftar, cari, dan halaman doa
    tahlil/         # susunan tahlil (tahlilSteps.ts) + halaman
    prayer/         # jadwal sholat
  components/       # komponen UI generik (Button, Sheet, IconButton, ...)
  stores/           # zustand store: settings, lastRead, chat, prayerLocation
  hooks/            # hook lintas fitur
  lib/              # util murni (normalizeSearch, formatAyahRef, ...)
  styles/
    index.css       # design token (@theme) + base style
    fonts.css       # font self-host via Fontsource
  test/
    setup.ts
    fixtures/       # respons API asli untuk test
  routes/           # definisi route + halaman level atas
  main.tsx
public/fonts/       # font self-host
```

Di luar `src/` (kode server, tidak pernah masuk bundle browser):

```
api/chat.ts           # Vercel Function POST /api/chat; hanya meneruskan ke server/chat
server/chat/
  index.ts            # handler siap pakai (membaca GEMINI_API_KEY)
  handler.ts          # validasi permintaan, pembatas, verifikasi rujukan
  provider.ts         # antarmuka penyedia model (ganti penyedia di sini)
  gemini.ts           # implementasi Gemini: perulangan pemanggilan alat
  tools.ts            # alat cari_ayat & baca_ayat (argumen divalidasi zod)
  citations.ts        # verifikasi [QS s:a] terhadap ayat yang benar-benar dibaca
  systemPrompt.ts
  data/quran-id.json  # indeks terjemahan; buat ulang: node scripts/build-quran-index.mjs
```

Aturan: satu fitur = satu folder di `features/`. Komponen hanya dipindah ke `components/` jika dipakai oleh ≥ 2 fitur.

## Konvensi Kode

- Komponen: `PascalCase.tsx`, satu komponen utama per file, named export (bukan default export).
- Hook: `useXxx.ts`. Util: `camelCase.ts`.
- Jangan pakai `any`. Tipe data API diturunkan dari zod: `type Surah = z.infer<typeof SurahSchema>`.
- Komponen tidak boleh memanggil `fetch` langsung. Selalu lewat hook TanStack Query yang memanggil fungsi di `src/api/`.
- Query key terpusat: `['surah', 'list']`, `['surah', nomor]`, `['tafsir', nomor]`, `['doa', 'list']`, `['shalat', ...]`.
- Data surah praktis tidak berubah, jadi pakai `staleTime: Infinity` untuk daftar dan detail surah.
- Nama variabel/fungsi dalam bahasa Inggris. Teks UI dalam Bahasa Indonesia, dikumpulkan di `src/lib/copy.ts`.
- Jangan tulis komentar yang hanya mengulang isi kode. Komentar dipakai untuk menjelaskan _kenapa_.

## Aturan Khusus Teks Al-Qur'an (WAJIB)

1. **Jangan pernah mengubah teks Arab**: tidak di-trim karakter, tidak di-normalisasi, tidak di-truncate, tidak diberi `text-overflow: ellipsis`. Tampilkan persis seperti dari sumber.
2. Setiap elemen teks Arab wajib memakai `lang="ar" dir="rtl"` dan class `font-arabic`.
3. `line-height` teks Arab minimal `2` supaya harakat tidak bertabrakan.
4. Jangan pakai `letter-spacing` pada teks Arab karena akan memutus sambungan huruf.
5. Jangan menulis atau menyalin ayat dari ingatan untuk data tampil. Data ayat **hanya** dari API/sumber resmi. Untuk test, pakai fixture dari respons API asli yang disimpan di `src/test/fixtures/`.
6. Referensi ayat ditulis dengan format `QS. Al-Baqarah [2]: 255`.
7. Basmalah ditampilkan sebagai elemen tersendiri di awal surah, kecuali untuk surah 1 (sudah jadi ayat 1) dan surah 9 (tidak ada basmalah).
8. **Tahlil** tidak tersedia di API mana pun. `features/tahlil/tahlilSteps.ts` hanya berisi urutan dan rujukan (surah:ayat atau id doa); teksnya selalu diambil dari API. Bacaan yang tidak ada di API (mis. lafaz shalawat, doa tahlil penutup) tidak dimasukkan sampai ada sumber data.

## Chatbot (`/tanya`) — WAJIB

- Kunci API hanya di server (`GEMINI_API_KEY` di `.env.local` / Vercel). **Jangan pernah** beri prefiks `VITE_` dan jangan impor apa pun dari `server/` ke `src/`. Setelah build, pastikan `@google/genai` tidak ada di `dist/assets`.
- Import relatif di `server/` dan `api/` wajib berakhiran `.js`, karena Vercel menjalankannya sebagai ESM Node tanpa bundling.
- Cakupan: semua topik agama Islam (keputusan pemilik). **Isi Al-Qur'an** hanya boleh dari hasil alat dengan rujukan `[QS s:a]`; topik Islam lain (ibadah, sejarah, akhlak) boleh dari pengetahuan umum model, tanpa mengarang nomor/kutipan hadits. Jangan menambah alat yang memberi model akses ke internet bebas.
- Pertanyaan di luar Islam, kasar, menghina, atau iseng ditolak. Tiga lapis: `server/chat/moderation.ts` (kata kasar, ditolak sebelum memanggil model, kode `inappropriate`), aturan di `systemPrompt.ts`, dan `SAFETY_SETTINGS` Gemini. Jangan memasukkan kata yang bisa jadi pertanyaan sah (anjing, babi, zina) ke daftar kata kasar.
- **Teks Arab tidak pernah dikirim ke model dan tidak boleh ditampilkan dari jawaban model.** Teks ayat di bawah jawaban selalu diambil dari API kita (`CitedAyahList`).
- Rujukan hanya menjadi tautan jika lolos `verifyCitations`. Jangan melonggarkan aturan ini.
- Jawaban model dirender sebagai teks biasa (`AnswerText`); jangan pakai `dangerouslySetInnerHTML`.
- Pemberitahuan privasi di halaman `/tanya` dihapus atas keputusan pemilik proyek. Jangan menambahkannya lagi tanpa diminta; jika suatu saat dibutuhkan (mis. syarat hukum), tanyakan ke pemilik.
- `pnpm dev` sudah melayani `/api/chat` lewat plugin di `vite.config.ts`; tidak perlu `vercel dev`.

## State & Persistensi

- `stores/settings.ts`: `arabicSize (1–5)`, `showLatin`, `showTranslation`, `theme ('light'|'dark'; awalnya mengikuti perangkat)`, `qari`, `autoScroll`.
- `stores/lastRead.ts`: diperbarui dengan IntersectionObserver (ayat paling atas yang terlihat), di-_debounce_ ±800ms.
- Kunci localStorage diberi prefiks `aq:` dan punya `version` untuk migrasi.

## Audio

- Hanya ada **satu** `HTMLAudioElement` untuk pemutaran (plus satu elemen tersembunyi untuk _preload_ ayat berikutnya), dikelola di `features/audio/player.ts`. Jangan membuat `<audio>` per ayat.
- Daftar qari ada di `features/audio/qaris.ts` (11 qari, bawaan `03` As-Sudais). Sumber audio per ayat: EQuran.id (kunci `01`..`06`, URL dari respons API) atau EveryAyah.com (`https://everyayah.com/data/<folder>/<SSSAAA>.mp3`). Qari **hanya** dipilih di Pengaturan dan berlaku untuk semua surah; header surah menampilkan nama qari + tautan ke Pengaturan. Mengubah id qari = migrasi `stores/settings.ts`.
- `play()` dipanggil sinkron di dalam handler klik (syarat iOS); jangan menaruh `await` sebelum `play()`.
- Playback hanya dimulai dari interaksi pengguna. Tangani promise `play()` yang ditolak.
- Saat ayat berganti: sorot ayat aktif, lalu scroll ke ayat itu jika `autoScroll` aktif dan pengguna tidak sedang scroll manual.
- Dukung Media Session API (judul = nama surah + nomor ayat).

## Aksesibilitas

- Semua fungsi bisa dipakai dengan keyboard. Fokus selalu terlihat (pakai token `--color-focus`, jangan `outline: none` tanpa pengganti).
- Tombol yang hanya berisi ikon wajib punya `aria-label`.
- Ayat yang sedang diputar ditandai dengan `aria-current="true"`.
- Hormati `prefers-reduced-motion`.
- Kontras minimal 4.5:1 untuk teks, termasuk di mode gelap.

## Error & Loading

- Setiap route punya error boundary dengan pesan manusiawi + tombol "Coba lagi".
- Loading memakai skeleton yang ukurannya sama dengan konten asli (tanpa layout shift). Jangan pakai spinner di tengah layar untuk konten utama.
- State kosong (hasil cari kosong, dll.) berisi kalimat singkat + satu aksi yang jelas. Jangan pakai ilustrasi generik.

## Testing

- Util di `lib/` wajib ada unit test (mis. `normalizeSearch("Ya-Sin") === "yasin"`).
- Store diuji untuk: perubahan nilai, bentuk data tersimpan, migrasi versi.
- Komponen kunci (`AyahItem`, `SurahSearch`, `AudioBar`) diuji perilakunya, bukan snapshot.
- E2E Playwright: (1) buka beranda → cari surah → baca, (2) putar murottal → ayat aktif tersorot, (3) reload → kartu "Lanjutkan" muncul.
- Mock API dengan MSW memakai fixture asli.

## Definition of Done

- [ ] `pnpm typecheck`, `pnpm lint`, `pnpm test` lulus
- [ ] Tidak ada `console.log` yang tertinggal, tidak ada `any`
- [ ] UI dicek di lebar 360px dan 1280px, mode terang **dan** gelap
- [ ] Bisa dipakai dengan keyboard saja
- [ ] Lolos checklist anti-slop di SKILL.md (untuk perubahan UI)
- [ ] Aturan teks Al-Qur'an di atas tidak dilanggar

## Yang TIDAK Boleh Dilakukan

- Menambah login, analytics pihak ketiga, atau tracker. (Satu-satunya layanan pihak ketiga yang menerima data pengguna adalah penyedia model chatbot, dan itu diberitahukan di `/tanya`.)
- Menambah fitur di luar PRD tanpa diminta.
- Memakai warna/spacing/font di luar design token.
- Menulis data ayat atau terjemahan secara manual (hardcode).
- Membuat UI dengan pola generik: gradien ungu, glassmorphism, emoji sebagai ikon, hero "Welcome to AyatulQuran", kartu bayangan tebal di semua tempat.
