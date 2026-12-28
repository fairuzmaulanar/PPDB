# Arah Desain: Portal Sekolah / PPDB

Status: **usulan, menunggu persetujuan sekolah.** Ditulis oleh Claude dari yang sudah ada (warna biru tua dan emas, jenjang SD, SMP, SMA, target orang tua). Bagian bertanda (?) adalah pilihan yang paling perlu dikoreksi pihak sekolah.

Design read: halaman sekolah dan pendaftaran untuk orang tua calon siswa di Indonesia, sebagian besar lewat HP, bergaya institusional yang hangat.
Dial: ENERGY 2 / RHYTHM 2 / MOTION 1

## Siapa yang datang dan apa yang dicari

Orang tua yang membandingkan sekolah. Pertanyaan mereka berurutan: jenjang apa yang ada, seperti apa sekolahnya, berapa biayanya, bagaimana mendaftar, siapa yang bisa dihubungi. Urutan beranda mengikuti pertanyaan itu.

## Karakter (?)

Jelas, tenang, terbuka. Sekolah berbicara seperti wali kelas saat menerima tamu: langsung ke informasi, tanpa slogan.

## Ciri khas: warna seragam

Merah SD, biru SMP, abu-abu SMA. Orang tua di Indonesia mengenali jenjang dari warna seragam tanpa membaca. Warna ini dipakai **hanya** untuk menandai jenjang: panel jenjang, tabel biaya, dan pita tipis di bawah foto utama serta di atas footer. Tidak dipakai untuk tombol atau hiasan lain.

## Keputusan dan alasannya

| Keputusan | Alasan |
|---|---|
| Biru tua `#1E3A5F` sebagai warna utama | Warna identitas yang sudah dipakai sejak versi pertama |
| Emas `#F5A623` hanya untuk tindakan utama | Satu aksen, supaya tombol Daftar selalu paling menonjol |
| Merah `#A4262C`, biru `#2B5C9E`, abu `#5A6472` | Kode jenjang dari warna seragam, bukan hiasan |
| Huruf Plus Jakarta Sans untuk semua teks (?) | Dirancang di Indonesia untuk identitas kota Jakarta; satu keluarga huruf, terbaca baik di layar kecil. Berkasnya disimpan di `fonts/`, bukan diambil dari Google |
| Ukuran huruf dan batas lebar layar memakai `rem` dan `em`, bukan `px` | Orang tua yang memperbesar huruf di browser harus benar-benar mendapat huruf yang lebih besar, tanpa halaman melebar |
| Pesan untuk jendela muncul di dalam jendela, tepat di atas tombol | Pesan di halaman tertutup jendela dan tidak terbaca |
| Status hanya terbuka dengan token; email hanya dipakai untuk mengirim ulang token | Email orang tua bukan rahasia, sedangkan catatan panitia tentang anak bersifat pribadi |
| Langkah lanjutan di halaman status dipisah garis, dengan satu tombol emas | Orang tua hanya melihat satu hal yang harus dikerjakan |
| Daftar ulang dan penghapusan otomatis mati sampai sekolah menyalakannya | Biaya, rekening, dan masa simpan adalah keputusan sekolah |
| Struktur organisasi berupa bagan kecil yang bisa dipilih, lalu daftar orang beserta urusannya | Bagan bergambar sulit dibaca di HP; orang tua mencari harus menemui siapa |
| Komite sekolah di luar garis bagan | Komite adalah mitra, bukan atasan atau bawahan |
| Pilihan sambutan bergaris warna seragam | Tetap satu arti: warna seragam menandai jenjang |
| Bagian kosong disembunyikan dari pengunjung, tetapi disebut satu per satu di dashboard | Tanpa pemberitahuan, pemasangan yang berhasil terlihat seperti gagal |
| Isi contoh di situs asli hanya lewat saklar, berlabel, dan ada pita di atas halaman | Orang tua yang datang harus tahu mana yang belum diisi sekolah |
| Nomor HP guru tidak punya kolom isian | Halamannya terbuka untuk umum |
| Jendela isian bertanya dulu bila ada ketikan yang belum disimpan | Menekan area luar tidak boleh menghapus pekerjaan orang |
| Foto utama selebar layar dengan lapisan gelap | Suasana siswa terlihat lebih dulu; lapisan gelap menjaga teks terbaca di foto apa pun |
| Foto utama tidak berganti sendiri | MOTION 1. Pengunjung yang menentukan kapan melihat foto berikutnya |
| Jenjang memakai tiga panel sama besar | Tiga pilihan setara yang memang dibandingkan |
| Biaya memakai tabel | Angka dibandingkan antar jenjang, bukan dijual sebagai paket |
| Prestasi, berita, fasilitas: satu besar, sisanya daftar | Yang terbaru atau terpenting didahulukan |
| Ekskul berupa daftar per kategori | Orang tua mencari nama kegiatan, bukan gambar |
| Guru, ekskul, galeri, prestasi, fasilitas, berita, testimoni punya halaman sendiri | Beranda cukup berisi cuplikan |
| Huruf lebar tetap hanya untuk token pendaftaran | Orang tua menyalin kode; angka 0 dan huruf O harus terbedakan |
| Pemberitahuan muncul di bawah navigasi, bukan di bawah layar | Di bawah layar ia menutupi tombol Lanjut dan Kirim |
| Label "Isi contoh" bergaris putus-putus | Tanda sementara; hilang sendiri setelah sekolah mengisi data |
| Ikon hanya untuk alat (menu, tutup, panah, tema, WhatsApp) dan pilihan admin di ekskul | Ikon di setiap kartu tidak menambah informasi |
| Sudut 10 px untuk kontrol, 14 px untuk panel | Dua ukuran saja; tidak ada bentuk kapsul |
| Bayangan hanya pada menu, jendela, dan tombol WhatsApp melayang | Bayangan berarti "mengambang di atas halaman" |

## Aturan isi

1. Angka, nama, prestasi, akreditasi, dan testimoni tampil hanya bila diisi sekolah.
   Pengecualian yang diminta pemilik proyek (28 Desember 2026): **demo** diisi penuh supaya terlihat seperti situs jadi. Syaratnya: pita "Situs demo" di paling atas, label di setiap bagian, testimoni tanpa nama orang, dan kontak yang tidak menghubungi siapa pun. Situs asli tidak ikut.
   Pratinjau demo di claude.ai tidak bisa memuat foto dari internet, jadi di sana bingkai foto tampil sebagai gambar pengganti. Foto baru terlihat bila demo dipasang di hosting seperti Vercel.
2. Isi contoh yang masih tampil diberi label "Contoh". Foto stok diberi label "Foto ilustrasi".
3. Judul bagian menyebut isinya. Tidak memakai kata seperti "unggul", "modern", atau "terbaik" tanpa bukti di bawahnya.
4. Tanpa tanda pisah panjang. Pakai koma, titik, atau titik dua.

## Pertanyaan untuk sekolah

1. Apakah karakter "jelas, tenang, terbuka" sesuai, atau sekolah ingin kesan lain (misalnya religius, internasional, atau ceria)?
2. Apakah ada logo, warna, atau huruf resmi yang wajib dipakai?
3. Apa satu hal yang paling sering dipuji orang tua tentang sekolah ini? Jawabannya layak menjadi judul utama.
