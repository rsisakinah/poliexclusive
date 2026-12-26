# Panduan Instalasi — Poli Exclusive Sakinah

Aplikasi terdiri dari **dua bagian**:

| Bagian | Isi | Dipasang di |
|---|---|---|
| **Backend** (server data) | 6 berkas `.gs` + `appsscript.json` | Google Apps Script (akun Google Anda) |
| **Frontend** (tampilan) | folder `poli-exclusive-sakinah` (ZIP) | GitHub Pages (atau Netlify/Vercel) |

Urutan pemasangan: **Backend → salin URL → isi di Frontend → Deploy Frontend**.

---

## BAGIAN A — Pasang Backend (± 10 menit)

1. Buka <https://script.google.com> → **New project** → beri nama `Poli Exclusive Sakinah API`.
2. Hapus isi `Code.gs` bawaan. Buat berkas-berkas berikut (tombol **+** di samping *Files* → *Script*) dan **tempel isi** dari berkas yang Anda unduh. Nama harus sama:
   `Kode` · `Pendaftaran` · `Admin` · `Notifikasi` · `Dokumen` · `QrLib`
3. Klik ikon ⚙️ **Project Settings** → centang **Show "appsscript.json" manifest file in editor**. Kembali ke *Editor*, buka `appsscript.json`, ganti seluruh isinya dengan isi berkas `appsscript.json`.
4. Pilih fungsi **`setupAplikasi`** di menu atas → klik **Run**. Klik **Review permissions → pilih akun → Advanced → Go to … (unsafe) → Allow** (wajar untuk script milik sendiri).
5. Buka **Execution log**. Catat:
   - *LOGIN ADMIN → username `admin`, kata sandi `xxxxxxxxxx`* (kata sandi sementara)
   - Tautan spreadsheet database dan folder Drive yang dibuat otomatis.
6. (Opsional, untuk mencoba) jalankan **`isiDataContoh`** → membuat 3 dokter contoh. Ganti dengan dokter sebenarnya nanti.
7. **Deploy** → **New deployment** → ikon ⚙️ pilih **Web app**:
   - *Execute as*: **Me**
   - *Who has access*: **Anyone**
   - Klik **Deploy**, lalu **salin Web app URL** (berakhiran `/exec`).

> **Setelah mengubah kode backend di masa depan:** Deploy → **Manage deployments** → ✏️ Edit → *Version: New version* → Deploy. (URL tetap sama.)

## BAGIAN B — Isi URL di Frontend

1. Ekstrak `poli-exclusive-sakinah.zip`.
2. Buka `poli-exclusive-sakinah/js/config.js` dengan Notepad. Ganti `GANTI_DENGAN_URL_WEB_APP_GAS/exec` dengan URL dari langkah A-7:
   ```js
   GAS_URL: 'https://script.google.com/macros/s/AKfycb.../exec',
   ```
3. Simpan.

## BAGIAN C — Deploy Frontend ke GitHub Pages

> Folder kerja Anda adalah **folder `poli-exclusive-sakinah` hasil ekstrak** — folder yang langsung berisi `index.html`, `css`, dan `js`. **Di folder inilah `git init` dijalankan**, bukan di folder di atasnya.

1. Buat akun di <https://github.com>, lalu **New repository** → nama bebas (mis. `poli-sakinah`) → **Public** → *jangan* centang README → Create.
2. Buka folder tadi. Di Windows: klik address bar File Explorer, ketik `powershell`, Enter.
3. Pastikan `dir` menampilkan **`index.html`** (jika tidak, Anda di folder yang salah).
4. Jalankan satu per satu:
   ```
   git init
   git add .
   git commit -m "Upload pertama"
   git branch -M main
   git remote add origin https://github.com/USERNAME/NAMA-REPO.git
   git push -u origin main
   ```
   Saat diminta *Password*, tempel **Personal Access Token** (github.com/settings/tokens → *Generate new token (classic)* → centang **repo**). Layar tidak menampilkan apa pun saat paste — itu normal.
5. Di repo: **Settings → Pages → Source: Deploy from a branch → `main` / `(root)` → Save**. Tunggu 1–2 menit; alamatnya: `https://USERNAME.github.io/NAMA-REPO/`.

Update di kemudian hari: `git add .` → `git commit -m "update"` → `git push`, lalu Ctrl+Shift+R di browser.

## BAGIAN D — Pengaturan Awal (sekali saja)

1. Buka alamat situs → login **admin** + sandi sementara → aplikasi meminta Anda **mengganti sandi**.
2. **Pengaturan → Umum**: isi nama, alamat, telepon, dan **URL aplikasi** = alamat GitHub Pages Anda (dipakai pada QR di bukti booking & pesan WhatsApp). Simpan.
3. **Dokter**: tambahkan dokter (nama, spesialis, ruang). Tidak ada jadwal atau kuota: jam kunjungan ditentukan bebas oleh pasien saat pendaftaran.
4. **Pengaturan → Pengguna**: buat akun untuk petugas pendaftaran.
5. **Pengaturan → Impor Data Lama**: bawa data spreadsheet bulanan lama (tempel tautan Google Sheets atau salin-tempel dari Excel). Gunakan **Lihat dulu** sebelum **Impor**; aman diulang.
6. **Notifikasi WhatsApp & Email** (opsional): menu *Notifikasi WhatsApp* → isi token Fonnte → aktifkan → **Kirim tes**. Atur event mana yang mengirim di tab *Event & Pesan*.

