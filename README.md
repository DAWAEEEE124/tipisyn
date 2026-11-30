<p align="center">
  <img src="docs/assets/tipsyn-banner.png" alt="Tipsyn - Aplikasi Integrasi Intermoda Jakarta" width="100%">
</p>

<h1 align="center">Tipsyn</h1>

<p align="center">
  Aplikasi integrasi transportasi umum Jabodetabek untuk Android dan Web, dilengkapi pelacakan armada realtime, Tracker OBU komunitas, simulasi PIDS In-Bus, Shuttle Dashboard, dan Mode Offline untuk terowongan.
</p>

<p align="center">
  <a href="https://tipisyn.netlify.app">Website Pengenalan &amp; Closed Beta</a> ·
  <a href="#tangkapan-layar">Tangkapan Layar</a> ·
  <a href="#fitur-utama">Fitur Utama</a> ·
  <a href="#menjalankan-secara-lokal">Menjalankan Lokal</a> ·
  <a href="#sumber-data-dan-atribusi">Sumber Data</a>
</p>

---

## Ringkasan proyek

Tipsyn menyatukan jaringan Transjakarta, KRL Commuter Line, MRT Jakarta, LRT Jakarta, LRT Jabodebek, dan rute shuttle komunitas dalam satu peta navigasi. Aplikasi Android-nya memakai antarmuka native Kotlin + Jetpack Compose, mesin peta vektor MapLibre, serta mesin rute multi-moda berbasis Rust agar pencarian rute dan pencocokan jalur berjalan langsung di perangkat.

Pengguna dapat memilih dua profil tampilan sejak awal dan mengubahnya kapan saja di Pengaturan:

- **Mode Basic (Komuter)**: menampilkan menu Perjalanan, Jelajah, Shuttle terdekat, navigasi 3D otomatis, Lacak Bus di peta tanpa simulasi, notifikasi halte, serta pengumuman suara latar.
- **Mode Advanced (Lengkap)**: menambahkan layar PIDS In-Bus multi-rasio (9:16, 16:9, 21:9), Mini PIDS (Picture-in-Picture), PIDS Halte, Live Wallpaper, Simulasi 3D OBU dengan 11 model karoseri bus, Tracker OBU mandiri, dan Shuttle Dashboard.

## Fitur utama

### Pemetaan intermoda dan perjalanan multi-titik
Menghitung rute gabungan Transjakarta, Mikrotrans, KRL, MRT, dan LRT memakai data GTFS serta jadwal resmi kereta. Pengguna dapat menyusun perjalanan dengan lebih dari dua titik singgah (seret untuk mengatur urutan), melihat jalur rel OSM asli termasuk LRT Jabodebek Cibubur dan Bekasi Line, lalu memfokuskan peta hanya pada koridor yang dipilih.

### Navigasi 3D otomatis dan Tracking GPS Mandiri
Saat mulai perjalanan dan tiba di halte atau stasiun penaikan, kamera peta otomatis miring ke mode 3D mengikuti arah gerak kendaraan dan kembali ke 2D ketika memasuki titik transit. Tersedia opsi **Tracking Otomatis (GPS Mandiri)** yang beralih ke sensor GPS ponsel begitu bus atau kereta tiba, beserta tombol manual **Sudah naik Bus / Kereta** jika pengguna ingin mengonfirmasi sendiri.

### Mode Offline inti dan estimasi terowongan
Data GTFS, jadwal KRL/MRT/LRT, geometri rel OSM, serta checkpoint posisi terakhir tersimpan otomatis di penyimpanan internal perangkat (sekitar 3,7 MB). Sistem memakai tiga lapis cadangan saat koneksi berubah:

1. **Online**: memakai data posisi armada live dan menyinkronkan pembaruan GTFS harian.
2. **Tanpa internet di ruang terbuka**: beralih ke chip GPS satelit ponsel (`GPS_PROVIDER`) yang berjalan tanpa kuota untuk melacak posisi di atas polilin GTFS dan rel lokal.
3. **Di terowongan atau stasiun bawah tanah**: mengunci posisi terakhir lalu melanjutkan panduan memakai jadwal resmi kereta lokal (MRT/KRL/LRT) atau estimasi laju jalur GTFS (bus), sementara PIDS 9:16 dan suara halte tetap berjalan lokal melalui cache audio dan Android TTS offline.

### Tracker OBU dan jaringan komunitas
Memungkinkan ponsel berfungsi sebagai unit pelacak GPS latar belakang untuk bus maupun armada shuttle, mirip konsep pelacakan kereta komunitas di 168Railway. Data lokasi dibagikan ke sesama penumpang, pengguna lain, dan lobi komunitas dengan pemeriksa kewajaran rute otomatis.

