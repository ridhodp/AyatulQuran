---
name: ayatulquran-ui
description: Design system and anti-"AI slop" UI rules for the AyatulQuran React app. Use whenever creating, styling, or reviewing any UI in this project, including components, pages, layout, colors, typography, icons, empty/loading states, and animation. Use it even for small visual tweaks.
---

# AyatulQuran — UI Skill

Skill ini menentukan tampilan dan rasa (*look & feel*) AyatulQuran. Tujuannya membuat UI yang **punya karakter**, bukan tampilan generik yang langsung terasa "dibuat AI".

Baca seluruh file ini sebelum menulis UI. Setelah selesai, jalankan **Checklist Anti-Slop** di bagian bawah.

---

## 1. Konsep: "Mushaf di atas kertas"

Bayangkan naskah Qur'an tulisan tangan yang terbuka di meja baca: kertas krem yang hangat, tinta hitam kecokelatan, penanda ayat dan judul ditulis dengan **tinta merah** (rubrikasi), dan margin yang lega.

Tiga kata kunci yang selalu dipakai untuk menilai desain:
1. **Tenang**: sedikit elemen, banyak ruang. Tidak ada yang berebut perhatian dengan teks Arab.
2. **Editorial**: hierarki dibangun dari tipografi, bukan dari kotak, bayangan, atau warna.
3. **Hormat**: teks suci diberi ruang dan ukuran yang layak. Tidak ada gimmick.

Jika ragu, pilih opsi yang **lebih sederhana dan lebih tipografis**.

## 2. Design Token

Token ada di `src/styles/index.css` (nilai di sana yang berlaku; blok di bawah adalah ringkasannya). **Palet default Tailwind dimatikan**, jadi `bg-blue-500` dan sejenisnya tidak boleh bisa dipakai.

```css
@import "tailwindcss";

@theme {
  --color-*: initial;          /* matikan palet default Tailwind */
  --font-*: initial;

  /* Terang: kertas & tinta */
  --color-paper:      #F5F0E6;  /* latar utama */
  --color-paper-2:    #EDE6D8;  /* permukaan sekunder, hover, sheet */
  --color-rule:       #D9CFBD;  /* garis pemisah */
  --color-ink:        #1F1B16;  /* teks utama & teks Arab */
  --color-ink-2:      #5B5247;  /* teks sekunder (terjemahan, meta) */
  --color-ink-3:      #6B6155;  /* teks tersier, tetap ≥ 4.5:1 di paper, paper-2, highlight */
  --color-rubric:     #9C3A24;  /* aksen merah rubrikasi */
  --color-rubric-ink: #FFF8F0;  /* teks di atas rubric */
  --color-focus:      #9C3A24;
  --color-highlight:  #F0E2C8;  /* latar ayat yang sedang diputar */

  /* Fonts */
  --font-arabic: "Amiri Quran", "Scheherazade New", serif;
  --font-serif:  "Newsreader", Georgia, serif;
  --font-sans:   "Instrument Sans", system-ui, sans-serif;

  /* Radius: kecil & konsisten */
  --radius-sm: 4px;
  --radius-md: 8px;

  /* Easing */
  --ease-out: cubic-bezier(0.2, 0.7, 0.2, 1);
}

/* Gelap: bukan hitam pekat, tapi kertas di bawah lampu redup */
:root[data-theme="dark"] {
  --color-paper:      #17150F;
  --color-paper-2:    #211E17;
  --color-rule:       #36312A;
  --color-ink:        #ECE4D6;
  --color-ink-2:      #B5AB9B;
  --color-ink-3:      #9C917F;
  --color-rubric:     #E08A6D;
  --color-rubric-ink: #17150F;
  --color-focus:      #E08A6D;
  --color-highlight:  #2C261C;
}
```

**Aturan warna**
- Rubric (merah) adalah **satu-satunya** warna aksen. Dipakai untuk: nomor ayat, judul surah, elemen aktif, focus ring, tombol utama. Totalnya tidak lebih dari ±5% area layar.
- Tidak ada gradien. Tidak ada warna kedua untuk aksen. Tidak ada hijau-emas.
- Status sukses/error memakai teks + ikon. Jika butuh warna error, pakai `rubric`.
- Mode gelap wajib dicek kontrasnya, bukan sekadar membalik warna.

## 3. Tipografi

