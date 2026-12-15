/**
 * Backend RSVP & ucapan untuk undangan pernikahan (Google Apps Script).
 * Pasang di Spreadsheet: Extensions > Apps Script. Deploy sebagai Web App
 * (Execute as: Me, Who has access: Anyone). Lihat README.
 */
var WISHES_SHEET = 'Wishes';
var GUESTS_SHEET = 'Guests'; // opsional: kolom A = slug, B = nama tampilan
var DRIVE_FOLDER_ID = ''; // opsional: ID folder Drive berisi foto galeri
var MAX_FILES = 60;
var HEADERS = ['Timestamp', 'Name', 'Attendance', 'Guests', 'Message'];
var ATTENDANCE = ['hadir', 'tidak hadir', 'ragu'];
var MAX_NAME = 60, MAX_MESSAGE = 500, MAX_GUESTS = 10, MAX_WISHES_RETURNED = 200;

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

// Buang karakter kontrol, trim, batasi panjang
function sanitize_(s, max) {
  s = String(s == null ? '' : s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim();
  return s.substring(0, max);
}

// Escape HTML sekali, saat output (klien tetap memakai textContent)
function esc_(s) {
  return String(s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

// Cegah formula injection di Sheets (=, +, -, @ di awal sel)
function safeCell_(s) {
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function getSheet_(name) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    if (name === WISHES_SHEET) sh.appendRow(HEADERS);
  }
  return sh;
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var data = JSON.parse((e && e.postData && e.postData.contents) || '{}');

    // Honeypot: bot mengisi field tersembunyi -> pura-pura sukses
    if (data.website) return json_({ ok: true });

    var name = sanitize_(data.name, MAX_NAME);
    var message = sanitize_(data.message, MAX_MESSAGE);
    var attendance = String(data.attendance || '').toLowerCase();
    var guests = parseInt(data.guests, 10);

    if (!name) return json_({ ok: false, error: 'Nama wajib diisi' });
    if (ATTENDANCE.indexOf(attendance) < 0) return json_({ ok: false, error: 'Kehadiran tidak valid' });
    if (isNaN(guests) || guests < 0) guests = 0;
    if (guests > MAX_GUESTS) guests = MAX_GUESTS;
    if (attendance === 'tidak hadir') guests = 0;

    lock.waitLock(10000);
    getSheet_(WISHES_SHEET).appendRow([
      new Date(), safeCell_(name), attendance, guests, safeCell_(message)
    ]);
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: 'Terjadi kesalahan' });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}

function doGet(e) {
  var p = (e && e.parameter) || {};

  // ?gallery=1 -> daftar gambar di folder Drive (folder harus dibagikan "Anyone with the link")
  if (p.gallery) {
    if (!DRIVE_FOLDER_ID) return json_({ ok: false });
    try {
      var files = [], it = DriveApp.getFolderById(DRIVE_FOLDER_ID).getFiles();
      while (it.hasNext() && files.length < MAX_FILES) {
        var f = it.next();
        if (String(f.getMimeType()).indexOf('image/') === 0) {
          files.push({ id: f.getId(), name: esc_(sanitize_(f.getName().replace(/\.[^.]+$/, ''), 80)) });
        }
      }
      files.sort(function (a, b) { return a.name < b.name ? -1 : 1; });
      return json_({ ok: true, files: files });
    } catch (err) {
      return json_({ ok: false });
    }
  }

  // ?guest=slug -> { name } dari sheet "Guests" (opsional)
  if (p.guest) {
    var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(GUESTS_SHEET);
    var slug = String(p.guest).toLowerCase().trim();
    if (sh && sh.getLastRow() > 0) {
      var rows = sh.getRange(1, 1, sh.getLastRow(), 2).getValues();
      for (var i = 0; i < rows.length; i++) {
        if (String(rows[i][0]).toLowerCase().trim() === slug) {
          return json_({ ok: true, name: esc_(sanitize_(rows[i][1], MAX_NAME)) });
        }
      }
    }
    return json_({ ok: false });
  }

  // Default: ucapan terbaru (hanya field publik)
  var sheet = getSheet_(WISHES_SHEET);
  var last = sheet.getLastRow();
  var wishes = [];
  if (last > 1) {
    var start = Math.max(2, last - MAX_WISHES_RETURNED + 1);
    var values = sheet.getRange(start, 1, last - start + 1, 5).getValues();
    for (var j = values.length - 1; j >= 0; j--) {
      var v = values[j];
      wishes.push({
        timestamp: v[0] instanceof Date ? v[0].toISOString() : String(v[0]),
        name: esc_(sanitize_(v[1], MAX_NAME)),
        attendance: esc_(sanitize_(v[2], 20)),
        guests: Number(v[3]) || 0,
        message: esc_(sanitize_(v[4], MAX_MESSAGE))
      });
    }
  }
  return json_({ ok: true, wishes: wishes });
}
