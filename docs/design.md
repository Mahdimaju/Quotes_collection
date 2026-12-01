# Design System & UI/UX Specification: Loka Hikmah

> **Arah Estetika:** *Warm Literary Editorial* — Terinspirasi dari buku cetak berkualitas tinggi, majalah sastra klasik, dan ruang baca perpustakaan yang tenang, diperkaya dengan kedalaman visual *Subtle Editorial Parallax*.

## 1. Prinsip Desain & Aturan Anti-Slop

Agar **Loka Hikmah** terasa seperti publikasi intelektual yang autentik (bukan template SaaS generik), seluruh keputusan visual harus mematuhi aturan berikut:

### Yang Harus Diterapkan (Do)

1. **Teks Kutipan adalah Protagonis:** Elemen UI (tombol, navigasi, ikon, metadata) harus mengalah secara visual. Gunakan kontras sedang untuk kontrol sekunder agar mata langsung tertuju pada tipografi *serif* kutipan.
2. **Hierarki Melalui Ruang & Tipografi, Bukan Bayangan Tebal:** Pisahkan elemen menggunakan *whitespace* yang lega, garis tipis (`1px`), dan kontras ukuran huruf—bukan `box-shadow` berat.
3. **Pemisahan Kredibilitas yang Instan:** Pengguna harus bisa membedakan **Arsip Tokoh** (historis) dan **Suara Pengguna** (komunitas) dalam sepersekian detik melalui lencana warna dan tipografi metadata.
4. **Kenyamanan Baca Jangka Panjang:** Hindari hitam murni (`#000000`) dan putih murni (`#FFFFFF`) sebagai latar utama. Gunakan nada hangat (*warm neutral*) untuk mengurangi kelelahan mata.
5. **Parallax yang Tenang & Bermakna:** Gunakan *parallax scrolling* secara halus hanya untuk menciptakan kedalaman atmosfer (latar dekoratif, potret tokoh, dan pemisah bagian) tanpa pernah mengganggu fokus membaca teks kutipan.

### Yang Dilarang Keras (Anti-Slop / Don't)

* **Tanpa Gradien Neon / Ungu-Biru AI:** Dilarang menggunakan gradien mencolok pada latar, tombol, atau teks judul.
* **Tanpa Glassmorphism Berlebihan:** Hindari efek `backdrop-blur` berat pada kartu konten; gunakan permukaan solid bernuansa kertas.
* **Tanpa Sudut Terlalu Membulat (Pill-Everything):** Kartu kutipan menggunakan radius lembut namun tegas (`8px`–`12px`), bukan `24px+` yang terasa seperti mainan.
* **Tanpa Animasi Memantul (Bouncy) & Scroll-Jacking:** Semua transisi harus tenang (*ease-out*). Dilarang keras mengambil alih kecepatan scroll bawaan browser (*scroll-jacking*) atau membuat teks kutipan bergeser ekstrem hingga memicu pusing.

## 2. Sistem Warna (Design Tokens)

Semua warna didefinisikan menggunakan CSS Variables agar pergantian *Light Mode* dan *Dark Mode* berjalan mulus.

```css
:root {
  /* Light Mode — Warm Archival Paper */
  --bg-canvas: #F9F7F2;        /* Latar utama halaman */
  --bg-surface: #FFFFFF;       /* Permukaan kartu & modal */
  --bg-subtle: #F1ECE1;        /* Latar input, pill tidak aktif, hover halus */

  --border-subtle: #E8E2D5;    /* Garis pemisah & border kartu */
  --border-strong: #D1C7B7;    /* Border saat hover / fokus */

  --text-primary: #1C1917;     /* Tinta utama (kutipan & judul) */
  --text-secondary: #57534E;   /* Nama tokoh, era, metadata */
  --text-muted: #78716C;       /* Timestamp, placeholder, angka aksi */

  --accent-primary: #8C3B2B;   /* Terracotta / Tinta Marun (CTA utama) */
  --accent-hover: #732E20;     /* Hover CTA utama */

  /* Semantic Badges */
  --badge-archive-bg: #EBF2EE;
  --badge-archive-text: #2C4A3E;   /* Hijau Zamrud Gelap — Arsip Tokoh */
  --badge-community-bg: #F7EFE2;
  --badge-community-text: #9A6B2F; /* Oker Hangat — Suara Pengguna */
}

.dark {
  /* Dark Mode — Night Study Room */
  --bg-canvas: #141210;
  --bg-surface: #1E1B18;
  --bg-subtle: #27231F;

  --border-subtle: #2E2924;
  --border-strong: #443C35;

  --text-primary: #F2EFE9;
  --text-secondary: #A8A29E;
  --text-muted: #78716C;

  --accent-primary: #D47A6A;
  --accent-hover: #E08E7F;

  /* Semantic Badges (Dark) */
  --badge-archive-bg: #1B2B24;
  --badge-archive-text: #86BFA8;
  --badge-community-bg: #2E2416;
  --badge-community-text: #E2B36B;
}
```