| Peran | Font | Ukuran | Catatan |
|---|---|---|---|
| Teks Arab ayat | Amiri Quran | 28 / 32 / 36 / 42 / 48px (setting 1–5, default 3) | `line-height: 2.1`, `dir="rtl"`, rata kanan, **tanpa** letter-spacing |
| Judul surah (Arab) | Amiri Quran | 40–56px | warna `rubric` |
| Judul surah (Latin) | Newsreader | 32–40px, weight 500 | `font-optical-sizing: auto` |
| Terjemahan | Newsreader | 17–18px | `line-height: 1.65`, warna `ink-2`, maks ±65 karakter per baris |
| Transliterasi | Newsreader *italic* | 15–16px | warna `ink-3` / `rubric` versi redup |
| UI (tombol, label, meta) | Instrument Sans | 13–15px | label kecil: uppercase + `letter-spacing: 0.06em` |
| Angka | Instrument Sans | — | `font-variant-numeric: tabular-nums` |

- Semua font di-*self-host* di `public/fonts/` (atau via Fontsource), memakai `font-display: swap`. Preload Amiri Quran hanya di halaman baca.
- Hierarki dibangun dari **ukuran, weight, dan warna tinta**, bukan dari kotak atau latar berwarna.
- Jangan memakai lebih dari 3 keluarga font.

## 4. Layout & Spacing

- Skala spacing: 4, 8, 12, 16, 24, 32, 48, 72, 112px. Gunakan kelipatan ini saja.
- Kolom baca: maks `720px`, di tengah. Desktop ≥ 1200px boleh memakai panel tafsir di kanan (kolom baca bergeser ke kiri, tidak mengecil).
- Margin luar mobile: 20px. Antar ayat: 48px (mobile 40px), dipisah garis tipis `rule` 1px, **bukan kartu**.
- **Tidak ada kartu dengan bayangan** untuk daftar surah atau ayat. Pakai baris dengan garis pemisah, ala daftar isi buku.
- Bayangan hanya boleh untuk elemen yang benar-benar melayang (audio bar, sheet), dan harus halus: `0 1px 0 var(--color-rule), 0 8px 24px -12px rgb(0 0 0 / .18)`.

## 5. Komponen Kunci

### Daftar Surah (beranda)
Seperti **daftar isi buku**, bukan grid kartu.
```
 1   Al-Fatihah                                  الفاتحة
     Pembukaan · 7 ayat · Makkiyah
 ─────────────────────────────────────────────────────────
 2   Al-Baqarah                                   البقرة
     Sapi Betina · 286 ayat · Madaniyah
```
- Nomor: Instrument Sans tabular, warna `ink-3`, lebar tetap.
- Nama Arab di kanan, Amiri Quran 26px.
- Hover: latar `paper-2`, nomor berubah warna `rubric`. Tanpa scale, tanpa shadow.
- Desktop lebar: 2 kolom gaya daftar isi. Jangan pakai grid kartu 3–4 kolom.

### Kartu "Lanjutkan" (beranda)
Satu-satunya elemen yang menonjol di beranda. Satu baris teks besar:
> Lanjutkan membaca **Al-Kahf**, ayat 23 →

Font Newsreader 22–24px dengan garis bawah `rubric` tipis. Jangan dibuat banner berwarna atau hero.

### Header halaman baca
Judul Arab besar (rubric) di tengah, di bawahnya nama Latin + arti + meta dalam satu baris kecil. Lalu basmalah (Amiri Quran, tengah). Tanpa ilustrasi.

### Item Ayat (`AyahItem`)
```
 ┌ 2:255 ─────────────────────────── [play] [tanya] ┐   ← baris aksi kecil, ink-3
 │                                                 │
 │               ‹teks Arab ayat dari API› (255)   │   ← Arab, rata kanan
 │                                                 │
 │  ‹transliterasi›  (italic, redup)               │
 │  ‹terjemahan Indonesia›  (ink-2)                │
 └─────────────────────────────────────────────────┘
```
(Kotak di atas hanya ilustrasi posisi. Di UI nyata **tidak ada border kotak**, hanya garis pemisah antar ayat.)
- Nomor ayat dalam penanda bulat kecil berwarna `rubric` (bisa memakai karakter ۝ atau SVG medali sederhana bergaris tipis).
- Ikon aksi memakai Lucide (stroke 1.5, 18px) dengan warna `ink-3`. Di desktop baru tampil penuh saat hover/focus, di mobile selalu tampil.
- Ayat aktif (sedang diputar): latar `highlight` membentang selebar kolom, ditambah garis vertikal 2px `rubric` di sisi kanan (karena RTL). Transisinya 200ms.