## UPDATE — Dari versi sesi/kuota ke versi Jam Bebas

Jika Anda sudah memasang versi sebelumnya:

1. **Backend**: buka Apps Script, ganti isi `Kode.gs`, `Pendaftaran.gs`, `Admin.gs`, `Notifikasi.gs`, dan `Dokumen.gs` dengan file terbaru (`QrLib.gs` dan `appsscript.json` tidak berubah). Simpan.
2. Pilih fungsi **`migrasiSkema`** lalu **Run** satu kali. Ini menambahkan kolom **Jam** di akhir sheet Pendaftaran. Data lama aman dan tidak diubah.
3. **Deploy → Manage deployments → ✏️ Edit → Version: New version → Deploy.** URL tidak berubah.
4. **Frontend**: salin isi folder ZIP ke folder repository Anda, **kecuali `js/config.js`** (yang sudah berisi GAS_URL Anda). Lalu `git add .`, `git commit -m "jam bebas"`, `git push`.
5. Tekan Ctrl+F5 di browser.

Catatan: pendaftaran lama tanpa jam tetap tampil (diurutkan sebagai Pagi 08:00 / Sore 16:00). Template pesan WhatsApp yang sudah Anda ubah sendiri tidak ditimpa; jika masih memuat `{sesi}`, ganti dengan `{jam}` di menu Notifikasi.

## UPDATE — Booking Confirmation ala boarding pass

Perubahan ini **hanya di frontend** (backend tidak perlu diubah). Salin isi ZIP ke folder repository (jangan timpa `js/config.js`), pastikan folder baru **`img/`** ikut tersalin (berisi `lobi.jpg` dan `logo-rs.png`), lalu `git add .`, `git commit -m "boarding pass"`, `git push`. PDF dibuat langsung di browser, jadi instan dan tidak lagi memakai Google Docs. Untuk mengganti logo atau foto, timpa file di folder `img/` dengan nama yang sama.

## UPDATE — Alur ringkas (Terdaftar → Kirim bukti → Rekap)

Alur baru: daftar pasien → **Kirim bukti ke WhatsApp** (PDF + pesan) → pagi hari buka **Rekap Hari Ini** dan bagikan ke grup. Konfirmasi, Check-in/Antrean, WA otomatis, dan CRM disembunyikan (bisa dimunculkan lagi di Pengaturan → Fitur lanjutan).

1. **Backend**: ganti isi `Kode.gs`, `Pendaftaran.gs`, `Admin.gs`, dan `Notifikasi.gs` dengan file terbaru. Tidak perlu `migrasiSkema` kali ini.
2. **Deploy → Manage deployments → ✏️ Edit → Version: New version → Deploy.**
3. **Frontend**: salin isi ZIP ke folder repository (**jangan timpa `js/config.js`**), lalu `git add .`, `git commit -m "alur ringkas"`, `git push`. Tekan Ctrl+F5.
4. **Pengaturan → Umum**: sesuaikan *Pesan bukti booking* dengan gaya bahasa Anda. Di **Rekap Hari Ini**, isi daftar asisten lalu klik *Simpan sebagai bawaan*.

Cara kirim dari HP: buka aplikasi di HP Polex, simpan pendaftaran, ketuk **Kirim bukti ke WhatsApp**, pilih WhatsApp lalu kontak pasien. PDF dan pesan terlampir sekaligus. Di komputer, PDF terunduh dan pesan tersalin; lampirkan PDF di chat yang terbuka.

Catatan: perubahan jadwal asisten per hari tersimpan di perangkat yang dipakai; hanya *bawaan* yang tersimpan di server.

## UPDATE — Rekap dengan Catatan & Ubah data lengkap

Ganti `Pendaftaran.gs` di Apps Script, lalu **Manage deployments → New version**. Salin ZIP ke repository (jangan timpa `js/config.js`), lalu `git add .`, `git commit`, `git push`. Di Rekap Hari Ini, klik baris pasien untuk membuka detail; tombol **Ubah data** mengubah semua isian (nama, RM, NIK, WhatsApp, alamat, dokter, tanggal, jam, penjamin, jenis kunjungan, Sasa/Lama, catatan).

## UPDATE — Formulir satu halaman & impor 36 dokter

1. Ganti `Admin.gs` dan `Pendaftaran.gs` di Apps Script, lalu **Manage deployments → New version**.
2. Salin ZIP ke repository (**jangan timpa `js/config.js`**), `git add .`, `git commit`, `git push`, lalu Ctrl+F5.
3. Buka menu **Dokter**, klik **Impor dari Google Form**. 36 dokter masuk sekaligus; yang sudah ada dilewati, jadi aman diulang. Dokter contoh ("dr. Contoh …") bila ada, nonaktifkan lewat tombol ubah.

