# Tipsyn — Website Publik & Pendaftaran Closed Beta

Situs statis resmi untuk memperkenalkan **Tipsyn** (pelacakan transportasi umum Jakarta, layar PIDS, navigasi multi-moda, dan simulasi 3D OBU) sekaligus menerima pendaftaran tester **Closed Beta** yang terhubung langsung ke **Google Spreadsheet** dan disinkronkan dalam format **CSV** ke server utama Tipsyn.

## Struktur Halaman

- `index.html` — Halaman perkenalan publik (Landing, Galeri Aplikasi Android & Web Dashboard, Fitur Utama, Changelog, dan Kredit Sumber Tracking).
- `daftar.html` — Formulir Pendaftaran Closed Beta (Google Sign-In + formulir 4 tahap + dialog **Cek Status ACC**).
- `config.js` — Pengaturan tunggal (`SCRIPT_URL`, `GOOGLE_CLIENT_ID`, `APP_URL`, sosial media, & kredit).
- `apps-script/Code.gs` — Skrip Google Apps Script untuk dipasang di Google Spreadsheet.
- `PANDUAN_SPREADSHEET_DAN_SERVER.md` — Panduan lengkap pemasangan Spreadsheet, Netlify, GitHub, dan integrasi CSV ke server `Program/4.0`.

## Cara Deploy (GitHub + Netlify / GitHub Pages)

1. Buat repositori GitHub publik baru khusus folder ini (terpisah dari repositori kode backend server Tipsyn agar `.env` & source server tetap privat).
2. Sesuaikan nilai di `config.js` (`SCRIPT_URL`, `GOOGLE_CLIENT_ID`, `APP_URL`).
3. Hubungkan repositori ke **Netlify** (*Build command*: kosong, *Publish directory*: `.`) atau aktifkan **GitHub Pages** pada branch `main` folder `/ (root)`.

> **Catatan keamanan:** Jangan pernah menyimpan `CSV_EXPORT_TOKEN` atau berkas `.env` server di dalam repositori publik ini. Token hanya disimpan di editor Google Apps Script dan di berkas `Program/4.0/config/env/.env` pada server Anda.

## Kredit Sumber Data

- Pelacakan posisi & jadwal jaringan: **168Railway**, GTFS Transjakarta, LRT Jakarta, LRT Jabodebek, MRT Jakarta, `github.com/open-krl`, & KRL Commuter Line.
- Peta dasar & geometri bangunan 3D: kontributor **OpenStreetMap** & **CARTO**.
- Tipsyn adalah proyek independen komunitas — bukan aplikasi resmi PT Transportasi Jakarta.
