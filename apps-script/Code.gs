/**
 * ============================================================================
 * Tipsyn Closed Beta — Google Apps Script Backend (Spreadsheet <-> Website <-> Server CSV)
 * ============================================================================
 * Cara pasang singkat:
 * 1. Buat Google Spreadsheet baru -> menu Extensions > Apps Script.
 * 2. Hapus kode bawaan, tempel seluruh isi file ini, lalu Simpan.
 * 3. Ganti CSV_EXPORT_TOKEN di bawah dengan string acak rahasia Anda sendiri.
 * 4. Pilih fungsi `setupSheet` di toolbar lalu klik Run (izinkan akses sekali).
 * 5. Klik Deploy > New deployment > Web app:
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 6. Salin Web App URL (https://script.google.com/macros/s/.../exec) ke `config.js`.
 * ============================================================================
 */

const CONFIG = {
  SHEET_NAME: 'Pendaftar_Beta',
  SETTINGS_SHEET: 'Pengaturan',
  TIMEZONE: 'Asia/Jakarta',

  // Opsional: isi dengan Google OAuth Client ID Anda agar verifikasi id_token mengecek audience (aud).
  // Boleh dikosongkan jika hanya ingin mencocokkan email token Google.
  GOOGLE_CLIENT_ID: '',

  // WAJIB DIGANTI sebelum memakai endpoint ?action=exportCsv&token=... di server Tipsyn.
  // Contoh generator token: buat string acak 32 karakter huruf & angka.
  CSV_EXPORT_TOKEN: 'GANTI_DENGAN_TOKEN_RAHASIA_MINIMAL_24_KARAKTER',

  DEFAULT_OPEN: true,
  DEFAULT_BATCH: 'Gelombang 1',
  DEFAULT_QUOTA: 100
};

const HEADERS = [
  'timestamp',
  'reg_id',
  'email',
  'nama',
  'google_verified',
  'kontak',
  'sumber',
  'sumber_detail',
  'perangkat',
  'moda',
  'alasan',
  'fitur_minat',
  'komitmen',
  'catatan_awal',
  'batch',
  'status',
  'catatan_admin'
];

const COL = {
  TIMESTAMP: 1,
  REG_ID: 2,
  EMAIL: 3,
  NAMA: 4,
  GOOGLE_VERIFIED: 5,
  KONTAK: 6,
  SUMBER: 7,
  SUMBER_DETAIL: 8,
  PERANGKAT: 9,
  MODA: 10,
  ALASAN: 11,
  FITUR_MINAT: 12,
  KOMITMEN: 13,
  CATATAN_AWAL: 14,
  BATCH: 15,
  STATUS: 16,
  CATATAN_ADMIN: 17
};

/**
 * Menambahkan menu praktis di toolbar Google Sheets saat dibuka.
 */
function onOpen() {
  try {
    SpreadsheetApp.getUi()
      .createMenu('Tipsyn Beta')
      .addItem('Inisialisasi / Rapikan Sheet', 'setupSheet')
      .addToUi();
  } catch (e) {
    // Abaikan jika dijalankan di luar konteks UI Spreadsheet
  }
}

/**
 * Jalankan fungsi ini sekali dari editor Apps Script untuk membuat struktur sheet,
 * dropdown status (pending / acc / ditolak), dan pewarnaan otomatis.
 */
function setupSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const dataSheet = ensureDataSheet_(ss);
  ensureSettingsSheet_(ss);
  return {
    result: 'success',
    sheet: dataSheet.getName(),
    rows: Math.max(0, dataSheet.getLastRow() - 1)
  };
}

/**
 * Menangani GET request:
 * - ?action=getConfig                 -> status buka/tutup & sisa kuota
 * - ?action=checkStatus&email=...     -> cek status ACC satu email (aman, tidak membocorkan baris lain)
 * - ?action=exportCsv&token=...       -> ekspor CSV bertoken untuk dibaca otomatis oleh server Tipsyn
 */