Formulir pendaftaran: pilih dokter lewat kolom yang bisa diketik, isi data pasien, pilih **Sasa/Lama** dan penjamin. **No. RM dibiarkan kosong bila tidak diisi** (tidak lagi dibuat otomatis). Kolom *Cari pasien terdaftar* bersifat opsional untuk mengisi data otomatis.

## UPDATE — Jam tersimpan benar, HP & Sasa/Lama boleh kosong, kirim langsung ke nomor

1. Ganti `Kode.gs` dan `Pendaftaran.gs` di Apps Script, lalu **Manage deployments → New version**.
2. Salin ZIP ke repository (**jangan timpa `js/config.js`**), `git add .`, `git commit`, `git push`, Ctrl+F5.
3. Kolom **Jam** kini dibuat otomatis di sheet Pendaftaran bila belum ada (tidak perlu `migrasiSkema`). Pendaftaran lama yang dibuat sebelum kolom ini ada tidak punya jam tersimpan, sehingga tampil sebagai *Pagi* atau *Sore*. Klik pasien → **Ubah data** → isi jam yang benar.
4. No. WhatsApp dan Sasa/Lama boleh dikosongkan saat mendaftar; isi lewat **Ubah data** ketika pasien datang.
5. Tombol **Kirim ke WhatsApp [nomor]** membuka chat langsung ke nomor pasien dengan pesan terisi; PDF terunduh, lalu lampirkan lewat 📎 → Dokumen. Tanpa nomor, tombol memakai menu bagikan HP (pilih kontak).

## UPDATE — Bukti dikirim sebagai tautan + laporan rentang tanggal & per dokter

**Yang berubah**
- Tombol "Kirim tautan ke WhatsApp" langsung membuka chat nomor pasien dengan pesan berisi tautan `https://rsisakinah.github.io/poliexclusive/#/v/KODE`. Tidak ada PDF yang diunduh.
- Pasien yang membuka tautan melihat tiket (boarding pass) dan bisa menyimpan gambar atau PDF-nya.
- Tombol baru **Salin gambar tiket** (di komputer, lalu Ctrl+V di WhatsApp Web) bila ingin melampirkan gambar.
- Laporan & Grafik: isian **Dari tanggal / Sampai tanggal** dan filter **Dokter**; Excel/PDF mengikuti filter.
- Pesan bawaan memuat `{link}`. Bila pesan yang sudah Anda simpan di Pengaturan belum memuat `{link}`, tautan otomatis ditambahkan di akhir.

**Cara memasang**
1. Ganti `Kode.gs`, `Pendaftaran.gs`, `Dokumen.gs` di Apps Script → Simpan → Deploy → Kelola deployment → Versi baru.
2. Salin isi folder frontend ke repo **tanpa menimpa `js/config.js`**, lalu `git add . && git commit -m "update" && git push`, dan Ctrl+F5.
3. Pengaturan → "URL aplikasi" isi `https://rsisakinah.github.io/poliexclusive` bila kosong.

Catatan: tautan hanya menampilkan data bila kodenya tepat (10 karakter acak), seperti tiket boarding pass.

## UPDATE — Salin gambar + pesan, Data Pasien per rentang tanggal

- **Salin gambar + pesan**: gambar tiket dan teks pesan disalin bersamaan. Di HP (Android/iPhone) tombol membuka menu bagikan berisi gambar + pesan. Di komputer, tempel (Ctrl+V) di WhatsApp Web; bila WhatsApp hanya menempel gambar, tempel sekali lagi untuk teksnya.
- **Data Pasien**: filter *Dari tanggal / Sampai tanggal* menggantikan filter bulan. Tampilan awal = pasien hari ini. Tombol "Hari ini" dan "Bulan ini" tersedia.
- Saat **Fitur lanjutan nonaktif**, filter dan ringkasan status disembunyikan seluruhnya.
- Hanya frontend yang berubah (tidak perlu mengganti file .gs). Salin ZIP tanpa menimpa `js/config.js`, push, Ctrl+F5.

## UPDATE — Pencarian dokter bisa diketik

Kolom Dokter di Pendaftaran Baru kini kotak pencarian: ketik sebagian nama atau spesialis, pilih dari daftar (atau tekan Enter untuk pilihan teratas). Hanya frontend; salin ZIP tanpa menimpa `js/config.js`, push, Ctrl+F5.

## UPDATE — Laporan publik untuk atasan (tautan rahasia) & urutan Data Pasien

