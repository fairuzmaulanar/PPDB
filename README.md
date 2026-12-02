# NC Hub — Profil Sekolah & PPDB (Frontend)

Landing page company profile sekolah (mode terang & gelap) + dashboard admin PPDB.
Frontend statis untuk **GitHub Pages**; backend **Google Apps Script** (REST API JSON).

## Isi folder
```
index.html          Landing page + formulir PPDB + cek status (SPA hash router)
admin.html          Dashboard pengelola (login Google OAuth / akses darurat)
manifest.json, sw.js  PWA (bisa dipasang di HP, aset offline)
css/  base.css · public.css · admin.css
js/   config.js     ← SATU-SATUNYA yang perlu diisi: GAS_URL
      core.js       API cepat (SWR cache, dedupe, retry, reqId), UI, tema, renderer formulir
      public.js     Landing page & PPDB
      admin.js      Shell, login, Ringkasan, Pendaftar
      admin-modul.js Konten, Periode, Form Builder, Notifikasi, Pengaturan, Akses (dimuat di latar)
      icons.js      Subset ikon Lucide (offline)
      demo.js, demo-data.js  Mode demo (hanya dimuat bila GAS_URL kosong)
icons/  ikon aplikasi PWA
```

## Mode Demo
Jika `GAS_URL` di `js/config.js` kosong, aplikasi memakai backend tiruan di browser dengan data contoh,
sehingga seluruh fitur bisa dicoba tanpa server. Reset data demo: dashboard → menu akun → *Reset data demo*.

## Halaman
| URL | Isi |
|---|---|
| `index.html` | Beranda, profil, prestasi, fasilitas, kegiatan, berita, biaya, banner PPDB, kontak & peta |
| `index.html#/daftar` | Formulir PPDB dinamis bertahap (draf otomatis, unggah berkas terkompres) |
| `index.html#/cek` | Cek status via token/email (data disamarkan, dibatasi percobaan) |
| `index.html#/berita/<slug>` | Detail berita |
| `admin.html` | Dashboard (Ringkasan, Konten, PPDB, Form, Pendaftar, Notifikasi, Setelan, Akses) |
| `admin.html#/darurat` | Login darurat (jangan dibagikan) |

Panduan lengkap instalasi: **PANDUAN-INSTALASI.md**.