## 3. Tipografi & Skala Huruf

### Font Pairing

* **Serif (Konten Kutipan & Judul Editorial):** `Newsreader` (Google Fonts) — *optical size* aktif, sangat tajam untuk teks panjang maupun besar, memiliki *italic* yang ekspresif.
* **Sans-Serif (UI, Navigasi, Metadata, Tombol):** `Plus Jakarta Sans` (Google Fonts) — geometris bersih, nyaman dibaca pada ukuran kecil.

### Skala Tipografi

| Peran | Font | Ukuran (Desktop / Mobile) | Line Height | Weight | Catatan |
| ----- | ----- | ----- | ----- | ----- | ----- |
| **Hero Quote** | `Newsreader` | `2.5rem` / `1.75rem` | `1.35` | `400` | Untuk *Kutipan Hari Ini* & Mode Fokus |
| **Card Quote** | `Newsreader` | `1.375rem` / `1.1875rem` | `1.6` | `400` | Teks utama di dalam `QuoteCard` |
| **Page Title** | `Newsreader` | `2rem` / `1.5rem` | `1.25` | `500` | Judul halaman Direktori / Profil Tokoh |
| **Author Name** | `Plus Jakarta Sans` | `0.9375rem` | `1.4` | `600` | Nama filsuf / pengguna di footer kartu |
| **UI Body / Meta** | `Plus Jakarta Sans` | `0.875rem` | `1.5` | `400` | Deskripsi tokoh, era, teks input |
| **Badge / Label** | `Plus Jakarta Sans` | `0.75rem` | `1.2` | `500` | `letter-spacing: 0.02em`, uppercase tipis |

## 4. Layout, Grid & Ritme Spasi

* **Max Container Width:** `1120px` (terpusat) dengan padding horizontal `16px` (mobile) hingga `32px` (desktop).
* **Reading Measure (Panjang Baris Ideal):** Teks kutipan dibatasi maksimal `60ch`–`65ch` agar mata tidak lelah saat berpindah baris.
* **Feed Layout:**
  * **Desktop (`>= 1024px`):** Grid 2 kolom (*Masonry* atau *Equal-height Editorial Grid*) dengan `gap: 24px`.
  * **Tablet (`768px`–`1023px`):** Grid 2 kolom dengan `gap: 20px`.
  * **Mobile (`< 768px`):** 1 kolom penuh dengan `gap: 16px`.
* **Hero Section (*Kutipan Hari Ini*):**
  * Lebar penuh di dalam container dengan `overflow: hidden` dan `position: relative`, berpusat (*centered*), dikelilingi garis pembatas tipis atas dan bawah (`1px solid var(--border-subtle)`), dengan padding vertikal `72px`–`104px` untuk memberi ruang gerak bagi lapisan latar parallax.

## 5. Spesifikasi Komponen Kunci

### 5.1. Navbar (Top Navigation)

* **Tinggi:** `64px`, sticky dengan latar `var(--bg-canvas)` (opasitas 95% + garis bawah `1px solid var(--border-subtle)`).
* **Struktur Kiri:** Logo teks `Loka Hikmah` (`Newsreader`, SemiBold, `1.25rem`).
* **Struktur Tengah:** Tautan navigasi sederhana: `Jelajah`, `Tokoh`, `Koleksi`.
* **Struktur Kanan:** Tombol pencarian cepat (`Cmd+K`), toggle *Light/Dark Mode*, tombol primer **"Tulis Kutipan"** (`var(--accent-primary)`), dan Avatar/Masuk.

