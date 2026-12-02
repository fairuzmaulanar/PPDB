# Panduan Instalasi — NC Hub: Profil Sekolah & PPDB

Panduan ini untuk pemula. Ikuti urutannya. Waktu total sekitar 45–60 menit.

Aplikasi terdiri dari dua bagian:

| Bagian | Isi | Dipasang di |
|---|---|---|
| **Backend** | 8 berkas `.gs` + `appsscript.json` | Google Apps Script (akun Google sekolah) |
| **Frontend** | Folder `ppdb-hub` (isi ZIP) | GitHub Pages (gratis) |

> 💡 **Ingin mencoba dulu tanpa server?** Ekstrak ZIP, lalu buka `index.html` dengan ekstensi Live Server atau unggah ke GitHub Pages tanpa mengisi `GAS_URL`. Aplikasi otomatis berjalan dalam **Mode Demo** (data contoh di browser). Dashboard: `admin.html` → pilih "Masuk sebagai Superadmin".

---

## Tahap 1 — Pasang Backend di Google Apps Script

### 1.1 Buat proyek
1. Buka **https://script.google.com** dengan akun Google sekolah (akun ini menjadi **Superadmin pertama**).
2. Klik **Proyek baru**. Ganti nama proyek (kiri atas) menjadi `NC Hub PPDB`.

### 1.2 Salin berkas backend
1. Di editor, klik ikon **⚙️ Setelan proyek** (kiri) → centang **Tampilkan file manifes "appsscript.json" di editor**.
2. Kembali ke **Editor** (ikon `< >`). Buka `appsscript.json`, hapus isinya, tempel isi berkas `appsscript.json` dari paket ini.
3. Buka `Kode.gs` (bawaan: `Code.gs`), hapus isinya, tempel isi `Kode.gs`.
4. Untuk berkas lainnya, klik **＋ → Skrip**, beri nama **tanpa `.gs`**, lalu tempel isinya:
   `Auth`, `Publik`, `Admin`, `Notifikasi`, `Migrasi`, `Setup`, `Seed`.
5. Klik **💾 Simpan** (Ctrl+S).

### 1.3 Jalankan auto-setup (sekali saja)
1. Di bilah atas, pilih fungsi **`setupAppEnvironment`** lalu klik **▶ Jalankan**.
2. Muncul permintaan izin → **Tinjau izin** → pilih akun → **Lanjutan → Buka NC Hub PPDB (tidak aman)** → **Izinkan**.
   (Peringatan ini normal untuk skrip buatan sendiri.)
3. Buka **Log eksekusi**. Anda akan melihat:
   - 📄 URL spreadsheet database & 📁 folder Drive yang dibuat otomatis.
   - 🔐 **Username & sandi AKSES DARURAT** → **catat sekarang di tempat aman**. Sandi hanya tampil sekali.
4. Setup bersifat **idempoten**: aman dijalankan ulang (tidak menimpa data, tidak membuat dummy ganda, tidak mengganti rahasia).

Yang dibuat otomatis: 17 sheet berheader, data dummy (`is_dummy=TRUE`), 6 template notifikasi, akun Anda sebagai Superadmin, rahasia sesi, dan 2 trigger (antrean notifikasi tiap 1 menit + pemeliharaan harian).

### 1.4 Deploy sebagai Web App
1. Klik **Terapkan (Deploy) → Deployment baru**.
2. Ikon roda gigi → pilih **Aplikasi web**.
3. Isi:
   - **Deskripsi:** `v1.0.0`
   - **Jalankan sebagai:** **Saya** (email Anda)
   - **Siapa yang memiliki akses:** **Siapa saja** (*Anyone*)
4. Klik **Terapkan** → salin **URL aplikasi web** yang berakhiran **`/exec`**.

> ⚠️ Setiap kali kode `.gs` diubah: **Terapkan → Kelola deployment → ✏️ Edit → Versi: Versi baru → Terapkan**. Dengan cara ini URL `/exec` **tidak berubah**. Jangan membuat "Deployment baru" lagi.

---

## Tahap 2 — Siapkan Login Google (OAuth 2.0)

Login dashboard memakai tombol "Masuk dengan Google". Anda perlu satu **Client ID**.

1. Buka **https://console.cloud.google.com** (akun yang sama) → buat proyek baru, mis. `NC Hub PPDB`.
2. Menu **APIs & Services → OAuth consent screen**:
   - User type: **External** (atau **Internal** jika akun Google Workspace sekolah).
   - Isi nama aplikasi & email dukungan → Simpan.