**Laporan untuk atasan**
1. Ganti `Admin.gs` di Apps Script → Simpan → Deploy → Kelola deployment → Versi baru.
2. Salin ZIP frontend ke repo **tanpa menimpa `js/config.js`**, push, Ctrl+F5.
3. Masuk sebagai Admin → Laporan & Grafik → **Tautan untuk atasan** → Buat tautan → Salin / Kirim lewat WhatsApp.
- Atasan membuka tautan `…/#/lap/KODE` tanpa login: grafik, filter tahun/bulan/rentang tanggal/dokter, serta unduh Excel/PDF sama seperti menu Laporan.
- Hanya angka agregat yang dikirim; tidak ada nama atau data pasien.
- Tautan berlaku tanpa batas waktu sampai Anda menekan **Cabut** atau **Ganti kode** (tautan lama langsung mati).

**Data Pasien**: urutan kini dari tanggal terlama ke terbaru, lalu jam paling awal (Pagi sebelum Sore). Klik judul kolom **Tanggal** untuk membalik urutan.

## UPDATE — WhatsApp otomatis ke pasien saat didaftarkan + Fitur lanjutan

**Cara kerja:** begitu pasien didaftarkan dengan nomor HP, pesan bukti (template **Pesan bukti booking** di Pengaturan → Umum, berisi tautan tiket) masuk antrean dan dikirim otomatis lewat Fonnte, paling lama sekitar 1 menit. Pasien tanpa nomor HP tidak dikirimi apa-apa. Tombol kirim manual tetap ada sebagai "Kirim ulang manual".

**Memasang**
1. Ganti `Notifikasi.gs`, `Kode.gs`, `Pendaftaran.gs` di Apps Script → Simpan → Deploy → Kelola deployment → Versi baru.
2. Salin ZIP frontend ke repo tanpa menimpa `js/config.js`, push, Ctrl+F5.
3. Daftar di fonnte.com, hubungkan nomor **HP Polex** (scan QR WhatsApp), salin token perangkat.
4. Aplikasi → Pengaturan → **Fitur lanjutan: aktif** → menu **Notifikasi WhatsApp** → isi token Fonnte, nyalakan WhatsApp otomatis, dan pastikan baris "Bukti booking otomatis ke pasien" dicentang WA → simpan.
5. Pastikan jam pemicu aktif: di editor Apps Script jalankan sekali fungsi `pasangTrigger` agar antrean diproses tiap menit.
6. Coba daftarkan satu pasien dengan nomor Anda sendiri.

**Fitur lanjutan** kini hanya berisi **Notifikasi WhatsApp** dan **CRM Kontak**. Menu Konfirmasi dan Antrean disembunyikan.

Catatan: Fonnte layanan berbayar pihak ketiga. Kirim hanya ke pasien yang mendaftar, jangan massal, agar nomor tidak dibatasi WhatsApp.

## UPDATE — Filter status Data Pasien, tandai WA terkirim, perbaikan toggle Fitur lanjutan

- **Data Pasien**: filter dan ringkasan status kini hanya **Terdaftar** (semua pasien yang tidak batal), **WA Booking** (pasien yang notifikasi WA bukti booking-nya sudah berhasil terkirim otomatis), dan **Batal**. Di tabel, pasien dengan WA terkirim diberi label hijau "WA terkirim". Kolom baru `WA_Booking` di sheet Pendaftaran dibuat otomatis.
- **Pesan WA booking** selalu memuat tautan tiket `…/#/v/KODE`, walau template di Pengaturan belum memakai `{link}`.
- **Fitur lanjutan**: saklar kini tersimpan otomatis saat diubah (sebelumnya baru tersimpan bila menekan Simpan di kartu lain, sehingga kembali nonaktif setelah reload). Halaman memuat ulang sendiri agar menu Notifikasi WhatsApp dan CRM muncul.
- Pasang: ganti `Notifikasi.gs`, `Kode.gs`, `Pendaftaran.gs` → Deploy → Versi baru; salin ZIP frontend tanpa menimpa `js/config.js`; push; Ctrl+F5.

## UPDATE — Tombol Check-in dihilangkan

Tombol "Check-in" tidak lagi tampil di daftar maupun di detail pasien. Pasien lama berstatus Menunggu/Terkonfirmasi/Hadir kini bisa langsung ditandai **Selesai** atau **Batal**. Ganti `Pendaftaran.gs` (Deploy → Versi baru) dan salin ZIP frontend tanpa menimpa `js/config.js`.

## UPDATE — Impor data lama kini membaca jam

Kolom **Pagi/Sore** di spreadsheet lama yang berisi jam (misalnya 8:30:00 atau 15:00:00) kini ikut terbaca dan disimpan sebagai Jam pendaftaran.

**Untuk data yang sudah terlanjur diimpor tanpa jam:** ganti `Admin.gs` (Deploy → Versi baru), lalu ulangi Pengaturan → Impor Data Lama dengan tab yang sama. Baris yang sudah ada tidak digandakan; yang jamnya masih kosong akan dilengkapi otomatis, dan hasilnya ditampilkan ("X di antaranya dilengkapi jamnya"). Aman diulang.

## PERBAIKAN — Jam hasil impor lebih 7 menit