function doGet(e) {
  try {
    const params = (e && e.parameter) ? e.parameter : {};
    const action = String(params.action || 'getConfig').trim();
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ensureDataSheet_(ss);
    const settings = getSettings_(ss);

    if (action === 'getConfig') {
      const counts = countRegistrations_(sheet);
      const remaining = Math.max(0, settings.quota - counts.active);
      return jsonResponse_({
        result: 'success',
        open: settings.open && remaining > 0,
        batch: settings.batch,
        quota: settings.quota,
        total: counts.total,
        active: counts.active,
        approved: counts.approved,
        remaining: remaining
      });
    }

    if (action === 'checkStatus') {
      const email = normalizeEmail_(params.email);
      if (!isValidEmail_(email)) {
        return jsonResponse_({
          result: 'error',
          message: 'Format email tidak valid.'
        });
      }

      const found = findByEmail_(sheet, email);
      if (!found) {
        return jsonResponse_({
          result: 'success',
          found: false
        });
      }

      return jsonResponse_({
        result: 'success',
        found: true,
        reg_id: found.reg_id,
        status: found.status,
        catatan_admin: found.catatan_admin,
        timestamp: found.timestamp,
        batch: found.batch
      });
    }

    if (action === 'exportCsv') {
      const token = String(params.token || '').trim();
      if (!CONFIG.CSV_EXPORT_TOKEN || CONFIG.CSV_EXPORT_TOKEN.indexOf('GANTI_') === 0) {
        return jsonResponse_({
          result: 'error',
          message: 'CSV_EXPORT_TOKEN di Apps Script belum diganti dari nilai bawaan.'
        });
      }
      if (token !== CONFIG.CSV_EXPORT_TOKEN) {
        return jsonResponse_({
          result: 'error',
          message: 'Token ekspor CSV tidak valid.'
        });
      }

      const onlyAcc = String(params.only_acc || '').trim() === '1';
      const csvText = buildWhitelistCsv_(sheet, onlyAcc);
      return ContentService
        .createTextOutput(csvText)
        .setMimeType(ContentService.MimeType.CSV);
    }

    return jsonResponse_({
      result: 'error',
      message: 'Aksi tidak dikenal.'
    });
  } catch (err) {
    return jsonResponse_({
      result: 'error',
      message: err && err.message ? err.message : 'Terjadi kesalahan server Apps Script.'
    });
  }
}