### 5.2. Quote Card (`QuoteCard`)

Komponen terpenting di seluruh aplikasi.

* **Container:** `bg: var(--bg-surface)`, `border: 1px solid var(--border-subtle)`, `border-radius: 10px`, `padding: 24px` (mobile `20px`).
* **Hover State:** `border-color: var(--border-strong)`, transisi `150ms ease-out`. Tanpa efek mengangkat (*scale*) yang berlebihan.
* **Anatomi Vertikal:**
  1. **Header Kartu:**
     * Kiri: Simbol tanda petik pembuka (`“`) berukuran `2rem` dengan warna `var(--border-strong)` (dekoratif, tidak mengganggu).
     * Kanan: **Lencana Sumber** (`Arsip Tokoh` atau `Suara Pengguna`) menggunakan warna semantik masing-masing.
  2. **Body Kutipan:**
     * Teks kutipan (`Newsreader`). Dapat diklik untuk membuka halaman detail `/kutipan/[id]`.
  3. **Atribusi & Sumber:**
     * Garis pendek horizontal (`24px`, `1px solid var(--border-strong)`) diikuti **Nama Tokoh/Pengguna** + era/profesi singkat (mis. *Marcus Aurelius · Filsuf Stoa*) dan referensi karya jika ada (*Meditations, Buku IV*).
  4. **Footer Aksi:**
     * Kiri: Maksimal 3 tag topik berbentuk teks halus (`#Stoikisme`, `#Kehidupan`).
     * Kanan: Grup tombol ikon (`32px × 32px`, `border-radius: 6px`, hover `var(--bg-subtle)`):
       * **Apresiasi (Heart)** + angka jumlah like.
       * **Simpan (Bookmark)**.
       * **Salin Teks (Copy)** — berubah menjadi centang hijau selama `1.5s` saat diklik.
       * **Ekspor Gambar (Share / Image)** — membuka Modal Ekspor PNG.

### 5.3. Filter & Discovery Bar

* **Baris 1 (Tab Sumber):** Tab bergaya garis bawah (*underline tab*) yang bersih: `Semua` | `Filsuf & Ilmuwan` | `Suara Pengguna`. Tab aktif memiliki garis bawah `2px solid var(--accent-primary)`.
* **Baris 2 (Pencarian & Filter):**
  * Input pencarian dengan ikon kaca pembesar (`placeholder: "Cari kutipan, tokoh, atau topik..."`).
  * Deretan *chip* topik yang bisa digeser horizontal di mobile (*scrollable strip* tanpa scrollbar terlihat).
  * Dropdown ringkas untuk filter **Era** (*Semua Era, Yunani Kuno, Zaman Keemasan Islam, Renaisans, Pencerahan, Modern*).

### 5.4. Form Tulis Kutipan (`/tulis`)

* **Layout Desktop:** 2 kolom sejajar (`1fr 1fr`).
  * **Kiri (Editor):** Textarea bergaya kertas tanpa batas kaku, penghitung karakter real-time (`0 / 500`), pemilih topik (maks 3), dan tombol **Terbitkan ke Suara Pengguna**.
  * **Kanan (Live Preview):** Menampilkan komponen `QuoteCard` asli secara langsung saat pengguna mengetik, sehingga mereka melihat persis bagaimana kutipannya akan tampil.

### 5.5. Modal Ekspor Kartu PNG (`ExportCardModal`)

* **Kanvas Pratinjau (Kiri/Atas):** Menampilkan kartu kutipan beresolusi tinggi dengan tata letak proporsional.
* **Panel Kontrol (Kanan/Bawah):**
  * **Rasio:** `1:1 (Feed)`, `4:5 (Portrait)`, `9:16 (Story)`.
  * **Tema Kartu:**
    1. *Kertas Klasik* (`#F9F7F2` + teks `#1C1917`)
    2. *Malam Tenang* (`#141210` + teks `#F2EFE9`)
    3. *Tinta Sepia* (`#EFE6D5` + teks `#3D2E1E`)
  * **Tombol Aksi:** **Unduh PNG** (primer) & **Salin Gambar ke Clipboard** (sekunder).

## 6. Mikro-Interaksi, Gerak & Parallax Scrolling