Penyebab: sel jam di Google Sheets dibaca sebagai tanggal tahun 1899, dan zona waktu Jakarta pada tahun itu berbeda 7 menit dari sekarang. Kini jam dibaca dari teks yang tampil di sel. Ganti `Admin.gs` (Deploy → Versi baru), lalu **impor ulang tab yang sama**: jam pada baris hasil impor yang keliru otomatis dikoreksi. Pendaftaran yang Anda input sendiri lewat aplikasi tidak diubah.

## UPDATE — Tab "Data Pendaftaran" di tautan laporan atasan

Tautan laporan atasan kini punya dua tab: **Laporan & Grafik** dan **Data Pendaftaran** (hanya tampil; baris tidak bisa dibuka). Filter: tanggal dari/sampai (awal = hari ini), dokter, penjamin, Sasa/Lama, status (Terdaftar / WA Booking / Batal), dan pencarian nama/RM. Tersedia unduh Excel dan PDF.

Data yang tampil: tanggal, jam, nama pasien, No RM, Sasa/Lama, penjamin, dokter, status. **Tidak** dikirim ke halaman ini: No HP, NIK, alamat, catatan.

Pasang: ganti `Admin.gs` (Deploy → Versi baru), salin ZIP frontend tanpa menimpa `js/config.js`, push, Ctrl+F5. Tautan lama tetap berlaku.

Catatan: karena kini memuat nama pasien, bagikan tautan hanya kepada atasan yang berwenang; bila bocor, tekan **Cabut** atau **Ganti kode** di menu Laporan.

## Cara pakai singkat

- **Pendaftaran Baru**: pilih Appointment/Onsite → tanggal → jam kunjungan (bebas, format 24 jam) & dokter → pasien terdaftar *atau* pasien baru (otomatis kartu **SASA**) → penjamin → **F4** simpan. Onsite langsung *Hadir* + nomor antrean.
- **Konfirmasi Booking**: konfirmasi satu per satu atau massal; pasien menerima pesan otomatis bila notifikasi aktif.
- **Check-in & Antrean**: tombol *Check-in* memberi nomor antrean (A-001, B-001, … per dokter).
- **Data Pasien**: filter per bulan/dokter/penjamin → **Excel** atau **PDF**.
- **Laporan & Grafik**: pasien per bulan (Sasa vs Lama), per dokter, per penjamin → **Excel/PDF**.
- **Bukti booking PDF** berisi QR; scan membuka halaman keaslian (`#/v/KODE`) tanpa login.

## Masalah umum

| Gejala | Penyebab / solusi |
|---|---|
| "URL backend belum diatur" | `js/config.js` belum diisi; isi lalu push ulang |
| Login selalu gagal | Pakai sandi dari Execution log; atau jalankan `resetSandiAdmin` di editor Apps Script |
| Setelah ubah kode, perilaku lama | Belum **New version** pada Manage deployments |
| Bukti PDF gagal | Pastikan izin Docs/Drive disetujui (atau jalankan fungsi `izinkanDokumen` dari editor Apps Script untuk memicu izin) |
| WhatsApp tidak terkirim | Cek token & status perangkat di *Notifikasi WhatsApp → Cek perangkat*, lihat tab *Antrean Kirim* |
| Notifikasi/antrean tidak jalan otomatis | Jalankan `pasangTrigger` sekali; cek *Pengaturan → Sistem* |
| Halaman tanpa gaya / 404 | Folder yang di-push salah; ulangi Bagian C dari folder yang berisi `index.html` |

## Catatan keamanan

- Token Fonnte hanya disimpan di server (Script Properties), tidak pernah dikirim ke browser.
- Sandi disimpan ter-hash bertambah garam; 5× salah → terkunci 15 menit.
- Frontend publik tidak berisi rahasia, hanya URL backend.
- Backup: salin spreadsheet database secara berkala (tautan di *Pengaturan → Sistem*).


---

## UPDATE — Percepatan server (cache tabel) + tombol "Segarkan data"

**Yang berubah**
- Server kini menyimpan tabel Sheets di cache selama 10 menit. Daftar, rekap, laporan, slot dan dashboard tidak lagi membaca Sheets setiap dibuka (sebelumnya 4 kali baca ≈ 37 ribu sel per permintaan; sekarang 0).
- Simpan pendaftaran: baca Sheets turun dari 6 kali (≈ 52 ribu sel) menjadi 2 kali (≈ 47 sel), dan daftar slot langsung terbarui dalam panggilan yang sama (tanpa panggilan tambahan).
- Cache tampilan di peramban pindah ke sessionStorage (terhapus saat tab ditutup / keluar).

**Cara pasang**
1. Buka Apps Script, ganti isi `Kode.gs` dan `Admin.gs` dengan file terbaru. Simpan.
2. Deploy → Kelola deployment → Edit → Versi baru → Deploy (URL tetap).
3. Frontend: unggah isi ZIP ke repo GitHub **tanpa menimpa `js/config.js`**.

**Penting: mengedit Google Sheets langsung**
Perubahan yang dibuat dari aplikasi langsung terlihat. Namun jika Anda mengedit sel di Google Sheets secara manual, aplikasi bisa tertinggal maksimal 10 menit. Setelah edit manual, buka **Pengaturan → Sistem → Segarkan data**.
Baris yang Anda sisipkan manual tidak akan tertimpa saat ada pendaftaran baru.

