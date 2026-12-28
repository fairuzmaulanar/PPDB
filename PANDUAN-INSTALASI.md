# Panduan Instalasi NC Hub: Profil Sekolah & PPDB

Panduan ini untuk pemula. Ikuti urutannya. Waktu total sekitar 45–60 menit.

Aplikasi terdiri dari dua bagian:

| Bagian | Isi | Dipasang di |
|---|---|---|
| **Backend** | 9 berkas `.gs` + `appsscript.json` | Google Apps Script (akun Google sekolah) |
| **Frontend** | Folder `ppdb-hub` (isi ZIP) | Vercel atau GitHub Pages (gratis) |

> 🔄 **Sudah memasang versi sebelumnya?** Langsung ke bagian [Pembaruan ke v1.7](#pembaruan-ke-v17-struktur-organisasi-sambutan-tiap-jenjang-dan-alur-lengkap-orang-tua). Dari v1.3 ke atas cukup kerjakan bagian itu saja. Dari versi sebelum v1.2, baca dulu [v1.2](#pembaruan-ke-v12-keamanan--go-live).

> 💡 **Ingin mencoba dulu tanpa server?** Ekstrak ZIP, lalu buka `index.html` dengan ekstensi Live Server atau unggah ke GitHub Pages tanpa mengisi `GAS_URL`. Aplikasi otomatis berjalan dalam **Mode Demo** (data contoh di browser). Dashboard: `admin.html` → pilih "Masuk sebagai Superadmin".

---

## Tahap 1: Pasang Backend di Google Apps Script

### 1.1 Buat proyek
1. Buka **https://script.google.com** dengan akun Google sekolah (akun ini menjadi **Superadmin pertama**).
2. Klik **Proyek baru**. Ganti nama proyek (kiri atas) menjadi `NC Hub PPDB`.

### 1.2 Salin berkas backend
1. Di editor, klik ikon **⚙️ Setelan proyek** (kiri) → centang **Tampilkan file manifes "appsscript.json" di editor**.
2. Kembali ke **Editor** (ikon `< >`). Buka `appsscript.json`, hapus isinya, tempel isi berkas `appsscript.json` dari paket ini.
3. Buka `Kode.gs` (bawaan: `Code.gs`), hapus isinya, tempel isi `Kode.gs`.
4. Untuk berkas lainnya, klik **＋ → Skrip**, beri nama **tanpa `.gs`**, lalu tempel isinya:
   `Auth`, `Publik`, `Admin`, `Notifikasi`, `Keamanan`, `Migrasi`, `Setup`, `Seed`.
5. Klik **💾 Simpan** (Ctrl+S).

### 1.3 Jalankan auto-setup (sekali saja)
1. Di bilah atas, pilih fungsi **`setupAppEnvironment`** lalu klik **▶ Jalankan**.
2. Muncul permintaan izin → **Tinjau izin** → pilih akun → **Lanjutan → Buka NC Hub PPDB (tidak aman)** → **Izinkan**.
   (Peringatan ini normal untuk skrip buatan sendiri.)
3. Buka **Log eksekusi**. Anda akan melihat:
   - 📄 URL spreadsheet database & 📁 folder Drive yang dibuat otomatis.
   - 🔐 **Username & sandi AKSES DARURAT** → **catat sekarang di tempat aman**. Sandi hanya tampil sekali.
4. Setup bersifat **idempoten**: aman dijalankan ulang (tidak menimpa data, tidak membuat dummy ganda, tidak mengganti rahasia).

Yang dibuat otomatis: 17 sheet berheader, data dummy (`is_dummy=TRUE`), 6 template notifikasi, akun Anda sebagai Superadmin, rahasia sesi, dan 2 trigger (antrean notifikasi tiap 1 menit + pemeliharaan & **cadangan database harian** pukul 02.00).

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

## Tahap 2: Siapkan Login Google (OAuth 2.0)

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

> Client ID memang bersifat publik (Kelas B), jadi aman dikirim ke browser. **Rahasia** (token Fonnte, sandi darurat, secret sesi) **hanya** ada di Script Properties dan tidak pernah dikirim ke browser.

---

## Tahap 3: Pasang Frontend di GitHub Pages

### 3.1 Isi alamat backend (sebelum upload!)
1. Ekstrak `ppdb-hub-frontend.zip`. Hasilnya folder **`ppdb-hub`**. Di dalamnya langsung ada `index.html`, `admin.html`, folder `css/`, `js/`, `fonts/`, `icons/`.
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
- Saat diminta **Password**, tempel **Personal Access Token** (bukan sandi GitHub). Layar memang **tidak menampilkan apa pun** saat menempel: itu normal, tekan Enter.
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

## Tahap 4: Konfigurasi di Dashboard

1. Buka `admin.html` → **Masuk dengan Google** (akun yang menjalankan setup).
2. **Notifikasi** → tempel **token Fonnte** (dari https://md.fonnte.com → Device → Token) → Simpan → **Uji Kirim WhatsApp** & **Uji Kirim Email**.
3. **Setelan** → isi identitas sekolah, logo, warna, mode tema, **URL situs publik** (dipakai untuk tautan cek status di WA/email) → Simpan.
4. **Akses** → tambah akun Google staf (role **Admin** hanya bisa membuka Setelan & Akses).
5. **PPDB** → buat/ubah gelombang, kuota, tanggal buka–tutup.
6. **Form** → rancang formulir (seret komponen, atur wajib/opsional, jenis & batas berkas) → **Simpan & Publikasikan**.
7. **Konten** → ganti hero, jenjang, profil, guru, prestasi, fasilitas, ekstrakurikuler, berita, agenda, galeri kegiatan, testimoni, biaya, tanya jawab, mitra, kontak & peta. **Setelan** → isi sambutan kepala sekolah, identitas resmi (tahun berdiri, yayasan, SK akreditasi), dan video profil.

8. **Go-Live** → buka halaman ini dan bereskan semua tanda **merah**, lalu sebanyak mungkin tanda **kuning** (lihat bagian berikut).

### Checklist go-live
Menu **Go-Live** di dashboard memeriksa semuanya secara otomatis (15 butir). Yang perlu Anda kerjakan:
- [ ] Kontak sekolah (alamat, telepon, email, WhatsApp) sudah diisi.
- [ ] Konten asli sudah dimasukkan; **Setelan → Zona Berbahaya → Hapus Semua Data Dummy**.
- [ ] Periode & formulir PPDB sudah benar (uji isi formulir dari HP).
- [ ] Uji kirim WA & email berhasil.
- [ ] **Kebijakan privasi** ditinjau & disimpan (Go-Live → Kebijakan Privasi).
- [ ] **CAPTCHA** aktif (lihat [Mengaktifkan CAPTCHA](#mengaktifkan-captcha-cloudflare-turnstile)).
- [ ] Spreadsheet & folder Drive **tidak** dibagikan "siapa saja yang punya link".
- [ ] Ada **cadangan** database (otomatis tiap malam, atau klik *Cadangkan sekarang*).
- [ ] **Uji beban** sudah dijalankan, lalu data uji dibersihkan.
- [ ] Sandi darurat tersimpan aman; URL `#/darurat` tidak dibagikan.
- [ ] Idealnya sistem berjalan di **akun Google Workspace milik sekolah** (lihat [Pindah ke Akun Workspace](#pindah-ke-akun-google-workspace-sekolah)).

---

## Pembaruan ke v1.7: Struktur Organisasi, Sambutan Tiap Jenjang, dan Alur Lengkap Orang Tua

Bisa langsung dari v1.3 sampai v1.6. **Sudah memasang v1.6?** Di Langkah 1 cukup ganti `Kode` dan `Admin`, berkas lainnya sama. **Sudah v1.7.0?** Lewati Langkah 1, backend v1.7.1 tidak berubah. Kerjakan **backend dulu, baru frontend**. Data, foto, dan setelan sekolah tidak hilang.

### Langkah 1: Backend (Apps Script)
1. Buka proyek Apps Script yang sudah ada. **Jangan buat proyek baru.**
2. Ganti seluruh isi 9 berkas `.gs` (`Kode`, `Auth`, `Publik`, `Admin`, `Notifikasi`, `Keamanan`, `Migrasi`, `Setup`, `Seed`) dengan isi yang baru. `appsscript.json` tidak berubah sejak v1.0.
3. Klik **Deploy → Kelola deployment → ikon pensil → Versi: Versi baru → Deploy**. Alamat `/exec` tetap sama.
4. Tidak perlu menjalankan setup lagi. Kolom dan templat pesan baru dibuat sendiri saat situs pertama kali dibuka.

### Langkah 2: Frontend (GitHub, lalu Vercel otomatis)
1. Ekstrak `ppdb-hub-pembaruan.zip`, salin **semua** isinya ke folder proyek, pilih **Replace**. Folder baru: `api/` dan `fonts/`. Berkas baru: `404.html` dan `.vercelignore`.
2. `js/config.js` tidak ada di paket, jadi alamat server Anda tidak tertimpa.
3. Jalankan `git add .`, `git commit -m "v1.7"`, `git push`. Vercel memperbarui situs dalam 1 sampai 2 menit.
4. Buka `alamat-situs/api/sehat`. Tulisan `"sehat":true` berarti situs dan server sudah tersambung.

Kalau situs bermasalah setelah pembaruan: di Vercel buka **Deployments**, pilih yang sebelumnya, lalu **Instant Rollback**.

### Situs terlihat belum berubah?
Bagian tanpa isi disembunyikan dari pengunjung. Buka dashboard, halaman **Ringkasan**: kartu **bagian belum diisi** menyebut apa saja yang kosong dan membawa Anda ke isiannya. Tombol **Tampilkan isi contoh** (v1.7.1) mengisi bagian kosong dengan contoh berlabel. Contoh itu hanya digambar di browser, tidak masuk ke database, dan hilang sendiri begitu bagiannya diisi. Kontak, testimoni, mitra, akreditasi, dan jumlah siswa tidak pernah dicontohkan. Sembunyikan isi contoh sebelum alamat situs dibagikan ke orang tua.

### Mengisi struktur organisasi dan sambutan
Buka **Konten → Guru & Staf**.
1. Buka satu orang, pilih **Bagian** (Yayasan, Kepala sekolah, Wakil kepala sekolah, Tata usaha, Layanan siswa, Guru, atau Komite sekolah) dan **Jenjang**. Orang yang belum dipilih bagiannya dikelompokkan dari jabatannya.
2. Isi **Mengurus apa** dengan satu kalimat, misalnya "Izin siswa, tata tertib, dan ekstrakurikuler".
3. Untuk pimpinan, isi **Sambutan**. Bila yang menulis sambutan lebih dari satu, beranda menampilkan pilihan Kepala SD, Kepala SMP, dan seterusnya. Bila kepala sekolahnya satu, cukup isi di **Setelan → Sambutan Kepala Sekolah** seperti biasa.
4. Halaman **Struktur organisasi** muncul di menu Sekolah setelah ada minimal dua orang selain guru.

Jangan menulis nomor HP atau alamat rumah, karena halaman ini bisa dibaca siapa saja. Minta izin sebelum memasang foto.

### Yang berubah

| Bagian | Sebelumnya | Sekarang |
|---|---|---|
| Struktur organisasi | Tidak ada | Bagan dan daftar pimpinan, wakil, tata usaha, layanan siswa, komite, dan guru (v1.7) |
| Sambutan | Satu orang | Bisa satu untuk tiap jenjang (v1.7) |
| Halaman guru | Satu daftar | Dikelompokkan per jenjang (v1.7) |
| Cek status | Email siapa pun bisa membuka token, status, dan catatan | Hanya token. Lupa token: dikirim ke email terdaftar |
| Berkas salah | Orang tua mendaftar ulang dari awal | Status **Perlu Perbaikan**: panitia memilih berkas, orang tua mengunggah penggantinya |
| Bukti pendaftaran | Hanya token | PDF satu halaman dengan QR |
| Jadwal tes | Tidak ada | Diatur per pendaftar atau banyak sekaligus, dikabarkan lewat WhatsApp dan email |
| Daftar ulang | Tidak ada | Batas, biaya, rekening, dan unggah bukti bayar. **Mati sampai Anda nyalakan** |
| Tautan berita | `/#/berita/...` tanpa gambar di WhatsApp | `/berita/...` dengan judul dan gambar. Tautan lama tetap terbuka |
| Google | Seluruh situs terbaca satu halaman | Tiap berita punya alamat sendiri, ada `sitemap.xml` |
| Isi beranda | Menunggu server Google di kunjungan pertama | Salinan terakhir disimpan di Vercel |
| Data yang tidak diterima | Harus dihapus manual | Bisa dihapus otomatis sesuai masa simpan. **Mati sampai Anda nyalakan** |
| Penghapusan data | Masih tersisa di salinan cadangan | Salinan cadangan ikut dibersihkan malam harinya |
| Pendaftaran gagal | Tidak ada yang tahu | Superadmin mendapat email |

### Setelan yang perlu Anda putuskan
1. **PPDB → ikon pensil pada gelombang → Daftar ulang**: nyalakan bila sekolah memakainya, lalu isi batas, biaya, rekening, dan petunjuk.
2. **Go-Live → Kebijakan Privasi → Hapus otomatis tiap malam**: nyalakan setelah masa simpannya disetujui sekolah. Yang terhapus: data dan berkas pendaftar yang **tidak** diterima.
3. **Notifikasi → Editor Template**: ada dua templat baru, Jadwal Tes dan Daftar Ulang.

### Pemantauan (opsional)
Daftarkan `alamat-situs/api/sehat` di layanan pemantau seperti UptimeRobot. Layanan itu mengirim email kalau server tidak menjawab.

### Cadangan di akun Google kedua (opsional, disarankan)
Cadangan harian ada di akun yang sama dengan data aslinya. Kalau akun itu terkunci, keduanya hilang. Berkas `CadanganAkunKedua.gs` menyalin database dan berkas pendaftar ke akun Google lain setiap malam. Cara memasangnya tertulis di bagian atas berkas itu. Akun kedua ikut menyimpan data anak, jadi pakai akun milik sekolah dan batasi siapa yang bisa membukanya.

### Alamat resmi sekolah (opsional)
Di Vercel buka **Settings → Domains**, tambahkan alamat sekolah (misalnya `ppdb.nama-sekolah.sch.id`), lalu ikuti petunjuk DNS-nya. Setelah aktif, isi alamat itu di **Setelan → URL situs**, dan tambahkan juga di Google Cloud (Authorized JavaScript origins) dan Cloudflare Turnstile bila dipakai.

---

## Pembaruan ke v1.5: Tampilan Baru dan Isi Contoh Berlabel

**Yang berubah di situs**

| Dulu | Sekarang |
|---|---|
| Testimoni, nama guru, prestasi, berita, dan angka karangan tampil seperti fakta | Tidak tampil sampai Anda isi. Bagian yang masih contoh diberi label **Isi contoh** |
| Nomor WhatsApp dan akun medsos contoh bisa diklik | Tidak tampil sampai diisi |
| Foto utama berganti sendiri | Pengunjung yang menggantinya lewat tombol |
| Beranda sangat panjang di HP | Lebih pendek. Guru, fasilitas, kegiatan, prestasi, berita, dan ekskul punya halaman sendiri |
| Judul kosong saat data belum datang | Kerangka muat, lalu pesan yang jelas dan tombol **Muat ulang** bila server gagal |

**Cara memperbarui** (frontend dulu, lalu backend):
1. **Frontend:** salin isi paket `ppdb-hub-v1.5-pembaruan` ke folder proyek, pilih **Replace**, lalu `git add .`, `git commit -m "v1.5"`, dan `git push`. `js/config.js` tidak ada di paket, jadi `GAS_URL` Anda aman.
2. **Backend:** ganti isi **sembilan** berkas `.gs` (`Kode`, `Auth`, `Publik`, `Admin`, `Notifikasi`, `Keamanan`, `Migrasi`, `Setup`, `Seed`), lalu **Deploy → Kelola deployment → Edit → Versi baru → Deploy**.
3. Buka situs dan tekan **Ctrl+Shift+R** (di HP: muat ulang 2 kali). Pembersihan isi contoh berjalan sendiri pada kunjungan pertama.

**Yang terjadi pada data Anda**
- Isi yang sudah Anda ubah **tetap ada** dan dianggap data sekolah.
- Isi contoh lama yang belum diubah diganti teks petunjuk, disembunyikan, atau dikosongkan. Tidak ada baris yang dihapus.
- Pendaftar, periode, formulir, dan akun tidak disentuh.

> ⚠️ **Kesalahan lama yang diperbaiki.** Sebelum v1.5, baris contoh yang sudah Anda ubah masih bertanda dummy, sehingga **Hapus Semua Data Dummy** ikut menghapusnya. Jangan tekan tombol itu sebelum backend v1.5 terpasang.

**Urutan mengisi yang disarankan:** Konten → Kontak, Setelan → Identitas, Konten → Biaya, Konten → Guru, lalu prestasi dan berita. Setiap baris contoh yang Anda ubah langsung tampil sebagai data sekolah.

**Sudah memakai v1.5? Naik ke v1.5.2** (28 Desember 2026): cukup langkah 1 di atas. Salin seluruh isi paket termasuk folder baru **`fonts/`** dan `vercel.json`, lalu push. Berkas `.gs` tidak berubah, jadi langkah 2 dilewati.

| Diperbaiki di v1.5.2 | Akibatnya bagi pemakai |
|---|---|
| Ketikan di jendela dashboard hilang saat menekan area luar jendela | Muncul pertanyaan "Perubahan belum disimpan" dengan pilihan Buang atau Lanjut mengisi |
| Pesan "wajib diisi" dan pesan gagal tertutup jendela | Pesan tampil di dalam jendela, kolom yang kurang ditandai |
| Ukuran huruf tidak ikut setelan pengunjung | Orang tua yang memperbesar huruf di browser melihat huruf yang lebih besar |
| Isian otomatis browser bisa mengisi nama atau email orang tua ke kolom anak | Isian otomatis hanya aktif di kolom orang tua dan alamat |
| Huruf diambil dari server Google | Huruf ada di folder `fonts/` situs sendiri |

**Perlu menunjukkan situs penuh saat rapat?** Setelan → **Isi Contoh di Situs** → nyalakan. Semua contoh tampil dengan label. Matikan lagi sebelum situs diumumkan; Go-Live menandainya merah selama masih menyala.

---

## Pembaruan ke v1.4: Foto Contoh Sesuai Isi (v1.4.1)

Gambar acak lama (sepatu, hewan, pemandangan) diganti **40 foto yang sesuai isi tiap bagian**. Sebagian besar adalah foto sekolah Indonesia: siswa berseragam merah-putih, upacara bendera, kelas berbatik, dan Museum Nasional.

| Bagian | Foto contoh |
|---|---|
| Hero | Siswa SD bersorak di halaman sekolah; siswa mengangkat tangan di kelas |
| Tentang Kami | Gedung sekolah |
| Jenjang | Siswa SD berbatik di kelas · siswi SMP membaca · siswa SMA ujian |
| Sambutan & Guru | Potret kepala sekolah dan 8 guru (dipotong otomatis ke wajah) |
| Fasilitas (kini bisa berfoto) | Lab sains, lab komputer, perpustakaan, lapangan futsal, gamelan, kelas proyektor, UKS, bus antar jemput |
| Prestasi | Siswa di lab komputer, robotika, tari, debat, matematika, menanam pohon |
| Berita & Kegiatan | Seminar, aula, literasi, pentas seni, upacara Hari Guru, Museum Nasional, tarik tambang, pengajian, membatik, wisuda tahfidz |

Foto diambil dari **Unsplash** (lisensi Unsplash: bebas dipakai, termasuk untuk keperluan komersial, tanpa wajib mencantumkan nama fotografer). Ukurannya disesuaikan otomatis (format WebP/AVIF, lebar sesuai layar), sehingga halaman tetap ringan.

> ⚠️ **Ini tetap foto contoh, bukan foto sekolah Anda.** Orang tua yang melihat foto "guru" yang ternyata bukan guru Anda bisa merasa tertipu. Sebelum situs diumumkan, ganti foto contoh dengan foto asli sekolah. Dashboard membantu:
> - Menu **Konten**: setiap baris yang masih memakai foto stok diberi label **foto contoh**.
> - **Setelan → Sambutan Kepala Sekolah**: muncul peringatan bila foto kepala sekolah masih contoh.
> - **Kesiapan Go-Live**: butir baru **Foto asli sekolah** menghitung jumlah foto contoh per bagian.
> - **Hapus Semua Data Dummy** ikut menghapus semua foto contoh.

**Cara memperbarui** (frontend dulu, lalu backend):
1. **Frontend:** salin isi paket `ppdb-hub-v1.4-pembaruan` ke folder proyek → **Replace** → `git add .` → `git commit -m "v1.4 foto"` → `git push`. File `vercel.json` ikut diperbarui karena izin gambar dari `images.unsplash.com` harus ditambahkan. `js/config.js` tidak ikut di paket.
2. **Backend:** ganti isi `Kode`, `Admin`, `Keamanan`, `Publik`, dan `Seed` → **Deploy → Kelola deployment → Edit → Versi baru**.
3. **Selesai.** Sejak v1.4.1, pembaruan berjalan sendiri pada kunjungan pertama ke situs, jadi dashboard tidak perlu dibuka dulu. Muat ulang situs dengan **Ctrl+Shift+R**. Foto contoh dipasang satu kali, dengan aturan aman:
   - Gambar acak lama **diganti**. Gambar ini dikenali dari folder `_dummy`, nama file `nc-….jpg`, atau tautan picsum.
   - Baris contoh yang belum berfoto (jenjang, guru, fasilitas) **diisi**, tetapi hanya jika teksnya belum Anda ubah. Contoh: guru yang namanya sudah diganti ke guru asli tidak diberi foto stok.
   - **Foto yang Anda unggah sendiri tidak pernah disentuh.**
   - Jika data dummy sudah dihapus, tidak ada yang ditambahkan.

> **Sudah memasang v1.4.0 tetapi foto belum berubah?** Cukup ganti `Kode`, `Keamanan`, dan `Publik` dengan versi 1.4.1, lalu buat **Versi baru**. Frontend tidak perlu diubah. Bila setelah itu foto masih sama, buka editor Apps Script, pilih fungsi **`perbaruiFotoContoh`**, lalu klik **▶ Jalankan**. Log eksekusi menampilkan jumlah foto yang dipasang.

v1.4.1 juga memperbaiki bug v1.3: perubahan di **Guru, Jenjang, Testimoni, Ekskul, Agenda, FAQ, dan Mitra** sebelumnya baru tampil di situs setelah sampai 6 jam. Sekarang perubahan langsung tampil.

**Tips foto asli:** foto mendatar (landscape) minimal lebar 1600 px untuk hero, berita, dan kegiatan. Untuk guru, foto persegi dengan wajah di tengah. Untuk kepala sekolah, foto potret 4:5. Mintalah izin orang tua sebelum menampilkan wajah siswa.

---

## Pembaruan ke v1.3: Beranda Sekolah Lengkap

Beranda kini tersusun seperti website sekolah sungguhan:

| Bagian baru | Diisi di |
|---|---|
| Hero foto penuh + identitas (jenjang · lokasi · akreditasi) + tombol **Daftar PPDB** & **Jadwalkan Kunjungan** | Konten → Hero & Banner; Setelan → Identitas |
| Strip fakta: tahun berdiri, akreditasi, siswa, guru, prestasi | Setelan → Identitas Sekolah |
| Kartu **Jenjang** (SD/SMP/SMA) + tombol lihat biaya | Konten → Jenjang |
| **Sambutan Kepala Sekolah** (foto, nama, isi) | Setelan → Sambutan Kepala Sekolah |
| **Program Unggulan** (pengganti strip keunggulan) | Setelan → Program Unggulan |
| **Ekstrakurikuler** dengan saringan kategori | Konten → Ekstrakurikuler |
| **Video profil** (YouTube, dimuat saat diputar) | Setelan → Video Profil & Kunjungan |
| **Guru & Tenaga Pendidik** (foto atau inisial) | Konten → Guru & Staf |
| **Testimoni** orang tua & alumni | Konten → Testimoni |
| **Agenda sekolah** + kartu ajakan kunjungan | Konten → Agenda; Setelan → Info kunjungan |
| **Biaya ringkas** per jenjang + rincian di jendela | Konten → Biaya Pendidikan |
| **Tanya Jawab (FAQ)** | Konten → Tanya Jawab |
| **Mitra** (logo atau nama) | Konten → Mitra |
| Menu berkelompok: Profil · Akademik · Kabar · PPDB | otomatis |
| Footer: NPSN, akreditasi + SK, nama yayasan | Setelan → Identitas Sekolah |

Seksi yang kosong otomatis disembunyikan beserta tautan menunya. Tema **terang** kini menjadi bawaan.

**Cara memperbarui** (urutan sama seperti biasa: frontend dulu, lalu backend):
1. **Frontend:** salin isi paket `ppdb-hub-v1.3-pembaruan` ke folder proyek → **Replace** → `git add .` → `git commit -m "v1.3 beranda"` → `git push`. `js/config.js` tidak ikut di paket.
2. **Backend:** ganti isi `Kode`, `Admin`, `Publik`, `Keamanan`, `Setup`, dan `Seed` → **Deploy → Kelola deployment → Edit → Versi baru**.
3. **Buka dashboard sekali.** Saat itu 7 sheet baru (Jenjang, Guru, Testimoni, Ekskul, Agenda, Faq, Mitra) dibuat otomatis lengkap dengan **contoh isi** (bertanda dummy), pengaturan baru ditambahkan, mode tema `Ikut perangkat` diubah sekali menjadi `Terang`, dan koordinat peta yang rusak diperbaiki. Tidak perlu menjalankan `setupAppEnvironment`.
4. Ganti contoh isi dengan data asli sekolah, lalu **Setelan → Zona Berbahaya → Hapus Semua Data Dummy**. Nama kepala sekolah, yayasan, SK, tahun berdiri, dan info kunjungan **contoh** ikut dikosongkan bila belum Anda ubah.

**Foto adalah pekerjaan rumah terbesar.** (Sejak v1.4 tersedia foto contoh yang sesuai isi, tetapi tetap harus diganti.) Siapkan foto asli (bukan foto stok): hero 2–3 foto lebar (siswa di kelas, upacara, gerbang), 1 foto per jenjang, foto kepala sekolah (potret 4:5), foto guru (persegi), dan dokumentasi kegiatan. Unggah di Konten/Setelan; foto otomatis dikompres.

**Peta lokasi:** isi Latitude/Longitude dengan **titik** sebagai pemisah desimal (contoh `-6.2415` dan `106.8021`; salin dari Google Maps → klik kanan lokasi). Bila kosong, peta memakai alamat.

---

## Pembaruan ke v1.2: Keamanan & Go-Live

Versi ini menambah: persetujuan & halaman **Kebijakan Privasi** (UU PDP), **CAPTCHA** + honeypot anti-bot, **header keamanan** (CSP) untuk Vercel, **cadangan database harian**, menu **Go-Live** (daftar periksa otomatis), **uji beban**, dan tombol **hapus data pendaftar** atas permintaan. Data lama tidak diubah.

> ⚠️ **Urutan penting:** perbarui **frontend dulu (A)**, baru **backend (B)**, sebaiknya di luar jam pendaftaran. Backend baru mewajibkan centang persetujuan; frontend lama belum punya centang itu.

**A. Frontend (Vercel / GitHub)**, kerjakan lebih dulu
1. Salin isi paket pembaruan ke folder proyek Anda dan pilih **Replace**. Paket berisi `index.html`, `admin.html`, `sw.js`, `vercel.json` **(baru)**, `css/…`, dan `js/…` termasuk `js/tema-awal.js` **(baru)**.
2. **Jangan menimpa `js/config.js`** (berisi `GAS_URL` Anda; memang tidak ada di paket).
3. `git add .` → `git commit -m "v1.2 keamanan"` → `git push`. Vercel men-deploy otomatis ±1 menit.
4. Buka situs, tekan **Ctrl+Shift+R** (atau muat ulang 2× di HP).

**B. Backend (Apps Script)**, sesudah frontend, sekitar 5 menit
1. Buka proyek Apps Script Anda. Ganti isi berkas berikut dengan versi baru: `Kode`, `Auth`, `Publik`, `Admin`, `Setup`.
2. Klik **＋ → Skrip**, beri nama `Keamanan`, tempel isi `Keamanan.gs`.
3. `Notifikasi`, `Migrasi`, `Seed`, dan `appsscript.json` **tidak berubah**.
4. Simpan → **Deploy → Kelola deployment → ✏️ Edit → Versi: Versi baru → Deploy**. URL `/exec` tetap sama.
5. **Tidak perlu** menjalankan `setupAppEnvironment` lagi. Kolom baru (`persetujuan_pada`) ditambahkan otomatis saat Anda membuka dashboard, dan cadangan harian menumpang trigger yang sudah ada.

**C. Dashboard** → menu **Go-Live** → ikuti daftar periksa.

---

## Mengaktifkan CAPTCHA (Cloudflare Turnstile)
Gratis dan tanpa teka-teki gambar. Pengunjung biasanya cukup menunggu centang hijau.
1. Daftar/masuk di **https://dash.cloudflare.com** → menu **Turnstile** → **Add widget**.
2. **Widget name**: `PPDB Sekolah`. **Hostname**: domain situs Anda, misalnya `ppdbsekolah-kohl.vercel.app` (tanpa `https://`). Bila punya domain sendiri, tambahkan juga.
3. **Widget mode**: *Managed* → **Create**.
4. Salin **Site Key** dan **Secret Key**.
5. Dashboard → **Go-Live → CAPTCHA Anti-Bot** → tempel kedua kunci → **Simpan CAPTCHA**. Status berubah **Aktif**.
6. Uji: buka formulir pendaftaran di HP sampai langkah *Periksa lalu kirim*. Kotak verifikasi Cloudflare muncul di atas tombol kirim.

> Secret Key disimpan di Script Properties (`TURNSTILE_SECRET`) dan tidak pernah dikirim ke browser. Tanpa CAPTCHA pun formulir tetap dilindungi *honeypot* (kolom jebakan tersembunyi), batas waktu pengisian minimum, dan batas laju per perangkat.

---

## Kebijakan Privasi & Hak Penghapusan Data (UU PDP)
- Formulir kini **wajib** dicentang: *"Saya, orang tua/wali… menyetujui pengolahan data pribadi … sesuai Kebijakan Privasi"*. Waktu persetujuan tersimpan di kolom `persetujuan_pada`.
- Halaman publik `…/#/privasi` (tautan ada di footer & di samping centang persetujuan).
- Isi awal adalah **templat**: ubah di **Go-Live → Kebijakan Privasi**, tinjau bersama kepala sekolah/yayasan, lalu **Simpan**. Format: baris diawali `##` menjadi judul, `-` menjadi poin.
- **Permintaan hapus data** dari orang tua: **Pendaftar → buka detail → Hapus data**. Baris pendaftar, riwayat notifikasi, dan berkasnya dihapus; berkas Drive masuk Sampah (terhapus permanen otomatis setelah 30 hari). Tercatat di Audit Log tanpa nama.

> Templat ini bukan nasihat hukum. Sesuaikan dengan kebijakan sekolah dan peraturan yang berlaku.

---

## Cadangan & Pemulihan Database
- **Otomatis** setiap hari pukul 02.00: salinan spreadsheet disimpan di folder Drive **Cadangan_Database**, 14 salinan terbaru dipertahankan.
- **Manual**: Go-Live → **Cadangkan sekarang**, atau jalankan `cadangkanSekarang` dari editor.
- **Memulihkan**: buka salinan cadangan yang diinginkan → salin ID-nya dari URL (`/d/ID/edit`) → editor Apps Script → **Setelan proyek → Script Properties** → ganti nilai `SPREADSHEET_ID` dengan ID tersebut → buka ulang dashboard.
- Cadangan berisi data pribadi: jangan bagikan folder **Cadangan_Database** ke siapa pun.

---

## Uji Beban Sebelum Hari Pembukaan
Go-Live → **Uji Beban Pendaftaran**. Mulai dari **50 pendaftar, 10 bersamaan**, lalu naikkan (100/20, 200/30).
- Data uji ditandai `UJI BEBAN` + `is_dummy`, **tanpa** notifikasi WA/email dan **tidak** memakan kuota periode. Selalu klik **Bersihkan data uji** sesudahnya.
- Jalankan **di luar jam pendaftaran**: uji ikut memakai batas pengaman server 90 pendaftaran/menit.
- Cara membaca hasil:
  - **Ditolak "ramai"** = batas pengaman bekerja; pendaftar asli cukup mengulang 1 menit kemudian. Bila banyak, buka pendaftaran bertahap (per gelombang/jalur/jenjang).
  - **Gagal lain** = biasanya batas ±30 eksekusi bersamaan Apps Script. Kurangi kiriman bersamaan atau pindah ke akun Workspace.
  - **95% di bawah** = waktu tunggu yang dialami hampir semua pendaftar. Di bawah 5 detik tergolong baik.

---

## Pindah ke Akun Google Workspace Sekolah
Akun Gmail pribadi punya kuota kecil (email 100/hari) dan membuat sistem bergantung pada satu orang. Sebaiknya pindah **sebelum PPDB dibuka**, selagi pendaftar masih sedikit.
1. Dari akun **lama**, bagikan spreadsheet database ke akun Workspace sekolah sebagai **Pelihat** (Viewer).
2. Masuk ke **akun Workspace**, lalu ulangi **Tahap 1** (proyek Apps Script baru, salin 9 berkas, `setupAppEnvironment`, deploy) dan **Tahap 2** (Client ID Google).
3. Dashboard baru → **Setelan → Zona Berbahaya → Hapus Semua Data Dummy**.
4. **Setelan → Migrasi Data** → tempel URL spreadsheet lama → **Pindai** → **Jalankan impor**.
5. Isi ulang token Fonnte, kunci CAPTCHA, dan unggah ulang logo/gambar penting di **Konten** (gambar lama masih tampil selama file di akun lama tidak dihapus).
6. Ganti `GAS_URL` di `js/config.js` dengan URL `/exec` baru → push.
7. Bila sudah ada pendaftar dengan berkas: bagikan folder **Berkas_Pendaftar** di akun lama ke akun Workspace (Pelihat) agar berkas tetap bisa dibuka, atau unduh berkas yang diperlukan.

---

## Header Keamanan (Vercel)
`vercel.json` memasang **Content-Security-Policy** (hanya skrip/gambar/frame dari sumber yang dikenal), anti-clickjacking, `nosniff`, dan `no-cache` untuk `sw.js`/HTML agar pembaruan cepat sampai ke pengunjung.
- Bila nanti menambah embed lain (misalnya video YouTube), tambahkan domainnya di `frame-src` dalam `vercel.json`.
- Situs **tidak bisa** ditampilkan di dalam iframe situs lain (`frame-ancestors 'none'`). Bila ingin di-embed di website yayasan, ganti `'none'` dengan domain tersebut dan hapus header `X-Frame-Options`.
- GitHub Pages tidak membaca `vercel.json` (aman diabaikan; situs tetap berjalan).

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
| `cadangkanSekarang` | Membuat cadangan database sekarang (link di log) |
| `pemeliharaanHarian` | Menjalankan pemeliharaan + cadangan harian secara manual |

---

## Pemecahan Masalah

| Gejala | Penyebab & solusi |
|---|---|
| Setelah v1.5 bagian guru, prestasi, biaya, atau berita hilang | Bagian itu masih berisi contoh. Isi dengan data sekolah di **Konten**, atau nyalakan **Setelan → Isi Contoh di Situs** untuk presentasi. |
| Tombol WhatsApp dan Jadwalkan kunjungan tidak ada | Nomor WhatsApp belum diisi di **Setelan** atau **Konten → Kontak**. |
| Situs menampilkan **Mode Demo** | `GAS_URL` di `js/config.js` belum diisi/salah. Isi URL `/exec`, lalu push ulang. |
| Foto masih gambar acak lama setelah pembaruan | Pastikan backend sudah **Versi baru** (v1.4.1). Muat ulang situs dengan Ctrl+Shift+R. Bila masih sama, jalankan fungsi `perbaruiFotoContoh` di editor Apps Script. |
| Foto tidak muncul sama sekali (kotak biru polos) di Vercel | `vercel.json` belum versi 1.4: izin `images.unsplash.com` belum ada. Salin `vercel.json` dari paket, lalu push ulang. |
| "Tidak dapat terhubung ke server" | Deployment belum **Siapa saja**, atau URL salah. Buka URL `/exec?action=ping` di browser: harus muncul `{"success":true,...}`. |
| Perubahan `.gs` tidak berlaku | Lakukan **Kelola deployment → Edit → Versi baru**. |
| Tombol Google tidak muncul / error `origin_mismatch` | Tambahkan `https://USERNAME.github.io` di *Authorized JavaScript origins*, tunggu ±5 menit. |
| "Akun ... tidak terdaftar" | Tambahkan email itu di **Akses**, atau login darurat lalu tambahkan. |
| Gambar tidak tampil | File Drive harus bisa dilihat publik. Akun Workspace yang melarang berbagi publik membuat gambar privat; minta admin domain mengizinkan berbagi "siapa saja yang memiliki link". |
| WA gagal "Token Fonnte belum diatur" | Isi token di menu Notifikasi. Gagal lain dicoba ulang otomatis maks. 3×. |
| Email gagal "kuota habis" | Gmail biasa ±100 penerima/hari. Antrean akan mencoba lagi; gunakan Google Workspace untuk kuota lebih besar. |
| Halaman 404 di GitHub Pages | `index.html` tidak berada di root repo. Push ulang dari folder `ppdb-hub` (lihat Tahap 3.3). |
| CSS/JS tidak termuat | Struktur folder rusak (upload via web). Push ulang lewat terminal. |
| Pendaftar: "Selesaikan verifikasi keamanan (CAPTCHA)" tapi kotak verifikasi tidak muncul | Domain situs belum didaftarkan di widget Turnstile (Hostname). Tambahkan domain, atau nonaktifkan CAPTCHA sementara di Go-Live. |
| Pendaftar: "Centang persetujuan Kebijakan Privasi" | Frontend lama masih tersimpan di HP pendaftar. Minta muat ulang halaman 2×. |
| Peta/tombol Google/CAPTCHA tidak tampil setelah memasang `vercel.json` | Ada sumber baru yang belum diizinkan CSP. Buka F12 → Console, cari pesan *Refused to…*, tambahkan domainnya di `vercel.json`. |
| Go-Live: "Akses spreadsheet database" merah | Spreadsheet dibagikan "siapa saja yang punya link". Klik **Atur akses** → Akses umum: **Dibatasi**. |

---

## Catatan Keamanan & Performa
- **Rahasia hanya di Script Properties**: `FONNTE_TOKEN`, `TURNSTILE_SECRET`, `SESSION_SECRET`, `EMERGENCY_PASS_HASH` + `EMERGENCY_SALT`. Tidak ada di kode, sheet, log, atau respons API.
- **Sesi HMAC-SHA256** 12 jam, dapat dicabut (nonaktifkan akun = sesi langsung berakhir).
- **RBAC di server** pada setiap aksi; Admin terbatas tidak bisa membuka modul Superadmin walau mengetik URL.
- **Akses darurat**: hash 300× + salt, terkunci 15 menit setelah 5× gagal, semua percobaan tercatat.
- **Anti injeksi formula** Sheets & escaping HTML di frontend (anti-XSS), diperkuat **Content-Security-Policy** (tanpa skrip inline).
- **Anti-bot**: honeypot, durasi isi minimum, batas laju per perangkat & global, CAPTCHA Turnstile opsional.
- **Privasi**: persetujuan wajib + halaman Kebijakan Privasi, hapus data atas permintaan, cadangan harian di folder privat.
- **Cepat**: data publik di-cache berversi (CacheService + chunking), dashboard memakai 1 panggilan bootstrap + 1 batch prefetch, perpindahan menu dirender dari memori, tulis memakai *optimistic UI* + `reqId` idempoten, notifikasi dikirim di luar jalur respons.
- **PWA**: dapat dipasang di HP (tombol "Pasang Aplikasi" di footer), aset tersimpan offline; data API selalu segar.
