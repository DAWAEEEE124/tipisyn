# Panduan Pemasangan Website Pendaftaran, Google Spreadsheet, dan Integrasi CSV ke Server Tipsyn

Dokumen ini menjelaskan alur lengkap dari folder `Tipisyn website` hingga data pendaftar tersimpan otomatis di **Google Spreadsheet**, diseleksi (**ACC**), lalu dibaca oleh **Server Tipsyn** dalam format **CSV**.

---

## Ringkasan Alur Data

```text
[Calon Tester]
      │  (1) Login Google + Isi Formulir di Netlify
      ▼
[Website Pendaftaran — Netlify]  (index.html + config.js)
      │  (2) POST JSON -> Google Apps Script Web App
      ▼
[Google Spreadsheet — Sheet "Pendaftar_Beta"]
      │  (3) Admin ubah kolom `status`: pending -> acc
      ▼
[Endpoint CSV Bertoken / File CSV]  (?action=exportCsv&token=...)
      │  (4) Server Tipsyn sinkronisasi berkala (atau baca file lokal)
      ▼
[Dashboard Utama Tipsyn]  -> Cek apakah Gmail user berstatus `acc`
```

---

## Bagian 1 — Siapkan Google Spreadsheet & Apps Script

1. Buka [Google Sheets](https://sheets.google.com) dan buat Spreadsheet baru, misalnya beri nama **`Tipsyn Closed Beta`**.
2. Di menu atas Spreadsheet, klik **Extensions (Ekstensi)** → **Apps Script**.
3. Hapus seluruh isi bawaan di `Code.gs`, lalu salin & tempel seluruh isi file [`apps-script/Code.gs`](apps-script/Code.gs).
4. Di bagian paling atas `Code.gs`, ubah dua pengaturan ini:
   - `CSV_EXPORT_TOKEN`: ganti `'GANTI_DENGAN_TOKEN_RAHASIA_MINIMAL_24_KARAKTER'` dengan kode acak rahasia Anda sendiri (misalnya kombinasi 32 huruf & angka). Simpan token ini untuk dipasang di server Tipsyn nanti.
   - `GOOGLE_CLIENT_ID` *(opsional)*: samakan dengan `GOOGLE_CLIENT_ID` yang dipakai di server Tipsyn (`v2/.env`) agar token login Google ikut diverifikasi ke Google di sisi Apps Script.
5. Klik ikon **Save (Simpan)**.
6. Di toolbar editor Apps Script, pilih fungsi **`setupSheet`** pada dropdown fungsi, lalu klik **Run (Jalankan)**.
   - Saat diminta izin akses (*Authorization required*), klik **Review permissions** → pilih akun Google Anda → **Advanced** → **Go to ... (unsafe)** → **Allow**.
   - Setelah selesai, cek kembali Spreadsheet Anda: dua sheet otomatis terbuat:
     - **`Pendaftar_Beta`**: berisi 17 kolom lengkap termasuk dropdown `status` (`pending` / `acc` / `ditolak`) berwarna otomatis.
     - **`Pengaturan`**: berisi `registration_open` (`TRUE`/`FALSE`), `batch_label`, dan `max_quota` — Anda bisa buka/tutup pendaftaran atau menaikkan kuota langsung dari sel Spreadsheet tanpa perlu ubah kode!
7. Publikasikan sebagai Web App:
   - Klik tombol **Deploy** (kanan atas) → **New deployment**.
   - Klik ikon gerigi di samping *Select type* → pilih **Web app**.
   - **Description**: `Tipsyn Beta API v1`.
   - **Execute as**: **Me** (akun pemilik Spreadsheet).
   - **Who has access**: **Anyone** (agar website di Netlify dapat mengirim formulir).
   - Klik **Deploy**, lalu **salin Web App URL** yang berbentuk:
     `https://script.google.com/macros/s/AKfycbxxxxxxxxxxxxxxxx/exec`

> **Penting saat mengubah `Code.gs` di kemudian hari:**
> Setelah mengedit kode di Apps Script, selalu klik **Deploy → Manage deployments → Edit (ikon pensil) → Version: New version → Deploy** agar perubahan aktif di URL Web App yang sama.

---

## Bagian 2 — Hubungkan `config.js` & Deploy ke Netlify

1. Buka file [`config.js`](config.js) di folder `Tipisyn website`, lalu isi:
   - `SCRIPT_URL`: tempel Web App URL dari langkah 7 di atas.
   - `GOOGLE_CLIENT_ID`: isi dengan Google OAuth Client ID Anda (samakan dengan `v2/.env` di server Tipsyn).
   - `APP_URL`: alamat aplikasi/dashboard utama Tipsyn (akan muncul sebagai tombol *"Buka Aplikasi Tipsyn"* saat user mengecek status dan sudah **ACC**).
   - `SOCIALS`: isi tautan GitHub / Instagram / komunitas Tipsyn Anda.
2. **Deploy ke Netlify** (pilih salah satu):
   - **Cara cepat (Drag & Drop):** Login ke [app.netlify.com](https://app.netlify.com) → **Add new site → Deploy manually** → seret seluruh folder `Tipisyn website` ke kotak unggah.
   - **Cara GitHub (otomatis update saat push):** Buat repositori GitHub khusus untuk website publik/pendaftaran ini (terpisah dari repo kode backend server Tipsyn agar source server tetap privat), push isi folder `Tipisyn website`, lalu hubungkan repo tersebut di Netlify (**Import an existing project**; *Build command* kosongkan, *Publish directory* `.`).
3. **Aktifkan Google Sign-In untuk domain Netlify Anda:**
   - Buka [Google Cloud Console → APIs & Services → Credentials](https://console.cloud.google.com/apis/credentials).
   - Klik OAuth 2.0 Client ID yang Anda pakai di `GOOGLE_CLIENT_ID`.
   - Pada bagian **Authorized JavaScript origins**, tambahkan domain Netlify Anda, misalnya:
     `https://daftar-tipsyn.netlify.app` (tanpa garis miring di akhir).
   - Klik **Save** (tunggu 1–5 menit agar propagasi Google aktif).
4. Uji coba:
   - Buka website Netlify Anda → coba login Google → isi formulir → klik **Kirim Pendaftaran Closed Beta**.
   - Pastikan baris baru muncul otomatis di sheet `Pendaftar_Beta` dengan status `pending`.
   - Klik tombol **Cek Status ACC** dan masukkan email tadi — status harus tampil **Menunggu Peninjauan**.

---

## Bagian 3 — Cara Menyeleksi & ACC Tester di Spreadsheet

1. Buka sheet **`Pendaftar_Beta`** di Google Spreadsheet.
2. Tinjau jawaban pendaftar (sumber informasi, alasan mencoba, dan komitmen kritik/survei).
3. Pada kolom **`status` (kolom P)**:
   - Ubah dari `pending` ke **`acc`** untuk meloloskan tester (sel otomatis berubah hijau).
   - Atau ubah ke **`ditolak`** jika belum sesuai gelombang ini (sel berubah merah).
4. *(Opsional)* Isi kolom **`catatan_admin` (kolom Q)**, misalnya *"Selamat bergabung di Gelombang 1, silakan login dengan Gmail ini"*. Pesan ini ikut muncul ketika pendaftar memakai tombol **Cek Status ACC**.

---

## Bagian 4 — Cara Menghubungkan Spreadsheet / CSV ke Server Tipsyn

Ada **3 opsi** untuk menghubungkan daftar ACC dari Google Spreadsheet ke server Tipsyn (disusun dari yang paling aman dan otomatis):

### Opsi A (Direkomendasikan — Paling Aman & Otomatis): Endpoint CSV Bertoken
Spreadsheet Anda **tetap privat** (tidak perlu *Publish to web* ke publik), karena Apps Script menyediakan endpoint CSV yang hanya bisa diakses dengan token rahasia:

```text
https://script.google.com/macros/s/AKfycbxxxxxxxxxxxxxxxx/exec?action=exportCsv&token=TOKEN_RAHASIA_ANDA
```

- Untuk mengambil **hanya** email yang sudah `acc`, tambahkan `&only_acc=1`.
- Untuk mengambil semua status (agar server Tipsyn bisa membedakan pesan *"menunggu ACC"* vs *"belum mendaftar"*), biarkan tanpa `&only_acc=1`.
- Uji di terminal/browser (cukup di komputer Anda, jangan dibagikan): URL tersebut langsung mengembalikan teks CSV rapi:
  ```csv
  email,nama,status,reg_id,batch,sumber,perangkat,komitmen,timestamp,catatan_admin
  user@gmail.com,Budi,acc,BETA-20261127-A4K9,Gelombang 1,GitHub / Blog,Browser HP,Aktif...,2026-11-27 10:15:00,
  ```
- Nanti di server Tipsyn (berkas **`Program/4.0/config/env/.env`** — folder khusus agar tidak tertimpa saat update `v2/`), cukup isi:
  ```env
  TIPSYN_CLOSED_BETA=1
  TIPSYN_BETA_CSV_URL=https://script.google.com/macros/s/AKfycb.../exec?action=exportCsv&token=TOKEN_RAHASIA_ANDA
  TIPSYN_BETA_CSV_CACHE_SEC=120
  TIPSYN_BETA_CSV_FILE=config/beta/beta_whitelist.csv
  TIPSYN_BETA_REGISTER_URL=https://domain-netlify-anda.netlify.app/daftar.html
  ```
  Server otomatis mengunduh CSV tersebut setiap 2 menit, menyimpannya sebagai cadangan lokal di `config/beta/beta_whitelist.csv`, dan mengecek status `acc` saat user login Google di Web Dashboard maupun Aplikasi Android Native. Anda juga dapat memantau daftar pendaftar, menyinkronkan CSV secara manual, menyalakan/mematikan mode Closed Beta, serta mengatur **Pop-up Survei** langsung dari **Panel Admin (`/v2/admin/#beta`)**.

### Opsi B: Google Sheets "Publish to web" (CSV Langsung)
Jika Anda tidak ingin memakai endpoint `?action=exportCsv`:
1. Di Google Sheets, klik **File → Share → Publish to web**.
2. Pilih sheet **`Pendaftar_Beta`** dan format **Comma-separated values (.csv)**.
3. Salin tautan CSV yang diberikan, lalu pasang di `TIPSYN_BETA_CSV_URL` di `v2/.env`.
> *Catatan privasi:* Tautan *Publish to web* dapat diakses siapa saja yang mengetahui URL-nya (termasuk semua kolom jawaban formulir). Untuk menjaga privasi email & jawaban pendaftar, **Opsi A jauh lebih disarankan**.

### Opsi C: Unduh Manual CSV ke Folder Server (Offline / Tanpa Sync)
1. Di Google Sheets, klik **File → Download → Comma Separated Values (.csv)**.
2. Simpan file tersebut di server Tipsyn sebagai `config/beta_whitelist.csv` (server membaca ulang otomatis saat timestamp file berubah).

---

## Struktur Folder `Tipisyn website`

```text
Tipisyn website/
├── index.html                          # Beranda publik / blog / galeri App Android & Web Dashboard
├── daftar.html                         # Formulir pendaftaran Closed Beta (Material You + Google Sign-In)
├── config.js                           # Pengaturan URL Apps Script, Google Client ID, sosial media & kredit
├── netlify.toml                        # Redirect (/daftar), header keamanan & konfigurasi publish Netlify
├── README.md                           # Halaman depan repositori GitHub publik
├── assets/                             # Logo resmi Tipsyn & showcase WebP (App + Web)
├── apps-script/
│   └── Code.gs                         # Kode Google Apps Script untuk dipasang di Google Spreadsheet
└── PANDUAN_SPREADSHEET_DAN_SERVER.md   # Panduan pemasangan ini
```