**Catatan**: angka di atas diukur di simulator, bukan di Google Apps Script asli; waktu nyata bisa berbeda.


---

## UPDATE — Tombol "Kontrol"

- Setiap pasien pada daftar hari ini (Beranda, Rekap, dan detail pasien) kini punya tombol **Kontrol**, kecuali yang berstatus Batal.
- Isi tanggal dan jam kontrol (dokter bisa diganti, catatan boleh diisi), lalu **Buat kontrol**. Data pasien, HP, dan penjamin terisi otomatis.
- Sistem membuat booking baru berstatus Terdaftar dan jenis pasien **Lama**. Bukti booking terkirim otomatis lewat Fonnte, dan pengingat jam 06.00 berjalan seperti biasa.
- Catatan kontrol hanya masuk ke booking baru.
- Pasien yang sudah punya booking di tanggal yang sama tetap memunculkan peringatan "Tetap simpan?".

**Cara pasang:** hanya frontend. Unggah isi ZIP ke repo GitHub **tanpa menimpa `js/config.js`**. Backend tidak berubah.


---

## UPDATE — Urutan pasien: jam, lalu dokter (abjad)

Pada jam yang sama, pasien kini dikelompokkan per dokter, diurutkan abjad nama dokter (gelar "dr." dan "drg." diabaikan). Di dalam satu dokter, urutan tetap sesuai pendaftaran. Berlaku di Rekap (termasuk gambar yang dikirim kepala poli), daftar pendaftaran, dan Beranda.

**Cara pasang:** ganti isi `Pendaftaran.gs` di Apps Script dengan file terbaru, simpan, lalu Deploy → Kelola deployment → Edit → Versi baru → Deploy. Frontend tidak berubah.


---

## UPDATE — Tombol "Kontrol" juga untuk hari sebelumnya

Tombol **Kontrol** kini tersedia untuk pasien hari ini **dan hari-hari sebelumnya** (kecuali berstatus Batal), baik di baris daftar maupun di detail pasien (menu Data, Rekap, atau Beranda dengan tanggal lain). Pendaftaran pada tanggal mendatang tidak mendapat tombol ini.

**Cara pasang:** hanya frontend. Unggah isi ZIP ke repo GitHub **tanpa menimpa `js/config.js`**.


---

## UPDATE — Gabung pasien ganda (menu Administrasi → Data Ganda)

**Fungsi**
- Halaman **Data Ganda** (khusus admin) mengelompokkan pasien yang diduga tercatat dobel: No RM sama (nol di depan diabaikan, jadi 00551234 = 551234), NIK sama, nama + HP sama, nama + tanggal lahir sama, dan kelompok lemah "Nama sama" (hanya nama, periksa dulu).
- Pilih **pasien utama**, klik **Gabungkan ke utama** pada pasien yang dobel. Dialog menampilkan data keduanya. Isian yang kosong di utama otomatis terisi dari yang digabung. Jika keduanya terisi dan berbeda, Anda memilih mana yang dipakai.
- Seluruh riwayat pendaftaran dipindahkan ke pasien utama (ID pasien, nama, No RM, NIK). Kunjungan mendatang memakai No HP terkini.
- Bila NIK kedua pasien berbeda, ada kotak konfirmasi tambahan karena bisa jadi dua orang berbeda.
- Pasien yang digabung **tidak dihapus**, hanya ditandai di kolom `Digabung_Ke` pada sheet Pasien dan disembunyikan dari pencarian dan daftar. Setiap penggabungan tercatat di Log_Aktivitas (aksi PASIEN_GABUNG), lengkap dengan daftar kode booking yang dipindahkan.
- Penggabungan tidak bisa dibatalkan dari aplikasi. Jika terjadi salah gabung, data aslinya masih ada di sheet Pasien dan daftar booking di log.

**Sebelum penggabungan pertama:** buat salinan Google Sheets (File → Buat salinan).

**Cara pasang**
1. Ganti isi `Kode.gs` dan `Pendaftaran.gs` di Apps Script dengan file terbaru. Dua kolom baru (`Digabung_Ke`, `Digabung_Pada`) di sheet Pasien dibuat otomatis.
2. Deploy → Kelola deployment → Edit → Versi baru → Deploy.
3. Frontend: unggah isi ZIP ke repo GitHub **tanpa menimpa `js/config.js`**.


---

## UPDATE — Nomor RM seragam (8 digit)

