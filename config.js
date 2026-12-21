/* ==========================================================================
   Konfigurasi Website Pendaftaran Closed Beta Tipsyn
   Cukup ubah nilai di bawah ini sebelum deploy ke Netlify / GitHub Pages.
   ========================================================================== */
window.TIPSYN_BETA_CONFIG = {
  // 1. URL Web App Google Apps Script (hasil Deploy dari apps-script/Code.gs)
  //    Contoh: "https://script.google.com/macros/s/AKfycb.../exec"
  SCRIPT_URL: "https://script.google.com/macros/s/AKfycbw1_zEJBl8gZvhwccqesz5vcPLaRv5hUPlsw5VoTfjQ879qLFNg1k4Fqw63A1QvXcAO/exec",

  // 2. Google OAuth Client ID (samakan dengan GOOGLE_CLIENT_ID di v2/.env server Tipsyn)
  //    Jika masih kosong / placeholder, pendaftar tetap bisa mengisi email Google secara manual.
  GOOGLE_CLIENT_ID: "816749782215-g9hv5f8tsoi2tk9156680f0h4panl580.apps.googleusercontent.com",

  // 3. Alamat server / aplikasi utama Tipsyn (ditampilkan setelah status ACC)
  APP_URL: "https://tipisyn.ddns.net",

  // 3b. Tautan unduh langsung APK Android (tampil otomatis di status ACC untuk pengguna Android)
  //     Bisa pakai Google Drive (https://drive.google.com/file/d/FILE_ID/view atau uc?export=download&id=FILE_ID),
  //     Cloudflare R2 (disarankan, tanpa peringatan virus scan), atau GitHub Releases (.apk).
  APK_DOWNLOAD_URL: "",
  APK_VERSION_LABEL: "Tipsyn Android v5.0.0-beta",
  GITHUB_REPO: "DAWAEEEE124/tipisyn",

  // 4. Mode backup Netlify Forms (true = kirim salinan ke Netlify Forms jika host di Netlify)
  ENABLE_NETLIFY_BACKUP: true,

  // 5. Informasi program & kuota (otomatis ditimpa bila Apps Script ?action=getConfig aktif)
  BATCH_LABEL: "Gelombang 1",
  QUOTA_DEFAULT: 100,

  // 6. Tautan media sosial & komunitas (kosongkan url jika tidak ingin ditampilkan)
  SOCIALS: [
    { label: "GitHub", handle: "Tipisyn Project", url: "https://github.com/DAWAEEEE124/tipisyn" },
    { label: "Instagram", handle: "@timtamtom70", url: "https://instagram.com/@timtamtom70" }
  ],

  // 7. Kredit sumber tracking & data (selalu ditampilkan di Info & dialog Kredit)
  CREDITS: [
    "Data jadwal & jaringan transportasi umum (168Railway, GTFS Transjakarta, LRT Jakarta, LRT Jabodebek, MRT Jakarta, github.com/open-krl, & KRL Commuter Line)",
    "Peta dasar & geometri bangunan 3D oleh kontributor OpenStreetMap & CARTO",
    "Tipsyn adalah proyek independen komunitas untuk riset & navigasi transportasi, bukan aplikasi resmi PT Transportasi Jakarta"
  ]
};
