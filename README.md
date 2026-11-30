<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/brand/logo-dark.svg">
    <img src="docs/brand/logo-light.svg" alt="Fleet Monitor" width="340">
  </picture>
</p>

<p align="center">
  Aplikasi frontend untuk memantau armada kendaraan secara real-time.<br>
  🚌 posisi kendaraan · 🛑 status di halte · 🗺️ peta lokasi · 🔎 filter rute &amp; trip
</p>

<p align="center">
  <a href="https://transjakarta-test.netlify.app"><img alt="Demo live" src="https://img.shields.io/badge/demo-transjakarta--test.netlify.app-164EA1?style=flat-square&logo=netlify&logoColor=white"></a>
  <a href="https://drive.google.com/file/d/154xGsTF0rQcVKthyTRUwYjSy8jCvqpln/view?usp=sharing"><img alt="Video demo" src="https://img.shields.io/badge/video-demo-EA4335?style=flat-square&logo=googledrive&logoColor=white"></a>
  <a href="https://api-v3.mbta.com/docs/swagger/index.html"><img alt="Data" src="https://img.shields.io/badge/data-MBTA%20v3%20API-DA291C?style=flat-square&logo=swagger&logoColor=white"></a>
</p>

<p align="center">
  <img alt="React" src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-6-3178C6?style=flat-square&logo=typescript&logoColor=white">
  <img alt="Vite" src="https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white">
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white">
  <img alt="TanStack Query" src="https://img.shields.io/badge/TanStack%20Query-5-FF4154?style=flat-square&logo=reactquery&logoColor=white">
  <img alt="Zustand" src="https://img.shields.io/badge/Zustand-5-443E38?style=flat-square">
  <img alt="Headless UI" src="https://img.shields.io/badge/Headless%20UI-2-66E3FF?style=flat-square&logo=headlessui&logoColor=black">
  <img alt="Leaflet" src="https://img.shields.io/badge/Leaflet-1.9-199900?style=flat-square&logo=leaflet&logoColor=white">
  <img alt="Vitest" src="https://img.shields.io/badge/Vitest-58%20test-6E9F18?style=flat-square&logo=vitest&logoColor=white">
</p>

Tes teknis **Frontend Engineer Transjakarta: Sistem Manajemen Armada**. Data kendaraan, rute, dan trip
diambil dari **MBTA v3 REST API**, lalu ditampilkan sebagai **kartu dengan pagination**, **filter rute & trip**
(multi-select + infinite scroll), dan **popup detail** lengkap dengan **peta posisi kendaraan**.

|                | URL                                                                                                   |
| -------------- | ----------------------------------------------------------------------------------------------------- |
| 🌐 Aplikasi    | https://transjakarta-test.netlify.app                                                                 |
| 📦 Repository  | https://github.com/riantosm/transjakarta-test                                                         |
| 🎬 Video demo  | https://drive.google.com/file/d/154xGsTF0rQcVKthyTRUwYjSy8jCvqpln/view?usp=sharing                    |
| 🔌 Sumber data | https://api-v3.mbta.com (Swagger: [`/docs/swagger`](https://api-v3.mbta.com/docs/swagger/index.html)) |

> [!NOTE]
> Tanpa API key, MBTA membatasi **20 request/menit**. Aplikasi tetap jalan, tetapi untuk pemakaian
> normal isi `VITE_MBTA_API_KEY` (gratis, 1000 request/menit). Kalau limit tercapai, aplikasi
> menampilkan **"Terlalu banyak permintaan. Mencoba lagi dalam N detik…"** dan mencoba ulang otomatis. ⏳

