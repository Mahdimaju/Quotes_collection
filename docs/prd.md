# Blueprint Proyek: Loka Hikmah
> **Arsip Kutipan Filsuf, Ilmuwan, & Ruang Suara Pengguna**

---

## 1. Ringkasan Proyek & Visi Produk

**Loka Hikmah** adalah platform web bergaya editorial literatur yang menghimpun kebijaksanaan dari para filsuf, ilmuwan, dan pemikir besar lintas zaman, sekaligus membuka ruang bagi pengguna modern untuk menuliskan dan membagikan refleksi atau kutipan orisinal mereka sendiri.

### Nilai Utama (Core Value)
* **Kredibilitas Arsip:** Pemisahan visual dan kategori yang jelas antara **Arsip Tokoh (Filsuf & Ilmuwan)** dan **Suara Pengguna (Komunitas)** agar integritas sejarah kutipan tetap terjaga.
* **Pengalaman Membaca Tanpa Distraksi:** Antarmuka tenang layaknya membaca buku cetak berkualitas tinggi, baik di siang hari maupun malam hari.
* **Berbagi yang Estetis:** Pengguna dapat mengubah kutipan apa pun menjadi kartu gambar (PNG) siap unggah ke media sosial dengan satu klik.

---

## 2. Tech Stack & Arsitektur Sistem

| Lapisan | Teknologi | Alasan Pemilihan |
| :--- | :--- | :--- |
| **Framework** | Next.js 15+ (App Router) + TypeScript | SSR/SSG optimal untuk SEO halaman kutipan & tokoh, performa tinggi, type-safe. |
| **Styling** | Tailwind CSS + `lucide-react` | Cepat untuk membangun sistem token warna (Light/Dark) dan tipografi editorial. |
| **Database & Auth** | Supabase (PostgreSQL + GoTrue Auth) | Mendukung Full-Text Search, Row Level Security (RLS), dan login Email/Google instan. |
| **Ekspor Gambar** | `html-to-image` (Client) / `@vercel/og` (OG Image) | Menghasilkan kartu kutipan PNG beresolusi tinggi langsung di browser dan preview tautan otomatis. |
| **Validasi & Form** | Zod + React Hook Form | Validasi input kutipan yang ketat dan aman di sisi klien maupun server (Server Actions). |
| **Deployment** | Vercel | Integrasi mulus dengan Next.js, Edge Caching, dan Preview Deployments. |

---

## 3. UI/UX Design System Blueprint (*Warm Literary Editorial*)

### 3.1. Filosofi Visual
Mengambil inspirasi dari majalah sastra klasik, kertas arsip hangat, dan ruang baca perpustakaan. Fokus utama adalah **ruang napas (whitespace)** yang lega, kontras teks yang nyaman di mata, dan hierarki tipografi yang menjadikan teks kutipan sebagai bintang utama.

### 3.2. Palet Warna (Design Tokens)

#### Light Mode — *Warm Archival Paper*
* **Background Utama:** `#F9F7F2` (Kertas gading hangat)
* **Surface / Kartu:** `#FFFFFF` dengan border halus `#E8E2D5`
* **Teks Utama (Tinta):** `#1C1917` (Arang pekat, lebih lembut dari hitam murni)
* **Teks Sekunder:** `#57534E` (Abu batu hangat)
* **Aksen Utama (Tinta Marun / Terracotta):** `#8C3B2B` (Untuk tombol utama, tautan aktif, dan penekanan)
* **Lencana Arsip Tokoh:** `#2C4A3E` (Hijau zamrud gelap — kesan historis & akademis)
* **Lencana Suara Pengguna:** `#9A6B2F` (Oker/emas redup — kesan personal & hangat)

#### Dark Mode — *Night Study Room*
* **Background Utama:** `#141210` (Cokelat arang sangat gelap)
* **Surface / Kartu:** `#1E1B18` dengan border `#2E2924`
* **Teks Utama:** `#F2EFE9` (Putih gading redup agar tidak menyilaukan)
* **Teks Sekunder:** `#A8A29E`
* **Aksen Utama:** `#D47A6A` (Terracotta lembut)

### 3.3. Tipografi
* **Font Kutipan (Display & Quote Text):** `Newsreader` atau `Cormorant Garamond` (Google Fonts — *Serif* elegan dengan keterbacaan tinggi, mendukung italic ekspresif).
  * Ukuran di Kartu Feed: `1.25rem` – `1.5rem`, `line-height: 1.6`.
  * Ukuran di Halaman Detail / Mode Fokus: `2rem` – `2.75rem`, `line-height: 1.4`.