- Nomor RM yang berupa angka murni otomatis disimpan **8 digit** dengan nol di depan: 551234 menjadi **00551234**. Berlaku di pendaftaran, ubah data pasien, ubah pendaftaran, dan impor. Nomor bermuatan huruf (misalnya IMP-26-00001) atau lebih dari 8 digit dibiarkan.
- Pengecekan duplikat memakai bentuk seragam: memasukkan 551234 saat 00551234 sudah ada akan ditolak ("No RM sudah dipakai ..."), dan pasien tidak dibuat dobel.
- **Data lama:** buka **Administrasi → Data Ganda → Seragamkan nomor RM**. Aplikasi menampilkan jumlah yang akan berubah dan contohnya, lalu dijalankan setelah Anda menekan **Seragamkan**. Jika ada nomor yang menjadi kembar dengan pasien lain, itu muncul di halaman Data Ganda untuk digabung.
- **Sebelum menjalankan:** buat salinan Google Sheets (File → Buat salinan).

**Cara pasang**
1. Ganti isi `Pendaftaran.gs` dan `Admin.gs` di Apps Script dengan file terbaru. `Kode.gs` dari rilis Gabung pasien harus sudah terpasang.
2. Deploy → Kelola deployment → Edit → Versi baru → Deploy.
3. Frontend: unggah isi ZIP ke repo GitHub **tanpa menimpa `js/config.js`**.


---

## UPDATE — Data Ganda: kurangi salah deteksi

- Pasien yang **hanya mirip nama** tidak lagi dianggap kandidat ganda bila **No RM keduanya terisi dan berbeda**, atau **NIK keduanya terisi dan berbeda** (jelas dua orang berbeda).
- Tombol **Bukan ganda** pada setiap kelompok: pasien dalam kelompok itu ditandai sebagai orang yang berbeda dan tidak muncul lagi. Tersimpan di AppConfig (kunci `BUKAN_GANDA`) dan tercatat di log.

**Cara pasang:** ganti isi `Pendaftaran.gs` di Apps Script, deploy versi baru (Kelola deployment → Edit → Versi baru → Deploy), lalu unggah isi ZIP ke repo GitHub **tanpa menimpa `js/config.js`**.


---

## UPDATE — Poli Vaksin Internasional

**Menu baru: Operasional → Vaksin Internasional** (semua petugas; hapus data hanya admin).

- **Data:** tabel per tanggal (bisa rentang tanggal dan pencarian nama/NIK/paspor/WA). Tombol **Tambah** membuka form dengan kolom persis seperti format Excel: tanggal pelayanan, nama, NIK, paspor, WA, email, NPWP, sudah pernah vaksin atau belum, nama vaksin dan no batch (dua vaksin). Pasien yang sudah ada di Poli Exclusive bisa dicari untuk mengisi nama, NIK, WA, dan email otomatis. Wajib: tanggal, nama, dan salah satu NIK atau paspor. Nomor pendaftaran dibuat otomatis (VX-yymmdd-nnn).
- **Unduh Excel:** kolom dan urutannya sama dengan format Anda (NO, TGL PELAYANAN, NAMA, NO NIK, NO PASPOR, NO WA, EMAIL AKTIF, NPWP, SUDAH PERNAH VAKSIN ATAU BELUM, NAMA VAKSIN, NO BATCH, NAMA VAKSIN, NO BATCH).
- **Laporan:** tab Laporan memuat jumlah pasien, total dosis, pertama kali atau sudah pernah vaksin, WNI atau WNA, grafik per hari, jumlah per nama vaksin, tren 6 bulan, dan rekap harian; filter bulan dan nama vaksin; unduh Excel dan PDF.
- **WhatsApp:** saat disimpan, bukti pendaftaran dikirim otomatis lewat Fonnte bila nomor WA terisi, WhatsApp otomatis aktif di Pengaturan, dan tanggal pelayanan belum lewat. **Pengingat jam 06.00** dikirim pada hari pelayanan untuk pendaftaran yang dibuat sebelum hari itu (memakai pemicu `pengingatHarian` yang sama; tidak perlu `pasangTrigger` ulang). Tombol WA di baris data mengirim ulang bukti, misalnya setelah nomor dikoreksi.
- **Kartu bukti pendaftaran:** halaman tautan (`#/vx/KODE`) berisi nama, tanggal, nomor, QR, dan catatan persiapan. NIK, paspor, dan NPWP tidak ditampilkan. Isi catatan diatur di Pengaturan → "Catatan di bukti Vaksin Internasional". Kartu diberi label bukan sertifikat vaksin (ICV).
- Isi pesan WA dapat diubah di menu Notifikasi WhatsApp (aktifkan "Fitur lama" di Pengaturan bila menunya belum tampil); bawaannya sudah siap pakai.

**Cara pasang**
1. Ganti isi `Kode.gs`, `Pendaftaran.gs`, `Notifikasi.gs`, dan `Admin.gs` di Apps Script dengan file terbaru. Sheet baru `VaksinIntl` dibuat otomatis oleh versi ini. Jika muncul pesan "Sheet VaksinIntl tidak ditemukan", jalankan `migrasiSkema()` sekali dari editor Apps Script.
2. Deploy → Kelola deployment → Edit → Versi baru → Deploy.
3. Frontend: unggah isi ZIP ke repo GitHub **tanpa menimpa `js/config.js`**. Ada berkas baru `js/vaksin.js` dan `index.html` yang berubah.

---

