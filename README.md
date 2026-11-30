<p align="center">
  <img src="docs/assets/Tipisyn-banner.png" alt="Tipisyn - Aplikasi Integrasi Intermoda Jakarta" width="100%">
</p>

<h1 align="center">Tipisyn</h1>

<p align="center">
  <strong>Status: Closed Beta (Uji Coba Terbatas) · Rilis Publik v1.0 Coming Soon</strong>
</p>

<p align="center">
  Aplikasi integrasi transportasi umum Jabodetabek untuk Android dan Web, dilengkapi pelacakan armada realtime, Tracker OBU komunitas, simulasi PIDS In-Bus, Shuttle Dashboard, serta Mode Offline untuk terowongan.
</p>

<p align="center">
  <a href="https://tipisyn.netlify.app">Website Pengenalan &amp; Demo Rute</a> ·
  <a href="https://tipisyn.netlify.app/daftar">Daftar Closed Beta</a> ·
  <a href="#tangkapan-layar">Tangkapan Layar</a> ·
  <a href="#fitur-utama">Fitur Utama</a> ·
  <a href="#menuju-rilis-publik-v10">Roadmap v1.0</a>
</p>

---

> **Catatan Tahap Closed Beta (Coming Soon)**
>
> Tipisyn saat ini masih berada dalam tahap uji coba terbatas (**Closed Beta**) sambil menyelesaikan penyempurnaan fitur, akurasi pelacakan, dan stabilitas mode offline bersama para penguji awal. Rilis publik dan pembukaan repositori penuh untuk versi `v1.0` akan hadir segera setelah tahap evaluasi ini rampung.
>
> Ingin ikut mencoba aplikasi Android dan Web Dashboard lebih awal? Silakan ajukan pendaftaran melalui [halaman Closed Beta Tipisyn](https://tipisyn.netlify.app/daftar) memakai akun Google Anda.

---

## Ringkasan proyek

Tipisyn **(atau Tipsyn)** merupakan aplikasi yang menyatukan jaringan transportasi intermoda dalam satu peta navigasi. Aplikasi ini tersedia dalam versi web berbasis HTML, JavaScript, dan Python, serta versi Android yang dibangun secara native memakai Kotlin, Jetpack Compose, peta vektor MapLibre, dan mesin rute multi-moda berbasis Rust agar pencarian rute berjalan cepat langsung di perangkat.

Pengguna bisa memilih dua profil antarmuka sejak awal dan menggantinya kapan saja lewat Pengaturan:

- **Mode Basic (Komuter)**: berfokus pada Perjalanan multi-titik, Jelajah koridor, Shuttle terdekat, navigasi 3D otomatis, Lacak Bus di peta tanpa simulasi, notifikasi halte, dan pengumuman suara latar.
- **Mode Advanced (Lengkap)**: menambahkan layar PIDS In-Bus multi-rasio (9:16, 16:9, 21:9), Mini PIDS (Picture-in-Picture), PIDS Halte, Live Wallpaper, Simulasi 3D OBU dengan 11 model karoseri bus, Tracker OBU mandiri, dan Shuttle Dashboard.

## Fitur utama

### Pemetaan intermoda dan perjalanan multi-titik
Menghitung rute gabungan Transjakarta, Mikrotrans, KRL, MRT, dan LRT memakai data GTFS serta jadwal resmi kereta. Pengguna dapat menyusun perjalanan lebih dari dua titik singgah (seret untuk mengatur urutan), mengikuti geometri rel OSM asli termasuk LRT Jabodebek Cibubur dan Bekasi Line, lalu memfokuskan peta hanya ke jalur yang dipilih.

### Navigasi 3D otomatis dan Tracking GPS Mandiri
Ketika pengguna memulai perjalanan dan tiba di halte atau stasiun penaikan, peta otomatis miring ke tampilan 3D mengikuti arah gerak kendaraan dan kembali ke 2D saat memasuki titik transit. Tersedia opsi **Tracking Otomatis (GPS Mandiri)** yang beralih ke sensor GPS ponsel begitu bus atau kereta tiba, ditambah tombol manual **Sudah naik Bus / Kereta** bila ingin konfirmasi sendiri.

### Mode Offline inti dan estimasi terowongan
Data GTFS, jadwal KRL/MRT/LRT, geometri rel OSM, serta checkpoint posisi terakhir tersimpan otomatis di perangkat (sekitar 3,7 MB). Sistem memakai tiga lapis cadangan saat sinyal berubah:

1. **Online**: memakai data posisi armada live dan menyinkronkan pembaruan GTFS harian.
2. **Tanpa internet di ruang terbuka**: memakai chip GPS satelit ponsel (`GPS_PROVIDER`) yang berjalan tanpa kuota untuk melacak posisi di atas polilin GTFS dan rel lokal.
3. **Di terowongan atau stasiun bawah tanah**: mengunci posisi terakhir lalu melanjutkan panduan memakai jadwal resmi kereta lokal (MRT/KRL/LRT) atau estimasi jalur GTFS (bus), sementara PIDS 9:16 dan suara halte tetap berjalan lokal melalui cache audio dan Android TTS offline.

### Tracker OBU dan jaringan komunitas
Menjadikan ponsel sebagai unit pelacak GPS latar belakang untuk bus maupun armada shuttle, terinspirasi dari pelacakan kereta komunitas seperti 168Railway. Data lokasi dibagikan ke sesama penumpang, pengguna lain, dan lobi komunitas dengan pemeriksa kewajaran rute otomatis.

### Simulasi PIDS In-Bus dan OBU 3D
Mengubah ponsel, tablet, atau monitor menjadi papan informasi penumpang (PIDS) lengkap dengan pengumuman suara halte/stasiun (Ibu Yuhyi atau TTS), daftar halte berjalan, serta panel OBU 3D dengan 11 karoseri bus di atas jalan dan bangunan OpenStreetMap. Saat navigasi Perjalanan aktif, kendali posisi halte dan tombol pengumuman otomatis tersambung ke sesi perjalanan tersebut.

### Shuttle Dashboard dan pilihan tema
Shuttle Dashboard memisahkan kolom **Operator Resmi** dan **Fanmade** lengkap dengan editor jalur, titik henti, dan jadwal keberangkatan (*headway*). Untuk tampilan antarmuka, tersedia gaya **Flat Expressive** (Neo-Brutalist + Material 3 Expressive yang ringan dan kontras tinggi) maupun **Liquid Glass** (permukaan kaca halus dengan bilah mengambang).

---

## Tangkapan layar

### Aplikasi Android (Native Kotlin + Compose + Rust)

| Peta Armada Realtime | Perencana Multi-Moda | Panduan Navigasi Aktif |
| :---: | :---: | :---: |
| <img src="docs/assets/showcase/app_1_map.webp" alt="Peta Armada Realtime Android" width="240"> | <img src="docs/assets/showcase/app_2_nav.webp" alt="Perencana Perjalanan Android" width="240"> | <img src="docs/assets/showcase/app_6_live_nav.webp" alt="Panduan Perjalanan Android" width="240"> |

| Detail Armada &amp; Sasis | Layar PIDS In-Bus 9:16 | Tracker OBU Mandiri |
| :---: | :---: | :---: |
| <img src="docs/assets/showcase/app_3_detail.webp" alt="Detail Armada Android" width="240"> | <img src="docs/assets/showcase/app_4_pids.webp" alt="Layar PIDS 9:16 Android" width="240"> | <img src="docs/assets/showcase/app_5_obu.webp" alt="Tracker OBU Android" width="240"> |

### Web Dashboard, PIDS Multi-Rasio, dan Simulasi 3D

| Web Dashboard &amp; Perencana | Simulasi 3D &amp; 11 Karoseri Bus |
| :---: | :---: |
| <img src="docs/assets/showcase/web_1_dashboard.webp" alt="Web Dashboard Tipisyn" width="420"> | <img src="docs/assets/showcase/web_3_obu3d.webp" alt="Simulasi 3D OBU Tipisyn" width="420"> |

| Layar PIDS 16:9 / 21:9 / Portrait | Jelajah Koridor &amp; Shuttle Dashboard |
| :---: | :---: |
| <img src="docs/assets/showcase/web_2_pids.webp" alt="Layar PIDS Multi-Rasio" width="420"> | <img src="docs/assets/showcase/web_4_shuttle.webp" alt="Jelajah Koridor dan Shuttle Dashboard" width="420"> |

---

## Cara ikut Closed Beta

1. Buka [tipisyn.netlify.app/daftar](https://tipisyn.netlify.app/daftar) lalu daftarkan email Google Anda (tersedia juga demo rute statis GTFS dan jadwal kereta di halaman depan tanpa perlu login).
2. Setelah akun disetujui (**ACC**), buka [halaman cek status](https://tipisyn.netlify.app/daftar?cek=1) untuk membuka tautan Web Dashboard realtime dan unduhan langsung APK Android terbaru.
3. Kritik, laporan bug di lapangan, dan masukan fitur dapat disampaikan langsung melalui survei Closed Beta di dalam aplikasi atau lewat Issues repositori ini.

## Menuju rilis publik v1.0

Beberapa hal yang sedang dirapikan selama tahap Closed Beta sebelum kode sumber dan aplikasi dibuka penuh untuk publik:

- Pengujian lapangan Mode Offline Inti dan estimasi terowongan (MRT bawah tanah serta underpass Transjakarta).
- Penyempurnaan kalibrasi Tracking Otomatis (GPS Mandiri) dan akurasi suara announcer lintas kereta.
- Pemisahan dokumentasi pemasangan mandiri (*self-host*) dan pembersihan kode untuk rilis publik `v1.0.0`.

---

## Sumber data dan atribusi

Tipisyn adalah proyek independen komunitas dan **bukan aplikasi resmi** PT Transportasi Jakarta, PT KAI Commuter, MRT Jakarta, LRT Jakarta, maupun LRT Jabodebek. Data peta dan transportasi tetap tunduk pada lisensi masing-masing penyedia:

- **OpenStreetMap**: geometri jaringan rel, jalan, dan bangunan ([ODbL](https://opendatacommons.org/licenses/odbl/)).
- **PPID Transjakarta (GTFS)**: daftar rute, halte, dan lintasan resmi Transjakarta ([CC-BY 4.0](https://creativecommons.org/licenses/by/4.0/)).
- **Open-KRL**: referensi jadwal dan stasiun KRL Commuter Line ([CC-BY 4.0](https://creativecommons.org/licenses/by/4.0/)).
- ([**168Railway**](https://168railway.com/)): sumber telemetri posisi kendaraan realtime untuk tampilan pelacakan live.
- **CARTO / Leaflet / MapLibre**: penyedia peta dasar vektor dan raster.

Dibuat oleh **Indeed** (2025-2026).