| Desktop                                                                                                                | Mobile (mode gelap)                                                                                                          |
| ---------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| <img src="docs/screenshots/desktop.jpg" alt="Dashboard desktop: header, filter, grid kartu kendaraan" width="620">     | <img src="docs/screenshots/mobile-dark.jpg" alt="Dashboard mobile mode gelap dengan filter Orange dan Red Line" width="210"> |
| <img src="docs/screenshots/filter.jpg" alt="Dropdown rute multi-select dengan pencarian" width="620">                  |                                                                                                                              |
| <img src="docs/screenshots/detail.jpg" alt="Popup detail kendaraan dengan peta, data rute, dan data trip" width="620"> |                                                                                                                              |

## 🚀 Coba dalam 2 menit

1. **Lihat armada:** buka aplikasi. Kartu menampilkan label, status, koordinat, dan waktu update terakhir.
   Posisi diperbarui otomatis tiap 15 detik. Switch **Live** di header untuk menjeda/menyalakan lagi
   (default nyala, pilihan tersimpan di browser).
2. **Pagination:** ganti **Per halaman** ke `24`, lalu klik nomor halaman / tombol berikutnya. Teks
   "Menampilkan 1–24 dari N data" ikut berubah.
3. **Filter rute:** buka **Rute** → scroll ke bawah (daftar dimuat bertahap) → cari `red` → centang
   **Red Line** dan **Orange Line** → **Terapkan**.
4. **Filter trip:** setelah rute dipilih, buka **Trip** dan pilih satu atau beberapa trip hari ini.
5. **Detail:** klik salah satu kartu. Popup menampilkan peta, halte saat ini, arah hadap, data rute dan
   trip. Coba **Salin koordinat** atau **Buka di peta**.
6. **Bagikan tampilan:** filter, halaman, dan popup tersimpan di URL (mis. `?route=Red&page=2&vehicle=…`),
   jadi bisa di-refresh atau dikirim ke orang lain.
7. **Mobile & mode gelap:** buka di ponsel atau mode perangkat DevTools, dan klik ikon 🌙 di header.

---

## 🧭 Daftar isi