* **Font Antarmuka (UI, Label, Navigasi):** `Plus Jakarta Sans` atau `Inter` (*Sans-serif* bersih, modern, dan netral).

### 3.4. Komponen Kunci
1. **Quote Card (Kartu Kutipan):**
   * Tanda petik dekoratif tipis di sudut kiri atas.
   * Lencana sumber di kanan atas: `Arsip Tokoh` atau `Suara Pengguna`.
   * Teks kutipan (Serif).
   * Footer kartu: Nama penulis + era/profesi singkat, tag topik (maksimal 3), serta baris aksi (Like, Bookmark, Salin Teks, Ekspor PNG).
2. **Filter & Discovery Bar:**
   * Tab utama: `Semua` | `Filsuf & Ilmuwan` | `Suara Pengguna`.
   * Pill filter topik (mis. *Stoikisme, Sains, Etika, Kehidupan, Pengetahuan*) dan dropdown filter Era (*Kuno, Abad Pertengahan, Pencerahan, Modern*).
3. **Export Card Modal:**
   * Pratinjau langsung kartu kutipan dengan pilihan rasio: `1:1 (Instagram Feed)`, `4:5 (Portrait)`, `9:16 (Story)`.
   * Pilihan tema kartu: *Kertas Klasik*, *Malam Tenang*, atau *Tinta Sepia*.
   * Watermark halus `Loka Hikmah` di bagian bawah.

---

## 4. Skema Database (Supabase PostgreSQL)

### 4.1. Tabel Utama

1. **`profiles`** (Terhubung dengan `auth.users`)
   * `id` (UUID, PK)
   * `username` (TEXT, UNIQUE)
   * `full_name` (TEXT)
   * `avatar_url` (TEXT)
   * `bio` (TEXT)
   * `role` (ENUM: `'user'`, `'admin'`, default `'user'`)
   * `created_at` (TIMESTAMPTZ)

2. **`figures`** (Data Tokoh Filsuf & Ilmuwan)
   * `id` (UUID, PK)
   * `slug` (TEXT, UNIQUE)
   * `name` (TEXT, NOT NULL)
   * `era` (TEXT — mis. *Yunani Kuno*, *Zaman Keemasan Islam*, *Renaisans*, *Modern*)
   * `lifespan` (TEXT — mis. *470 SM – 399 SM*)
   * `field` (TEXT — mis. *Filsafat*, *Fisika*, *Sastra*)
   * `short_bio` (TEXT)
   * `portrait_url` (TEXT, nullable)

3. **`quotes`** (Inti Konten)
   * `id` (UUID, PK)
   * `content` (TEXT, NOT NULL — maks 500 karakter)
   * `source_type` (ENUM: `'archive'`, `'community'`)
   * `figure_id` (UUID, FK -> `figures.id`, nullable jika `'community'`)
   * `user_id` (UUID, FK -> `profiles.id`, penulis untuk `'community'` atau kurator untuk `'archive'`)
   * `source_reference` (TEXT, nullable — mis. *Meditations, Buku IV*)
   * `status` (ENUM: `'published'`, `'hidden'`, default `'published'`)
   * `likes_count` (INT, default 0)
   * `created_at` (TIMESTAMPTZ)

4. **`tags` & `quote_tags`**
   * `tags`: `id` (UUID), `name` (TEXT, UNIQUE), `slug` (TEXT, UNIQUE)
   * `quote_tags`: `quote_id` (FK), `tag_id` (FK) — Primary Key komposit.

5. **`likes` & `bookmarks`**
   * `likes`: `user_id` (FK), `quote_id` (FK), `created_at` (PK komposit)
   * `bookmarks`: `user_id` (FK), `quote_id` (FK), `created_at` (PK komposit)

6. **`reports`** (Pelaporan Konten untuk Moderasi)
   * `id` (UUID, PK)
   * `quote_id` (FK -> `quotes.id`)
   * `reporter_id` (FK -> `profiles.id`)
   * `reason` (TEXT)
   * `status` (ENUM: `'pending'`, `'resolved'`, `'dismissed'`)
   * `created_at` (TIMESTAMPTZ)

### 4.2. Kebijakan Keamanan (Row Level Security / RLS)
* **`quotes`:**
  * `SELECT`: Publik bisa membaca semua kutipan dengan `status = 'published'`.
  * `INSERT`: Hanya pengguna terautentikasi; pengguna biasa hanya boleh menyisipkan `source_type = 'community'` dengan `user_id = auth.uid()`.
  * `UPDATE / DELETE`: Pemilik kutipan bisa mengedit/menghapus kutipan miliknya sendiri; `admin` memiliki akses penuh untuk moderasi (`status = 'hidden'` atau hapus).

---

