# PRD — AyatulQuran

| | |
|---|---|
| **Versi** | 0.1 (draft) |
| **Tanggal** | 12 Desember 2026 |
| **Status** | Draft, siap direview |
| **Platform** | Web (desktop & mobile), React JS |

---

## 1. Ringkasan

AyatulQuran adalah web app untuk membaca Al-Qur'an yang tenang dan fokus. Pengguna bisa membuka surah, membaca ayat beserta transliterasi dan terjemahan Bahasa Indonesia, mendengarkan murottal per ayat, membaca tafsir, lalu melanjutkan dari posisi terakhir dibaca.

Pembedanya bukan jumlah fitur, tapi **kualitas pengalaman membaca**: tipografi Arab yang benar dan nyaman, tampilan tanpa gangguan, tanpa iklan, dan desain yang punya karakter sendiri. Desainnya tidak boleh terlihat seperti template generik buatan AI.

## 2. Masalah

1. Banyak aplikasi Qur'an di web penuh iklan, pop-up, dan elemen yang mengganggu saat membaca.
2. Teks Arab sering dirender dengan font yang kurang tepat, terlalu kecil, atau jarak barisnya sempit sehingga harakat bertabrakan.
3. Banyak yang tidak mengingat posisi baca terakhir, jadi pengguna harus mencari lagi.
4. Tampilan UI banyak yang generik dan tidak memberi rasa hormat yang layak pada teksnya.

## 3. Tujuan & Non-Goals

### Tujuan
- Pengguna bisa mulai membaca surah apa pun dalam **≤ 2 klik** dari halaman utama.
- Teks Arab nyaman dibaca di layar HP 360px sampai monitor lebar.
- Posisi terakhir dibaca tersimpan otomatis tanpa perlu login.
- Lighthouse: Performance ≥ 90, Accessibility ≥ 95 (mobile).

### Non-Goals (bukan untuk v1)
- Akun pengguna / login / sinkronisasi antar perangkat.
- Fitur sosial (berbagi ke feed, komentar, komunitas).
- Hafalan dengan sistem *spaced repetition*.
- Tampilan mushaf per halaman (gaya Madinah 604 halaman).
- Aplikasi native (Android/iOS).

## 4. Target Pengguna

| Persona | Kebutuhan utama |
|---|---|
| **Pembaca harian** (pekerja/mahasiswa, baca di sela waktu lewat HP) | Langsung lanjut dari terakhir baca, cepat, ringan |
| **Pelajar / penghafal** | Audio per ayat, ulangi ayat, transliterasi |
| **Pengkaji** | Terjemahan + tafsir berdampingan, pencarian surah |

## 5. Ruang Lingkup Fitur

Prioritas: **P0** = wajib ada di MVP · **P1** = setelah MVP · **P2** = nanti

### P0 — MVP
| ID | Fitur | Deskripsi |
|---|---|---|
| F-01 | Daftar Surah | 114 surah: nomor, nama Latin, nama Arab, arti, jumlah ayat, tempat turun (Makkiyah/Madaniyah) |
| F-02 | Cari Surah | Filter daftar berdasarkan nama Latin, arti, atau nomor. Toleran ejaan (mis. "yasin" cocok dengan "Ya-Sin") |
| F-03 | Halaman Baca Surah | Teks Arab, transliterasi Latin, terjemahan Indonesia per ayat. Basmalah tampil terpisah (kecuali Al-Fatihah & At-Taubah) |
| F-04 | Navigasi Surah | Surah sebelumnya/berikutnya, lompat ke ayat tertentu (`/surah/2#255` atau input nomor ayat) |
| F-05 | Audio Murottal | Putar per ayat dan putar beruntun satu surah, hanya setelah pengguna menekan tombol putar. Qari dipilih di Pengaturan untuk semua surah: 11 qari (As-Sudais bawaan, Asy-Syuraim, Al-Juhany, Yasser Al-Dosari, Abdul Basit, Al-Husary, Al-Minshawi Mujawwad, Al-Hudzaifi, Aziz Alili, Mishari Alafasy, Saad Al-Ghamidi); audio dari EQuran.id dan EveryAyah.com |
| F-06 | Terakhir Dibaca | Simpan otomatis surah + ayat terakhir yang terlihat. Tampil sebagai kartu "Lanjutkan" di beranda |
| F-08 | Tema | Tombol terang/gelap di header (kunjungan pertama mengikuti tema perangkat). Tidak ada halaman pengaturan |
| F-09 | Responsif | Nyaman di 360px sampai ≥ 1440px |
| F-15 | Asisten AI (chatbot) | Tanya-jawab seputar agama Islam di `/tanya`, dan tombol "Tanya tentang ayat ini" di setiap ayat. Isi ayat **hanya** dari terjemahan & tafsir Kemenag yang dibaca model lewat alat (`cari_ayat`, `baca_ayat`), selalu dengan rujukan `[QS 2:255]`; topik Islam lain boleh dari pengetahuan umum model tanpa mengarang sumber. Pertanyaan di luar Islam, kasar, atau iseng ditolak. Rujukan yang tidak pernah dibaca model tidak dijadikan tautan. Teks ayat di bawah jawaban diambil dari API, bukan dari model. Tidak memberi fatwa. Lihat §7.3 |