### Audio Bar
- Melayang di bawah, lebar sama dengan kolom baca, latar `paper` + border `rule` + bayangan halus.
- Isi: tombol play/pause, "Al-Baqarah · 255", progress tipis (2px, `rubric`), tombol qari dan tutup.
- Tinggi 56px. Jangan dibuat pil warna-warni.

### Tombol
- **Primer**: latar `rubric`, teks `rubric-ink`, radius `sm`, tinggi 40px. Maksimal satu per layar.
- **Sekunder**: teks `ink`, border 1px `rule`, latar transparan.
- **Ghost/ikon**: tanpa border, hover latar `paper-2`.
- Tidak ada tombol dengan gradien, pil penuh (radius 999px), atau shadow berwarna.

## 6. Gerak (Motion)

- Durasi: 150ms (hover), 200ms (state), 280ms (sheet/panel). Pakai `--ease-out`.
- Yang boleh dianimasikan: opacity, transform kecil (≤ 8px), warna latar.
- Tidak ada bounce, parallax, animasi masuk beruntun (stagger) di setiap item, atau elemen yang melayang-layang.
- Hormati `prefers-reduced-motion`: matikan transform, pertahankan perubahan opacity.

## 7. Ikon & Ornamen

- Lucide, stroke 1.5. Ikon dipakai hanya jika membantu memahami fungsi. Jangan menaruh ikon di depan setiap label.
- **Dilarang emoji** di UI.
- Ornamen: maksimal satu motif geometris sederhana (mis. bintang 8 sudut bergaris tipis) sebagai pemisah di header surah. Tanpa siluet masjid, kubah, bulan sabit, atau lentera.

## 8. Copywriting UI

- Bahasa Indonesia yang wajar dan singkat. Sapaan "kamu" tidak dipakai; gunakan kalimat netral.
- Hindari kalimat pemasaran: ~~"Jelajahi keindahan Al-Qur'an dengan pengalaman terbaik"~~.
- Contoh yang baik:
  - Hasil cari kosong: "Tidak ada surah yang cocok. Coba nama lain atau nomor surah."
  - Error: "Surah gagal dimuat. Periksa koneksi, lalu coba lagi."
  - Placeholder cari: "Cari surah — nama, arti, atau nomor"

## 9. Contoh Benar vs Salah

| ❌ AI slop | ✅ AyatulQuran |
|---|---|
| Hero besar "Welcome to AyatulQuran ✨" + gradien ungu | Langsung kalimat "Lanjutkan Al-Kahf, ayat 23" + daftar surah |
| Grid kartu 3 kolom dengan shadow dan ikon bulan sabit | Daftar ala daftar isi buku dengan garis pemisah |
| Badge warna-warni "Makkiyah" hijau / "Madaniyah" biru | Teks meta kecil `ink-2`: "Makkiyah" |
| Glassmorphism navbar dengan blur | Header polos `paper`, garis bawah `rule` saat discroll |
| Inter di semua teks | Newsreader untuk bacaan, Instrument Sans untuk UI |
| Animasi fade-up di setiap item saat scroll | Konten langsung tampil, tanpa animasi masuk |
| Tombol pil gradien "Start Reading 🚀" | Tautan teks bergaris bawah rubric |

## 10. Checklist Anti-Slop (wajib sebelum PR UI)

- [ ] Tidak ada warna di luar token (cari `#`, `rgb(`, dan class warna default Tailwind)
- [ ] Tidak ada gradien, glassmorphism/backdrop-blur, atau emoji
- [ ] Rubric dipakai seperlunya, dan maksimal satu tombol primer per layar
- [ ] Daftar memakai garis pemisah, bukan kartu dengan shadow
- [ ] Teks Arab: `lang="ar" dir="rtl"`, `font-arabic`, line-height ≥ 2, tanpa letter-spacing, tidak terpotong
- [ ] Hierarki terbaca jelas walau semua warna diubah jadi abu-abu
- [ ] Dicek di 360px & 1280px, mode terang & gelap
- [ ] Fokus keyboard terlihat di semua elemen interaktif
- [ ] Tidak ada animasi yang tidak punya fungsi; `prefers-reduced-motion` dihormati
- [ ] Copy singkat, tidak bernada iklan
- [ ] Jika layar ini di-screenshot tanpa logo, apakah orang bisa membedakannya dari template SaaS generik? Jika tidak bisa, perbaiki.