1. ✨ [Fitur](#-fitur)
2. 🔧 [Cara menjalankan](#-cara-menjalankan)
3. 🧱 [Arsitektur](#-arsitektur)
4. 📡 [Cara mengambil data](#-cara-mengambil-data)
5. 📄 [Pagination](#-pagination)
6. 🔎 [Filter rute & trip](#-filter-rute--trip)
7. ⚡ [Performa](#-performa)
8. ❗ [Loading & error](#-loading--error)
9. 📚 [Alasan pemilihan library](#-alasan-pemilihan-library)
10. 🧪 [Testing](#-testing)
11. 🚧 [Batasan](#-batasan)
12. 📁 [Struktur repo](#-struktur-repo)

---

## ✨ Fitur

Sesuai spesifikasi soal:

| Spesifikasi                            | Implementasi                                                                                                                                                                |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 📡 Ambil data kendaraan lewat REST API | `GET /vehicles` (MBTA v3, format JSON:API) lewat `fetch` wrapper + TanStack Query                                                                                           |
| 🪪 Card kendaraan                      | Label, status (`IN_TRANSIT_TO` / `STOPPED_AT` / `INCOMING_AT`, dengan label Indonesia), latitude & longitude, waktu update terakhir ("12 dtk lalu", jam lengkap di tooltip) |
| 📄 Pagination                          | Rentang data ("Menampilkan 1–12 dari 639 data"), pilihan 12/24/48/96 per halaman, jumlah halaman, tombol pertama/sebelumnya/nomor/berikutnya/terakhir                       |
| 🔎 Filter Rute & Trip (dropdown)       | Data dari `GET /routes` & `GET /trips`, **infinite scroll**, **multi-select**, pencarian, chip filter aktif                                                                 |
| 🗂️ Popup detail                        | Label, status, lat/long, update terakhir, **data rute**, **data trip**, plus halte saat ini, arah hadap, kecepatan, okupansi                                                |
| 🗺️ (Bonus) Peta                        | Leaflet + OpenStreetMap, penanda berbentuk panah yang diputar sesuai `bearing`                                                                                              |
| ⏳ Loading di setiap halaman/popup     | Skeleton kartu, skeleton dropdown, skeleton popup, spinner saat refresh                                                                                                     |
| ❗ Error yang mudah dipahami           | Pesan per jenis error (offline, 429, 4xx, 5xx) + tombol **Coba lagi** / **Reset filter**                                                                                    |
| 🟦 (Bonus) TypeScript                  | Seluruh kode TypeScript, termasuk tipe respons JSON:API                                                                                                                     |

Tambahan:

- 🔄 **Real-time**: auto-refresh 15 detik (berhenti saat tab tidak aktif), switch **Live** untuk on/off (default on, tersimpan di localStorage) dengan teks "diperbarui x dtk lalu", tombol **Refresh**.
- 🔗 **State di URL**: filter, halaman, ukuran halaman, dan popup bisa di-refresh / dibagikan.
- 🌗 **Mode gelap** (ikut sistem atau dipilih manual, tanpa kedip saat load).
- 📱 **Responsif**: grid 1–4 kolom, pagination ringkas di layar kecil.
- ♿ **Aksesibilitas dasar**: dropdown & popup dari Headless UI (keyboard, ARIA, focus trap), semua tombol
  ikon punya label, status tidak hanya dibedakan warna (ada teks), elemen yang bisa diklik memakai kursor pointer.

---

## 🔧 Cara menjalankan

### 📋 Prasyarat

| Tool    | Versi                                |
| ------- | ------------------------------------ |
| Node.js | 24 (minimal 20.19, kebutuhan Vite 8) |
| Yarn    | 1.22 (classic)                       |

### ▶️ Langkah

```bash
git clone https://github.com/riantosm/transjakarta-test.git fleet-monitor
cd fleet-monitor
cp .env.example .env
yarn install
yarn dev                   # http://localhost:5173
```

Isi `.env`:

| Variabel                 | Contoh                    | Keterangan                                                                    |
| ------------------------ | ------------------------- | ----------------------------------------------------------------------------- |
| `VITE_MBTA_API_BASE_URL` | `https://api-v3.mbta.com` | Base URL API (tanpa `/` di akhir)                                             |
| `VITE_MBTA_API_KEY`      | `abc123…`                 | Opsional tapi disarankan. Daftar gratis di https://api-v3.mbta.com → _Portal_ |

| Perintah                    | Fungsi                                            |
| --------------------------- | ------------------------------------------------- |
| `yarn dev`                  | Dev server                                        |
| `yarn build`                | Type-check (`tsc -b`) + build produksi ke `dist/` |
| `yarn preview`              | Preview hasil build                               |
| 🧪 `yarn test`              | Unit & integration test (Vitest)                  |
| `yarn lint` / `yarn format` | ESLint / Prettier                                 |

### 🌐 Deploy

Repo sudah berisi [`netlify.toml`](netlify.toml) (redirect SPA ke `index.html`). Di Netlify: build command
`yarn build`, publish directory `dist`, lalu tambahkan env `VITE_MBTA_API_KEY` di dashboard.

---

## 🧱 Arsitektur

```
┌────────────────────────────────────────────┐   HTTPS GET (JSON:API)   ┌──────────────────────┐
│ React 19 + Vite + TypeScript (SPA)         │ ───────────────────────▶ │ MBTA v3 API          │
│  Zustand (UI state) · TanStack Query (data)│ ◀─────────────────────── │ /vehicles /routes    │
└────────────────────────────────────────────┘                          │ /trips               │
                                                                        └──────────────────────┘
```

Tidak ada backend sendiri: API MBTA sudah mengizinkan CORS (`*`) dan header `x-api-key`.

**State dibagi dua:**

| Jenis        | Contoh                                                     | Disimpan di                              |
| ------------ | ---------------------------------------------------------- | ---------------------------------------- |
| Server state | daftar kendaraan, total, rute, trip, detail                | **TanStack Query** (cache per query key) |
| UI state     | rute/trip terpilih, halaman, ukuran halaman, popup terbuka | **Zustand** (+ disinkronkan ke URL)      |

**Alur data:**

```
User memilih filter / halaman
  → Zustand store ─────────────────────────────▶ URL (?route=Red&page=2)
  → useVehicles(params)        queryKey ['vehicles', 'list', params]
  → vehicleService.list()      GET /vehicles?page[offset]&page[limit]&filter[…]&include=route
  → apiGet()                   fetch + x-api-key + AbortSignal → ApiError kalau gagal
  → VehicleGrid → VehicleCard (memo) → klik → openVehicle(id)
  → VehicleDetailDialog → useVehicle(id)   GET /vehicles/{id}?include=route,trip,stop
```

Komponen tidak memanggil API langsung: **type → service → hook → komponen**. Komponen di
`components/` generik (tanpa fetch), komponen milik dashboard ada di `layouts/fleet/`.

---

## 📡 Cara mengambil data

Semua request adalah **`GET`** ke MBTA JSON:API lewat satu fungsi `apiGet()` ([`src/services/api-client.ts`](src/services/api-client.ts)):

| Endpoint             | Dipakai untuk | Parameter penting                                                                                                 |
| -------------------- | ------------- | ----------------------------------------------------------------------------------------------------------------- |
| `GET /vehicles`      | Grid kartu    | `page[offset]`, `page[limit]`, `filter[route]` / `filter[trip]`, `include=route`, `fields[vehicle]`, `sort=label` |
| `GET /vehicles`      | Total data    | `page[limit]=1&fields[vehicle]=` (tanpa atribut, lihat [Pagination](#-pagination))                                |
| `GET /vehicles/{id}` | Popup detail  | `include=route,trip,stop` (relasi dalam 1 request)                                                                |
| `GET /routes`        | Dropdown rute | `page[offset]`, `page[limit]=30`, `sort=sort_order`, `fields[route]`                                              |
| `GET /trips`         | Dropdown trip | `filter[route]=Red,Orange`, `filter[date]=<hari ini>`, `page[offset]`, `page[limit]=30`                           |

Teknik yang dipakai:

- 🧩 **Sparse fieldsets** (`fields[...]`): hanya kolom yang ditampilkan, payload jauh lebih kecil.
- 🔗 **`include`**: rute (dan trip/halte di detail) ikut dalam satu respons, tanpa request tambahan per kartu.
- 🗃️ **Cache TanStack Query**: data per query key; buka-tutup dropdown atau kembali ke halaman sebelumnya tidak fetch ulang.
- ✋ **Abort otomatis**: request lama dibatalkan (`AbortSignal`) saat filter berganti cepat, jadi tidak ada race condition.
- ♻️ **Retry pintar**: 4xx tidak diulang; **429** menunggu sampai `x-ratelimit-reset`; 5xx/jaringan diulang dengan backoff.
- ⏭️ **Prefetch** halaman berikutnya setelah halaman sekarang selesai dimuat.
- ⏱️ **Auto-refresh** 15 detik (`refetchInterval`), berhenti saat tab tidak aktif. Bisa dimatikan lewat
  switch Live (`autoRefresh` di store → `refetchInterval: false`); saat dinyalakan lagi data langsung dimuat ulang.

---

## 📄 Pagination

**Server-side** dengan `page[offset]` dan `page[limit]`. MBTA **tidak mengirim total data**, hanya
`links.first/next/last`, sehingga:

| Kebutuhan                    | Cara menghitung                                                                                                                                                                           |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Jumlah halaman               | `offset di links.last ÷ limit + 1`                                                                                                                                                        |
| Total data ("dari 639 data") | Request ringan `page[limit]=1&fields[vehicle]=`. Di request ini offset `links.last` = indeks item terakhir, jadi **total = offset + 1**. Di-cache per kombinasi filter, bukan per halaman |
| Rentang ("1–12")             | `start = (page − 1) × size + 1`, `end = min(page × size, total)`                                                                                                                          |

UX: saat pindah halaman, kartu lama tetap tampil (sedikit redup) sampai data baru datang
(`keepPreviousData`), halaman berikutnya sudah di-prefetch, ganti filter/ukuran halaman kembali ke
halaman 1, dan kalau jumlah kendaraan menyusut sehingga halaman aktif hilang, aplikasi pindah ke halaman
terakhir. Nomor halaman memakai elipsis (`1 … 4 5 6 … 54`).

---

## 🔎 Filter rute & trip

Komponen generik [`MultiSelectInfinite`](src/components/organisms/MultiSelectInfinite/index.tsx)
(Headless UI `Popover` + `Combobox multiple`):

- **Infinite scroll**: `useInfiniteQuery` + `IntersectionObserver` pada elemen sentinel di bawah daftar;
  30 item per muat.
- **Multi-select dengan draft**: pilihan baru diterapkan saat dropdown ditutup / **Terapkan**, jadi daftar
  kendaraan tidak di-fetch ulang di setiap centang.
- **Pencarian** menyaring data yang sudah dimuat; saat mencari, pemuatan otomatis diganti tombol
  **Muat lebih banyak** supaya tidak menghabiskan rate limit.

> [!IMPORTANT]
> 🪤 Perilaku MBTA yang ditemukan saat pengujian dan ditangani di aplikasi:
>
> - **`filter[trip]` menimpa `filter[route]`** (bukan AND). Aplikasi mengirim `filter[trip]` saja kalau ada
>   trip dipilih, dan `filter[route]` kalau belum. Trip yang bisa dipilih selalu berasal dari rute
>   terpilih, sehingga hasilnya tetap konsisten.
> - **`GET /trips` wajib memakai filter**, jadi dropdown Trip baru aktif setelah ada rute dipilih, dan
>   memakai `filter[date]=<hari ini>`. Satu rute bisa punya ribuan trip (Red Line ±4.100), sehingga
>   infinite scroll memang diperlukan.
> - Saat rute di-unselect, trip milik rute itu ikut dibuang dari filter.

---

## ⚡ Performa

| Teknik                                                    | Dampak                                                                 |
| --------------------------------------------------------- | ---------------------------------------------------------------------- |
| TanStack Query cache + `keepPreviousData` + prefetch      | Pindah halaman tanpa layar kosong, klik "berikutnya" terasa instan     |
| Zustand dengan selector per field / `useShallow`          | Hanya komponen yang memakai field yang berubah yang render ulang       |
| `React.memo` pada kartu, satu timer untuk "x dtk lalu"    | 12–96 kartu tidak punya timer masing-masing                            |
| Skeleton seukuran kartu                                   | Tidak ada layout shift saat data datang                                |
| Popup memakai data dari cache daftar                      | Popup langsung terbuka; rute/trip/halte menyusul                       |
| Lazy load Leaflet & fitur animasi, code-split per halaman | Bundle awal ±122 KB gzip; peta (±45 KB) hanya dimuat saat popup dibuka |
| Sparse fieldsets + `include`                              | Payload kecil, tanpa request N+1                                       |

---

## ❗ Loading & error

| Kondisi                               | Yang ditampilkan                                                           | Aksi                                      |
| ------------------------------------- | -------------------------------------------------------------------------- | ----------------------------------------- |
| Memuat pertama kali                   | Skeleton kartu / dropdown / popup                                          | –                                         |
| Memuat ulang (refresh, ganti halaman) | Kartu lama redup + spinner kecil                                           | –                                         |
| Offline / gagal jaringan              | "Tidak dapat terhubung ke server. Periksa koneksi internet Anda."          | **Coba lagi**                             |
| Offline (data sudah tampil)           | Banner "Anda sedang offline", data terakhir tetap tampil, header "Offline" | **Coba lagi** (toast kalau masih offline) |
| Offline sebelum data pertama          | "Tidak ada koneksi internet" (bukan skeleton terus)                        | **Coba lagi**                             |
| 429 rate limit                        | "Terlalu banyak permintaan. Mencoba lagi dalam N detik…"                   | Retry otomatis                            |
| 4xx                                   | "Permintaan tidak valid. Coba ubah atau reset filter."                     | **Reset filter**                          |
| 404 di popup                          | "Kendaraan tidak ditemukan. Mungkin sudah tidak beroperasi."               | **Tutup**                                 |
| 5xx                                   | "Server sedang bermasalah. Silakan coba beberapa saat lagi."               | **Coba lagi**                             |
| Refresh latar gagal                   | Banner kuning, data terakhir tetap tampil                                  | **Coba lagi**                             |
| Hasil filter kosong                   | "Tidak ada kendaraan" (empty state, bukan error)                           | **Reset filter**                          |
| Peta gagal dimuat                     | "Peta gagal dimuat." di area peta, popup tetap jalan                       | –                                         |
| Error render tak terduga              | Error boundary "Terjadi kesalahan"                                         | **Coba lagi** / **Muat ulang**            |

---

## 📚 Alasan pemilihan library

| Library                                 | Alasan                                                                                                                                                                                                                                                                                                                         |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **React 19 + Vite + TypeScript**        | Wajib React dari soal, TypeScript untuk bonus dan keamanan tipe respons API. Vite: dev server & build cepat; tidak butuh SSR sehingga Next.js tidak diperlukan                                                                                                                                                                 |
| **Tailwind CSS v4**                     | Wajib dari soal. Semua warna lewat token semantik di [`src/css/index.css`](src/css/index.css) (light & dark), tanpa hex tersebar di komponen                                                                                                                                                                                   |
| **TanStack Query**                      | Sebagian besar state aplikasi adalah _server state_. Cache, dedupe, abort, retry, `keepPreviousData`, prefetch, dan `useInfiniteQuery` (pas untuk dropdown infinite scroll) sudah tersedia                                                                                                                                     |
| **Zustand** (bukan Redux)               | UI state-nya kecil (filter, halaman, popup). Zustand ±1 KB, tanpa Provider/boilerplate, dan selector per field membuat re-render minimal. Lag biasanya bukan karena Redux-nya, melainkan menyimpan data API besar di store global atau memakai Context untuk state yang sering berubah; di sini data API ada di TanStack Query |
| **fetch** + wrapper kecil (bukan axios) | Aplikasi hanya melakukan GET; `fetch` native (0 KB) mendukung `AbortSignal` dari TanStack Query                                                                                                                                                                                                                                |
| **Headless UI**                         | `Popover`, `Combobox multiple`, `Dialog` yang aksesibel (keyboard, ARIA, focus trap) tanpa gaya bawaan, jadi tampilan sepenuhnya dari Tailwind                                                                                                                                                                                 |
| **react-leaflet + OpenStreetMap**       | Peta gratis tanpa API key, ringan, penanda kustom lewat `divIcon`. Di-lazy load hanya saat popup dibuka                                                                                                                                                                                                                        |
| **motion**                              | Animasi masuk/keluar popup & state; dimuat lazy (`LazyMotion`) dan menghormati _reduced motion_                                                                                                                                                                                                                                |
| **lucide-react · sonner · Manrope**     | Ikon konsisten, toast ringan, font di-bundle (tanpa request ke Google Fonts)                                                                                                                                                                                                                                                   |
| **react-router-dom**                    | Route lazy + redirect path tak dikenal; siap kalau nanti ada halaman lain                                                                                                                                                                                                                                                      |
| **Vitest · Testing Library · MSW**      | Test sejalan dengan Vite; MSW me-mock API di level jaringan sehingga service & komponen diuji seperti aslinya                                                                                                                                                                                                                  |

### 🎨 Desain UI

Desain dibuat sebelum coding (dashboard desktop, dropdown filter, popup detail, state loading/kosong/error,
dan mobile). Tema **"navy ink on cool marble"**: teks navy `#0B3558` (bukan hitam), latar abu kebiruan,
bayangan kebiruan tanpa gradien, dengan **biru Transjakarta `#164EA1`** sebagai warna aksi utama.
Font Manrope, angka koordinat memakai `tabular-nums`. Warna status: biru (dalam perjalanan),
oranye (berhenti), teal (mendekati halte), selalu disertai teks.

---

## 🧪 Testing

```bash
yarn test
```

**58 test** (Vitest + Testing Library + MSW):

| Bagian    | Isi                                                                                                                                                    |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Util      | Parsing `links` → offset/total, nomor halaman dengan elipsis, rentang data, filter `trip` vs `route`, format waktu/koordinat/arah, URL ↔ state, `cn()` |
| Store     | Reset ke halaman 1, trip ikut terbuang saat rutenya di-unselect, hydrate dari URL                                                                      |
| Service   | Parameter request, pemetaan JSON:API, error 5xx/429 (`x-ratelimit-reset`)/jaringan, total dari `links.last`, detail dengan `include`                   |
| Komponen  | Pagination (rentang, tombol nonaktif, ganti ukuran), MultiSelectInfinite (pilih + Terapkan, pencarian, error, nonaktif)                                |
| Integrasi | Dashboard: render kartu dari API, pindah halaman, empty state + reset, error state, buka popup detail                                                  |

Selain itu dicek manual di browser (desktop 1280–1440 px, mobile 375 px, mode terang & gelap) memakai data API sungguhan.

---

## 🚧 Batasan

| Item                  | Status                                                                                                                                     |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Pencarian di dropdown | ℹ️ Menyaring data yang sudah dimuat (MBTA tidak punya pencarian teks untuk rute/trip). Ada tombol **Muat lebih banyak**                    |
| Daftar trip           | ℹ️ Trip terjadwal hari ini; banyak trip belum/tidak sedang berjalan, sehingga hasil filter trip bisa kosong (ditangani dengan empty state) |
| API key               | ⚠️ Key MBTA ikut ter-bundle di frontend (memang key publik read-only). Untuk produksi sungguhan sebaiknya lewat proxy                      |
| Data real-time        | ℹ️ Memakai polling 15 detik, bukan streaming (MBTA menyediakan SSE, belum dipakai)                                                         |
| Test E2E (Playwright) | ⏳ Belum; E2E dilakukan manual di browser                                                                                                  |

---

## 📁 Struktur repo

```
.
├── docs/
│   ├── brand/                logo (SVG terang/gelap)
│   └── screenshots/          gambar untuk README
├── public/                   favicon, logo header
├── src/
│   ├── app/                  AppRouter (lazy + retry), ErrorBoundary, pages/FleetPage
│   ├── components/           UI generik (atomic design)
│   │   ├── atoms/            Button, Skeleton, Spinner, ThemeToggle
│   │   ├── molecules/        LoadingScreen, Pagination, StatusMessage
│   │   └── organisms/        MultiSelectInfinite
│   ├── layouts/fleet/        FleetDashboard, FleetHeader, FilterBar, RouteFilter, TripFilter,
│   │                         VehicleGrid, VehicleCard, VehicleDetailDialog, VehicleMap (lazy), …
│   ├── hooks/                use-vehicles, use-routes, use-trips, use-fleet-url-sync, use-infinite-sentinel, …
│   ├── services/             api-client, query-client, vehicle/route/trip.service
│   ├── store/                use-fleet-store (Zustand)
│   ├── constants/ types/ utils/
│   ├── css/index.css         token tema (Tailwind v4, light & dark)
│   └── test/                 setup, render helper, MSW server & fixture
├── netlify.toml              redirect SPA
└── .env.example
```
