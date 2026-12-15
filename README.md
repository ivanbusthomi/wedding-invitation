# wedding-invitation

Undangan pernikahan statis (HTML/CSS/JS, tanpa build) untuk GitHub Pages. RSVP & ucapan disimpan di Google Sheets lewat Google Apps Script. Semua konten adalah **placeholder** — ganti di `js/config.js`.

## Struktur

- `index.html`, `css/style.css`, `js/app.js` — situs
- `js/config.js` — **satu-satunya file konten** (nama, acara, rekening, galeri, URL script)
- `apps-script/Code.gs` — backend Google Sheets (tidak ikut ter-deploy ke Pages)
- `.github/workflows/pages.yml` — deploy otomatis ke GitHub Pages

## 1. Siapkan Google Sheet & Apps Script

1. Buat Google Spreadsheet baru.
2. **Extensions → Apps Script**, tempel isi `apps-script/Code.gs`, simpan.
3. Sheet `Wishes` (header: Timestamp, Name, Attendance, Guests, Message) dibuat otomatis saat data pertama masuk.
4. **Deploy → New deployment → Web app**: *Execute as* **Me**, *Who has access* **Anyone**. Salin URL `.../exec`.
5. Setiap mengubah `Code.gs`, buat **New version** pada deployment agar berlaku.

Opsional, daftar tamu: buat sheet `Guests` (kolom A = slug, mis. `budi-santoso`; kolom B = nama tampilan). Set `useGuestList: true` di config, lalu bagikan `https://.../?to=budi-santoso`. Tanpa ini, `?to=Budi+Santoso` langsung ditampilkan sebagai nama.

Validasi di script: nama wajib (maks 60), pesan maks 500, tamu maks 10, kehadiran harus `hadir` / `tidak hadir` / `ragu`, honeypot `website`, karakter kontrol dibuang, anti formula-injection, output di-escape HTML.

## 2. Edit konfigurasi

Edit `js/config.js`: nama mempelai, `events` (ISO + zona waktu), link Maps, bank, galeri, `scriptUrl` (URL dari langkah 1), dan `siteUrl`. Kosongkan `scriptUrl` untuk mode demo (data hanya di localStorage browser). Ubah juga `<title>` dan tag OG di `index.html`. Untuk musik, taruh file bebas hak cipta di `assets/music.mp3` (atau kosongkan `music`). Font: Cormorant Garamond, Great Vibes, Montserrat (Google Fonts, lisensi OFL).

Uji lokal: `python3 -m http.server` lalu buka `http://localhost:8000/?to=Lorem+Ipsum`.

## Foto dari Google Drive (opsional)

1. Unggah foto (sudah dikompres) ke folder Drive, bagikan **Anyone with the link → Viewer**.
2. **Per file**: di `js/config.js` tulis `src: "drive:FILE_ID"` (ID ada di URL berbagi `.../d/FILE_ID/view`) atau tempel URL berbagi langsung. Berlaku untuk `heroPhoto`, foto mempelai, dan `gallery`. Gambar dimuat lewat `drive.google.com/thumbnail?id=FILE_ID&sz=wLEBAR`.
3. **Seluruh folder**: isi `DRIVE_FOLDER_ID` di `Code.gs` dan `driveFolderId` di config (ID dari URL `.../folders/FOLDER_ID`). Pada deploy ulang, Apps Script akan meminta izin Drive (scope `drive.readonly`); setujui. Galeri otomatis berisi semua gambar di folder (maks 60, urut nama). Buat **New version** setelah mengubah `Code.gs`.
4. Jika Drive belum diatur atau gagal, galeri/foto memakai `assets/placeholder.svg`.

Catatan: Drive punya batas kuota/rate limit dan bukan CDN; untuk tamu banyak, foto bisa gagal dimuat sesaat. Foto di folder yang dibagikan publik bisa dilihat siapa pun yang punya link. Untuk performa terbaik, simpan foto langsung di repo (`assets/`).

## 3. Aktifkan GitHub Pages

1. Push ke `main`.
2. **Settings → Pages → Source: GitHub Actions**.
3. Workflow `Deploy to GitHub Pages` berjalan; situs di `https://USERNAME.github.io/wedding-invitation/`.

### Domain kustom
Settings → Pages → Custom domain, atur DNS (CNAME ke `USERNAME.github.io`, atau A record GitHub untuk apex), lalu aktifkan *Enforce HTTPS*. Dengan Actions, file `CNAME` tidak diperlukan.

## Tips optimasi gambar

- Ubah ukuran: sisi terpanjang ≤ 1600 px (galeri), ≤ 2000 px (hero).
- Gunakan WebP/JPEG kualitas 70–80 (mis. Squoosh, `cwebp`), target < 300 KB per foto.
- Foto galeri sudah `loading="lazy"`. Untuk preview WhatsApp/OG, pakai JPG/PNG ~1200×630 dengan **URL absolut**.

## Privasi & keamanan

- **Jangan commit nomor rekening asli** di repo publik: gunakan repo private (Pages privat butuh plan berbayar), atau muat data rekening dari sumber lain.
- **URL Apps Script bersifat publik**: siapa pun dapat mengirim data atau membaca ucapan (`doGet`). Jangan simpan data sensitif di sheet `Wishes`. Spam dibatasi validasi & honeypot, bukan dihilangkan.
- `noindex` sudah dipasang, tetapi halaman tetap bisa diakses siapa pun yang punya link.
- Nama tamu dari `?to=` disisipkan dengan `textContent` (aman XSS).