## UPDATE — Laporan Vaksin Internasional digabung ke Laporan & Grafik

- Menu **Laporan & Grafik** kini punya tombol pilihan di atas: **Poli Exclusive | Vaksin Internasional**. Angka kedua poli tidak dijumlahkan. Filter periode, tombol Excel dan PDF mengikuti poli yang sedang dipilih.
- Tab "Laporan" di halaman Vaksin Internasional dihapus (halaman itu kini khusus data); ada tombol pintasan ke Laporan & Grafik.
- **Tautan atasan (rahasia)** kini menampilkan kedua poli dengan tombol pilihan yang sama. Kode tautan tidak berubah; yang sudah dibagikan tetap berlaku. Untuk Vaksin, atasan hanya melihat angka agregat (tanpa nama/NIK/paspor).
- Perbaikan kecil: di halaman tautan atasan, filter **Tahun** sebelumnya bentrok id dengan tab; sudah dibetulkan.

**Cara pasang:** unggah frontend (jangan timpa `js/config.js`); backend: ganti `Pendaftaran.gs` di Apps Script → Deploy → Kelola deployment → Edit → Versi baru → Deploy.

---

## UPDATE — Paket Vaksin Internasional (sesuai poster)

- Formulir vaksin punya pilihan **Paket**: Meningitis; Polio; Influenza; Meningitis & Polio; Meningitis & Influenza; Meningitis, Polio & Influenza.
- Memilih paket mengisi otomatis **Nama vaksin 1–3**: Menivax (Meningitis), IPV Polio (Polio), Influenza. Nama masih bisa diubah petugas. **No Batch** diisi per vaksin.
- Excel kini punya 3 pasang NAMA VAKSIN + NO BATCH. Laporan menghitung dosis per nama vaksin dan jumlah per paket.
- Ganti merek (mis. Influenza): **Pengaturan → "Nama vaksin per paket"**, tanpa pasang ulang.
- Kolom baru (Vaksin3, Batch3, Paket) ditambahkan otomatis ke sheet VaksinIntl. Data lama tidak berubah. Harga paket tidak dimasukkan.

**Cara pasang:** unggah frontend (jangan timpa `js/config.js`); ganti `Kode.gs`, `Admin.gs`, `Pendaftaran.gs` di Apps Script → Deploy → Kelola deployment → Edit → Versi baru → Deploy.

---

## UPDATE — Jam pelayanan, kolom vaksin sesuai paket, batch diisi belakangan

- **Jam pelayanan** (diketik bebas, mis. `09.30`; `9:30` dan `09.30 WIB` dirapikan jadi `09.30`). Tampil di tabel, Excel (kolom **JAM** setelah TGL PELAYANAN), kartu bukti, dan pesan WhatsApp ("…Kamis, 24 Desember 2026 pukul 09.30 WIB"). Kosong = pesan tanpa kata "pukul". Data diurutkan menurut jam.
- **Template WA:** variabel baru `{pukul}` (berisi " pukul 09.30 WIB", atau kosong) dan `{jam}` (berisi "09.30 WIB"). Template bawaan sudah memakai `{pukul}`. Bila Anda pernah mengubah template Vaksin di *Notifikasi WhatsApp*, tambahkan `{pukul}` sesudah `{tanggal}` secara manual.
- **Kolom nama vaksin** mengikuti paket: belum pilih paket = tidak tampil; paket 1 vaksin = 1 kolom; 2 = 2 kolom; 3 = 3 kolom.
- **No Batch** tidak ada di formulir pendaftaran; muncul saat data dibuka untuk diubah (isi setelah pasien divaksin). Di tabel, vaksin tanpa batch diberi tulisan "batch belum diisi", dan judul halaman menampilkan jumlahnya.

**Cara pasang:** unggah frontend (jangan timpa `js/config.js`); ganti `Kode.gs`, `Notifikasi.gs`, `Pendaftaran.gs` di Apps Script → Deploy → Kelola deployment → Edit → Versi baru → Deploy. Kolom `Jam` ditambahkan otomatis ke sheet VaksinIntl.

---

## UPDATE — Tautan atasan: pilihan poli di atas, tab di bawahnya

- Urutan baru: **Poli Exclusive | Vaksin Internasional** (paling atas) → tab **Laporan & Grafik | Data Pendaftaran** → isi halaman. Berlaku untuk kedua poli.
- **Data Pendaftaran Vaksin** (hanya tampil, dengan cari, rentang tanggal, Excel, PDF) menampilkan: tanggal, jam, nama, nomor pendaftaran, paket, nama vaksin dan batch. NIK, paspor, NPWP, no WA, email, dan kode bukti **tidak** dikirim ke tautan atasan. Pencarian dengan angka panjang (NIK/WA) diabaikan.
- Kode tautan tidak berubah; tautan yang sudah dibagikan tetap berlaku.

**Cara pasang:** unggah frontend (jangan timpa `js/config.js`); ganti `Pendaftaran.gs` di Apps Script → Deploy → Kelola deployment → Edit → Versi baru → Deploy.