### Simulasi PIDS In-Bus dan OBU 3D
Mengubah ponsel, tablet, atau layar monitor menjadi papan informasi penumpang (PIDS) lengkap dengan pengumuman suara halte/stasiun (Ibu Yuhyi atau TTS), daftar halte berjalan, serta panel OBU 3D dengan 11 karoseri bus Transjakarta di atas jalan dan bangunan OpenStreetMap. Saat navigasi Perjalanan aktif, kendali posisi halte dan tombol pengumuman otomatis terhubung ke sesi perjalanan tersebut.

### Shuttle Dashboard dan pilihan tema
Shuttle Dashboard memisahkan kolom **Operator Resmi** dan **Fanmade** lengkap dengan editor jalur, titik henti, dan jadwal keberangkatan (*headway*). Untuk tampilan antarmuka, pengguna bisa memilih gaya **Flat Expressive** (Neo-Brutalist + Material 3 Expressive yang ringan dan kontras tinggi) atau **Liquid Glass** (permukaan kaca halus dengan bilah mengambang).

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
| <img src="docs/assets/showcase/web_1_dashboard.webp" alt="Web Dashboard Tipsyn" width="420"> | <img src="docs/assets/showcase/web_3_obu3d.webp" alt="Simulasi 3D OBU Tipsyn" width="420"> |

| Layar PIDS 16:9 / 21:9 / Portrait | Jelajah Koridor &amp; Shuttle Dashboard |
| :---: | :---: |
| <img src="docs/assets/showcase/web_2_pids.webp" alt="Layar PIDS Multi-Rasio" width="420"> | <img src="docs/assets/showcase/web_4_shuttle.webp" alt="Jelajah Koridor dan Shuttle Dashboard" width="420"> |

---

## Struktur direktori utama

```text
.
├── server.py                # Server HTTP/SSE utama, API v2, Tracker, dan PIDS room
├── v2/
│   ├── index.html           # Web Dashboard v2 (Flat Expressive & Liquid Glass)
│   ├── sw.js                # Service Worker untuk cache shell, GTFS, dan jadwal kereta offline
│   ├── auth.py              # Autentikasi Google OAuth, CSRF, dan token bertanda tangan PIDS
│   ├── beta_gate.py         # Gerbang Closed Beta server-side dan manajemen peserta
│   ├── build_rail_tracks.py # Pembangun geometri rel nyata OSM (KRL, MRT, LRT Jakarta/Jabodebek)
│   ├── css/                 # Gaya Flat, Liquid Glass, Onboarding 3D, dan Studio Peta
│   ├── js/                  # Mesin rute, UI dashboard, OBU 3D, dan pemutar PIDS
│   └── data/                # Jadwal kereta, pintu halte, dan geometri rel OSM
├── android-native/
│   ├── app/                 # Aplikasi Android native (Jetpack Compose, MapLibre, LiveService)
│   └── rust-core/           # Pustaka Rust JNI (Dijkstra multi-moda, fusi live, GTFS index)
└── docs/assets/             # Banner repositori dan tangkapan layar dokumentasi
```

## Menjalankan secara lokal

### 1. Server dan Web Dashboard (Python 3.10+)

Salin berkas contoh konfigurasi terlebih dahulu, lalu jalankan server:

```bash
cp v2/.env.example v2/.env
python server.py
```

Buka `http://localhost:8082/v2/` di browser. Untuk memperbarui geometri rel kereta dari OpenStreetMap:

```bash
python v2/build_rail_tracks.py
```

### 2. Merakit aplikasi Android (`android-native`)

Pastikan JDK 21 dan Android SDK sudah terpasang, lalu jalankan Gradle dari folder `android-native`:

```bash
cd android-native
./gradlew :app:assembleCloudRelease
```

Berkas APK hasil rakitan tersedia di `android-native/app/build/outputs/apk/cloud/release/`.

---

## Sumber data dan atribusi

Kode sumber di repositori ini adalah karya independen komunitas dan **bukan aplikasi resmi** PT Transportasi Jakarta, PT KAI Commuter, MRT Jakarta, LRT Jakarta, maupun LRT Jabodebek. Data peta dan transportasi tetap tunduk pada lisensi masing-masing penyedia:

- **OpenStreetMap**: geometri jaringan rel, jalan, dan bangunan ([ODbL](https://opendatacommons.org/licenses/odbl/)).
- **PPID Transjakarta (GTFS)**: daftar rute, halte, dan lintasan resmi Transjakarta.
- **Open-KRL**: referensi jadwal dan stasiun KRL Commuter Line ([CC-BY 4.0](https://creativecommons.org/licenses/by/4.0/)).
- **168Railway**: sumber telemetri posisi kendaraan realtime untuk tampilan pelacakan live.
- **CARTO / Leaflet / MapLibre**: penyedia peta dasar vektor dan raster.

Dibuat oleh **Indeed** (2025-2026).