### P1
| ID | Fitur | Deskripsi |
|---|---|---|
| F-10 | Tafsir | Tafsir per ayat (panel samping di desktop, *bottom sheet* di mobile) |
| F-11 | Salin & Bagikan Ayat | Salin teks Arab + terjemahan + referensi (QS. 2:255). Web Share API di mobile |
| F-12 | PWA & Offline | Bisa di-install. Surah yang pernah dibuka bisa dibaca offline |
| F-13 | Ulangi Ayat | Loop satu ayat N kali (untuk hafalan) |
| F-14 | Navigasi per Juz | Daftar 30 juz dan titik awalnya |

### P2
- Pencarian teks penuh di terjemahan.
- Catatan pribadi per ayat.
- Mode fokus (hanya teks Arab, layar penuh).

## 6. User Stories (MVP)

- **US-1** — Sebagai pembaca harian, saya ingin membuka aplikasi dan langsung melihat tombol "Lanjutkan Al-Kahf : 23" agar tidak perlu mencari lagi.
  - *Kriteria:* kartu hanya muncul jika ada data terakhir dibaca; klik membuka surah dan scroll ke ayat tersebut.
- **US-2** — Sebagai pengguna, saya ingin mengetik "kahf" dan langsung menemukan Al-Kahf.
  - *Kriteria:* filter berjalan saat mengetik (tanpa tombol), tidak case-sensitive, abaikan tanda hubung/apostrof.
- **US-3** — Sebagai penghafal, saya ingin memutar murottal satu surah dan melihat ayat mana yang sedang dibaca.
  - *Kriteria:* ayat aktif disorot, halaman auto-scroll (bisa dimatikan), player tetap terlihat saat scroll, berpindah ke ayat berikutnya otomatis.

## 7. Kebutuhan Fungsional Detail

