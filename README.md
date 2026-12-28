# NC Hub: Profil Sekolah & PPDB (Frontend)

Landing page company profile sekolah (mode terang & gelap) + dashboard admin PPDB.
Frontend statis untuk **Vercel** (disarankan) atau **GitHub Pages**; backend **Google Apps Script** (REST API JSON).

## Isi folder
```
index.html          Landing page + formulir PPDB + cek status
admin.html          Dashboard pengelola (login Google OAuth / akses darurat)
manifest.json, sw.js  PWA (bisa dipasang di HP, aset offline)
css/  base.css · public.css · admin.css
js/   config.js     ← SATU-SATUNYA yang perlu diisi: GAS_URL
      core.js       API cepat (SWR cache, dedupe, retry, reqId), UI, tema, renderer formulir
      public.js     Landing page & PPDB
      admin.js      Shell, login, Ringkasan, Pendaftar
      admin-modul.js Konten, Periode, Form Builder, Notifikasi, Pengaturan, Akses (dimuat di latar)
      qr.js, bukti.js  Bukti pendaftaran PDF (dimuat saat diminta)
      icons.js      Subset ikon Lucide (offline)
      demo.js, demo-data.js, demo-isi.js  Mode demo (hanya dimuat bila GAS_URL kosong)
api/    Fungsi Vercel: halaman.js (alamat biasa, pratinjau tautan, isi tersimpan, sitemap), sehat.js (pemantauan)
fonts/  huruf Plus Jakarta Sans (lisensi OFL)
icons/  ikon aplikasi PWA
```

## Mode Demo
Jika `GAS_URL` di `js/config.js` kosong, aplikasi memakai backend tiruan di browser dengan data contoh,
sehingga seluruh fitur bisa dicoba tanpa server. Reset data demo: dashboard → menu akun → *Reset data demo*.

## Isi contoh
Baris contoh (`is_dummy = TRUE`) untuk guru, prestasi, berita, kegiatan, biaya, dan agenda tidak dikirim ke situs publik.
Testimoni dan mitra contoh tidak pernah tampil. Saklar **Setelan → Isi Contoh di Situs** menampilkan yang lain dengan label.
Mode demo diisi penuh dari `js/demo-isi.js` (termasuk sambutan, testimoni, mitra, dan kontak contoh) dengan pita "Situs demo".

## Halaman
| URL | Isi |
|---|---|
| `index.html` | Beranda: jenjang, profil, cuplikan tiap bagian, jadwal PPDB, biaya, tanya jawab, kontak & peta |
| `index.html#/guru`, `#/fasilitas`, `#/kegiatan`, `#/prestasi`, `#/berita`, `#/ekskul`, `#/testimoni` | Daftar lengkap tiap bagian |
| `index.html#/struktur` | Struktur organisasi: bagan, pimpinan, wakil, tata usaha, layanan, komite, guru |
| `index.html#/daftar` | Formulir PPDB dinamis bertahap (draf otomatis, unggah berkas terkompres) |
| `index.html#/cek` | Cek status dengan token, ganti berkas, jadwal tes, daftar ulang, unduh bukti |
| `index.html#/berita/<slug>` | Detail berita |
| `admin.html` | Dashboard (Ringkasan, Konten, PPDB, Form, Pendaftar, Notifikasi, Setelan, Akses) |
| `admin.html#/darurat` | Login darurat (jangan dibagikan) |

Di Vercel alamatnya tanpa tanda pagar: `/guru`, `/daftar`, `/berita/<slug>`. Alamat bertanda `#/` tetap terbuka di mana pun.
Tanpa Vercel (GitHub Pages) semua fitur jalan, kecuali pratinjau tautan, sitemap, dan isi beranda yang tersimpan.

Panduan lengkap instalasi: **PANDUAN-INSTALASI.md**.