/**
 * Menangani POST request dari website pendaftaran (Netlify / GitHub Pages).
 * Website mengirim Content-Type: text/plain;charset=utf-8 berisi string JSON.
 */
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
  } catch (lockErr) {
    return jsonResponse_({
      result: 'error',
      message: 'Server pendaftaran sedang sibuk. Silakan coba beberapa detik lagi.'
    });
  }

  try {
    const rawBody = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    const data = JSON.parse(rawBody);
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ensureDataSheet_(ss);

    // Aksi khusus Panel Admin Server Tipsyn: ubah status ACC / Ditolak / Pending langsung dari web admin
    if (String(data.action || '').trim() === 'updateStatus') {
      const token = String(data.token || '').trim();
      if (!CONFIG.CSV_EXPORT_TOKEN || CONFIG.CSV_EXPORT_TOKEN.indexOf('GANTI_') === 0 || token !== CONFIG.CSV_EXPORT_TOKEN) {
        return jsonResponse_({ result: 'error', message: 'Token admin tidak valid.' });
      }
      const targetEmail = normalizeEmail_(data.email);
      const nextStatus = String(data.status || '').trim().toLowerCase();
      if (!isValidEmail_(targetEmail)) {
        return jsonResponse_({ result: 'error', message: 'Format email tidak valid.' });
      }
      if (['acc', 'pending', 'ditolak'].indexOf(nextStatus) === -1) {
        return jsonResponse_({ result: 'error', message: 'Status harus acc, pending, atau ditolak.' });
      }
      const found = findByEmail_(sheet, targetEmail);
      if (!found) {
        return jsonResponse_({ result: 'error', message: 'Email tidak ditemukan di Spreadsheet.' });
      }
      sheet.getRange(found.rowNumber, COL.STATUS).setValue(nextStatus);
      if (data.catatan_admin !== undefined && data.catatan_admin !== null) {
        sheet.getRange(found.rowNumber, COL.CATATAN_ADMIN).setValue(safeCell_(cleanText_(data.catatan_admin, 300)));
      }
      SpreadsheetApp.flush();
      return jsonResponse_({
        result: 'success',
        email: targetEmail,
        status: nextStatus,
        catatan_admin: data.catatan_admin !== undefined && data.catatan_admin !== null
          ? cleanText_(data.catatan_admin, 300)
          : found.catatan_admin
      });
    }

    const settings = getSettings_(ss);

    if (!settings.open) {
      return jsonResponse_({
        result: 'error',
        message: 'Pendaftaran gelombang ini sedang ditutup.'
      });
    }

    const nama = cleanText_(data.nama, 80);
    const email = normalizeEmail_(data.email);
    const kontak = cleanText_(data.kontak, 80);
    const sumber = cleanText_(data.sumber, 80);
    const sumberDetail = cleanText_(data.sumber_detail, 140);
    const perangkat = cleanText_(data.perangkat, 60);
    const moda = cleanText_(data.moda, 200);
    const alasan = cleanText_(data.alasan, 900);
    const fiturMinat = cleanText_(data.fitur_minat, 200);
    const komitmen = cleanText_(data.komitmen, 120);
    const catatanAwal = cleanText_(data.catatan_awal, 600);
    const idToken = String(data.id_token || '').trim();

    if (nama.length < 2) {
      return jsonResponse_({ result: 'error', message: 'Nama minimal 2 karakter.' });
    }
    if (!isValidEmail_(email)) {
      return jsonResponse_({ result: 'error', message: 'Alamat email tidak valid.' });
    }
    if (!sumber || !perangkat || !komitmen) {
      return jsonResponse_({ result: 'error', message: 'Mohon lengkapi sumber informasi, perangkat, dan komitmen.' });
    }
    if (alasan.length < 20) {
      return jsonResponse_({ result: 'error', message: 'Alasan mencoba Tipsyn minimal 20 karakter.' });
    }

    // Cek apakah email sudah pernah mendaftar (cegah baris ganda)
    const existing = findByEmail_(sheet, email);
    if (existing) {
      return jsonResponse_({
        result: 'success',
        duplicate: true,
        reg_id: existing.reg_id,
        status: existing.status,
        catatan_admin: existing.catatan_admin
      });
    }

    // Cek sisa kuota
    const counts = countRegistrations_(sheet);
    if (counts.active >= settings.quota) {
      return jsonResponse_({
        result: 'error',
        message: 'Kuota pendaftar untuk gelombang ini sudah terpenuhi.'
      });
    }

    // Verifikasi Google ID Token di sisi server jika pengguna login via Google
    const isGoogleVerified = idToken ? verifyGoogleIdToken_(idToken, email) : false;

    const now = new Date();
    const timestamp = Utilities.formatDate(now, CONFIG.TIMEZONE, 'yyyy-MM-dd HH:mm:ss');
    const regId = generateRegId_(now);

    const rowValues = [
      timestamp,
      regId,
      email,
      safeCell_(nama),
      isGoogleVerified ? 'ya' : 'manual',
      safeCell_(kontak),
      safeCell_(sumber),
      safeCell_(sumberDetail),
      safeCell_(perangkat),
      safeCell_(moda),
      safeCell_(alasan),
      safeCell_(fiturMinat),
      safeCell_(komitmen),
      safeCell_(catatanAwal),
      safeCell_(settings.batch),
      'pending',
      ''
    ];

    sheet.appendRow(rowValues);
    applyStatusValidationToRow_(sheet, sheet.getLastRow());

    return jsonResponse_({
      result: 'success',
      duplicate: false,
      reg_id: regId,
      status: 'pending'
    });
  } catch (err) {
    return jsonResponse_({
      result: 'error',
      message: err && err.message ? err.message : 'Gagal menyimpan pendaftaran.'
    });
  } finally {
    lock.releaseLock();
  }
}

/* ============================================================================
 * Helper Functions (Internal)
 * ============================================================================ */