### 7.1 Sumber Data
- **API utama:** [EQuran.id API v2](https://equran.id/apidev) (gratis, berbahasa Indonesia, punya audio dari 6 qari & tafsir). Bentuk respons sudah diverifikasi; contoh asli ada di `src/test/fixtures/`.
  - `GET https://equran.id/api/v2/surat` → daftar surah
  - `GET https://equran.id/api/v2/surat/{nomor}` → detail surah + ayat + URL audio per qari
  - `GET https://equran.id/api/v2/tafsir/{nomor}` → tafsir per ayat
- Semua akses API lewat satu lapisan (`src/api/`) agar sumber data bisa diganti tanpa mengubah komponen.
- Bentuk respons divalidasi saat runtime (zod). Catatan: `tempatTurun` berisi "Mekah"/"Madinah", `suratSebelumnya`/`suratSelanjutnya` bernilai `false` jika tidak ada, `deskripsi` mengandung HTML (`<i>`, `<br>`) sehingga jangan dirender dengan innerHTML, dan basmalah tidak termasuk dalam ayat 1 surah selain Al-Fatihah.
- **Fallback:** jika API gagal, tampilkan pesan yang jelas + tombol coba lagi. Data yang sudah pernah diambil tetap ditampilkan dari cache.

### 7.2 Penyimpanan Lokal
| Data | Kunci | Isi |
|---|---|---|
| Terakhir dibaca | `aq:lastRead` | `{ surah, ayat, updatedAt }` |
| Pengaturan | `aq:settings` | `{ arabicSize, showLatin, showTranslation, theme, qari, autoScroll }` |

Disimpan di `localStorage` dengan field versi skema, supaya migrasi di masa depan aman.

### 7.3 Chatbot (F-15)
- **Penyedia:** Google Gemini API **paket gratis**, model default `gemini-3.5-flash-lite` (bisa diganti lewat env `GEMINI_MODEL`). Dipilih karena tanpa biaya. Konsekuensinya:
  - Di paket gratis, Google **memakai isi pertanyaan untuk meningkatkan produknya**. Ini diberitahukan di halaman `/tanya`.
  - Kuota dihitung **per project** (dibagi semua pengunjung). Angka resmi untuk model Flash-Lite tidak tercantum di dokumentasi; cek di AI Studio. Saat kuota habis, chatbot menampilkan pesan dan pulih setelah reset harian (tengah malam waktu Pasifik ≈ 15.00 WIB).
  - Jika pemakaian ramai, pindah ke penyedia berbayar cukup dengan implementasi baru di `server/chat/provider.ts`; UI tidak berubah.
- **Server:** Vercel Function `api/chat.ts` (logika di `server/chat/`). Kunci API hanya di server (`GEMINI_API_KEY`). Pembatas permintaan: 8 pertanyaan / 10 menit / IP (di memori, best-effort).
- **Data untuk model:** indeks terjemahan Kemenag 6.236 ayat (`server/chat/data/quran-id.json`, dibuat oleh `scripts/build-quran-index.mjs`) + tafsir Kemenag dari API (dipotong 1.800 karakter per ayat untuk menghemat kuota). **Teks Arab tidak pernah dikirim ke atau ditulis oleh model.**
- **Riwayat percakapan** disimpan di `sessionStorage` (hilang saat tab ditutup), maksimal 12 giliran dikirim per permintaan.

### 7.4 Routing
| Path | Halaman |
|---|---|
| `/` | Beranda: Lanjutkan + daftar surah + cari |
| `/surah/:nomor` | Baca surah (hash `#ayat` untuk lompat) |
| `/tanya` | Chatbot Tanya Al-Qur'an (`?surah=2&ayat=255` untuk konteks ayat) |
| `*` | 404 yang ramah, dengan tautan kembali |

## 8. Kebutuhan Non-Fungsional

| Aspek | Target |
|---|---|
| Performa | LCP < 2.5s di 4G; JS awal < 150 KB gzip; daftar surah tampil tanpa layout shift |
| Aksesibilitas | WCAG 2.2 AA. Bisa dipakai penuh dengan keyboard. Teks Arab memakai `lang="ar" dir="rtl"`. Kontras ≥ 4.5:1 |
| Kompatibilitas | 2 versi terakhir Chrome, Safari (iOS juga), Firefox, Edge |
| Keandalan | Tidak ada error yang membuat layar kosong; setiap rute punya error boundary |
| Privasi | Tanpa tracker pihak ketiga. Data pengguna (tema, imam pilihan, posisi terakhir dibaca, riwayat chat) hanya disimpan di perangkat. **Pengecualian:** pertanyaan di chatbot dikirim ke Google Gemini (paket gratis, dapat dipakai Google untuk meningkatkan produknya) |
| Ketepatan teks | Teks Arab ditampilkan apa adanya dari sumber. Tidak boleh dipotong, di-*truncate*, atau diubah huruf/harakatnya |

## 9. Arah Desain (ringkas)

Detail lengkap ada di `.claude/skills/ayatulquran-ui/SKILL.md`.

- **Konsep:** "Mushaf di atas kertas". Tenang, editorial, typography-first. Inspirasinya dari naskah tulisan tangan: kertas hangat, tinta gelap, dan aksen **merah rubrikasi**, yaitu tinta merah yang dulu dipakai penyalin naskah untuk penanda ayat dan judul.
- **Yang dihindari:** gradien ungu/biru, glassmorphism, kartu dengan bayangan tebal di mana-mana, emoji sebagai ikon, hero bertuliskan "Welcome to…", ornamen masjid/bulan sabit klise, kombinasi hijau-emas generik.
- Teks Arab adalah elemen visual utama. UI lain harus lebih tenang darinya.

## 10. Arsitektur Teknis (ringkas)

- **Vite + React 19 + TypeScript (strict)**
- **React Router** untuk routing, **TanStack Query** untuk data server + cache
- **Zustand** (dengan `persist`) untuk state lokal: settings, terakhir dibaca
- **Tailwind CSS v4** dengan design token kustom (palet default dimatikan)
- **zod** untuk validasi respons API
- **Vitest + Testing Library** untuk unit/komponen, **Playwright** untuk E2E alur utama
- Font di-*self-host*: Amiri Quran (Arab), Newsreader (teks Latin), Instrument Sans (UI)
- Deploy: **Vercel** (static + satu Vercel Function untuk `/api/chat`). `vercel.json` mengarahkan semua route non-API ke `index.html`
- Chatbot: `@google/genai` di server saja; halaman `/tanya` dimuat terpisah (lazy) agar tidak menambah JS awal

## 11. Metrik Keberhasilan

| Metrik | Target 3 bulan setelah rilis |
|---|---|
| Pengguna yang kembali dalam 7 hari | ≥ 35% |
| Klik "Lanjutkan" per sesi kembali | ≥ 50% |
| Pengguna yang memutar audio | ≥ 25% |
| Error JS per sesi | < 0.5% |

*Pengukuran memakai analytics yang menghormati privasi (mis. Plausible/Umami), atau dilewati dulu di v1.*

## 12. Milestone

| Fase | Isi | Estimasi |
|---|---|---|
| M0 — Fondasi | Setup Vite/TS/Tailwind, design token, font, layout dasar, lapisan API + zod | 3–4 hari |
| M1 — Membaca | F-01 s.d. F-04, F-09 | 1 minggu |
| M2 — Personal | F-06, F-08 (tema sudah selesai) | 2–3 hari |
| M3 — Audio | F-05 | 4–5 hari |
| M3.5 — Chatbot | F-15 (sudah dikerjakan lebih awal atas permintaan) | — |
| M4 — Polish & QA | Aksesibilitas, performa, E2E, review desain anti-slop | 3–4 hari |
| **Rilis MVP** | | **± 4–5 minggu** |
| M5 | Fitur P1 | Setelah MVP |

## 13. Risiko & Mitigasi

| Risiko | Mitigasi |
|---|---|
| API pihak ketiga down / berubah | Lapisan API terisolasi + validasi zod + cache TanStack Query + (P1) cache offline |
| Font Arab berat (> 300 KB) | Self-host, `font-display: swap`, preload hanya di halaman baca, subset jika memungkinkan |
| Render harakat berbeda antar browser | Uji di Safari iOS & Chrome Android sejak M1; `line-height` Arab ≥ 2 |
| Autoplay audio diblokir browser | Audio hanya mulai dari interaksi pengguna; tangani error `play()` |
| UI jatuh ke pola generik | Checklist anti-slop di SKILL.md wajib dicek di setiap PR UI |

## 14. Pertanyaan Terbuka

1. Apakah perlu terjemahan selain Bahasa Indonesia (mis. Inggris)?
2. ~~Qari default siapa?~~ Diputuskan: Abdurrahman As-Sudais (kunci `03`); pengaturan `aq:settings` versi 2 memigrasikan pilihan lama ke imam Masjidil Haram.
3. Apakah ada nama domain / identitas brand (logo) yang sudah ditentukan?
4. Tafsir mana yang dipakai: Kemenag (dari API) sudah cukup, atau perlu pilihan lain?