3. Menu **APIs & Services → Credentials → + Create credentials → OAuth client ID**:
   - Application type: **Web application**
   - **Authorized JavaScript origins:** `https://USERNAME.github.io`
     (ganti `USERNAME` dengan username GitHub Anda; **tanpa** nama repo, **tanpa** garis miring di akhir)
   - Klik **Create** → salin **Client ID** (berakhiran `.apps.googleusercontent.com`).
4. Kembali ke Apps Script → **⚙️ Setelan proyek → Properti skrip → Tambahkan properti skrip**:
   - Properti: `GOOGLE_CLIENT_ID` · Nilai: *Client ID tadi* → **Simpan**.

> Client ID memang bersifat publik (Kelas B) — aman dikirim ke browser. **Rahasia** (token Fonnte, sandi darurat, secret sesi) **hanya** ada di Script Properties dan tidak pernah dikirim ke browser.

---

## Tahap 3 — Pasang Frontend di GitHub Pages

### 3.1 Isi alamat backend (sebelum upload!)
1. Ekstrak `ppdb-hub-frontend.zip`. Hasilnya folder **`ppdb-hub`** — di dalamnya langsung ada `index.html`, `admin.html`, folder `css/`, `js/`, `icons/`.
2. Buka **`ppdb-hub/js/config.js`** dengan Notepad, isi URL `/exec` dari Tahap 1.4:
   ```js
   const GAS_URL = 'https://script.google.com/macros/s/AKfy.../exec';
   ```
   Simpan. Ini **satu-satunya** konfigurasi frontend.

### 3.2 Instal Git & buat repository
1. Instal Git: Windows → https://git-scm.com/download/win (pengaturan default). Cek di PowerShell: `git --version`.
2. Atur identitas (sekali seumur komputer):
   ```bash
   git config --global user.name "Nama Anda"
   git config --global user.email "email-akun-github@contoh.com"
   ```
3. Di github.com: **+ → New repository** → nama mis. `ppdb-sekolah` → **Public** → **jangan** centang README/.gitignore/license → **Create repository**.

### 3.3 Upload lewat terminal (bukan "Upload files" di web)
> ❗ Folder kerja = **folder `ppdb-hub` hasil ekstrak** (yang langsung berisi `index.html`). Jangan satu level di atasnya.

Cara cepat membuka terminal di folder yang benar: buka folder `ppdb-hub` di File Explorer → klik address bar → ketik `powershell` → Enter.

Periksa dulu:
```powershell
dir
```
✅ Harus terlihat `index.html`, `admin.html`, `css`, `js`, `icons`. Jika yang terlihat folder `ppdb-hub`, masuk dulu: `cd ppdb-hub`.

Lalu jalankan **satu per satu**:
```bash
git init
git add .
git commit -m "Upload pertama"
git branch -M main
git remote add origin https://github.com/USERNAME/ppdb-sekolah.git
git push -u origin main
```
- Saat diminta **Password**, tempel **Personal Access Token** (bukan sandi GitHub). Layar memang **tidak menampilkan apa pun** saat menempel — itu normal, tekan Enter.
- Membuat token: https://github.com/settings/tokens → **Generate new token (classic)** → centang **repo** → Generate → salin `ghp_...`.
- Sukses bila muncul `Writing objects: 100%` dan `* [new branch] main -> main`.

### 3.4 Aktifkan GitHub Pages
Repo → **Settings → Pages**: Source **Deploy from a branch** · Branch **main** · Folder **/ (root)** → **Save**. Centang **Enforce HTTPS**.
Tunggu 1–2 menit → situs aktif di `https://USERNAME.github.io/ppdb-sekolah/`.

- Situs publik: `https://USERNAME.github.io/ppdb-sekolah/`
- Dashboard: `https://USERNAME.github.io/ppdb-sekolah/admin.html`
- Akses darurat (jangan dibagikan): `.../admin.html#/darurat`

### 3.5 Update di kemudian hari
```bash
git add .
git commit -m "Perbarui tampilan"
git push
```
Jika halaman masih versi lama: **Ctrl+Shift+R** atau buka jendela Incognito.

---

## Tahap 4 — Konfigurasi di Dashboard

