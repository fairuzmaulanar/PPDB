/* ==========================================================================
   ISI CONTOH LENGKAP: untuk mode demo, dan untuk situs asli selama saklar "Tampilkan isi contoh" menyala.
   Di situs asli isinya hanya digambar di browser, tidak pernah masuk ke database sekolah.
   Semua nama, foto, angka, dan kutipan di berkas ini adalah contoh dan tampil dengan label "Contoh".
   Kunci tabel = id baris di demo-data.js: baris yang id-nya sama dilengkapi, yang belum ada ditambahkan.
   Aturan: tanpa nama siswa, tanpa nama kampus atau lomba asli, nomor telepon dan email tidak bisa dihubungi.
   ========================================================================== */
(function () {
  'use strict';
  const foto = (id, q) => 'https://images.unsplash.com/' + id + '?auto=format&fit=crop&' + q;
  const wajah = 'crop=faces&q=75&w=400&h=400', dekat = y => 'crop=focalpoint&fp-x=0.5&fp-y=' + y + '&fp-z=2.6&q=75&w=400&h=400';
  const isi = (...paragraf) => paragraf.join('\n\n');

  window.NC_ISI_DEMO = {
    settings: {
      tagline: 'Cerdas, santun, dan mandiri',
      tahun_berdiri: '1998', akreditasi: 'A', npsn: '12345678', nama_yayasan: 'Yayasan Nusantara Cendekia', kota: 'Jakarta Selatan',
      stat_siswa: '1.250', stat_guru: '86', stat_prestasi: '140',
      wa_admin: '080000000000',
      kunjungan_info: 'Sekolah menerima kunjungan setiap Sabtu, pukul 08.00–12.00 WIB.',
      kepsek_nama: 'Dra. Hj. Siti Rahmawati, M.Pd.', kepsek_jabatan: 'Kepala SD',
      kepsek_foto_id: foto('photo-1654729504239-8c2abeb26d96', 'crop=faces&q=75&w=800&h=1000'),
      kepsek_sambutan: isi(
        'Assalamu\'alaikum warahmatullahi wabarakatuh, salam sejahtera bagi kita semua.',
        'Selamat datang di Sekolah Nusantara Cendekia. Di sini wali kelas mengenal setiap anak dengan namanya, tahu apa yang ia sukai, dan tahu di bagian mana ia perlu ditemani.',
        'Kami mengajak orang tua ikut serta sejak hari pertama. Laporan perkembangan dikirim setiap bulan, dan pintu ruang guru terbuka untuk bertanya.',
        'Silakan datang melihat kelas saat pelajaran berlangsung. Kami senang bila Bapak dan Ibu memutuskan setelah melihat sendiri.'),
      keunggulan: [
        { judul: 'Proyek riset setiap semester', teks: 'Siswa memilih satu pertanyaan, menelitinya selama delapan pekan, lalu memaparkannya di depan orang tua.' },
        { judul: 'Literasi pagi', teks: 'Lima belas menit membaca buku pilihan sendiri sebelum pelajaran pertama.' },
        { judul: 'Kelas dwibahasa', teks: 'Bahasa Inggris dipakai dalam pelajaran sains dan matematika mulai kelas 4.' },
        { judul: 'Laporan wali kelas tiap bulan', teks: 'Orang tua menerima catatan belajar, kehadiran, dan hal yang perlu didampingi di rumah.' },
        { judul: 'Pembiasaan ibadah', teks: 'Setiap pagi, sesuai agama masing-masing siswa. Tersedia kelas tahfidz bagi yang berminat.' },
        { judul: 'Persiapan kuliah', teks: 'Siswa kelas 12 mendapat konsultasi jurusan dan latihan ujian setiap pekan.' }
      ]
    },

    Kontak: { 'KTK-UTAMA': { alamat: 'Jl. Pendidikan No. 45, Kebayoran Baru, Jakarta Selatan', telepon: '(021) 0000-0000', email: 'info@nusantaracendekia.example', whatsapp: '080000000000', jam_layanan: 'Senin–Jumat, 07.00–15.00 WIB', lat: '-6.2415', lng: '106.8021', sosmed: '{"instagram":"https://instagram.com/contoh.sekolah","youtube":"https://youtube.com/@contoh.sekolah","facebook":"https://facebook.com/contoh.sekolah"}' } },

    Profil: { 'PRF-D001': {
      isi: isi(
        'Sekolah Nusantara Cendekia berdiri pada 1998 dan menyelenggarakan SD, SMP, dan SMA di satu lingkungan. Anak yang masuk sejak kelas 1 dapat melanjutkan sampai kelas 12 tanpa berpindah sekolah.',
        'Guru dari ketiga jenjang bertemu setiap awal tahun untuk membicarakan siswa yang naik jenjang, sehingga pendampingannya tidak dimulai dari nol.') } },

    Jenjang: {
      'JJG-D001': { jam_belajar: 'Senin–Jumat, 07.15–14.00' },
      'JJG-D002': { jam_belajar: 'Senin–Jumat, 07.00–15.00' },
      'JJG-D003': { jam_belajar: 'Senin–Jumat, 07.00–15.30' }
    },

    Guru: {
      'GRU-D001': { nama: 'Dra. Hj. Siti Rahmawati, M.Pd.', jabatan: 'Kepala SD', bagian: 'Kepala sekolah', jenjang: 'SD', tugas: 'Menerima orang tua setiap Jumat pagi, tanpa janji.', mapel: '', pendidikan: 'S2 Manajemen Pendidikan', gambar_id: foto('photo-1654729504239-8c2abeb26d96', wajah), urutan: '1' },
      'GRU-D002': { nama: 'Budi Santoso, S.Pd.', jabatan: 'Wakil Kepala Bidang Kurikulum', bagian: 'Wakil kepala sekolah', tugas: 'Jadwal pelajaran, ujian, dan rapor.', mapel: 'Matematika', pendidikan: 'S1 Pendidikan Matematika', gambar_id: foto('photo-1600896997793-b8ed3459a17f', wajah), urutan: '2' },
      'GRU-D003': { nama: 'Rina Kartika, M.Si.', jabatan: 'Koordinator Sains', bagian: 'Guru', jenjang: 'SMA', mapel: 'Biologi', pendidikan: 'S2 Biologi', gambar_id: foto('photo-1633279309534-f761427548b6', wajah), urutan: '3' },
      'GRU-D004': { nama: 'Ahmad Fauzi, S.Kom.', jabatan: 'Pembina Robotika', bagian: 'Guru', jenjang: 'SMP', mapel: 'Informatika', pendidikan: 'S1 Ilmu Komputer', gambar_id: foto('photo-1544168190-79c17527004f', wajah), urutan: '4' },
      'GRU-D005': { nama: 'Dewi Lestari, S.Pd.', jabatan: 'Wali Kelas 4 SD', bagian: 'Guru', jenjang: 'SD', mapel: 'Guru Kelas', pendidikan: 'S1 Pendidikan Guru SD', gambar_id: foto('photo-1718048170732-0ef8a77fce9e', wajah), urutan: '5' },
      'GRU-D006': { nama: 'Yohanes Pratama, S.S.', jabatan: 'Koordinator Bahasa', bagian: 'Guru', jenjang: 'SMA', mapel: 'Bahasa Inggris', pendidikan: 'S1 Sastra Inggris', gambar_id: foto('photo-1621982400152-883d350ac611', wajah), urutan: '6' },
      'GRU-D007': { nama: 'Nurul Hidayah, S.Pd.I.', jabatan: 'Pembina Tahfidz', bagian: 'Guru', mapel: 'Pendidikan Agama Islam', pendidikan: 'S1 Pendidikan Agama Islam', gambar_id: foto('photo-1649768260984-5b45f87d78a6', dekat('0.22')), urutan: '7' },
      'GRU-D008': { nama: 'Arief Wibowo, S.Or.', jabatan: 'Pelatih Futsal', bagian: 'Guru', jenjang: 'SMP', mapel: 'Pendidikan Jasmani', pendidikan: 'S1 Pendidikan Olahraga', gambar_id: foto('photo-1762708548366-a4aeac157758', dekat('0.3')), urutan: '8' },
      'GRU-D009': { nama: 'Ir. H. Bambang Prasetyo, M.M.', jabatan: 'Ketua Yayasan', bagian: 'Yayasan', tugas: 'Menetapkan arah sekolah dan mengangkat kepala sekolah.', gambar_id: '', urutan: '9' },
      'GRU-D010': { nama: 'H. Agus Setiawan, M.Pd.', jabatan: 'Kepala SMP', bagian: 'Kepala sekolah', jenjang: 'SMP', tugas: 'Menerima orang tua setiap Kamis pagi, tanpa janji.', pendidikan: 'S2 Pendidikan IPA', gambar_id: '', urutan: '10', sambutan: isi(
        'Assalamu\'alaikum warahmatullahi wabarakatuh, salam sejahtera bagi kita semua.',
        'Masa SMP adalah masa anak mulai ingin menentukan sendiri. Kami memberi ruang untuk itu: siswa memilih proyek, mengatur jadwal belajarnya, lalu mempertanggungjawabkan hasilnya di depan kelas.',
        'Perubahan sikap di usia ini wajar. Wali kelas dan guru BK berbicara dengan siswa secara rutin, dan orang tua kami kabari lebih dulu sebelum masalahnya membesar.',
        'Bila Bapak dan Ibu ragu apakah sekolah ini cocok, ajak anak datang. Pendapatnya perlu didengar juga.') },
      'GRU-D011': { nama: 'Maria Widyastuti, M.Si.', jabatan: 'Kepala SMA', bagian: 'Kepala sekolah', jenjang: 'SMA', tugas: 'Menerima orang tua setiap Rabu pagi, tanpa janji.', pendidikan: 'S2 Matematika', gambar_id: '', urutan: '11', sambutan: isi(
        'Salam sejahtera bagi kita semua.',
        'Di SMA, pertanyaan yang paling sering kami dengar adalah: setelah lulus mau ke mana? Kami membicarakannya sejak kelas 10, bukan menjelang ujian.',
        'Siswa mencoba bidang yang diminatinya lewat proyek riset, berbicara dengan alumni, dan berkonsultasi dengan guru BK. Pilihan akhirnya tetap milik siswa dan keluarga.',
        'Saat berkunjung, tanyakan apa saja, termasuk soal biaya dan beban belajar. Kami jawab apa adanya.') },
      'GRU-D012': { nama: 'Lestari Handayani, S.Pd.', jabatan: 'Wakil Kepala Bidang Kesiswaan', bagian: 'Wakil kepala sekolah', tugas: 'Izin siswa, tata tertib, dan ekstrakurikuler.', gambar_id: '', urutan: '12' },
      'GRU-D013': { nama: 'Dedi Kurniawan, S.T.', jabatan: 'Wakil Kepala Bidang Sarana', bagian: 'Wakil kepala sekolah', tugas: 'Gedung, laboratorium, dan peminjaman ruang.', gambar_id: '', urutan: '13' },
      'GRU-D014': { nama: 'Fitri Amelia, S.I.Kom.', jabatan: 'Wakil Kepala Bidang Humas', bagian: 'Wakil kepala sekolah', tugas: 'Kunjungan, kerja sama, dan kabar untuk orang tua.', gambar_id: '', urutan: '14' },
      'GRU-D015': { nama: 'Hendra Saputra, S.E.', jabatan: 'Kepala Tata Usaha', bagian: 'Tata usaha', tugas: 'Surat keterangan, legalisir, dan data siswa.', gambar_id: '', urutan: '15' },
      'GRU-D016': { nama: 'Yuliana Sari, S.Ak.', jabatan: 'Bendahara', bagian: 'Tata usaha', tugas: 'Pembayaran, kuitansi, dan angsuran.', gambar_id: '', urutan: '16' },
      'GRU-D017': { nama: 'Ratna Puspita, S.Psi.', jabatan: 'Guru BK', bagian: 'Layanan siswa', tugas: 'Konseling siswa dan pilihan jurusan.', gambar_id: '', urutan: '17' },
      'GRU-D018': { nama: 'Wahyu Hidayat, S.Kep.', jabatan: 'Petugas UKS', bagian: 'Layanan siswa', tugas: 'Siswa sakit dan obat yang dititipkan orang tua.', gambar_id: '', urutan: '18' },
      'GRU-D019': { nama: 'Endang Suryani, A.Md.', jabatan: 'Pustakawan', bagian: 'Layanan siswa', tugas: 'Peminjaman buku dan ruang baca.', gambar_id: '', urutan: '19' },
      'GRU-D020': { nama: 'Rudi Hartanto', jabatan: 'Ketua Komite Sekolah', bagian: 'Komite sekolah', tugas: 'Menyampaikan usulan dan keluhan orang tua ke sekolah.', gambar_id: '', urutan: '20' },
      'GRU-D021': { nama: 'Sulastri, S.Pd.', jabatan: 'Wali Kelas 1 SD', bagian: 'Guru', jenjang: 'SD', mapel: 'Guru Kelas', pendidikan: 'S1 Pendidikan Guru SD', gambar_id: '', urutan: '21' }
    },

    Prestasi: {
      'PRS-D001': { judul: 'Juara 1 lomba robotik pelajar', deskripsi: 'Tim SMA merancang robot yang mencari jalan sendiri di dalam labirin.' },
      'PRS-D002': { judul: 'Juara umum festival seni pelajar', deskripsi: 'Meraih empat emas dari cabang tari, musik, dan teater.' },
      'PRS-D003': { judul: 'Juara 2 debat bahasa Inggris', deskripsi: 'Tim SMA bertanding sampai babak final.' },
      'PRS-D004': { judul: 'Medali emas olimpiade informatika', tahun: '2026', tingkat: 'Nasional', deskripsi: 'Diraih siswa kelas 11 setelah pembinaan selama satu tahun.', gambar_id: foto('photo-1646369505413-216676fef89c', 'q=75&w=1200'), urutan: '5' },
      'PRS-D005': { judul: 'Penghargaan sekolah peduli lingkungan', deskripsi: 'Untuk pengelolaan sampah dan kebun yang dirawat siswa.' },
      'PRS-D006': { judul: 'Juara 1 kompetisi matematika SD', tahun: '2025', tingkat: 'Kabupaten/Kota', deskripsi: 'Diraih siswa kelas 5.', gambar_id: foto('photo-1560785477-d43d2b34e0df', 'q=75&w=1200'), urutan: '6' }
    },

    Berita: {
      'BRT-D001': { ringkasan: 'Siswa kelas 11 mencoba melatih model sederhana dan membahas kapan AI boleh dipakai untuk tugas sekolah.', isi: isi(
        'Siswa kelas 11 belajar cara kerja kecerdasan buatan bersama dosen tamu di laboratorium komputer. Pertemuan berlangsung dua jam dan dibagi menjadi penjelasan singkat serta praktik.',
        'Dalam sesi praktik, siswa melatih model sederhana untuk membedakan foto daun sehat dan daun sakit. Mereka menemukan sendiri bahwa hasilnya buruk ketika contoh fotonya terlalu sedikit.',
        'Pertemuan ditutup dengan diskusi tentang tugas sekolah. Kelas menyepakati bahwa AI boleh dipakai untuk mencari ide, sedangkan jawaban akhir ditulis sendiri.') },
      'BRT-D002': { ringkasan: 'Panitia menjelaskan cara mengisi formulir, dokumen yang diperlukan, dan cara mengecek hasil seleksi.', isi: isi(
        'Panitia PPDB mengadakan sosialisasi daring untuk orang tua calon siswa. Pertemuan membahas jadwal gelombang pertama, jalur pendaftaran, dan dokumen yang perlu disiapkan.',
        'Pertanyaan yang paling banyak muncul adalah soal foto dokumen. Panitia menjelaskan bahwa foto dari HP cukup, asalkan seluruh tulisannya terbaca.',
        'Orang tua yang belum sempat hadir dapat membaca bagian Tanya jawab di situs ini atau datang pada hari kunjungan.') },
      'BRT-D003': { ringkasan: 'Setiap kelas menyimpan 40 buku di sudut baca, dan siswa memilih sendiri yang ingin dibaca.', isi: isi(
        'Pukul tujuh pagi, kelas 5 sudah tenang. Setiap siswa membuka buku pilihannya dan membaca selama 15 menit sebelum pelajaran pertama.',
        'Setiap kelas memiliki sudut baca berisi 40 buku yang ditukar dengan kelas lain setiap bulan. Siswa menulis satu kalimat tentang buku yang baru selesai dibaca dan menempelkannya di dinding.',
        'Kegiatan ini berjalan di ketiga jenjang. Untuk SMA, sebagian siswa memilih membaca artikel ilmiah sebagai bahan proyek riset.') },
      'BRT-D004': { judul: 'Pentas akhir semester menampilkan tari, gamelan, dan teater', slug: 'pentas-akhir-semester-menampilkan-tari-gamelan-dan-teater', ringkasan: 'Siswa dari tiga jenjang tampil bersama di aula setelah berlatih selama enam pekan.', gambar_id: foto('photo-1773562612527-7887f67282eb', 'q=75&w=1600'), tanggal: '-24', status: 'terbit', kategori: 'Seni', penulis: '', isi: isi(
        'Aula sekolah penuh pada pentas akhir semester. Siswa SD membuka acara dengan tari, disusul gamelan dari SMP dan teater dari SMA.',
        'Penampil berlatih selama enam pekan sepulang sekolah. Kostum teater dijahit bersama orang tua dari kain yang sudah tidak terpakai.',
        'Pentas berikutnya direncanakan pada akhir semester genap, dengan cerita rakyat yang dipilih siswa.') },
      'BRT-D005': { judul: 'Siswa kelas 11 meraih emas olimpiade informatika', slug: 'siswa-kelas-11-meraih-emas-olimpiade-informatika', ringkasan: 'Pembinaan berlangsung satu tahun, dua kali sepekan, bersama guru informatika dan alumni.', gambar_id: foto('photo-1778489769184-45868633c527', 'q=75&w=1600'), tanggal: '-33', status: 'terbit', kategori: 'Prestasi', penulis: '', isi: isi(
        'Seorang siswa kelas 11 membawa pulang medali emas dari olimpiade informatika tingkat nasional. Ini medali emas pertama sekolah di bidang tersebut.',
        'Persiapannya berlangsung satu tahun. Dua kali sepekan ia berlatih soal bersama guru informatika, dan pada akhir pekan berdiskusi daring dengan alumni.',
        'Pembinaan untuk tahun depan sudah dibuka. Siswa kelas 8 sampai 10 dapat mendaftar lewat wali kelas.') }
    },

    Kegiatan: {
      'KGT-D001': { deskripsi: 'Upacara rutin hari Senin. Petugasnya bergiliran dari setiap kelas.' },
      'KGT-D002': { deskripsi: 'Siswa SMP mencatat tiga benda koleksi dan menceritakannya kembali di kelas.' },
      'KGT-D003': { deskripsi: 'Lomba antar kelas pada pekan olahraga setelah ujian.' },
      'KGT-D004': { deskripsi: 'Pengajian bulanan di aula, diikuti siswa dan guru.' },
      'KGT-D005': { deskripsi: 'Siswa SD membuat pola dan mewarnai kain bersama perajin.' },
      'KGT-D006': { deskripsi: 'Wisuda siswa yang menyelesaikan target hafalan tahun ini.' }
    },

    Ekskul: {
      'EKS-D001': { jadwal: 'Rabu, 14.30–16.30' }, 'EKS-D002': { jadwal: 'Kamis, 14.30–16.00' }, 'EKS-D003': { jadwal: 'Selasa dan Jumat, 15.00–17.00' },
      'EKS-D004': { jadwal: 'Senin, 15.00–17.00' }, 'EKS-D005': { jadwal: 'Kamis, 14.30–16.00' }, 'EKS-D006': { jadwal: 'Rabu, 14.30–16.00' },
      'EKS-D007': { jadwal: 'Selasa, 14.30–16.00' }, 'EKS-D008': { jadwal: 'Jumat, 14.00–16.00' }, 'EKS-D009': { jadwal: 'Senin–Kamis, setelah salat Zuhur' }, 'EKS-D010': { jadwal: 'Kamis, 14.30–16.00' }
    },

    Agenda: {
      'AGD-D001': { deskripsi: 'Untuk kelas 1 sampai 12.' },
      'AGD-D002': { judul: 'Open house dan tur sekolah', deskripsi: 'Melihat kelas dan laboratorium, lalu tanya jawab dengan guru.' },
      'AGD-D003': { deskripsi: 'Orang tua mengambil rapor dan berbicara dengan wali kelas.' },
      'AGD-D004': { judul: 'Tes seleksi jalur prestasi', tanggal: '13', waktu: '07.30–11.30 WIB', lokasi: 'Gedung SMA', kategori: 'PPDB', deskripsi: 'Tes dan wawancara calon siswa jalur prestasi.' },
      'AGD-D005': { judul: 'Kelas percobaan calon siswa SD', tanggal: '27', waktu: '08.00–10.00 WIB', lokasi: 'Gedung SD', kategori: 'PPDB', deskripsi: 'Anak mencoba belajar di kelas 1 bersama guru.' }
    },

    Faq: {
      'FAQ-D006': { pertanyaan: 'Apakah uang pangkal bisa diangsur?', jawaban: 'Contoh jawaban: uang pangkal dapat diangsur tiga kali. Tulis kebijakan sekolah Anda di sini.', kategori: 'Biaya', urutan: '6' },
      'FAQ-D007': { pertanyaan: 'Bolehkah berkunjung sebelum mendaftar?', jawaban: 'Contoh jawaban: boleh, setiap Sabtu pagi. Tulis hari dan jam kunjungan sekolah Anda di sini.', kategori: 'Layanan', urutan: '7' }
    },

    Testimoni: {
      'TST-D001': { nama: 'Orang tua siswa SD', peran: 'Anak di kelas 3', isi: 'Anak saya jadi senang membaca dan berani tampil di depan kelas. Gurunya sabar dan rutin mengabari perkembangannya.', gambar_id: '', urutan: '1' },
      'TST-D002': { nama: 'Orang tua siswa SMP', peran: 'Anak di kelas 8', isi: 'Klub robotika membuat anak kami menemukan minatnya. Aturannya jelas, tetapi anak tidak merasa tertekan.', gambar_id: '', urutan: '2' },
      'TST-D003': { nama: 'Alumni SMA', peran: 'Lulus 2022', isi: 'Guru selalu menyediakan waktu untuk konsultasi. Itu yang paling membantu saat saya memilih jurusan kuliah.', gambar_id: '', urutan: '3' },
      'TST-D004': { nama: 'Alumni SMA', peran: 'Lulus 2020', isi: 'Saya pertama kali belajar membuat program di ekskul. Sampai sekarang itu menjadi pekerjaan saya.', gambar_id: '', urutan: '4' }
    },

    Mitra: {
      'MTR-D001': { nama: 'Lembaga Bahasa Global', urutan: '1' }, 'MTR-D002': { nama: 'Nusantara Robotics Center', urutan: '2' }, 'MTR-D003': { nama: 'Klinik Sehat Keluarga', urutan: '3' },
      'MTR-D004': { nama: 'Sanggar Seni Nusantara', urutan: '4' }, 'MTR-D005': { nama: 'Perpustakaan Kota', urutan: '5' }, 'MTR-D006': { nama: 'Komunitas Literasi Anak', urutan: '6' }
    }
  };

  /** Semua tabel contoh: dasarnya dari demo-data.js, dilengkapi isi di atas. */
  window.NC_BARIS_CONTOH = function () {
    const S = JSON.parse(JSON.stringify(window.NC_SEED)), I = window.NC_ISI_DEMO;
    Object.keys(I).filter(n => n !== 'settings').forEach(n => {
      S[n] = S[n] || [];
      Object.keys(I[n]).forEach(kunci => {
        const ada = S[n].find(r => r.id === kunci);
        if (ada) Object.assign(ada, I[n][kunci]); else S[n].push(Object.assign({ id: kunci, aktif: 'TRUE', is_dummy: 'TRUE' }, I[n][kunci]));
      });
    });
    return S;
  };
})();