### 6.1. Spesifikasi Parallax Scrolling (*Subtle Editorial Depth*)

Parallax diterapkan secara terukur untuk menghadirkan nuansa kedalaman seperti lembaran arsip berlapis, dengan 3 titik penerapan utama:

1. **Hero Section (*Kutipan Hari Ini*):**
   * **Lapisan Latar (Depth `0.25x`):** Ornamen tanda petik tipografi raksasa (`“`) dan tekstur *grain* kertas halus (opasitas `4%`–`6%`) bergerak lebih lambat dari kecepatan scroll normal.
   * **Lapisan Tengah (Depth `0.85x`):** Label tanggal & tajuk *"Kutipan Hari Ini"* mengalami sedikit *fade-out* dan pergeseran halus saat pengguna mulai menggulir ke bawah.
   * **Lapisan Utama (Depth `1.0x`):** Teks kutipan tetap mengikuti ritme scroll alami agar nyaman dibaca.
2. **Header Profil Tokoh (`/tokoh/[slug]`):**
   * Potret tokoh (bergaya *duotone/sepia* klasik) di dalam bingkai berbatas `overflow: hidden` bergerak dengan kecepatan `0.35x` di dalam bingkainya saat halaman digulir menuju daftar kutipan.
3. **Pemisah Bagian Editorial (Ambient Dividers):**
   * Pada halaman Beranda atau Direktori Tokoh, monogram era atau garis ornamen halus di latar belakang bergerak perlahan (`0.15x`) sebagai penanda transisi antar-bagian.

### 6.2. Aturan Teknis & Performa Parallax

* **GPU-Accelerated Only:** Semua pergeseran parallax **wajib** hanya menganimasikan `transform: translate3d(0, Y, 0)` dan `opacity`. Dilarang memanipulasi `top`, `margin`, atau `background-position` agar tetap stabil di `60fps`.
* **Implementasi Ringan:** Gunakan `requestAnimationFrame` dengan *passive scroll listener* (`{ passive: true }`) atau CSS Scroll-Driven Animations (`animation-timeline: scroll()`) dengan *fallback* aman.
* **Adaptasi Mobile:** Pada layar sentuh (`< 768px`), kurangi intensitas pergeseran parallax sebesar `50%` atau nonaktifkan pada elemen non-esensial demi efisiensi baterai dan kelancaran scroll.

### 6.3. Mikro-Interaksi Standar

* **Durasi Standar:** `150ms` untuk hover/fokus, `220ms` untuk transisi modal & dropdown.
* **Kurva:** `cubic-bezier(0.2, 0.8, 0.2, 1)` (cepat di awal, mendarat lembut).
* **Optimistic UI:** Klik pada tombol **Like** dan **Bookmark** harus langsung mengubah tampilan ikon tanpa menunggu respons server.
* **Feedback Salin:** Saat menyalin teks kutipan, tampilkan *toast* ringkas di pojok kanan bawah (`"Kutipan disalin ke papan klip"`) selama `2.5 detik`.

## 7. Checklist Aksesibilitas & Kualitas UI

* [ ] **Kontras Warna:** Semua kombinasi teks dan latar memenuhi minimal **WCAG AA (4.5:1)** baik di Light Mode maupun Dark Mode.
* [ ] **Reduced Motion (Wajib untuk Parallax):** Seluruh efek *parallax scrolling* dan transisi gerak otomatis dinonaktifkan saat pengguna mengaktifkan `@media (prefers-reduced-motion: reduce)`.
* [ ] **Navigasi Keyboard:** Semua tombol aksi pada `QuoteCard`, tab filter, dan modal memiliki *focus ring* yang jelas (`2px solid var(--accent-primary)` dengan `offset: 2px`).
* [ ] **Touch Target Mobile:** Semua tombol ikon di perangkat sentuh memiliki area klik minimal `40px × 40px`.
* [ ] **Empty & Loading States:**
  * *Loading:* Gunakan *skeleton* bernuansa `var(--bg-subtle)` yang tenang (tanpa animasi kilau mencolok).
  * *Empty State:* Jika pencarian tidak menemukan hasil, tampilkan pesan hangat bergaya editorial disertai tombol *"Reset Filter"* atau ajakan *"Jadilah yang pertama menulis tentang topik ini"*.