## 5. Struktur Halaman & Rute (Next.js App Router)

```text
/                         -> Beranda (Hero "Kutipan Hari Ini" + Feed Eksplorasi + Filter)
/tokoh                    -> Direktori Filsuf & Ilmuwan (Pencarian & Filter Era/Bidang)
/tokoh/[slug]             -> Profil Tokoh + Daftar semua kutipan dari tokoh tersebut
/kutipan/[id]             -> Halaman Detail Kutipan (Mode Baca Fokus + Ekspor PNG + Terkait)
/tulis                    -> Form Tambah Kutipan Sendiri (Wajib Login)
/koleksi                  -> Halaman Bookmark & Kutipan yang Disukai (Wajib Login)
/profil/[username]        -> Profil Publik Pengguna + Daftar kutipan buatannya
/masuk                    -> Halaman Login / Register (Email & Google OAuth)
/admin                    -> Dashboard Moderasi (Laporan pengguna, kelola Arsip Tokoh)
```

---

## 6. Alur Pengguna Utama (User Flows)

1. **Eksplorasi & Membaca:**
   Pengunjung masuk ke `/` -> melihat *Kutipan Hari Ini* -> menyaring feed berdasarkan tab `Filsuf & Ilmuwan` atau `Suara Pengguna`, topik, atau kata kunci -> klik kartu untuk masuk ke mode baca fokus atau langsung klik ikon **Ekspor PNG**.
2. **Menambahkan Kutipan Pribadi:**
   Pengguna klik tombol **"Tulis Kutipan"** -> jika belum login, diarahkan ke `/masuk` -> mengisi teks kutipan (maks 500 karakter), memilih hingga 3 topik, dan melihat *live preview* kartu -> klik **Terbitkan** -> kutipan langsung tayang di tab **Suara Pengguna** dengan lencana khusus.
3. **Moderasi Komunitas:**
   Pengguna lain dapat melaporkan kutipan yang melanggar etika/spam -> masuk ke tabel `reports` -> Admin meninjau di `/admin` dan dapat menyembunyikan (`hidden`) atau menghapus kutipan tersebut.

---

## 7. Roadmap Pengembangan (MVP)

### Fase 1: Fondasi & Setup (Minggu 1)
* Inisialisasi proyek Next.js + TypeScript + Tailwind CSS.
* Konfigurasi font (`Newsreader` & `Plus Jakarta Sans`) serta sistem tema Light/Dark (`next-themes`).
* Setup proyek Supabase, migrasi skema tabel, RLS, dan Google OAuth.
* Seeding data awal: 15–20 tokoh filsuf/ilmuwan terkenal dan 50–100 kutipan terkurasi.

### Fase 2: Fitur Inti Membaca & Pencarian (Minggu 2)
* Implementasi halaman Beranda, *Kutipan Hari Ini*, dan komponen `QuoteCard`.
* Fitur pencarian teks penuh (Full-Text Search) dan filter berdasarkan Sumber, Era, dan Topik.
* Halaman Direktori Tokoh (`/tokoh`) dan Detail Tokoh (`/tokoh/[slug]`).

### Fase 3: Interaksi Pengguna & Suara Pengguna (Minggu 3)
* Halaman `/tulis` dengan validasi Zod dan *live preview* kartu.
* Fitur Like (dengan *optimistic UI*) dan Bookmark (`/koleksi`).
* Halaman Profil Pengguna (`/profil/[username]`) dengan kemampuan edit/hapus kutipan sendiri.

### Fase 4: Ekspor Kartu, Moderasi, & Polish (Minggu 4)
* Modal **Ekspor Kartu Quote (PNG)** dengan pilihan rasio dan tema.
* Dynamic Open Graph Image (`/kutipan/[id]/opengraph-image`) agar tautan yang dibagikan ke WhatsApp/X menampilkan pratinjau kutipan yang rapi.
* Dashboard `/admin` sederhana untuk moderasi laporan dan penambahan data Arsip Tokoh.
* Pengujian responsivitas mobile, audit aksesibilitas, dan deployment ke Vercel.

---

## 8. Checklist Kualitas Sebelum Rilis
* [ ] Kontras warna Light Mode dan Dark Mode memenuhi standar WCAG AA.
* [ ] Semua Server Actions tervalidasi dengan Zod dan memeriksa sesi Supabase Auth.
* [ ] Rate limiting dasar pada form tambah kutipan untuk mencegah spam.
* [ ] Metadata SEO dinamis (`title`, `description`, `og:image`) aktif di setiap halaman kutipan dan tokoh.
* [ ] Ekspor PNG diuji di browser desktop (Chrome, Safari, Firefox) dan mobile.