function ensureDataSheet_(ss) {
  let sheet = ss.getSheetByName(CONFIG.SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(CONFIG.SHEET_NAME);
  }

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);

    const headerRange = sheet.getRange(1, 1, 1, HEADERS.length);
    headerRange
      .setBackground('#111827')
      .setFontColor('#ffffff')
      .setFontWeight('bold')
      .setVerticalAlignment('middle');
    sheet.setRowHeight(1, 32);

    // Atur lebar kolom agar nyaman dibaca admin
    const widths = [155, 165, 230, 170, 110, 150, 180, 170, 145, 200, 320, 210, 220, 240, 120, 110, 220];
    widths.forEach(function (w, idx) {
      sheet.setColumnWidth(idx + 1, w);
    });

    // Dropdown status di kolom P (baris 2 s.d. 1000)
    const statusRange = sheet.getRange(2, COL.STATUS, 999, 1);
    const rule = SpreadsheetApp.newDataValidation()
      .requireValueInList(['pending', 'acc', 'ditolak'], true)
      .setAllowInvalid(false)
      .build();
    statusRange.setDataValidation(rule);

    // Pewarnaan otomatis status (ACC = hijau, pending = kuning, ditolak = merah)
    const rules = [
      SpreadsheetApp.newConditionalFormatRule()
        .whenTextEqualTo('acc')
        .setBackground('#dcfce7')
        .setFontColor('#166534')
        .setBold(true)
        .setRanges([statusRange])
        .build(),
      SpreadsheetApp.newConditionalFormatRule()
        .whenTextEqualTo('pending')
        .setBackground('#fef9c3')
        .setFontColor('#854d0e')
        .setBold(true)
        .setRanges([statusRange])
        .build(),
      SpreadsheetApp.newConditionalFormatRule()
        .whenTextEqualTo('ditolak')
        .setBackground('#fee2e2')
        .setFontColor('#991b1b')
        .setBold(true)
        .setRanges([statusRange])
        .build()
    ];
    sheet.setConditionalFormatRules(rules);
  }

  return sheet;
}

function applyStatusValidationToRow_(sheet, rowIndex) {
  const cell = sheet.getRange(rowIndex, COL.STATUS);
  const rule = SpreadsheetApp.newDataValidation()
    .requireValueInList(['pending', 'acc', 'ditolak'], true)
    .setAllowInvalid(false)
    .build();
  cell.setDataValidation(rule);
}

function ensureSettingsSheet_(ss) {
  let sheet = ss.getSheetByName(CONFIG.SETTINGS_SHEET);
  if (!sheet) {
    sheet = ss.insertSheet(CONFIG.SETTINGS_SHEET);
    sheet.appendRow(['kunci', 'nilai', 'keterangan']);
    sheet.appendRow(['registration_open', CONFIG.DEFAULT_OPEN ? 'TRUE' : 'FALSE', 'Ubah ke FALSE untuk menutup form pendaftaran']);
    sheet.appendRow(['batch_label', CONFIG.DEFAULT_BATCH, 'Label gelombang yang tampil di website']);
    sheet.appendRow(['max_quota', CONFIG.DEFAULT_QUOTA, 'Maksimal pendaftar aktif (pending + acc)']);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, 3).setBackground('#111827').setFontColor('#ffffff').setFontWeight('bold');
    sheet.setColumnWidth(1, 170);
    sheet.setColumnWidth(2, 160);
    sheet.setColumnWidth(3, 360);
  }
  return sheet;
}

function getSettings_(ss) {
  const sheet = ensureSettingsSheet_(ss);
  const rows = sheet.getDataRange().getDisplayValues();
  const map = {};
  for (let i = 1; i < rows.length; i++) {
    const k = String(rows[i][0] || '').trim();
    if (k) map[k] = String(rows[i][1] || '').trim();
  }

  const openStr = String(map.registration_open || String(CONFIG.DEFAULT_OPEN)).toUpperCase();
  const quotaNum = parseInt(map.max_quota, 10);

  return {
    open: openStr === 'TRUE' || openStr === '1' || openStr === 'YA',
    batch: map.batch_label || CONFIG.DEFAULT_BATCH,
    quota: isNaN(quotaNum) || quotaNum <= 0 ? CONFIG.DEFAULT_QUOTA : quotaNum
  };
}