1. Buka `admin.html` → **Masuk dengan Google** (akun yang menjalankan setup).
2. **Notifikasi** → tempel **token Fonnte** (dari https://md.fonnte.com → Device → Token) → Simpan → **Uji Kirim WhatsApp** & **Uji Kirim Email**.
3. **Setelan** → isi identitas sekolah, logo, warna, mode tema, **URL situs publik** (dipakai untuk tautan cek status di WA/email) → Simpan.
4. **Akses** → tambah akun Google staf (role **Admin** hanya bisa membuka Setelan & Akses).
5. **PPDB** → buat/ubah gelombang, kuota, tanggal buka–tutup.
6. **Form** → rancang formulir (seret komponen, atur wajib/opsional, jenis & batas berkas) → **Simpan & Publikasikan**.
7. **Konten** → ganti hero, profil, prestasi, fasilitas, berita, kegiatan, biaya, kontak & peta.

### Checklist go-live
- [ ] Konten asli sudah dimasukkan.
- [ ] Periode & formulir PPDB sudah benar (uji isi formulir dari HP).
- [ ] Uji kirim WA & email berhasil.
- [ ] **Setelan → Zona Berbahaya → Hapus Semua Data Dummy** (hanya menghapus baris `is_dummy=TRUE` + gambar contoh).
- [ ] Sandi darurat tersimpan aman; URL `#/darurat` tidak dibagikan.

---

## Migrasi dari Versi Lama (opsional)
**Setelan → Migrasi Data** → tempel URL spreadsheet lama (akun Google yang sama) → **Pindai (dry-run)** untuk melihat jumlah tambah/perbarui/lewati → **Jalankan impor**. Spreadsheet lama hanya dibaca. Kolom dicocokkan berdasarkan nama header. Proses aman diulang (cocok untuk sinkronisasi terakhir sebelum pindah). Status pendaftar di aplikasi baru tidak akan ditimpa.

Alternatif dari editor: jalankan `migrasiManual('ID_SPREADSHEET_LAMA', true)` untuk pindai, lalu `false` untuk menulis.

---

## Fungsi Editor yang Berguna
| Fungsi | Kegunaan |
|---|---|
| `setupAppEnvironment` | Setup awal / perbaikan struktur (idempoten) |
| `cekKonfigurasi` | Melihat status konfigurasi (rahasia tampil tersamar) |
| `resetAksesDarurat` | Membuat sandi darurat baru (tampil di log) |
| `rotasiSecretSesi` | Mengakhiri semua sesi login aktif |
| `prosesAntrianNotif` | Memproses antrean notifikasi secara manual |

---

## Pemecahan Masalah

| Gejala | Penyebab & solusi |
|---|---|
| Situs menampilkan **Mode Demo** | `GAS_URL` di `js/config.js` belum diisi/salah. Isi URL `/exec`, lalu push ulang. |
| "Tidak dapat terhubung ke server" | Deployment belum **Siapa saja**, atau URL salah. Buka URL `/exec?action=ping` di browser: harus muncul `{"success":true,...}`. |
| Perubahan `.gs` tidak berlaku | Lakukan **Kelola deployment → Edit → Versi baru**. |
| Tombol Google tidak muncul / error `origin_mismatch` | Tambahkan `https://USERNAME.github.io` di *Authorized JavaScript origins*, tunggu ±5 menit. |
| "Akun ... tidak terdaftar" | Tambahkan email itu di **Akses**, atau login darurat lalu tambahkan. |
| Gambar tidak tampil | File Drive harus bisa dilihat publik. Akun Workspace yang melarang berbagi publik membuat gambar privat; minta admin domain mengizinkan berbagi "siapa saja yang memiliki link". |
| WA gagal "Token Fonnte belum diatur" | Isi token di menu Notifikasi. Gagal lain dicoba ulang otomatis maks. 3×. |
| Email gagal "kuota habis" | Gmail biasa ±100 penerima/hari. Antrean akan mencoba lagi; gunakan Google Workspace untuk kuota lebih besar. |
| Halaman 404 di GitHub Pages | `index.html` tidak berada di root repo. Push ulang dari folder `ppdb-hub` (lihat Tahap 3.3). |
| CSS/JS tidak termuat | Struktur folder rusak (upload via web). Push ulang lewat terminal. |

---

## Catatan Keamanan & Performa
- **Rahasia hanya di Script Properties**: `FONNTE_TOKEN`, `SESSION_SECRET`, `EMERGENCY_PASS_HASH` + `EMERGENCY_SALT`. Tidak ada di kode, sheet, log, atau respons API.
- **Sesi HMAC-SHA256** 12 jam, dapat dicabut (nonaktifkan akun = sesi langsung berakhir).
- **RBAC di server** pada setiap aksi; Admin terbatas tidak bisa membuka modul Superadmin walau mengetik URL.
- **Akses darurat**: hash 300× + salt, terkunci 15 menit setelah 5× gagal, semua percobaan tercatat.
- **Anti injeksi formula** Sheets & escaping HTML di frontend (anti-XSS).
- **Cepat**: data publik di-cache berversi (CacheService + chunking), dashboard memakai 1 panggilan bootstrap + 1 batch prefetch, perpindahan menu dirender dari memori, tulis memakai *optimistic UI* + `reqId` idempoten, notifikasi dikirim di luar jalur respons.
- **PWA**: dapat dipasang di HP (tombol "Pasang Aplikasi" di footer), aset tersimpan offline; data API selalu segar.