function findByEmail_(sheet, targetEmail) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return null;

  const values = sheet.getRange(2, 1, lastRow - 1, HEADERS.length).getDisplayValues();
  for (let i = values.length - 1; i >= 0; i--) {
    const row = values[i];
    const rowEmail = normalizeEmail_(row[COL.EMAIL - 1]);
    if (rowEmail === targetEmail) {
      return {
        rowNumber: i + 2,
        timestamp: row[COL.TIMESTAMP - 1],
        reg_id: row[COL.REG_ID - 1],
        email: rowEmail,
        nama: row[COL.NAMA - 1],
        batch: row[COL.BATCH - 1],
        status: String(row[COL.STATUS - 1] || 'pending').trim().toLowerCase(),
        catatan_admin: row[COL.CATATAN_ADMIN - 1] || ''
      };
    }
  }
  return null;
}

function countRegistrations_(sheet) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) {
    return { total: 0, active: 0, approved: 0 };
  }
  const statuses = sheet.getRange(2, COL.STATUS, lastRow - 1, 1).getDisplayValues();
  let total = 0;
  let active = 0;
  let approved = 0;
  for (let i = 0; i < statuses.length; i++) {
    const st = String(statuses[i][0] || 'pending').trim().toLowerCase();
    total += 1;
    if (st !== 'ditolak' && st !== 'rejected') active += 1;
    if (st === 'acc' || st === 'approved') approved += 1;
  }
  return { total: total, active: active, approved: approved };
}

function buildWhitelistCsv_(sheet, onlyAcc) {
  const outHeaders = [
    'email',
    'nama',
    'status',
    'reg_id',
    'batch',
    'sumber',
    'perangkat',
    'komitmen',
    'timestamp',
    'catatan_admin'
  ];
  const lines = [outHeaders.join(',')];

  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return lines.join('\r\n');

  const rows = sheet.getRange(2, 1, lastRow - 1, HEADERS.length).getDisplayValues();
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    const email = normalizeEmail_(r[COL.EMAIL - 1]);
    if (!email) continue;
    const status = String(r[COL.STATUS - 1] || 'pending').trim().toLowerCase();
    if (onlyAcc && status !== 'acc' && status !== 'approved') continue;

    const cols = [
      email,
      r[COL.NAMA - 1],
      status,
      r[COL.REG_ID - 1],
      r[COL.BATCH - 1],
      r[COL.SUMBER - 1],
      r[COL.PERANGKAT - 1],
      r[COL.KOMITMEN - 1],
      r[COL.TIMESTAMP - 1],
      r[COL.CATATAN_ADMIN - 1]
    ];
    lines.push(cols.map(csvEscape_).join(','));
  }

  return lines.join('\r\n');
}

function csvEscape_(value) {
  const str = String(value == null ? '' : value);
  if (/[",\r\n]/.test(str)) {
    return '"' + str.replace(/"/g, '""') + '"';
  }
  return str;
}

function verifyGoogleIdToken_(idToken, expectedEmail) {
  try {
    const url = 'https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(idToken);
    const res = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
    if (res.getResponseCode() !== 200) return false;
    const info = JSON.parse(res.getContentText());
    const tokenEmail = normalizeEmail_(info.email);
    if (!tokenEmail || tokenEmail !== expectedEmail) return false;
    if (CONFIG.GOOGLE_CLIENT_ID && info.aud !== CONFIG.GOOGLE_CLIENT_ID) return false;
    return true;
  } catch (e) {
    return false;
  }
}

function generateRegId_(dateObj) {
  const datePart = Utilities.formatDate(dateObj, CONFIG.TIMEZONE, 'yyyyMMdd');
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let rand = '';
  for (let i = 0; i < 4; i++) {
    rand += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return 'BETA-' + datePart + '-' + rand;
}

function normalizeEmail_(val) {
  return String(val || '').trim().toLowerCase();
}

function isValidEmail_(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

function cleanText_(val, maxLen) {
  return String(val || '').replace(/\r\n/g, '\n').trim().slice(0, maxLen);
}

/**
 * Mencegah formula injection di Google Sheets saat teks dimulai =, +, -, atau @.
 * getDisplayValues() otomatis mengembalikan teks bersih tanpa tanda petik awal.
 */
function safeCell_(val) {
  const s = String(val || '');
  if (/^[=+\-@]/.test(s)) {
    return "'" + s;
  }
  return s;
}

function jsonResponse_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
