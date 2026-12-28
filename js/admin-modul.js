/* ==========================================================================
   Modul dashboard (dimuat di latar): Konten · Periode · Form Builder ·
   Notifikasi · Pengaturan · Akses. Semua render dari memori (ADM.S),
   tulis dengan optimistic UI + reqId idempoten.
   ========================================================================== */
(function () {
  'use strict';
  const { $, $$, esc, ic } = NC;
  const A = window.ADM, S = A.S;
  const val = (root, s) => { const e = root.querySelector(s); return e ? (e.type === 'checkbox' ? e.checked : e.value.trim()) : ''; };

  // ==================================================================
  //  KONTEN LANDING PAGE
  // ==================================================================
  const IKON_FAS = ['flask-conical', 'monitor', 'library', 'dumbbell', 'music', 'wifi', 'heart-pulse', 'bus', 'building-2', 'book-open', 'trophy', 'shield-check', 'globe', 'camera', 'graduation-cap', 'users', 'star', 'sparkles', 'school', 'award', 'medal', 'target', 'zap', 'map', 'bot', 'goal', 'drama', 'mic', 'tent', 'palette', 'microscope', 'calculator', 'languages', 'volleyball', 'pen-tool', 'handshake'];
  const SEC = {
    hero: { label: 'Hero & Banner', ikon: 'image', urut: 1, judul: r => r.judul, sub: r => r.subjudul, f: [{ k: 'judul', l: 'Judul besar', w: 1 }, { k: 'subjudul', l: 'Subjudul', t: 'textarea' }, { k: 'cta_label', l: 'Teks tautan tambahan', p: 'Lihat jenjang' }, { k: 'cta_link', l: 'Tujuan tautan', p: '#/jenjang', h: 'Contoh: #/jenjang, #/profil, atau URL lengkap. Tombol Daftar PPDB sudah ada, tidak perlu ditambahkan.' }, { k: 'gambar_id', l: 'Foto utama', t: 'image' }, { k: 'aktif', l: 'Tampilkan', t: 'switch' }] },
    jenjang: { label: 'Jenjang', ikon: 'backpack', urut: 1, judul: r => r.nama + (r.singkatan ? ' (' + r.singkatan + ')' : ''), sub: r => [r.usia, r.jam_belajar].filter(Boolean).join(' · '), f: [{ k: 'nama', l: 'Nama jenjang', w: 1, p: 'Sekolah Dasar' }, { k: 'singkatan', l: 'Singkatan', p: 'SD', h: 'Samakan dengan kategori di Biaya agar tombol "Lihat biaya" muncul.' }, { k: 'usia', l: 'Rentang usia', p: '6–12 tahun' }, { k: 'deskripsi', l: 'Deskripsi singkat', t: 'textarea', r: 3 }, { k: 'kurikulum', l: 'Kurikulum & program', p: 'Kurikulum Merdeka · Tahfidz · Bilingual' }, { k: 'jam_belajar', l: 'Jam belajar', p: 'Senin–Jumat, 07.15–14.00' }, { k: 'gambar_id', l: 'Foto jenjang (siswa di kelas)', t: 'image' }, { k: 'aktif', l: 'Tampilkan', t: 'switch' }] },
    profil: { label: 'Profil & Visi Misi', ikon: 'school', urut: 1, judul: r => r.judul, sub: r => r.visi, f: [{ k: 'judul', l: 'Judul', w: 1 }, { k: 'isi', l: 'Isi profil', t: 'textarea', r: 7 }, { k: 'visi', l: 'Visi', t: 'textarea', r: 2 }, { k: 'misi', l: 'Misi', t: 'textarea', r: 5, h: 'Satu misi per baris' }, { k: 'gambar_id', l: 'Foto gedung', t: 'image' }] },
    guru: { label: 'Guru & Staf', ikon: 'users', urut: 1, judul: r => r.nama, sub: r => [NC.bagianOrang(r), r.jabatan, r.mapel].filter((x, i, a) => x && a.indexOf(x) === i).join(' · '),
      ket: 'Dipakai di halaman Guru dan Struktur organisasi. Jangan menulis nomor HP atau alamat rumah, karena halaman ini bisa dibaca siapa saja.', f: [
        { k: 'nama', l: 'Nama lengkap & gelar', w: 1 },
        { k: 'bagian', l: 'Bagian', t: 'select', o: () => NC.BAGIAN, aw: r => NC.bagianOrang(r), h: 'Menentukan kelompoknya di halaman Struktur organisasi.' },
        { k: 'jenjang', l: 'Jenjang', t: 'select', o: () => [['', 'Semua jenjang']].concat(jenjangAda()), aw: r => NC.jenjangOrang(r, jenjangAda()) },
        { k: 'jabatan', l: 'Jabatan', p: 'Kepala SD / Wakil Kepala Bidang Kesiswaan / Wali Kelas 4 SD' },
        { k: 'tugas', l: 'Mengurus apa', p: 'Izin siswa, tata tertib, dan ekstrakurikuler', h: 'Satu kalimat, supaya orang tua tahu harus menemui siapa.', bila: r => r.bagian !== 'Guru' },
        { k: 'sambutan', l: 'Sambutan', t: 'textarea', r: 8, h: 'Khusus pimpinan, boleh kosong. Tampil di beranda bagian Sambutan. Pisahkan paragraf dengan baris kosong.', bila: r => NC.PIMPINAN.includes(r.bagian) },
        { k: 'mapel', l: 'Mata pelajaran / bidang', p: 'Matematika', bila: r => ['Guru', 'Wakil kepala sekolah', 'Kepala sekolah'].includes(r.bagian) },
        { k: 'pendidikan', l: 'Pendidikan terakhir', p: 'S1 Pendidikan Matematika' },
        { k: 'gambar_id', l: 'Foto (persegi, wajah jelas)', t: 'image', h: 'Tanpa foto, inisial nama ditampilkan.' },
        { k: 'aktif', l: 'Tampilkan', t: 'switch' }] },
    prestasi: { label: 'Prestasi', ikon: 'trophy', urut: 1, judul: r => r.judul, sub: r => r.tingkat + ' · ' + r.tahun, f: [{ k: 'judul', l: 'Judul prestasi', w: 1 }, { k: 'tahun', l: 'Tahun', t: 'number', p: '2026' }, { k: 'tingkat', l: 'Tingkat', t: 'select', o: ['Internasional', 'Nasional', 'Provinsi', 'Kabupaten/Kota', 'Sekolah'] }, { k: 'deskripsi', l: 'Deskripsi', t: 'textarea' }, { k: 'gambar_id', l: 'Foto', t: 'image' }, { k: 'aktif', l: 'Tampilkan', t: 'switch' }] },
    fasilitas: { label: 'Fasilitas', ikon: 'building-2', urut: 1, judul: r => r.nama, sub: r => r.deskripsi, f: [{ k: 'nama', l: 'Nama fasilitas', w: 1 }, { k: 'deskripsi', l: 'Deskripsi', t: 'textarea', r: 3 }, { k: 'gambar_id', l: 'Foto fasilitas', t: 'image', h: 'Foto ruangan asli. Fasilitas pertama dalam urutan tampil paling besar.' }, { k: 'ikon', l: 'Ikon (dipakai bila tidak ada foto)', t: 'ikon' }, { k: 'aktif', l: 'Tampilkan', t: 'switch' }] },
    ekskul: { label: 'Ekstrakurikuler', ikon: 'palette', urut: 1, judul: r => r.nama, sub: r => [r.kategori, r.jadwal].filter(Boolean).join(' · '), f: [{ k: 'nama', l: 'Nama ekstrakurikuler', w: 1 }, { k: 'kategori', l: 'Kategori', p: 'Olahraga / Seni & Budaya / Sains & Teknologi', dl: 1, h: 'Di beranda, ekskul dikelompokkan menurut kategori ini.' }, { k: 'jadwal', l: 'Jadwal', p: 'Rabu, 14.30–16.30' }, { k: 'deskripsi', l: 'Deskripsi', t: 'textarea', r: 3 }, { k: 'gambar_id', l: 'Foto (opsional)', t: 'image' }, { k: 'ikon', l: 'Ikon (dipakai bila tidak ada foto)', t: 'ikon' }, { k: 'aktif', l: 'Tampilkan', t: 'switch' }] },
    berita: { label: 'Berita', ikon: 'newspaper', urut: 0, judul: r => r.judul, sub: r => (r.kategori || 'Umum') + ' · ' + NC.tgl(r.tanggal), f: [{ k: 'judul', l: 'Judul berita', w: 1 }, { k: 'kategori', l: 'Kategori', p: 'Prestasi / PPDB / Kegiatan' }, { k: 'penulis', l: 'Penulis', p: 'Tim Humas' }, { k: 'tanggal', l: 'Tanggal', t: 'date' }, { k: 'ringkasan', l: 'Ringkasan', t: 'textarea', r: 2, h: 'Tampil di kartu berita (±160 karakter)' }, { k: 'isi', l: 'Isi lengkap', t: 'textarea', r: 10, h: 'Pisahkan paragraf dengan baris kosong' }, { k: 'gambar_id', l: 'Foto sampul', t: 'image' }, { k: 'status', l: 'Status', t: 'select', o: ['terbit', 'draf'] }] },
    agenda: { label: 'Agenda', ikon: 'calendar-days', urut: 0, judul: r => r.judul, sub: r => NC.tgl(r.tanggal) + (r.waktu ? ' · ' + r.waktu : ''), f: [{ k: 'judul', l: 'Nama agenda', w: 1 }, { k: 'tanggal', l: 'Tanggal', t: 'date', w: 1 }, { k: 'waktu', l: 'Waktu', p: '08.00–12.00 WIB' }, { k: 'lokasi', l: 'Lokasi', p: 'Aula Utama' }, { k: 'kategori', l: 'Kategori', p: 'PPDB / Akademik / Libur', dl: 1 }, { k: 'deskripsi', l: 'Keterangan', t: 'textarea', r: 2 }, { k: 'aktif', l: 'Tampilkan', t: 'switch' }] },
    kegiatan: { label: 'Kegiatan & Galeri', ikon: 'camera', urut: 1, judul: r => r.nama, sub: r => NC.tgl(r.tanggal), f: [{ k: 'nama', l: 'Nama kegiatan', w: 1 }, { k: 'tanggal', l: 'Tanggal', t: 'date' }, { k: 'deskripsi', l: 'Deskripsi', t: 'textarea' }, { k: 'gambar_id', l: 'Foto', t: 'image' }, { k: 'aktif', l: 'Tampilkan', t: 'switch' }] },
    testimoni: { label: 'Testimoni', ikon: 'quote', urut: 1, judul: r => r.nama, sub: r => r.peran, f: [{ k: 'nama', l: 'Nama', w: 1, p: 'Nama sesuai izin yang bersangkutan' }, { k: 'peran', l: 'Keterangan', p: 'Orang tua siswa kelas 3 SD' }, { k: 'isi', l: 'Isi testimoni', t: 'textarea', r: 4, w: 1, h: 'Hanya kutipan asli. Minta izin sebelum menampilkan nama dan foto.' }, { k: 'gambar_id', l: 'Foto (opsional)', t: 'image' }, { k: 'aktif', l: 'Tampilkan', t: 'switch' }] },
    biaya: { label: 'Biaya Pendidikan', ikon: 'wallet', urut: 1, judul: r => r.komponen, sub: r => r.kategori + ' · ' + NC.rp(r.nominal), f: [{ k: 'kategori', l: 'Jenjang/kategori', w: 1, p: 'SD / SMP / SMA', dl: 1 }, { k: 'komponen', l: 'Komponen biaya', w: 1 }, { k: 'nominal', l: 'Nominal (Rp)', t: 'number' }, { k: 'keterangan', l: 'Keterangan' }, { k: 'aktif', l: 'Tampilkan', t: 'switch' }] },
    faq: { label: 'Tanya Jawab', ikon: 'circle-help', urut: 1, judul: r => r.pertanyaan, sub: r => r.kategori, f: [{ k: 'pertanyaan', l: 'Pertanyaan', w: 1 }, { k: 'jawaban', l: 'Jawaban', t: 'textarea', r: 4 }, { k: 'kategori', l: 'Kategori', p: 'PPDB / Biaya / Layanan', dl: 1 }, { k: 'aktif', l: 'Tampilkan', t: 'switch' }] },
    mitra: { label: 'Mitra', ikon: 'handshake', urut: 1, judul: r => r.nama, sub: r => r.tautan, f: [{ k: 'nama', l: 'Nama mitra', w: 1 }, { k: 'tautan', l: 'Situs web (opsional)', p: 'https://…' }, { k: 'gambar_id', l: 'Logo (PNG latar transparan)', t: 'image', h: 'Tanpa logo, nama mitra ditampilkan sebagai teks.' }, { k: 'aktif', l: 'Tampilkan', t: 'switch' }] },
    kontak: { label: 'Kontak & Peta', ikon: 'map-pin', tunggal: 1, f: [{ k: 'alamat', l: 'Alamat lengkap', t: 'textarea', r: 2, w: 1 }, { k: 'telepon', l: 'Telepon' }, { k: 'email', l: 'Email', t: 'email' }, { k: 'whatsapp', l: 'WhatsApp', p: '08xxxxxxxxxx' }, { k: 'jam_layanan', l: 'Jam layanan' }, { k: 'lat', l: 'Latitude', p: '-6.2415' }, { k: 'lng', l: 'Longitude', p: '106.8021' }, { k: 'sm_instagram', l: 'Instagram (URL)' }, { k: 'sm_youtube', l: 'YouTube (URL)' }, { k: 'sm_facebook', l: 'Facebook (URL)' }] }
  };
  let tabKonten = 'berita', cariKonten = '';
  const jenjangAda = () => [...new Set((S.konten.jenjang || []).map(j => String(j.singkatan || '').trim()).filter(Boolean))];

  /** Tandai kolom yang belum diisi, pindahkan kursor ke sana, lalu hilangkan tandanya begitu diisi. */
  function kolomKurang(el, pesan) {
    if (!el) return;
    el.setAttribute('aria-invalid', 'true');
    ['input', 'change'].forEach(n => el.addEventListener(n, () => el.removeAttribute('aria-invalid'), { once: true }));
    el.focus(); NC.toast('warn', pesan);
  }
  function fieldEditor(f, v) {
    const id = 'ke_' + f.k, e = esc(v == null ? '' : v);
    const lbl = '<label for="' + id + '">' + esc(f.l) + (f.w ? '<span class="req" aria-hidden="true">*</span>' : '') + '</label>';
    const help = f.h ? '<div class="help">' + esc(f.h) + '</div>' : '';
    switch (f.t) {
      case 'textarea': return '<div class="field">' + lbl + '<textarea class="textarea" id="' + id + '" rows="' + (f.r || 3) + '"' + (f.w ? ' required' : '') + '>' + e + '</textarea>' + help + '</div>';
      case 'select': { // pilihan boleh berupa teks atau [nilai, teks]; nilai lama yang tidak ada di daftar tetap dipertahankan
        const L = (typeof f.o === 'function' ? f.o() : f.o).map(o => Array.isArray(o) ? o : [o, o]); if (v && !L.some(o => o[0] === v)) L.push([v, v]);
        return '<div class="field">' + lbl + '<select class="select" id="' + id + '">' + L.map(o => '<option value="' + esc(o[0]) + '"' + (o[0] === (v || '') ? ' selected' : '') + '>' + esc(o[1]) + '</option>').join('') + '</select>' + help + '</div>';
      }
      case 'switch': return '<div class="field">' + A.switchHtml(id, v === undefined || v === '' || String(v).toUpperCase() === 'TRUE', esc(f.l), 'gold') + '</div>';
      case 'image': return '<div class="field">' + lbl + '<div class="unggah"><div class="thumb" id="' + id + '_pv" style="width:120px;height:80px">' + (v ? NC.img(v, '', 400) : ic('image')) + '</div><div class="grow"><input class="input" id="' + id + '" value="' + e + '" placeholder="ID / URL Google Drive"><div class="row wrap"><label class="btn btn-outline btn-sm" style="cursor:pointer">' + ic('cloud-upload') + 'Unggah gambar<input type="file" accept="image/jpeg,image/png,image/webp" class="sr-only" data-up="' + id + '"></label><button type="button" class="btn btn-ghost btn-sm" data-kosong="' + id + '">' + ic('trash-2') + 'Hapus</button></div><div class="help">Dikompres otomatis (maks 1600 px) lalu disimpan ke Drive; tampil via metode thumbnail.</div></div></div></div>';
      case 'ikon': return '<div class="field"><span class="lbl">' + esc(f.l) + '</span><input type="hidden" id="' + id + '" value="' + e + '"><div class="row wrap" id="' + id + '_g">' + IKON_FAS.map(n => '<button type="button" class="btn btn-icon btn-sm ' + (n === v ? 'btn-gold' : 'btn-outline') + '" data-ikon="' + n + '" aria-label="' + n + '" aria-pressed="' + (n === v) + '">' + ic(n) + '</button>').join('') + '</div></div>';
      default: return '<div class="field">' + lbl + '<input class="input" id="' + id + '" type="' + (f.t === 'number' ? 'number' : f.t === 'date' ? 'date' : f.t === 'email' ? 'email' : 'text') + '" value="' + e + '"' + (f.p ? ' placeholder="' + esc(f.p) + '"' : '') + (f.w ? ' required' : '') + (f.dl ? ' list="dlKat"' : '') + '>' + help + '</div>';
    }
  }
  function pasangUnggah(root) {
    $$('[data-up]', root).forEach(inp => inp.onchange = async () => {
      const file = inp.files[0]; if (!file) return;
      const tgt = $('#' + inp.dataset.up, root), pv = $('#' + inp.dataset.up + '_pv', root), lab = inp.parentElement;
      await NC.sibuk(lab, async () => {
        try {
          const b = await NC.kompres(file, 1600, 0.84, inp.dataset.png === '1');
          const r = await NC.api('upload.gambar', { b64: b.b64, mime: b.mime, nama: b.nama, folder: inp.dataset.folder || 'konten' });
          tgt.value = r.id; pv.innerHTML = '<img src="' + (b.dataUrl || NC.thumb(r.id, 400)) + '" alt="">';
          if (r.publik === false) NC.toast('warn', 'Gambar tersimpan privat', 'Domain membatasi berbagi publik; gambar mungkin tidak tampil di situs.');
          else NC.toast('ok', 'Gambar terunggah');
        } catch (e) { NC.galat(e); }
      });
    });
    $$('[data-kosong]', root).forEach(b => b.onclick = () => { $('#' + b.dataset.kosong, root).value = ''; $('#' + b.dataset.kosong + '_pv', root).innerHTML = ic('image'); });
    $$('[data-ikon]', root).forEach(b => b.onclick = () => { const g = b.parentElement; $$('[data-ikon]', g).forEach(x => { x.className = 'btn btn-icon btn-sm ' + (x === b ? 'btn-gold' : 'btn-outline'); x.setAttribute('aria-pressed', String(x === b)); }); $('#' + g.id.replace('_g', ''), root).value = b.dataset.ikon; });
  }

  A.hal.konten = function (el, q) {
    if (q && q.tab && SEC[q.tab]) tabKonten = q.tab;
    if (!S.konten) {
      el.innerHTML = A.skel(320);
      NC.api('konten.all').then(d => { S.konten = d; NC.store.set('pf_konten', d); if (A.halSaatIni() === 'konten') A.hal.konten(el); }).catch(NC.galat);
      return;
    }
    const sec = SEC[tabKonten], rows = S.konten[tabKonten] || [];
    el.innerHTML = A.kepala('Konten / <b>Landing Page</b>', 'Kelola Konten Publik', 'Perubahan tampil di situs segera setelah disimpan (cache server otomatis diperbarui).',
      '<a class="btn btn-outline btn-sm" href="./index.html" target="_blank" rel="noopener">' + ic('eye') + 'Pratinjau situs</a>' + (sec.tunggal ? '' : '<button class="btn btn-gold btn-sm" id="kTambah">' + ic('circle-plus') + 'Tambah ' + esc(sec.label.split(' ')[0]) + '</button>')) +
      A.kartuKosong() + '<div class="tabs" role="tablist">' + Object.keys(SEC).map(k => '<button role="tab" aria-selected="' + (k === tabKonten) + '" data-tab="' + k + '">' + ic(SEC[k].ikon, 'ic-sm') + esc(SEC[k].label) + (SEC[k].tunggal ? '' : '<span class="n">' + (S.konten[k] || []).length + '</span>') + '</button>').join('') + '</div><div id="kIsi"></div>';
    $$('[data-tab]', el).forEach(b => b.onclick = () => { tabKonten = b.dataset.tab; cariKonten = ''; A.hal.konten(el); });
    const t = $('#kTambah'); if (t) t.onclick = () => editor(tabKonten, null);
    if (sec.tunggal) { kontakForm($('#kIsi')); return; }
    // Beri tahu admin nasib baris contoh di situs, sesuai aturan server
    const nContoh = rows.filter(r => String(r.is_dummy).toUpperCase() === 'TRUE').length, buka = String((S.settings || {}).tampil_contoh).toUpperCase() === 'TRUE';
    const nasib = ['testimoni', 'mitra'].includes(tabKonten) && !(NC.demo && buka) ?'tidak pernah tampil di situs. Isi hanya dengan data asli.' : buka ? 'sedang tampil di situs dengan label "Contoh".' : ['prestasi', 'berita', 'kegiatan', 'biaya', 'guru', 'agenda'].includes(tabKonten) ? 'tidak tampil di situs.' : 'tampil di situs dengan label "Contoh".';
    const catatanContoh = nContoh ? '<div class="info-box" style="margin-bottom:14px">' + ic('info') + '<div><b>' + nContoh + ' baris contoh</b> ' + nasib + ' Ubah isinya menjadi data sekolah, lalu simpan. Label contohnya lepas sendiri.</div></div>' : '';
    $('#kIsi').innerHTML = catatanContoh + '<div class="kartu"><div class="row wrap" style="padding:14px 16px;border-bottom:1px solid var(--border)"><div class="input-ic grow" style="min-width:220px">' + ic('search') + '<input class="input" type="search" id="kCari" placeholder="Cari ' + esc(sec.label.toLowerCase()) + '…" value="' + esc(cariKonten) + '"></div>' + (sec.urut ? '<span class="help">' + ic('grip-vertical', 'ic-sm') + ' Seret baris untuk mengurutkan</span>' : '<span class="help">Berita diurutkan otomatis dari tanggal terbaru</span>') + '</div><div class="tbl-wrap"><table class="tbl tumpuk"><thead><tr>' + (sec.urut ? '<th style="width:40px"></th>' : '') + '<th>Media</th><th>Judul & informasi</th><th>Status</th><th class="tr">Aksi</th></tr></thead><tbody id="kTb"></tbody></table></div></div>';
    const tb = $('#kTb');
    const isi = () => {
      const qq = cariKonten.toLowerCase();
      const l = rows.filter(r => !qq || JSON.stringify(r).toLowerCase().includes(qq));
      tb.innerHTML = l.map(r => {
        const on = tabKonten === 'berita' ? r.status === 'terbit' : String(r.aktif).toUpperCase() !== 'FALSE';
        const media = tabKonten === 'fasilitas' ? (r.gambar_id ? '<div class="thumb">' + NC.img(r.gambar_id, '', 300) + '</div>' : '<div class="thumb" style="background:var(--gold-soft);color:var(--gold-text)">' + ic(r.ikon || 'building-2') + '</div>') : tabKonten === 'biaya' ? '<div class="thumb" style="background:var(--gold-soft);color:var(--gold-text)">' + ic('wallet') + '</div>' : '<div class="thumb">' + (NC.img(r.gambar_id, '', 300) || ic(sec.ikon)) + '</div>';
        return '<tr data-id="' + esc(r.id) + '"' + (sec.urut && !qq ? ' draggable="true"' : '') + '>' + (sec.urut ? '<td class="drag m-sembunyi" aria-hidden="true">' + ic('grip-vertical') + '</td>' : '') + '<td class="media">' + media + '</td><td class="utama"><div class="putus"><b style="display:block">' + esc(sec.judul(r) || '(tanpa judul)') + (String(r.is_dummy).toUpperCase() === 'TRUE' ? ' <span class="pill p-mut" style="font-size:0.6875rem;padding:0 6px">contoh</span>' : '') + (NC.fotoContoh(r.gambar_id) ? ' <span class="pill p-gold" style="font-size:0.6875rem;padding:0 6px" title="Foto stok contoh. Ganti dengan foto asli sekolah">foto contoh</span>' : '') + '</b><small class="muted trunc" style="display:block;max-width:520px">' + esc(sec.sub(r) || '') + '</small></div></td>' +
          '<td>' + A.switchHtml('ks_' + r.id, on, '<span class="fs12 ' + (on ? '' : 'muted') + '">' + (tabKonten === 'berita' ? (on ? 'Terbit' : 'Draf') : (on ? 'Tampil' : 'Disembunyikan')) + '</span>') + '</td>' +
          '<td class="aksi-m"><div class="aksi-sel">' + (sec.urut ? '<button class="btn btn-ghost btn-icon btn-sm" data-naik="' + esc(r.id) + '" aria-label="Naikkan">' + ic('arrow-up') + '</button><button class="btn btn-ghost btn-icon btn-sm" data-turun="' + esc(r.id) + '" aria-label="Turunkan">' + ic('arrow-down') + '</button>' : '') + '<button class="btn btn-ghost btn-icon btn-sm" data-ubah="' + esc(r.id) + '" aria-label="Ubah">' + ic('pencil') + '</button><button class="btn btn-ghost btn-icon btn-sm" data-hapus="' + esc(r.id) + '" aria-label="Hapus" style="color:var(--st-tolak)">' + ic('trash-2') + '</button></div></td></tr>';
      }).join('') || '<tr><td colspan="5">' + A.kosong(sec.ikon, 'Belum ada data', 'Klik tombol Tambah untuk membuat item pertama.') + '</td></tr>';
    };
    isi();
    $('#kCari').addEventListener('input', NC.debounce(e => { cariKonten = e.target.value.trim(); isi(); }, 200));
    tb.addEventListener('change', async e => {
      const sw = e.target.closest('input[id^="ks_"]'); if (!sw) return;
      const r = rows.find(x => x.id === sw.id.slice(3)), patch = tabKonten === 'berita' ? { status: sw.checked ? 'terbit' : 'draf' } : { aktif: sw.checked ? 'TRUE' : 'FALSE' };
      const lama = Object.assign({}, r); Object.assign(r, patch); isi();
      try { await NC.api('konten.simpan', { section: tabKonten, item: Object.assign({ id: r.id }, patch) }); NC.toast('ok', 'Tersimpan'); } catch (err) { Object.assign(r, lama); isi(); NC.galat(err); }
    });
    tb.addEventListener('click', async e => {
      const u = e.target.closest('[data-ubah]'), h = e.target.closest('[data-hapus]'), n = e.target.closest('[data-naik]'), t2 = e.target.closest('[data-turun]');
      if (u) editor(tabKonten, rows.find(x => x.id === u.dataset.ubah));
      if (h) {
        const r = rows.find(x => x.id === h.dataset.hapus);
        if (!await NC.konfirmasi({ judul: 'Hapus item?', pesan: '“' + (sec.judul(r) || '') + '” akan dihapus permanen dari situs.', ok: 'Hapus', bahaya: true })) return;
        const i = rows.indexOf(r); rows.splice(i, 1); isi();
        try { await NC.api('konten.hapus', { section: tabKonten, id: r.id }); NC.toast('ok', 'Item dihapus'); } catch (err) { rows.splice(i, 0, r); isi(); NC.galat(err); }
      }
      if (n || t2) { const id = (n || t2).dataset[n ? 'naik' : 'turun'], i = rows.findIndex(x => x.id === id), j = i + (n ? -1 : 1); if (j < 0 || j >= rows.length) return; [rows[i], rows[j]] = [rows[j], rows[i]]; simpanUrut(); }
    });
    // drag & drop urutan
    let seret = null;
    tb.addEventListener('dragstart', e => { const tr = e.target.closest('tr[draggable]'); if (!tr) return; seret = tr.dataset.id; tr.classList.add('diseret'); e.dataTransfer.effectAllowed = 'move'; });
    tb.addEventListener('dragover', e => { const tr = e.target.closest('tr[data-id]'); if (!seret || !tr) return; e.preventDefault(); $$('.seret-di', tb).forEach(x => x.classList.remove('seret-di')); tr.classList.add('seret-di'); });
    tb.addEventListener('dragend', () => { seret = null; $$('.diseret,.seret-di', tb).forEach(x => x.classList.remove('diseret', 'seret-di')); });
    tb.addEventListener('drop', e => { e.preventDefault(); const tr = e.target.closest('tr[data-id]'); if (!seret || !tr || tr.dataset.id === seret) return; const i = rows.findIndex(x => x.id === seret), r = rows.splice(i, 1)[0]; rows.splice(rows.findIndex(x => x.id === tr.dataset.id), 0, r); simpanUrut(); });
    async function simpanUrut() {
      rows.forEach((r, i) => { r.urutan = String(i + 1); }); isi();
      try { await NC.api('konten.urut', { section: tabKonten, ids: rows.map(r => r.id) }); NC.toast('ok', 'Urutan disimpan'); } catch (err) { NC.galat(err); }
    }
  };

  /** Bagian situs yang masih kosong, supaya pengelola tahu kenapa sesuatu tidak tampil. */
  function bagianKosong() {
    const K = S.konten || {}, s = S.settings || {}, asli = k => (K[k] || []).filter(r => String(r.is_dummy).toUpperCase() !== 'TRUE' && String(r.aktif).toUpperCase() !== 'FALSE');
    const G = asli('guru'), urus = G.filter(g => NC.bagianOrang(g) !== 'Guru'), kep = !!s.kepsek_nama, L = [], cek = (ada, nama, ke) => { if (!ada) L.push([nama, ke]); };
    let unggul = s.keunggulan; if (typeof unggul === 'string') { try { unggul = JSON.parse(unggul || '[]'); } catch (e) { unggul = []; } }
    cek((s.kepsek_sambutan && kep) || G.some(g => g.sambutan && NC.PIMPINAN.includes(NC.bagianOrang(g))), 'Sambutan kepala sekolah', '#/pengaturan?ke=st_kepsek_nama');
    cek(urus.length > 1 || (urus.length + (kep ? 1 : 0) > 0 && G.length > 1), 'Struktur organisasi', '#/konten?tab=guru');
    cek(G.some(g => NC.bagianOrang(g) === 'Guru'), 'Guru', '#/konten?tab=guru');
    [['prestasi', 'Prestasi'], ['kegiatan', 'Galeri kegiatan'], ['agenda', 'Agenda'], ['biaya', 'Biaya']].forEach(x => cek(asli(x[0]).length, x[1], '#/konten?tab=' + x[0]));
    cek((K.berita || []).some(r => String(r.is_dummy).toUpperCase() !== 'TRUE' && r.status === 'terbit'), 'Berita', '#/konten?tab=berita');
    cek((unggul || []).some(k => k.judul), 'Program unggulan', '#/pengaturan?ke=kgTambah');
    const kt = (K.kontak || [])[0]; cek(kt && String(kt.is_dummy).toUpperCase() !== 'TRUE' && kt.alamat, 'Kontak dan peta', '#/konten?tab=kontak');
    return L;
  }
  /** Kartu di atas halaman Konten dan Ringkasan. Menghilang sendiri setelah semua bagian terisi. */
  A.kartuKosong = function () {
    if (!S.konten || !A.isSuper()) return '';
    const L = bagianKosong(), nyala = String((S.settings || {}).tampil_contoh).toUpperCase() === 'TRUE';
    if (!L.length && !nyala) return '';
    return '<section class="kartu p belum-tampil" aria-labelledby="hKosong"><div class="kartu-h"><div><h2 id="hKosong">' + ic(nyala ? 'eye' : 'eye-off') + (L.length ? L.length + ' bagian belum diisi' : 'Semua bagian sudah diisi') + '</h2><p>' + (nyala ? 'Pengunjung melihat isi contoh berlabel "Contoh" di bagian ini. Kontak, testimoni, dan mitra tidak pernah dicontohkan.' : 'Bagian yang kosong disembunyikan dari pengunjung, jadi situs terlihat belum berubah sampai Anda mengisinya.') + '</p></div>' +
      '<button type="button" class="btn ' + (nyala ? 'btn-outline' : 'btn-gold') + ' btn-sm" data-contoh="' + (nyala ? '0' : '1') + '" data-sibuk="Menyimpan…">' + (nyala ? 'Sembunyikan isi contoh' : 'Tampilkan isi contoh') + '</button></div>' +
      (L.length ? '<div class="row wrap">' + L.map(x => '<a class="btn btn-outline btn-sm" href="' + x[1] + '">' + ic('pencil', 'ic-sm') + esc(x[0]) + '</a>').join('') + '</div>' : '') + '</section>';
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-contoh]'); if (!b) return;
    const nyala = b.dataset.contoh === '1';
    NC.sibuk(b, async () => {
      try {
        S.settings = await NC.api('pengaturan.simpan', { data: { tampil_contoh: nyala } });
        NC.toast('ok', nyala ? 'Isi contoh ditampilkan' : 'Isi contoh disembunyikan', nyala ? 'Buka situs untuk melihatnya. Pengunjung lain melihatnya dalam 1 sampai 2 menit.' : 'Hanya bagian yang sudah diisi yang tampil.');
        const h = A.halSaatIni(); if (A.hal[h]) A.hal[h]($('#isi'));
      } catch (err) { NC.galat(err); }
    });
  });

  function editor(section, row) {
    const sec = SEC[section], baru = !row;
    const kat = [...new Set((S.konten[section] || []).map(b => b.kategori).filter(Boolean))];
    const d = NC.dialog({
      judul: (baru ? 'Tambah ' : 'Ubah ') + sec.label, cls: 'drawer', ikon: sec.ikon,
      isi: '<form id="kForm" novalidate>' + (sec.ket ? '<p class="help" style="margin:0 0 16px">' + esc(sec.ket) + '</p>' : '') + sec.f.map(f => '<div data-kf="' + f.k + '">' + fieldEditor(f, f.aw ? f.aw(row || {}) : row ? row[f.k] : (f.k === 'tanggal' ? NC.tglKey(new Date()) : f.k === 'status' ? 'terbit' : undefined)) + '</div>').join('') + '<datalist id="dlKat">' + kat.map(k => '<option value="' + esc(k) + '">').join('') + '</datalist>' + (row ? '<p class="help">ID: <span class="mono">' + esc(row.id) + '</span></p>' : '') + '</form>',
      kaki: '<button class="btn btn-ghost" data-tutup>Batal</button><button class="btn btn-gold" id="kSimpan" data-sibuk="Menyimpan…">' + ic('save') + 'Simpan</button>'
    });
    pasangUnggah(d.el);
    // Kolom yang hanya berlaku untuk bagian tertentu disembunyikan, isinya tidak dihapus
    if (sec.f.some(f => f.bila)) {
      const atur = () => { const kini = {}; sec.f.forEach(f => { kini[f.k] = val(d.el, '#ke_' + f.k); }); sec.f.forEach(f => { if (f.bila) d.$('[data-kf="' + f.k + '"]').hidden = !f.bila(kini); }); };
      d.$('#kForm').addEventListener('change', atur); atur();
    }
    d.$('#kSimpan').onclick = () => {
      const item = { id: row ? row.id : undefined };
      let salah = null;
      sec.f.forEach(f => { const v = val(d.el, '#ke_' + f.k); item[f.k] = f.t === 'switch' ? (v ? 'TRUE' : 'FALSE') : v; if (f.w && !v && !salah) salah = f; });
      if (salah) { kolomKurang(d.$('#ke_' + salah.k), salah.l + ' wajib diisi'); return; }
      NC.sibuk(d.$('#kSimpan'), async () => {
        try {
          const r = await NC.api('konten.simpan', { section, item });
          const arr = S.konten[section], i = arr.findIndex(x => x.id === r.id);
          if (i > -1) arr[i] = Object.assign(arr[i], r); else if (section === 'berita') arr.unshift(r); else arr.push(r);
          NC.store.set('pf_konten', S.konten); d.tutup(); NC.toast('ok', baru ? 'Item ditambahkan' : 'Perubahan disimpan');
          if (A.halSaatIni() === 'konten') A.hal.konten($('#isi'));
        } catch (e) { NC.galat(e); }
      });
    };
  }

  function kontakForm(box) {
    const k = (S.konten.kontak || [])[0] || {};
    let so = {}; try { so = typeof k.sosmed === 'object' ? k.sosmed : JSON.parse(k.sosmed || '{}'); } catch (e) { so = {}; }
    const v = Object.assign({}, k, { sm_instagram: so.instagram, sm_youtube: so.youtube, sm_facebook: so.facebook });
    box.innerHTML = '<div class="bento"><section class="kartu p c7"><div class="kartu-h"><h2>' + ic('map-pin') + 'Kontak Publik & Titik Lokasi</h2></div><form id="ktForm" class="g2" novalidate>' + SEC.kontak.f.map(f => fieldEditor(f, v[f.k])).join('') + '</form><div class="row" style="justify-content:flex-end"><button class="btn btn-gold" id="ktSimpan" data-sibuk="Menyimpan…">' + ic('save') + 'Simpan Kontak</button></div></section>' +
      '<section class="kartu p c5"><div class="kartu-h"><h3>' + ic('map') + 'Pratinjau peta</h3></div><div class="peta" style="border-radius:14px;overflow:hidden;min-height:300px;background:var(--surface-3)" id="ktPeta"></div><p class="help">Tip: buka Google Maps → klik kanan lokasi sekolah → salin koordinat.</p></section></div>';
    const peta = () => { const la = val(box, '#ke_lat'), ln = val(box, '#ke_lng'); $('#ktPeta').innerHTML = la && ln ? '<iframe title="Peta" loading="lazy" style="width:100%;min-height:300px;border:0" src="https://maps.google.com/maps?q=' + encodeURIComponent(la + ',' + ln) + '&z=16&output=embed"></iframe>' : '<div class="empty">Isi latitude & longitude.</div>'; };
    peta();
    ['#ke_lat', '#ke_lng'].forEach(s => $(s).addEventListener('change', peta));
    $('#ktSimpan').onclick = () => NC.sibuk($('#ktSimpan'), async () => {
      const item = { id: k.id || undefined };
      SEC.kontak.f.forEach(f => { if (!f.k.startsWith('sm_')) item[f.k] = val(box, '#ke_' + f.k); });
      item.sosmed = { instagram: val(box, '#ke_sm_instagram'), youtube: val(box, '#ke_sm_youtube'), facebook: val(box, '#ke_sm_facebook') };
      if (!item.alamat) { kolomKurang($('#ke_alamat', box), 'Alamat wajib diisi'); return; }
      try { const r = await NC.api('konten.simpan', { section: 'kontak', item }); S.konten.kontak = [Object.assign(k, r)]; NC.toast('ok', 'Kontak disimpan'); } catch (e) { NC.galat(e); }
    });
  }

  // ==================================================================
  //  PERIODE PPDB
  // ==================================================================
  A.hal.periode = function (el) {
    const L = S.periode, jalan = L.find(p => p.buka), nanti = L.filter(p => p.status === 'Terjadwal').sort((a, b) => a.tanggal_buka.localeCompare(b.tanggal_buka))[0];
    const sisaHari = p => Math.ceil((new Date(p.tanggal_tutup + ':00+07:00') - Date.now()) / 864e5);
    const totT = L.reduce((a, p) => a + (p.terisi || 0), 0), totK = L.filter(p => p.tahun_ajaran === (jalan || nanti || L[0] || {}).tahun_ajaran).reduce((a, p) => a + (p.kuota || 0), 0);
    el.innerHTML = A.kepala('Portal PPDB / <b>Periode & Kuota</b>', 'Manajemen Periode & Kuota', 'Saklar buka/tutup manual, jadwal otomatis, dan kuota. Status selalu divalidasi ulang di server saat formulir dikirim.',
      '<span class="pill p-cyan">' + ic('lock', 'ic-sm') + 'LockService aktif</span><button class="btn btn-gold btn-sm" id="pTambah">' + ic('circle-plus') + 'Tambah Gelombang</button>') +
      '<div class="grid-kpi g-info">' +
      '<div class="kartu kpi"><div class="kpi-h"><span class="chip-mc"><span class="dot"></span>Sedang berjalan</span>' + (jalan ? '<span class="pill p-gold">' + ic('timer', 'ic-sm') + 'Sisa ' + Math.max(0, sisaHari(jalan)) + ' hari</span>' : '') + '</div>' + (jalan ? '<h3 style="margin:12px 0 4px;font-size:1.0625rem">' + esc(jalan.nama_periode) + '</h3><div class="fs13 muted">Mode: ' + esc(jalan.status_manual) + '</div><div class="kpi-v"><b style="font-size:1.75rem">' + jalan.terisi + '<small> / ' + (jalan.kuota || '∞') + '</small></b>' + (jalan.kuota ? '<span class="pill p-gold">' + Math.round(jalan.terisi / jalan.kuota * 100) + '%</span>' : '') + '</div>' + (jalan.kuota ? '<div class="bar-mini"><i style="width:' + Math.min(100, jalan.terisi / jalan.kuota * 100) + '%"></i></div>' : '') : '<p class="muted" style="margin-top:12px">Tidak ada periode yang sedang dibuka.</p>') + '</div>' +
      '<div class="kartu kpi"><div class="kpi-h"><span>' + ic('calendar', 'ic-sm') + ' Terjadwal</span>' + (nanti ? '<span class="pill p-info">Mulai ' + NC.tgl(nanti.tanggal_buka) + '</span>' : '') + '</div>' + (nanti ? '<h3 style="margin:12px 0 4px;font-size:1.0625rem">' + esc(nanti.nama_periode) + '</h3><div class="fs13 muted">Dibuka otomatis pukul ' + esc(nanti.tanggal_buka.slice(11, 16) || '00:00') + ' WIB</div><div class="kpi-f">Pagu tersedia: <b>' + (nanti.kuota || '∞') + '</b></div>' : '<p class="muted" style="margin-top:12px">Belum ada gelombang terjadwal.</p>') + '</div>' +
      '<div class="kartu kpi"><div class="kpi-h"><span>' + ic('zap', 'ic-sm') + ' Aturan otomatis (server)</span><span class="pill p-ok">Aktif</span></div><ul class="siap" style="list-style:none;padding:0;margin:12px 0 0"><li>' + ic('circle-check', 'ic-sm') + 'Tutup otomatis saat kuota 100%</li><li>' + ic('circle-check', 'ic-sm') + 'Buka/tutup sesuai tanggal jadwal</li><li>' + ic('circle-check', 'ic-sm') + 'Kiriman ditolak server bila ditutup</li><li>' + ic('circle-check', 'ic-sm') + 'Token unik via LockService</li></ul></div>' +
      '<div class="kartu kpi"><div class="kpi-h"><span>' + ic('sigma', 'ic-sm') + ' Agregat TA</span></div><div class="kpi-v"><b style="font-size:1.75rem">' + totT + (totK ? '<small> / ' + totK + '</small>' : '') + '</b></div><div class="kpi-f">Seluruh pendaftar di semua gelombang</div></div></div>' +
      '<div class="stack" id="pList">' + (L.map(kartuPer).join('') || '<div class="kartu">' + A.kosong('calendar-days', 'Belum ada periode', 'Buat gelombang pendaftaran pertama untuk membuka PPDB.') + '</div>') + '</div>';
    $('#pTambah').onclick = () => formPeriode(null);
    $('#pList').onclick = async e => {
      const m = e.target.closest('[data-mode]'), u = e.target.closest('[data-ubahp]'), h = e.target.closest('[data-hapusp]');
      if (m) {
        const p = L.find(x => x.id === m.dataset.p), lama = p.status_manual;
        if (lama === m.dataset.mode) return;
        p.status_manual = m.dataset.mode; A.hal.periode(el);
        try { S.periode = await NC.api('periode.simpan', { item: p }); NC.toast('ok', 'Saklar diperbarui', p.nama_periode + ': ' + m.dataset.mode); A.renderShell(); A.hal.periode(el); } catch (err) { p.status_manual = lama; A.hal.periode(el); NC.galat(err); }
      }
      if (u) formPeriode(L.find(x => x.id === u.dataset.ubahp));
      if (h) {
        const p = L.find(x => x.id === h.dataset.hapusp);
        if (!await NC.konfirmasi({ judul: 'Hapus periode?', pesan: '“' + p.nama_periode + '” beserta formulirnya akan dihapus. Periode yang sudah memiliki pendaftar tidak dapat dihapus.', ok: 'Hapus', bahaya: true })) return;
        try { S.periode = await NC.api('periode.hapus', { id: p.id }); NC.toast('ok', 'Periode dihapus'); A.hal.periode(el); } catch (err) { NC.galat(err); }
      }
    };
  };
  function kartuPer(p) {
    const c = p.status === 'Dibuka' ? 'p-ok' : p.status === 'Terjadwal' ? 'p-info' : p.status === 'Penuh' ? 'p-gold' : 'p-mut';
    const persen = p.kuota ? Math.min(100, Math.round(p.terisi / p.kuota * 100)) : 0;
    return '<article class="kartu per"><div class="row top"><span class="ikon-per">' + ic(p.status === 'Dibuka' ? 'calendar-clock' : p.status === 'Terjadwal' ? 'calendar' : 'history') + '</span><div class="grow"><div class="row wrap"><span class="mono fs12 muted">' + esc(p.id) + '</span><span class="pill ' + c + '"><span class="dot"></span>' + esc(p.status) + '</span><span class="fs12 muted">TA ' + esc(p.tahun_ajaran) + '</span></div><h3 style="margin:6px 0 4px;font-size:1.0625rem">' + esc(p.nama_periode) + '</h3><div class="fs13 muted">' + ic('calendar', 'ic-sm') + ' ' + NC.tglJam(p.tanggal_buka + ':00+07:00') + ' s.d. ' + NC.tglJam(p.tanggal_tutup + ':00+07:00') + '</div></div></div>' +
      '<div><div class="row between fs13"><span class="muted">Kapasitas</span><b>' + p.terisi + ' / ' + (p.kuota || '∞') + (p.kuota ? ' (' + persen + '%)' : '') + '</b></div><div class="bar-mini"><i style="width:' + persen + '%"></i></div></div>' +
      '<div><div class="fs12 muted" style="margin-bottom:6px">Saklar manual</div><div class="seg" role="group" aria-label="Mode ' + esc(p.nama_periode) + '">' + [['otomatis', 'Otomatis'], ['buka', 'Buka'], ['tutup', 'Tutup']].map(x => '<button data-p="' + esc(p.id) + '" data-mode="' + x[0] + '" aria-pressed="' + (p.status_manual === x[0]) + '">' + x[1] + '</button>').join('') + '</div></div>' +
      '<div class="aksi-sel"><a class="btn btn-ghost btn-icon btn-sm" href="#/form?p=' + encodeURIComponent(p.id) + '" aria-label="Atur formulir">' + ic('clipboard-list') + '</a><button class="btn btn-ghost btn-icon btn-sm" data-ubahp="' + esc(p.id) + '" aria-label="Ubah">' + ic('pencil') + '</button><button class="btn btn-ghost btn-icon btn-sm" data-hapusp="' + esc(p.id) + '" aria-label="Hapus" style="color:var(--st-tolak)">' + ic('trash-2') + '</button></div></article>';
  }
  function formPeriode(p) {
    const du = ((() => { try { return JSON.parse((p || {}).tahap_json || '{}'); } catch (e) { return {}; } })().du) || {};
    const baru = !p; p = p || { nama_periode: '', tahun_ajaran: (S.periode[0] || {}).tahun_ajaran || '', tanggal_buka: '', tanggal_tutup: '', kuota: '', status_manual: 'otomatis' };
    const d = NC.dialog({
      judul: baru ? 'Tambah Gelombang PPDB' : 'Ubah Periode', ikon: 'calendar-days',
      isi: '<div class="field"><label for="pN">Nama periode<span class="req" aria-hidden="true">*</span></label><input class="input" id="pN" value="' + esc(p.nama_periode) + '" placeholder="Gelombang 1 Reguler & Prestasi"></div><div class="g2"><div class="field"><label for="pTA">Tahun ajaran</label><input class="input" id="pTA" value="' + esc(p.tahun_ajaran) + '" placeholder="2027/2028"></div><div class="field"><label for="pK">Kuota (0 = tanpa batas)</label><input class="input" type="number" min="0" id="pK" value="' + esc(p.kuota) + '"></div><div class="field"><label for="pB">Tanggal & jam buka<span class="req" aria-hidden="true">*</span></label><input class="input" type="datetime-local" id="pB" value="' + esc(String(p.tanggal_buka).slice(0, 16)) + '"></div><div class="field"><label for="pT">Tanggal & jam tutup<span class="req" aria-hidden="true">*</span></label><input class="input" type="datetime-local" id="pT" value="' + esc(String(p.tanggal_tutup).slice(0, 16)) + '"></div></div>' +
        '<div class="field"><span class="lbl">Mode saklar</span><div class="seg" id="pM">' + [['otomatis', 'Otomatis (ikut jadwal)'], ['buka', 'Paksa buka'], ['tutup', 'Paksa tutup']].map(x => '<button type="button" data-m="' + x[0] + '" aria-pressed="' + (p.status_manual === x[0]) + '">' + x[1] + '</button>').join('') + '</div></div>' +
        (baru && S.periode.length ? '<div class="field"><label for="pSalin">Salin formulir dari</label><select class="select" id="pSalin"><option value="">Mulai dari formulir kosong</option>' + S.periode.map(x => '<option value="' + esc(x.id) + '">' + esc(x.nama_periode + ' · ' + x.tahun_ajaran) + '</option>').join('') + '</select></div>' : '') +
        '<fieldset class="atur-du"><legend>Daftar ulang</legend>' + A.switchHtml('duA', !!du.aktif, 'Buka daftar ulang untuk pendaftar yang diterima') + '<p class="help">Tampil di halaman cek status setelah pendaftar berstatus Diterima. Isi aturannya sesuai ketentuan sekolah.</p>' +
        '<div id="duIsi"' + (du.aktif ? '' : ' hidden') + '><div class="g2"><div class="field"><label for="duB">Batas daftar ulang</label><input class="input" type="date" id="duB" value="' + esc(du.batas || '') + '"></div><div class="field"><label for="duN">Biaya (kosongkan kalau gratis)</label><input class="input" id="duN" inputmode="numeric" value="' + esc(du.nominal || '') + '" placeholder="500000"></div></div>' +
        '<div class="field"><label for="duR">Rekening tujuan</label><textarea class="textarea" id="duR" rows="2" maxlength="500" placeholder="Nama bank, nomor rekening, atas nama">' + esc(du.rekening || '') + '</textarea></div><div class="field"><label for="duP">Petunjuk</label><textarea class="textarea" id="duP" rows="3" maxlength="2000" placeholder="Tulis langkah yang harus dilakukan orang tua.">' + esc(du.petunjuk || '') + '</textarea></div>' +
        '<label class="check fs13"><input type="checkbox" id="duK"' + (du.bukti ? ' checked' : '') + '><span>Minta orang tua mengunggah bukti pembayaran</span></label></div></fieldset>',
      kaki: '<button class="btn btn-ghost" data-tutup>Batal</button><button class="btn btn-gold" id="pSimpan" data-sibuk="Menyimpan…">' + ic('save') + 'Simpan</button>'
    });
    let mode = p.status_manual;
    d.$('#duA').onchange = e => { d.$('#duIsi').hidden = !e.target.checked; };
    d.$('#pM').onclick = e => { const b = e.target.closest('[data-m]'); if (!b) return; mode = b.dataset.m; $$('#pM button', d.el).forEach(x => x.setAttribute('aria-pressed', String(x === b))); };
    if (d.$('#pSalin') && S.periode[0]) d.$('#pSalin').value = S.periode[0].id;
    d.$('#pSimpan').onclick = () => NC.sibuk(d.$('#pSimpan'), async () => {
      const item = { id: p.id, nama_periode: val(d.el, '#pN'), tahun_ajaran: val(d.el, '#pTA'), kuota: val(d.el, '#pK'), tanggal_buka: val(d.el, '#pB'), tanggal_tutup: val(d.el, '#pT'), status_manual: mode, salin_form_dari: d.$('#pSalin') ? d.$('#pSalin').value : '',
        tahap: { du: { aktif: d.$('#duA').checked, batas: val(d.el, '#duB'), nominal: val(d.el, '#duN').replace(/\D/g, ''), rekening: val(d.el, '#duR'), petunjuk: val(d.el, '#duP'), bukti: d.$('#duK').checked } } };
      const kurang = [['nama_periode', '#pN', 'Nama periode'], ['tanggal_buka', '#pB', 'Tanggal buka'], ['tanggal_tutup', '#pT', 'Tanggal tutup']].find(x => !item[x[0]]);
      if (kurang) { kolomKurang(d.$(kurang[1]), kurang[2] + ' wajib diisi'); return; }
      const u = item.tahap.du; if (u.aktif && +u.nominal > 0 && !u.rekening) { kolomKurang(d.$('#duR'), 'Isi rekening tujuan, karena daftar ulang ini memakai biaya'); return; }
      try { S.periode = await NC.api('periode.simpan', { item }); d.tutup(); NC.toast('ok', baru ? 'Gelombang ditambahkan' : 'Periode diperbarui'); A.renderShell(); A.hal.periode($('#isi')); } catch (e) { NC.galat(e); }
    });
  }

  // ==================================================================
  //  FORM BUILDER
  // ==================================================================
  const TIPE = [
    ['teks', 'Teks singkat', 'type', 'Data dasar'], ['paragraf', 'Paragraf', 'align-left', 'Data dasar'], ['angka', 'Angka (NIK/NISN)', 'hash', 'Data dasar'], ['email', 'Alamat email', 'at-sign', 'Data dasar'], ['telepon', 'Nomor WhatsApp', 'smartphone', 'Data dasar'], ['tanggal', 'Tanggal', 'calendar', 'Data dasar'],
    ['dropdown', 'Dropdown', 'chevron-down', 'Pilihan'], ['radio', 'Pilihan tunggal', 'circle-dot', 'Pilihan'], ['checkbox', 'Kotak centang', 'square-check', 'Pilihan'], ['file', 'Unggah berkas', 'cloud-upload', 'Berkas']
  ];
  const TIPE_INFO = Object.fromEntries(TIPE.map(t => [t[0], { label: t[1], ikon: t[2] }]));
  const SISTEM = { nama: 'teks', email: 'email', no_wa: 'telepon' };
  const PRESET = { '': 'Tanpa validasi khusus', nik: 'NIK 16 digit', nisn: 'NISN 10 digit', huruf: 'Hanya huruf & spasi', kustom: 'Regex kustom' };
  const PRESET_RX = { nik: ['^[0-9]{16}$', 'NIK harus 16 digit angka.'], nisn: ['^[0-9]{10}$', 'NISN harus 10 digit angka.'], huruf: ["^[A-Za-z .'-]+$", 'Hanya boleh huruf dan spasi.'] };
  const FB = { pid: null, fields: [], bagian: [], sel: null, versi: 0 };
  const salin = o => JSON.parse(JSON.stringify(o));
  const tandaKotor = () => { S.kotor = true; const b = $('#fbSimpan'); if (b) { b.disabled = false; } const t = $('#fbStatus'); if (t) t.innerHTML = '<span class="pill p-gold"><span class="dot"></span>Belum disimpan</span>'; };

  A.hal.form = function (el, q) {
    const pid = (q && q.p) || FB.pid || S.pid;
    if (!S.periode.length) { el.innerHTML = A.kepala('Portal PPDB / <b>Form Builder</b>', 'Form Builder', '') + '<div class="kartu">' + A.kosong('calendar-days', 'Buat periode terlebih dulu', 'Formulir terikat pada periode PPDB.', '<a class="btn btn-gold" href="#/periode">Buat periode</a>') + '</div>'; return; }
    const muat = id => {
      const f = S.form[id];
      if (!f) { el.innerHTML = A.skel(400); NC.api('form.get', { periode_id: id }).then(d => { S.form[id] = d; if (A.halSaatIni() === 'form') muat(id); }).catch(NC.galat); return; }
      if (FB.pid !== id || !S.kotor) { FB.pid = id; FB.fields = salin(f.fields); FB.versi = f.versi; FB.bagian = [...new Set(FB.fields.map(x => x.bagian || 'Data Pendaftar'))]; if (!FB.bagian.length) FB.bagian = ['Data Calon Siswa']; FB.sel = null; }
      render(el);
    };
    muat(pid);
  };
  function render(el) {
    const per = S.periode.find(p => p.id === FB.pid) || {};
    el.innerHTML = A.kepala('PPDB / Form Builder / <b>' + esc(per.nama_periode || '') + '</b>', 'Form Builder Pendaftaran', 'Rancang formulir seperti Google Form, lalu lihat hasilnya di situs. Setiap simpan membuat versi baru; data pendaftar lama tetap utuh.',
      '<select class="select" id="fbPer" style="width:auto;min-height:40px;flex:1 1 220px" aria-label="Pilih periode">' + S.periode.map(p => '<option value="' + esc(p.id) + '"' + (p.id === FB.pid ? ' selected' : '') + '>' + esc(p.nama_periode + ' · ' + p.tahun_ajaran) + '</option>').join('') + '</select><span class="pill p-mut">v' + FB.versi + '</span><span id="fbStatus">' + (S.kotor ? '<span class="pill p-gold"><span class="dot"></span>Belum disimpan</span>' : '<span class="pill p-ok">Tersimpan</span>') + '</span><button class="btn btn-outline btn-sm" id="fbPrev">' + ic('eye') + 'Pratinjau</button><button class="btn btn-gold btn-sm" id="fbSimpan" data-sibuk="Menyimpan…"' + (S.kotor ? '' : ' disabled') + '>' + ic('rocket') + 'Simpan & Publikasikan</button>') +
      '<div class="fb"><aside class="kartu p fb-sticky"><div class="kartu-h"><h3>' + ic('layers') + 'Komponen</h3><span class="fs12 muted">' + TIPE.length + ' tipe</span></div><p class="help mt0">Klik atau seret ke kanvas.</p><div class="palet">' + ['Data dasar', 'Pilihan', 'Berkas'].map(g => '<h4>' + g + '</h4>' + TIPE.filter(t => t[3] === g).map(t => '<button draggable="true" data-tipe="' + t[0] + '">' + ic(t[2]) + t[1] + '</button>').join('')).join('') + '</div></aside>' +
      '<div id="fbKanvas"></div><aside class="fb-sticky stack" style="margin:0"><section class="kartu p" id="fbProp"></section><section class="kartu p" id="fbSiap"></section></aside></div>';
    kanvas(); properti(); kesiapan();
    $('#fbPer').onchange = async e => { if (S.kotor && !await NC.konfirmasi({ judul: 'Buang perubahan?', pesan: 'Perubahan formulir belum disimpan.', ok: 'Buang', bahaya: true })) { e.target.value = FB.pid; return; } S.kotor = false; FB.pid = null; A.hal.form($('#isi'), { p: e.target.value }); };
    $('#fbPrev').onclick = () => { const fs = FB.fields.map(f => Object.assign({}, f)); NC.dialog({ judul: 'Pratinjau Formulir', cls: 'lebar', ikon: 'eye', isi: '<p class="help mt0">Tampilan seperti di situs publik (tidak dapat dikirim).</p>' + NC.form.bagian(fs).map(b => '<h3 style="color:var(--gold-text);font-size:1rem;margin:18px 0 10px">' + esc(b.nama) + '</h3>' + b.fields.map(f => NC.form.field(f, '', 'pv')).join('')).join('') }); };
    $('#fbSimpan').onclick = simpan;
    $$('.palet [data-tipe]').forEach(b => {
      b.onclick = () => tambah(b.dataset.tipe, FB.sel != null ? FB.fields[FB.sel].bagian : FB.bagian[FB.bagian.length - 1]);
      b.addEventListener('dragstart', e => { e.dataTransfer.setData('text/plain', 'tipe:' + b.dataset.tipe); });
    });
  }
  function kanvas() {
    const k = $('#fbKanvas');
    k.innerHTML = FB.bagian.map((bg, bi) => {
      const fs = FB.fields.map((f, i) => [f, i]).filter(x => (x[0].bagian || 'Data Pendaftar') === bg);
      return '<section class="kartu bagian-k" data-bag="' + bi + '"><div class="bh"><span class="pill p-gold">' + (bi + 1) + '</span><input value="' + esc(bg) + '" data-namabag="' + bi + '" aria-label="Nama bagian ' + (bi + 1) + '"><button class="btn btn-ghost btn-icon btn-sm" data-hapusbag="' + bi + '" aria-label="Hapus bagian" style="color:var(--st-tolak)">' + ic('trash-2') + '</button></div>' +
        (fs.map(([f, i]) => '<div class="fld' + (FB.sel === i ? ' pilih' : '') + '" draggable="true" data-i="' + i + '" tabindex="0" role="button" aria-label="Pilih field ' + esc(f.label) + '"><span class="drag">' + ic('grip-vertical') + '</span><span class="kpi-ic" style="width:34px;height:34px">' + ic((TIPE_INFO[f.tipe] || {}).ikon || 'type', 'ic-sm') + '</span><div class="info"><b class="trunc">' + esc(f.label) + (f.wajib ? ' <span class="req" aria-hidden="true">*</span>' : '') + '</b><small>' + esc((TIPE_INFO[f.tipe] || {}).label || f.tipe) + ' · <span class="mono">' + esc(f.kunci) + '</span>' + (SISTEM[f.kunci] ? ' · <b style="color:var(--gold-text)">field sistem</b>' : '') + '</small></div><button class="btn btn-ghost btn-icon btn-sm" data-naikf="' + i + '" aria-label="Naikkan">' + ic('arrow-up') + '</button><button class="btn btn-ghost btn-icon btn-sm" data-turunf="' + i + '" aria-label="Turunkan">' + ic('arrow-down') + '</button><button class="btn btn-ghost btn-icon btn-sm" data-dup="' + i + '" aria-label="Duplikat">' + ic('copy') + '</button>' + (SISTEM[f.kunci] ? '' : '<button class="btn btn-ghost btn-icon btn-sm" data-hapusf="' + i + '" aria-label="Hapus" style="color:var(--st-tolak)">' + ic('trash-2') + '</button>') + '</div>').join('') || '') +
        '<div class="zona-kosong" data-zona="' + bi + '">' + ic('plus') + ' Seret komponen ke sini atau klik komponen di panel kiri</div></section>';
    }).join('') + '<button class="btn btn-outline btn-block" id="fbBagBaru">' + ic('circle-plus') + 'Tambah Bagian Baru</button>';
    $('#fbBagBaru').onclick = () => { FB.bagian.push('Bagian ' + (FB.bagian.length + 1)); tandaKotor(); kanvas(); };
    k.oninput = e => { const n = e.target.closest('[data-namabag]'); if (!n) return; const lama = FB.bagian[+n.dataset.namabag], baru = n.value.trim() || lama; FB.fields.forEach(f => { if ((f.bagian || 'Data Pendaftar') === lama) f.bagian = baru; }); FB.bagian[+n.dataset.namabag] = baru; tandaKotor(); };
    k.onclick = async e => {
      const b = e.target.closest('button');
      if (b && b.dataset.hapusbag != null) {
        const bg = FB.bagian[+b.dataset.hapusbag], isi = FB.fields.filter(f => f.bagian === bg);
        if (isi.some(f => SISTEM[f.kunci])) { NC.toast('warn', 'Bagian berisi field sistem', 'Pindahkan field nama/email/WhatsApp ke bagian lain dulu.'); return; }
        if (isi.length && !await NC.konfirmasi({ judul: 'Hapus bagian?', pesan: isi.length + ' field di bagian “' + bg + '” ikut terhapus.', ok: 'Hapus', bahaya: true })) return;
        FB.fields = FB.fields.filter(f => f.bagian !== bg); FB.bagian.splice(+b.dataset.hapusbag, 1); FB.sel = null; tandaKotor(); kanvas(); properti(); kesiapan(); return;
      }
      if (b && b.dataset.hapusf != null) { FB.fields.splice(+b.dataset.hapusf, 1); FB.sel = null; tandaKotor(); kanvas(); properti(); kesiapan(); return; }
      if (b && b.dataset.dup != null) { const f = salin(FB.fields[+b.dataset.dup]); f.kunci = kunciUnik(f.kunci.replace(/_\d+$/, '') + '_2'); f.label += ' (salinan)'; FB.fields.splice(+b.dataset.dup + 1, 0, f); FB.sel = +b.dataset.dup + 1; tandaKotor(); kanvas(); properti(); kesiapan(); return; }
      if (b && (b.dataset.naikf != null || b.dataset.turunf != null)) { const i = +(b.dataset.naikf || b.dataset.turunf), j = i + (b.dataset.naikf != null ? -1 : 1); if (j < 0 || j >= FB.fields.length || FB.fields[j].bagian !== FB.fields[i].bagian) return; [FB.fields[i], FB.fields[j]] = [FB.fields[j], FB.fields[i]]; FB.sel = j; tandaKotor(); kanvas(); properti(); return; }
      const fld = e.target.closest('.fld'); if (fld) { FB.sel = +fld.dataset.i; kanvas(); properti(); }
    };
    k.onkeydown = e => { const fld = e.target.closest('.fld'); if (fld && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); FB.sel = +fld.dataset.i; kanvas(); properti(); } };
    // drag & drop: komponen baru dari palet, atau pindah field antarbagian
    k.ondragstart = e => { const f = e.target.closest('.fld'); if (f) e.dataTransfer.setData('text/plain', 'fld:' + f.dataset.i); };
    k.ondragover = e => { const z = e.target.closest('.fld, .zona-kosong'); if (!z) return; e.preventDefault(); $$('.seret-di', k).forEach(x => x.classList.remove('seret-di')); z.classList.add('seret-di'); };
    k.ondragleave = e => { const z = e.target.closest('.fld, .zona-kosong'); if (z) z.classList.remove('seret-di'); };
    k.ondrop = e => {
      e.preventDefault();
      const z = e.target.closest('.fld, .zona-kosong'); if (!z) return;
      const data = e.dataTransfer.getData('text/plain'), bg = FB.bagian[+z.closest('[data-bag]').dataset.bag];
      const ke = z.classList.contains('fld') ? +z.dataset.i : null;
      if (data.startsWith('tipe:')) { tambah(data.slice(5), bg, ke); return; }
      if (data.startsWith('fld:')) {
        const dari = +data.slice(4); if (dari === ke) return;
        const f = FB.fields.splice(dari, 1)[0]; f.bagian = bg;
        let pos = ke == null ? FB.fields.length : (ke > dari ? ke - 1 : ke);
        if (ke == null) { const idx = FB.fields.map((x, i) => x.bagian === bg ? i : -1).filter(i => i > -1); pos = idx.length ? idx[idx.length - 1] + 1 : FB.fields.length; }
        FB.fields.splice(pos, 0, f); FB.sel = pos; tandaKotor(); kanvas(); properti();
      }
    };
  }
  function kunciUnik(dasar) { let k = String(dasar || 'field').toLowerCase().replace(/[^a-z0-9_]+/g, '_').replace(/^[^a-z]+/, '').slice(0, 36) || 'field', n = 2, h = k; while (FB.fields.some(f => f.kunci === h)) h = k + '_' + (n++); return h; }
  function tambah(tipe, bagian, posisi) {
    const info = TIPE_INFO[tipe];
    const f = { kunci: kunciUnik(tipe + '_baru'), label: info.label + ' baru', tipe, wajib: false, bagian: bagian || FB.bagian[0], opsi: ['dropdown', 'radio', 'checkbox'].includes(tipe) ? ['Opsi 1', 'Opsi 2'] : [], validasi: {}, bantuan: '', placeholder: '', tipe_file: tipe === 'file' ? 'image,pdf' : '', maks_mb: tipe === 'file' ? 2 : '', _kunciAuto: true };
    let pos;
    if (posisi != null) pos = posisi; else { const idx = FB.fields.map((x, i) => x.bagian === f.bagian ? i : -1).filter(i => i > -1); pos = idx.length ? idx[idx.length - 1] + 1 : FB.fields.length; }
    FB.fields.splice(pos, 0, f); FB.sel = pos; tandaKotor(); kanvas(); properti(); kesiapan();
    const fe = $('#fbProp #prLabel'); if (fe) { fe.focus(); fe.select(); }
  }
  function properti() {
    const box = $('#fbProp'), f = FB.fields[FB.sel];
    box.classList.toggle('terbuka', !!f);
    if (!f) { box.innerHTML = '<div class="kartu-h"><h3>' + ic('sliders-horizontal') + 'Properti Field</h3></div>' + A.kosong('square', 'Pilih sebuah field', 'Klik field di kanvas untuk mengatur label, validasi, dan opsi.'); return; }
    const sys = SISTEM[f.kunci], v = f.validasi || {}, preset = Object.keys(PRESET_RX).find(k => PRESET_RX[k][0] === v.regex) || (v.regex ? 'kustom' : '');
    box.innerHTML = '<div class="kartu-h"><h3>' + ic('sliders-horizontal') + 'Properti Field</h3><span class="row"><span class="pill p-gold">' + esc((TIPE_INFO[f.tipe] || {}).label) + '</span><button type="button" class="btn btn-gold btn-sm tutup-sheet" id="prTutup">' + ic('check') + 'Selesai</button></span></div>' +
      '<div class="field"><label for="prLabel">Label</label><input class="input" id="prLabel" value="' + esc(f.label) + '"></div>' +
      '<div class="field"><label for="prKunci">Kunci data (kolom)</label><input class="input mono" id="prKunci" value="' + esc(f.kunci) + '"' + (sys ? ' disabled' : '') + '><div class="help">' + (sys ? 'Field sistem: dipakai untuk notifikasi/identitas, tidak dapat diubah.' : 'Huruf kecil, angka, garis bawah.') + '</div></div>' +
      (sys ? '' : '<div class="field"><label for="prTipe">Tipe</label><select class="select" id="prTipe">' + TIPE.map(t => '<option value="' + t[0] + '"' + (t[0] === f.tipe ? ' selected' : '') + '>' + t[1] + '</option>').join('') + '</select></div>') +
      '<div class="field"><label for="prBag">Bagian</label><select class="select" id="prBag">' + FB.bagian.map(b => '<option' + (b === f.bagian ? ' selected' : '') + '>' + esc(b) + '</option>').join('') + '</select></div>' +
      '<div class="field">' + A.switchHtml('prWajib', f.wajib, '<b>Wajib diisi</b>', 'gold') + '</div>' +
      '<div class="field"><label for="prBantu">Teks bantuan</label><input class="input" id="prBantu" value="' + esc(f.bantuan || '') + '"></div>' +
      (['teks', 'paragraf', 'angka', 'email', 'telepon'].includes(f.tipe) ? '<div class="field"><label for="prPh">Placeholder</label><input class="input" id="prPh" value="' + esc(f.placeholder || '') + '"></div>' : '') +
      (['dropdown', 'radio', 'checkbox'].includes(f.tipe) ? '<div class="field"><label for="prOpsi">Opsi (satu per baris)</label><textarea class="textarea" id="prOpsi" rows="4">' + esc((f.opsi || []).join('\n')) + '</textarea>' + (f.tipe === 'checkbox' ? '<div class="help">Satu opsi = kotak persetujuan; beberapa opsi = pilihan ganda.</div>' : '') + '</div>' : '') +
      (['teks', 'paragraf', 'angka'].includes(f.tipe) ? '<div class="field"><label for="prPreset">Aturan validasi</label><select class="select" id="prPreset">' + Object.keys(PRESET).map(k => '<option value="' + k + '"' + (k === preset ? ' selected' : '') + '>' + PRESET[k] + '</option>').join('') + '</select></div><div id="prRxBox"' + (preset === 'kustom' ? '' : ' hidden') + '><div class="field"><label for="prRx">Regex</label><input class="input mono" id="prRx" value="' + esc(v.regex || '') + '"></div><div class="field"><label for="prRxP">Pesan galat</label><input class="input" id="prRxP" value="' + esc(v.pesan || '') + '"></div></div><div class="g2"><div class="field"><label for="prMin">Min. karakter</label><input class="input" type="number" min="0" id="prMin" value="' + esc(v.min || '') + '"></div><div class="field"><label for="prMax">Maks. karakter</label><input class="input" type="number" min="0" id="prMax" value="' + esc(v.max || '') + '"></div></div>' : '') +
      (f.tipe === 'file' ? '<div class="field"><span class="lbl">Jenis berkas</span><div class="row wrap"><label class="check"><input type="checkbox" id="prImg"' + (/image/.test(f.tipe_file) ? ' checked' : '') + '> Gambar (JPG/PNG)</label><label class="check"><input type="checkbox" id="prPdf"' + (/pdf/.test(f.tipe_file) ? ' checked' : '') + '> PDF</label></div></div><div class="field"><label for="prMb">Batas ukuran (MB)</label><input class="input" type="number" min="1" max="10" id="prMb" value="' + esc(f.maks_mb || 2) + '"><div class="help">Gambar dikompres di browser sebelum diunggah.</div></div>' : '') +
      (sys ? '' : '<button class="btn btn-ghost btn-block" id="prHapus" style="color:var(--st-tolak)">' + ic('trash-2') + 'Hapus field ini</button>');
    const ubah = () => {
      f.label = val(box, '#prLabel') || f.label;
      if (!sys) {
        const kInp = $('#prKunci', box);
        if (document.activeElement === kInp) f._kunciAuto = false;
        if (f._kunciAuto) { f.kunci = ''; f.kunci = kunciUnik(f.label.replace(/\s+/g, '_')); kInp.value = f.kunci; }
        else f.kunci = kInp.value.trim();
        const t = val(box, '#prTipe'); if (t && t !== f.tipe) { f.tipe = t; if (['dropdown', 'radio', 'checkbox'].includes(t) && !(f.opsi || []).length) f.opsi = ['Opsi 1', 'Opsi 2']; if (t === 'file') { f.tipe_file = 'image,pdf'; f.maks_mb = 2; } tandaKotor(); kanvas(); properti(); kesiapan(); return; }
      }
      f.bagian = val(box, '#prBag'); f.wajib = $('#prWajib', box).checked; if (f.kunci === 'nama') f.wajib = true;
      f.bantuan = val(box, '#prBantu');
      if ($('#prPh', box)) f.placeholder = val(box, '#prPh');
      if ($('#prOpsi', box)) f.opsi = val(box, '#prOpsi').split('\n').map(x => x.trim()).filter(Boolean);
      if ($('#prPreset', box)) {
        const p = val(box, '#prPreset'); $('#prRxBox', box).hidden = p !== 'kustom';
        f.validasi = {}; if (PRESET_RX[p]) { f.validasi.regex = PRESET_RX[p][0]; f.validasi.pesan = PRESET_RX[p][1]; } else if (p === 'kustom') { f.validasi.regex = val(box, '#prRx'); f.validasi.pesan = val(box, '#prRxP'); }
        if (val(box, '#prMin')) f.validasi.min = +val(box, '#prMin'); if (val(box, '#prMax')) f.validasi.max = +val(box, '#prMax');
      }
      if (f.tipe === 'file') { f.tipe_file = [$('#prImg', box).checked && 'image', $('#prPdf', box).checked && 'pdf'].filter(Boolean).join(',') || 'image'; f.maks_mb = Math.min(10, Math.max(1, +val(box, '#prMb') || 2)); }
      tandaKotor();
      const el = $('#fbKanvas .fld[data-i="' + FB.sel + '"] .info');
      if (el) el.innerHTML = '<b class="trunc">' + esc(f.label) + (f.wajib ? ' <span class="req" aria-hidden="true">*</span>' : '') + '</b><small>' + esc(TIPE_INFO[f.tipe].label) + ' · <span class="mono">' + esc(f.kunci) + '</span></small>';
      kesiapan();
    };
    box.oninput = ubah;
    box.onchange = e => { if (e.target.id === 'prBag') { ubah(); kanvas(); } else ubah(); };
    const h = $('#prHapus', box); if (h) h.onclick = () => { FB.fields.splice(FB.sel, 1); FB.sel = null; tandaKotor(); kanvas(); properti(); kesiapan(); };
    const tt = $('#prTutup', box); if (tt) tt.onclick = () => { const i = FB.sel; FB.sel = null; kanvas(); properti(); const el = $('#fbKanvas .fld[data-i="' + i + '"]'); if (el) el.scrollIntoView({ block: 'center' }); };
  }
  function kesiapan() {
    const fs = FB.fields, ada = k => fs.some(f => f.kunci === k);
    const cek = [[ada('nama'), 'Field nama calon siswa'], [ada('email'), 'Field email (untuk notifikasi email)'], [ada('no_wa'), 'Field WhatsApp (untuk notifikasi WA)'], [fs.every(f => !['dropdown', 'radio'].includes(f.tipe) || (f.opsi || []).length), 'Semua pilihan memiliki opsi'], [new Set(fs.map(f => f.kunci)).size === fs.length, 'Kunci field unik']];
    const skor = Math.round(cek.filter(c => c[0]).length / cek.length * 100);
    $('#fbSiap').innerHTML = '<div class="kartu-h"><h3>' + ic('list-checks') + 'Kesiapan Formulir</h3><span class="pill ' + (skor === 100 ? 'p-ok' : 'p-gold') + '">' + skor + '%</span></div><div class="row between fs13"><span class="muted">Total field</span><b>' + fs.length + '</b></div><div class="row between fs13"><span class="muted">Wajib</span><b>' + fs.filter(f => f.wajib).length + '</b></div><div class="row between fs13" style="margin-bottom:10px"><span class="muted">Unggah berkas</span><b>' + fs.filter(f => f.tipe === 'file').length + '</b></div><ul class="siap" style="list-style:none;padding:0;margin:0">' + cek.map(c => '<li style="color:' + (c[0] ? 'var(--text)' : 'var(--st-tolak)') + '">' + ic(c[0] ? 'circle-check' : 'circle-alert', 'ic-sm') + c[1] + '</li>').join('') + '</ul>';
  }
  async function simpan() {
    const fs = FB.fields.map(f => ({ kunci: f.kunci, label: f.label, tipe: f.tipe, wajib: !!f.wajib, bagian: f.bagian, opsi: f.opsi || [], validasi: f.validasi || {}, bantuan: f.bantuan || '', placeholder: f.placeholder || '', tipe_file: f.tipe_file || '', maks_mb: f.maks_mb || '' }));
    // urutkan sesuai urutan bagian
    fs.sort((a, b) => FB.bagian.indexOf(a.bagian) - FB.bagian.indexOf(b.bagian));
    await NC.sibuk($('#fbSimpan'), async () => {
      try {
        const r = await NC.api('form.simpan', { periode_id: FB.pid, fields: fs });
        S.form[FB.pid] = r; S.kotor = false; FB.versi = r.versi; FB.fields = salin(r.fields);
        NC.toast('ok', 'Formulir dipublikasikan', 'Versi ' + r.versi + ' kini tampil di situs.');
      } catch (e) { NC.galat(e); }
    });
    if (A.halSaatIni() === 'form') render($('#isi'));
  }
  window.addEventListener('beforeunload', e => { if (S.kotor) { e.preventDefault(); e.returnValue = ''; } });

  // ==================================================================
  //  NOTIFIKASI (Fonnte + Email + Template + Log)
  // ==================================================================
  const EVENT = { DAFTAR: 'Pendaftaran Berhasil', STATUS: 'Perubahan Status', PENGINGAT: 'Pengingat', TES: 'Jadwal Tes', DAFTAR_ULANG: 'Daftar Ulang' };
  const LABEL_LOG = Object.assign({ TOKEN: 'Kirim Ulang Token', UJI: 'Uji Kirim' }, EVENT);
  const ISIAN = { TES: ['tes_waktu', 'tes_lokasi', 'tes_catatan'], DAFTAR_ULANG: ['du_status', 'du_catatan'] };
  const CONTOH = { tes_waktu: 'Sabtu, 9 Januari 2027 pukul 08.00 WIB', tes_lokasi: 'Gedung SMP, ruang 7A', tes_catatan: 'Bawa alat tulis.', du_status: 'Selesai', du_catatan: '', nama: 'Ahmad Rayhan Putra', token: 'NC27-7K4M-Q9TX', status: 'Diverifikasi', catatan: 'Berkas lengkap dan valid.', periode: 'Gelombang 1 TA 2027/2028', sekolah: '', link_status: location.origin + location.pathname.replace(/admin\.html$/, '') + '#/cek?t=NC27-7K4M-Q9TX' };
  let kanalTpl = 'wa', eventTpl = 'DAFTAR', filterLog = { status: '', kanal: '' };
  A.hal.notifikasi = function (el) {
    const n = S.notif || {};
    if (!S.template || !S.log) {
      el.innerHTML = A.skel(360);
      Promise.all([NC.api('notif.template'), NC.api('notif.log', {}), NC.api('notif.cfg')]).then(([t, l, c]) => { S.template = t; S.log = l; S.notif = c; if (A.halSaatIni() === 'notifikasi') A.hal.notifikasi(el); }).catch(NC.galat);
      return;
    }
    CONTOH.sekolah = S.settings.nama_sekolah || '';
    el.innerHTML = A.kepala('Portal PPDB / <b>Notifikasi & Gateway</b>', 'Konfigurasi Notifikasi', 'Token Fonnte tersimpan aman di Script Properties dan hanya ditampilkan tersamar. Pengiriman berjalan di antrean latar dengan retry otomatis (maks. 3×).', '') +
      '<div class="bento">' +
      '<section class="kartu p c6"><div class="kartu-h"><div class="row"><span class="kpi-ic" style="--c:var(--st-terima)">' + ic('message-circle') + '</span><div><h2>WhatsApp (Fonnte)</h2><p>' + (n.token_ada ? '<span class="pill p-ok"><span class="dot"></span>Token terpasang · Script Properties</span>' : '<span class="pill p-err">Token belum diatur</span>') + '</p></div></div>' + A.switchHtml('swWa', n.wa_aktif, 'Aktif') + '</div>' +
      '<div class="field"><label>Token tersimpan</label><div class="rahasia">' + ic('key-round', 'ic-sm') + '<span class="grow">' + esc(n.token_samar || 'belum ada') + '</span>' + (n.token_ada ? '<button class="btn btn-ghost btn-sm" id="tokHapus" style="color:var(--st-tolak)">Hapus</button>' : '') + '</div></div>' +
      '<div class="field"><label for="tokBaru">Ganti / isi token Fonnte</label><div class="row"><div class="input-ic grow">' + ic('lock') + '<input class="input mono" type="password" id="tokBaru" autocomplete="off" placeholder="Tempel token dari dashboard Fonnte"></div><button class="btn btn-navy" id="tokSimpan" data-sibuk="Menyimpan…">' + ic('save') + 'Simpan</button></div><div class="help">Kosongkan bila tidak ingin mengubah. Token tidak pernah dikirim balik ke browser.</div></div>' +
      '<div class="kartu" style="padding:14px;background:var(--surface-2)"><div class="row between"><b class="fs13">Uji kirim WhatsApp</b><span class="fs12 muted">Pesan sungguhan</span></div><div class="row" style="margin-top:10px"><div class="input-ic grow">' + ic('phone') + '<input class="input" id="ujiWa" inputmode="tel" placeholder="08xxxxxxxxxx"></div><button class="btn btn-outline" id="btnUjiWa" data-sibuk="Mengirim…">' + ic('send') + 'Uji Kirim</button></div></div></section>' +
      '<section class="kartu p c6"><div class="kartu-h"><div class="row"><span class="kpi-ic" style="--c:var(--st-verif)">' + ic('mail') + '</span><div><h2>Email (Gmail / MailApp)</h2><p>Pengirim: ' + esc(n.pengirim || S.settings.nama_sekolah || '') + '</p></div></div>' + A.switchHtml('swEm', n.email_aktif, 'Aktif') + '</div>' +
      '<div class="grid-kpi" style="grid-template-columns:repeat(3,1fr);gap:10px">' + [['Sisa kuota hari ini', n.kuota_email == null ? '-' : n.kuota_email, 'var(--st-verif)'], ['Antre', n.antri || 0, 'var(--gold-text)'], ['Gagal', n.gagal || 0, 'var(--st-tolak)']].map(x => '<div class="kartu" style="padding:12px;background:var(--surface-2)"><div class="fs12 muted">' + x[0] + '</div><b style="font-family:var(--font-h);font-size:1.5rem;color:' + x[2] + '">' + x[1] + '</b></div>').join('') + '</div>' +
      '<p class="help">Akun Gmail biasa ±100 penerima/hari; Google Workspace lebih besar. Antrean + retry menjaga lonjakan hari pembukaan.</p>' +
      '<div class="kartu" style="padding:14px;background:var(--surface-2)"><div class="row between"><b class="fs13">Uji kirim email</b><span class="fs12 muted">Template HTML</span></div><div class="row" style="margin-top:10px"><div class="input-ic grow">' + ic('at-sign') + '<input class="input" id="ujiEm" type="email" placeholder="nama@domain.sch.id" value="' + esc(S.me.email && S.me.email.includes('@') ? S.me.email : '') + '"></div><button class="btn btn-outline" id="btnUjiEm" data-sibuk="Mengirim…">' + ic('send') + 'Uji Kirim</button></div></div></section>' +
      '<section class="kartu p c12"><div class="kartu-h"><div><h2>' + ic('pencil') + 'Editor Template Pesan</h2><p>Placeholder diganti otomatis sesuai data pendaftar.</p></div><div class="seg" id="segKanal"><button data-k="wa" aria-pressed="' + (kanalTpl === 'wa') + '">WhatsApp</button><button data-k="email" aria-pressed="' + (kanalTpl === 'email') + '">Email</button></div></div>' +
      '<div class="tabs" id="tabEvent">' + Object.keys(EVENT).map(k => '<button aria-selected="' + (k === eventTpl) + '" data-e="' + k + '">' + EVENT[k] + '</button>').join('') + '</div><div id="tplIsi"></div></section>' +
      '<section class="kartu p c12"><div class="kartu-h"><div><h2>' + ic('history') + 'Log Pengiriman</h2><p>Riwayat WhatsApp & email beserta status percobaan ulang.</p></div><div class="row wrap"><select class="select" id="lgSt" style="width:auto;min-height:38px"><option value="">Semua status</option>' + ['Terkirim', 'Gagal', 'Antri', 'Kirim'].map(s => '<option' + (s === filterLog.status ? ' selected' : '') + '>' + s + '</option>').join('') + '</select><select class="select" id="lgKn" style="width:auto;min-height:38px"><option value="">Semua kanal</option><option value="wa"' + (filterLog.kanal === 'wa' ? ' selected' : '') + '>WhatsApp</option><option value="email"' + (filterLog.kanal === 'email' ? ' selected' : '') + '>Email</option></select><button class="btn btn-gold btn-sm" id="lgUlang" data-sibuk="Memproses…">' + ic('refresh-cw') + 'Kirim ulang yang gagal</button></div></div><div class="tbl-wrap"><table class="tbl tumpuk"><thead><tr><th>Waktu</th><th>Penerima</th><th>Kanal</th><th>Event</th><th>Percobaan</th><th>Status</th><th class="tr">Keterangan</th></tr></thead><tbody id="lgTb"></tbody></table></div></section></div>';
    template(); logTabel();
    const simpanCfg = async (data, pesan) => { try { S.notif = await NC.api('notif.cfg.simpan', data); NC.toast('ok', pesan); A.hal.notifikasi(el); } catch (e) { NC.galat(e); A.hal.notifikasi(el); } };
    $('#swWa').onchange = e => simpanCfg({ wa_aktif: e.target.checked }, 'WhatsApp ' + (e.target.checked ? 'diaktifkan' : 'dinonaktifkan'));
    $('#swEm').onchange = e => simpanCfg({ email_aktif: e.target.checked }, 'Email ' + (e.target.checked ? 'diaktifkan' : 'dinonaktifkan'));
    $('#tokSimpan').onclick = () => { const t = val(el, '#tokBaru'); if (!t) { NC.toast('info', 'Token tidak diubah'); return; } NC.sibuk($('#tokSimpan'), () => simpanCfg({ fonnte_token: t }, 'Token Fonnte disimpan')); };
    const th = $('#tokHapus'); if (th) th.onclick = async () => { if (await NC.konfirmasi({ judul: 'Hapus token Fonnte?', pesan: 'Notifikasi WhatsApp berhenti sampai token baru diisi.', ok: 'Hapus', bahaya: true })) simpanCfg({ fonnte_token: '__HAPUS__' }, 'Token dihapus'); };
    $('#btnUjiWa').onclick = () => NC.sibuk($('#btnUjiWa'), async () => { try { await NC.api('notif.uji', { kanal: 'wa', tujuan: val(el, '#ujiWa') }); NC.toast('ok', 'Pesan uji WhatsApp terkirim'); } catch (e) { NC.galat(e); } });
    $('#btnUjiEm').onclick = () => NC.sibuk($('#btnUjiEm'), async () => { try { await NC.api('notif.uji', { kanal: 'email', tujuan: val(el, '#ujiEm') }); NC.toast('ok', 'Email uji terkirim'); } catch (e) { NC.galat(e); } });
    $('#segKanal').onclick = e => { const b = e.target.closest('[data-k]'); if (b) { kanalTpl = b.dataset.k; $$('#segKanal button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); template(); } };
    $('#tabEvent').onclick = e => { const b = e.target.closest('[data-e]'); if (b) { eventTpl = b.dataset.e; $$('#tabEvent button').forEach(x => x.setAttribute('aria-selected', String(x === b))); template(); } };
    $('#lgSt').onchange = e => { filterLog.status = e.target.value; logTabel(); };
    $('#lgKn').onchange = e => { filterLog.kanal = e.target.value; logTabel(); };
    $('#lgUlang').onclick = () => NC.sibuk($('#lgUlang'), async () => { try { const r = await NC.api('notif.ulang', {}); S.log = r.log; NC.toast('ok', r.diproses + ' notifikasi diproses ulang'); logTabel(); } catch (e) { NC.galat(e); } });
    $('#lgTb').onclick = e => { const b = e.target.closest('[data-ulang]'); if (b) NC.sibuk(b, async () => { try { const r = await NC.api('notif.ulang', { ids: [b.dataset.ulang] }); S.log = r.log; logTabel(); NC.toast('ok', 'Dikirim ulang'); } catch (err) { NC.galat(err); } }); };
  };
  function template() {
    const t = (S.template || []).find(x => x.kanal === kanalTpl && x.event === eventTpl);
    const box = $('#tplIsi');
    if (!t) { box.innerHTML = A.kosong('file-text', 'Template tidak ditemukan', 'Jalankan setupAppEnvironment() untuk membuat template bawaan.'); return; }
    box.innerHTML = '<div class="row wrap" style="margin-bottom:12px"><span class="fs12 muted">Placeholder:</span>' + ['nama', 'token'].concat(ISIAN[eventTpl] || ['status', 'catatan'], ['periode', 'sekolah', 'link_status']).map(p => '<button type="button" class="chip-ph" data-ph="{' + p + '}">{' + p + '}</button>').join('') + '</div><div class="bento" style="margin:0"><div class="c6">' +
      (kanalTpl === 'email' ? '<div class="field"><label for="tpSub">Subjek email</label><input class="input" id="tpSub" value="' + esc(t.subjek || '') + '"></div>' : '') +
      '<div class="field"><div class="row between"><label for="tpIsi">Isi pesan</label><span class="fs12 muted" id="tpN"></span></div><textarea class="textarea mono" id="tpIsi" rows="12" style="font-size:0.84375rem">' + esc(t.isi) + '</textarea><div class="help">Gunakan *teks* untuk huruf tebal.</div></div><div class="row between wrap">' + A.switchHtml('tpAktif', String(t.aktif).toUpperCase() !== 'FALSE', 'Template aktif', 'gold') + '<button class="btn btn-gold" id="tpSimpan" data-sibuk="Menyimpan…">' + ic('save') + 'Simpan Template</button></div></div>' +
      '<div class="c6"><div class="row between" style="margin-bottom:8px"><b class="fs13">Pratinjau</b><span class="pill p-ok">' + (kanalTpl === 'wa' ? 'WhatsApp' : 'Email') + '</span></div><div class="' + (kanalTpl === 'wa' ? 'wa-latar' : 'email-latar') + '" id="tpPrev"></div><p class="help">Data simulasi: ' + esc(CONTOH.nama) + ' · ' + CONTOH.token + '</p></div></div>';
    const prev = () => {
      const s = val(box, '#tpIsi'), isi = s.replace(/\{(\w+)\}/g, (m, k) => CONTOH[k] != null ? CONTOH[k] : m);
      const html = esc(isi).replace(/\*([^*\n]+)\*/g, '<b>$1</b>');
      $('#tpPrev').innerHTML = kanalTpl === 'wa' ? '<div class="bubble">' + html + '</div>' : '<div style="font-weight:700;margin-bottom:8px;border-bottom:1px solid #CBD5E1;padding-bottom:8px">' + esc(val(box, '#tpSub').replace(/\{(\w+)\}/g, (m, k) => CONTOH[k] != null ? CONTOH[k] : m)) + '</div>' + html;
      $('#tpN').textContent = s.length + ' karakter';
    };
    prev();
    box.oninput = prev;
    box.onclick = e => { const c = e.target.closest('[data-ph]'); if (!c) return; const ta = $('#tpIsi'), a = ta.selectionStart, b = ta.selectionEnd; ta.value = ta.value.slice(0, a) + c.dataset.ph + ta.value.slice(b); ta.focus(); ta.selectionStart = ta.selectionEnd = a + c.dataset.ph.length; prev(); };
    $('#tpSimpan').onclick = () => NC.sibuk($('#tpSimpan'), async () => { try { S.template = await NC.api('notif.template.simpan', { item: { id: t.id, subjek: val(box, '#tpSub'), isi: val(box, '#tpIsi'), aktif: $('#tpAktif').checked } }); NC.toast('ok', 'Template disimpan'); } catch (e) { NC.galat(e); } });
  }
  function logTabel() {
    const l = (S.log || []).filter(x => (!filterLog.status || x.status === filterLog.status) && (!filterLog.kanal || x.kanal === filterLog.kanal));
    $('#lgTb').innerHTML = l.slice(0, 200).map(x => '<tr><td class="fs13" style="white-space:nowrap">' + NC.tglJam(x.waktu) + '</td><td class="utama"><div><b class="fs13">' + esc(x.nama) + '</b><div class="fs12 muted">' + esc(x.tujuan) + '</div></div></td><td>' + ic(x.kanal === 'wa' ? 'message-circle' : 'mail', 'ic-sm') + ' ' + (x.kanal === 'wa' ? 'WhatsApp' : 'Email') + '</td><td class="fs13">' + esc(LABEL_LOG[x.event] || x.event) + '</td><td class="fs13">' + esc(x.percobaan_ke || 0) + ' / 3</td><td><span class="pill ' + (x.status === 'Terkirim' ? 'p-ok' : x.status === 'Gagal' ? 'p-err' : 'p-gold') + '">' + esc(x.status) + '</span></td><td class="tr fs12">' + (x.status === 'Gagal' ? '<span style="color:var(--st-tolak)">' + esc(x.pesan_error) + '</span> <button class="btn btn-outline btn-sm" data-ulang="' + esc(x.id) + '">Ulang</button>' : '<span class="muted">' + (x.dikirim_pada ? NC.relatif(x.dikirim_pada) : '-') + '</span>') + '</td></tr>').join('') || '<tr><td colspan="7">' + A.kosong('inbox', 'Log kosong', 'Belum ada notifikasi yang cocok dengan filter.') + '</td></tr>';
  }

  // ==================================================================
  //  PENGATURAN (identitas, branding, keunggulan, dummy, migrasi)
  // ==================================================================
  A.hal.pengaturan = function (el, q) {
    // Datang dari kartu "bagian belum diisi": langsung ke isian yang dituju
    if (q && q.ke) setTimeout(() => { const t = document.getElementById(q.ke); if (t) { t.scrollIntoView({ block: 'center' }); t.focus({ preventScroll: true }); } }, 350);
    const s = S.settings, info = (S.pengaturan || {}).info || {};
    let keu = []; try { keu = typeof s.keunggulan === 'string' ? JSON.parse(s.keunggulan || '[]') : (s.keunggulan || []); } catch (e) { keu = []; }
    const inp = (k, l, o) => '<div class="field"><label for="st_' + k + '">' + l + '</label>' + (o && o.ta ? '<textarea class="textarea" id="st_' + k + '" rows="' + (o.ta || 3) + '">' + esc(s[k] || '') + '</textarea>' : '<input class="input" id="st_' + k + '" value="' + esc(s[k] || '') + '"' + (o && o.p ? ' placeholder="' + esc(o.p) + '"' : '') + '>') + (o && o.h ? '<div class="help">' + o.h + '</div>' : '') + '</div>';
    const dum = S.dummy;
    el.innerHTML = A.kepala('Portal PPDB / <b>Pengaturan</b>', 'Pengaturan Umum', 'Identitas & branding berlaku di header, footer, judul halaman, email, dan notifikasi.', '<a class="btn btn-outline btn-sm" href="./index.html" target="_blank" rel="noopener">' + ic('eye') + 'Pratinjau situs</a><button class="btn btn-gold btn-sm" id="stSimpan" data-sibuk="Menyimpan…">' + ic('save') + 'Simpan Perubahan</button>') +
      '<div class="grid-kpi k3">' +
      '<div class="kartu kpi"><div class="kpi-h"><span>Basis data</span><span class="kpi-ic">' + ic('database') + '</span></div><div class="kpi-v"><b style="font-size:1.375rem">Google Sheets</b></div><div class="kpi-f">' + (info.spreadsheet_url ? '<a href="' + esc(info.spreadsheet_url) + '" target="_blank" rel="noopener">Buka spreadsheet ' + ic('external-link', 'ic-sm') + '</a>' : (NC.demo ? 'Mode demo (browser)' : 'Muat…')) + '</div></div>' +
      '<div class="kartu kpi" style="--c:var(--st-tolak)"><div class="kpi-h"><span>Data dummy</span><span class="kpi-ic">' + ic('database-zap') + '</span></div><div class="kpi-v"><b>' + (dum ? dum.total : '…') + '</b><span class="pill ' + (dum && dum.total ? 'p-err' : 'p-ok') + '">' + (dum && dum.total ? 'is_dummy = TRUE' : 'Bersih') + '</span></div><div class="kpi-f">Hapus sebelum go-live</div></div>' +
      '<div class="kartu kpi" style="--c:var(--st-terima)"><div class="kpi-h"><span>Versi aplikasi</span><span class="kpi-ic">' + ic('shield-check') + '</span></div><div class="kpi-v"><b style="font-size:1.375rem">v' + esc(info.versi || NC.versi) + '</b></div><div class="kpi-f">Zona waktu ' + esc(info.zona_waktu || 'Asia/Jakarta') + '</div></div></div>' +
      '<div class="bento">' +
      '<section class="kartu p c7"><div class="kartu-h"><h2>' + ic('school') + 'Identitas Sekolah</h2></div><div class="g2">' + inp('nama_sekolah', 'Nama resmi sekolah') + inp('singkatan', 'Singkatan', { p: 'NC' }) + inp('jenjang', 'Jenjang', { p: 'SD · SMP · SMA' }) + inp('akreditasi', 'Akreditasi', { p: 'Sesuai sertifikat' }) + inp('npsn', 'NPSN') + inp('wa_admin', 'WhatsApp admin', { p: '08xxxxxxxxxx' }) + inp('tahun_berdiri', 'Tahun berdiri', { p: 'Empat angka' }) + inp('kota', 'Lokasi singkat', { p: 'Kecamatan, kota' }) + inp('nama_yayasan', 'Nama yayasan / penyelenggara') + inp('sk_akreditasi', 'Nomor SK akreditasi', { p: 'SK BAN-PDM No. …' }) + '</div>' + inp('tagline', 'Tagline / motto') + inp('deskripsi', 'Deskripsi singkat', { ta: 3 }) +
      '<div class="g2">' + inp('stat_siswa', 'Jumlah siswa', { p: 'Sesuai Dapodik' }) + inp('stat_guru', 'Jumlah guru', { p: 'Sesuai Dapodik' }) + inp('stat_prestasi', 'Jumlah prestasi tercatat') + '</div><p class="help">Yang kosong tidak tampil di situs. Isi hanya angka yang bisa ditunjukkan sumbernya.</p>' + inp('app_url', 'URL situs publik', { p: 'https://nama-sekolah.vercel.app/', h: 'Dipakai untuk tautan cek status di email/WhatsApp. Terisi otomatis saat pendaftaran pertama.' }) + '</section>' +
      '<section class="kartu p c5"><div class="kartu-h"><h2>' + ic('palette') + 'Branding Visual</h2></div><div class="field"><span class="lbl">Logo sekolah</span><div class="unggah"><div class="logo-kotak" id="st_logo_id_pv" style="width:72px;height:72px">' + (s.logo_id ? NC.img(s.logo_id, 'Logo', 200) : ic('graduation-cap')) + '</div><div class="grow"><input class="input" id="st_logo_id" value="' + esc(s.logo_id || '') + '" placeholder="ID / URL Google Drive"><div class="row wrap"><label class="btn btn-outline btn-sm" style="cursor:pointer">' + ic('cloud-upload') + 'Ganti logo<input type="file" accept="image/png,image/jpeg,image/webp" class="sr-only" data-up="st_logo_id" data-folder="branding" data-png="1"></label><button type="button" class="btn btn-ghost btn-sm" data-kosong="st_logo_id">' + ic('trash-2') + '</button></div></div></div><div class="help">PNG transparan 512×512 disarankan.</div></div>' +
      '<div class="g2"><div class="field"><label for="st_warna_primer">Warna primer</label><div class="warna"><input type="color" id="cp_p" value="' + esc(s.warna_primer || '#1E3A5F') + '" aria-label="Pilih warna primer"><input class="input mono" id="st_warna_primer" value="' + esc(s.warna_primer || '#1E3A5F') + '"></div></div><div class="field"><label for="st_warna_aksen">Warna aksen (CTA)</label><div class="warna"><input type="color" id="cp_a" value="' + esc(s.warna_aksen || '#F5A623') + '" aria-label="Pilih warna aksen"><input class="input mono" id="st_warna_aksen" value="' + esc(s.warna_aksen || '#F5A623') + '"></div></div></div>' +
      '<div class="field"><span class="lbl">Mode tema bawaan pengunjung baru</span><div class="seg" id="segMode">' + [['sistem', 'Ikut perangkat'], ['terang', 'Terang'], ['gelap', 'Gelap']].map(x => '<button type="button" data-m="' + x[0] + '" aria-pressed="' + ((s.mode_default || 'terang') === x[0]) + '">' + x[1] + '</button>').join('') + '</div></div>' +
      '<div class="mini-preview" id="miniPrev"></div></section>' +
      '<section class="kartu p c7"><div class="kartu-h"><div><h2>' + ic('user-round') + 'Sambutan Kepala Sekolah</h2><p>Tampil di beranda bila nama dan isi sambutan terisi. Tiap jenjang punya kepala sendiri? Tulis sambutan yang lain di Konten, bagian Guru & Staf.</p></div></div><div class="g2">' + inp('kepsek_nama', 'Nama & gelar', { p: 'Nama lengkap dan gelar' }) + inp('kepsek_jabatan', 'Jabatan', { p: 'Kepala Sekolah' }) + '</div>' +
      '<div class="field"><span class="lbl">Foto kepala sekolah</span><div class="unggah"><div class="thumb" id="st_kepsek_foto_id_pv" style="width:84px;height:104px">' + (s.kepsek_foto_id ? NC.img(s.kepsek_foto_id, 'Foto kepala sekolah', 300) : ic('user-round')) + '</div><div class="grow"><input class="input" id="st_kepsek_foto_id" value="' + esc(s.kepsek_foto_id || '') + '" placeholder="ID / URL Google Drive"><div class="row wrap"><label class="btn btn-outline btn-sm" style="cursor:pointer">' + ic('cloud-upload') + 'Unggah foto<input type="file" accept="image/jpeg,image/png,image/webp" class="sr-only" data-up="st_kepsek_foto_id" data-folder="brand"></label><button type="button" class="btn btn-ghost btn-sm" data-kosong="st_kepsek_foto_id">' + ic('trash-2') + 'Hapus</button></div><div class="help">Foto potret (rasio 4:5). Tanpa foto, inisial nama ditampilkan.' + (NC.fotoContoh(s.kepsek_foto_id) ? ' <b style="color:var(--gold-text)">Masih foto contoh. Ganti dengan foto asli kepala sekolah.</b>' : '') + '</div></div></div></div>' +
      inp('kepsek_sambutan', 'Isi sambutan', { ta: 8, h: 'Pisahkan paragraf dengan baris kosong. Dua paragraf pertama tampil langsung, sisanya lewat tombol "Baca sambutan lengkap".' }) + '</section>' +
      '<section class="kartu p c5"><div class="kartu-h"><div><h2>' + ic('circle-play') + 'Video Profil & Kunjungan</h2><p>Mengisi seksi video dan ajakan "Jadwalkan Kunjungan".</p></div></div>' +
      inp('video_profil', 'Tautan video YouTube', { p: 'https://youtu.be/…', h: 'Kosongkan bila belum ada video. Video baru dimuat saat pengunjung menekan tombol putar (hemat kuota).' }) +
      inp('kunjungan_info', 'Info kunjungan / Open House', { ta: 3, p: 'Hari dan jam sekolah menerima kunjungan' }) +
      '<p class="help">Tombol "Jadwalkan kunjungan" tampil bila WhatsApp admin terisi, dan membuka WhatsApp dengan pesan siap kirim.</p></section>' +
      '<section class="kartu p c12"><div class="kartu-h"><div><h2>' + ic('list-checks') + 'Program Unggulan</h2><p>Nama program di kiri, bukti atau penjelasannya di kanan. Kosong berarti bagian ini tidak tampil.</p></div><button class="btn btn-outline btn-sm" id="kgTambah">' + ic('plus') + 'Tambah poin</button></div><div id="kgList" class="stack"></div></section>' +
      '<section class="kartu p c12"><div class="kartu-h"><div><h2>' + ic('eye') + 'Isi Contoh di Situs</h2><p>Guru, prestasi, berita, galeri, biaya, dan agenda contoh tidak tampil di situs. Bila dinyalakan, bagian yang belum Anda isi menampilkan isi contoh berlabel "Contoh", termasuk sambutan dan struktur organisasi.</p></div></div>' + A.switchHtml('st_tampil_contoh', String(s.tampil_contoh).toUpperCase() === 'TRUE', 'Tampilkan isi contoh berlabel') + '</section>' +
      (A.isSuper() ? '<section class="kartu p c12"><div class="kartu-h"><div><h2>' + ic('folder-sync') + 'Migrasi Data dari Spreadsheet Lama</h2><p>Sumber hanya dibaca · cocok berdasarkan nama kolom · aman diulang (idempoten) · pindai dulu sebelum menulis.</p></div></div><div class="row wrap"><div class="input-ic grow" style="min-width:260px">' + ic('link') + '<input class="input" id="mgSumber" placeholder="URL atau ID spreadsheet versi lama"></div><button class="btn btn-outline" id="mgPindai" data-sibuk="Memindai…">' + ic('scan-line') + 'Pindai (dry-run)</button><button class="btn btn-navy" id="mgJalan" data-sibuk="Mengimpor…" disabled>' + ic('database') + 'Jalankan impor</button></div><div id="mgHasil" style="margin-top:14px"></div></section>' : '') +
      '<section class="kartu p c12 bahaya"><div class="kartu-h"><div><h2>' + ic('triangle-alert') + 'Hapus Semua Data Dummy</h2><p>Menghapus permanen baris <span class="mono">is_dummy = TRUE</span> di semua sheet beserta gambar contoh di Drive. Data asli tidak tersentuh.</p></div></div><div id="dmIsi">' + (dum ? dummyIsi(dum) : '<div class="skel" style="height:90px"></div>') + '</div></section>' +
      '</div>';
    pasangUnggah(el);
    const sinkWarna = (cp, tx) => { $(cp).oninput = e => { $(tx).value = e.target.value.toUpperCase(); mini(); }; $(tx).oninput = e => { if (/^#[0-9a-f]{6}$/i.test(e.target.value)) $(cp).value = e.target.value; mini(); }; };
    sinkWarna('#cp_p', '#st_warna_primer'); sinkWarna('#cp_a', '#st_warna_aksen');
    let mode = s.mode_default || 'terang';
    $('#segMode').onclick = e => { const b = e.target.closest('[data-m]'); if (b) { mode = b.dataset.m; $$('#segMode button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); } };
    function mini() { $('#miniPrev').innerHTML = '<div class="mh" style="background:' + esc(val(el, '#st_warna_primer')) + '">' + ic('graduation-cap', 'ic-sm') + esc(val(el, '#st_nama_sekolah') || 'Sekolah') + '</div><div class="mb" style="background:var(--surface-2)"><span class="btn btn-sm" style="background:' + esc(val(el, '#st_warna_aksen')) + ';color:#1A1A2E">Daftar PPDB</span><span class="fs12 muted">Pratinjau warna</span></div>'; }
    mini();
    const kgRender = () => { $('#kgList').innerHTML = keu.map((k, i) => '<div class="row wrap" data-kg="' + i + '" style="padding:10px;border:1px solid var(--border);border-radius:12px;background:var(--surface-2)"><input class="input" style="flex:1;min-width:160px" data-f="judul" value="' + esc(k.judul) + '" placeholder="Nama program" aria-label="Nama program"><input class="input" style="flex:2;min-width:200px" data-f="teks" value="' + esc(k.teks) + '" placeholder="Apa yang dikerjakan dan buktinya" aria-label="Penjelasan dan bukti"><button class="btn btn-ghost btn-icon btn-sm" data-hkg="' + i + '" aria-label="Hapus poin" style="color:var(--st-tolak)">' + ic('trash-2') + '</button></div>').join('') || '<p class="muted fs13">Belum ada poin keunggulan.</p>'; };
    kgRender();
    $('#kgList').oninput = $('#kgList').onchange = e => { const r = e.target.closest('[data-kg]'); if (r && e.target.dataset.f) keu[+r.dataset.kg][e.target.dataset.f] = e.target.value; };
    $('#kgList').onclick = e => { const b = e.target.closest('[data-hkg]'); if (b) { keu.splice(+b.dataset.hkg, 1); kgRender(); } };
    $('#kgTambah').onclick = () => { keu.push({ judul: '', teks: '' }); kgRender(); };
    $('#stSimpan').onclick = () => NC.sibuk($('#stSimpan'), async () => {
      const data = { mode_default: mode, keunggulan: keu.filter(k => k.judul).map(k => ({ judul: k.judul, teks: k.teks })), tampil_contoh: val(el, '#st_tampil_contoh') };
      ['nama_sekolah', 'singkatan', 'jenjang', 'akreditasi', 'npsn', 'wa_admin', 'tagline', 'deskripsi', 'stat_siswa', 'stat_guru', 'stat_prestasi', 'app_url', 'logo_id', 'warna_primer', 'warna_aksen', 'tahun_berdiri', 'kota', 'nama_yayasan', 'sk_akreditasi', 'kepsek_nama', 'kepsek_jabatan', 'kepsek_foto_id', 'kepsek_sambutan', 'video_profil', 'kunjungan_info'].forEach(k => { data[k] = val(el, '#st_' + k); });
      if (!data.nama_sekolah) { kolomKurang($('#st_nama_sekolah'), 'Nama sekolah wajib diisi'); return; }
      try { S.settings = await NC.api('pengaturan.simpan', { data }); NC.toast('ok', 'Pengaturan disimpan', 'Situs publik memakai identitas baru.'); A.renderShell(); } catch (e) { NC.galat(e); }
    });
    if (!dum) NC.api('dummy.ringkasan').then(d => { S.dummy = d; if ($('#dmIsi')) $('#dmIsi').innerHTML = dummyIsi(d); pasangDummy(); }).catch(() => { });
    else pasangDummy();
    if (!S.pengaturan && !NC.demo) NC.api('pengaturan.get').then(d => { S.pengaturan = d; }).catch(() => { });
    // migrasi
    if ($('#mgPindai')) {
      let siap = null;
      $('#mgPindai').onclick = () => NC.sibuk($('#mgPindai'), async () => { try { siap = val(el, '#mgSumber'); const r = await NC.api('migrasi.pindai', { sumber: siap }); $('#mgHasil').innerHTML = hasilMigrasi(r); $('#mgJalan').disabled = false; } catch (e) { NC.galat(e); } });
      $('#mgJalan').onclick = async () => { if (!await NC.konfirmasi({ judul: 'Jalankan impor?', pesan: 'Data dari spreadsheet lama akan ditambahkan/diperbarui sesuai hasil pindai. Aman diulang.', ok: 'Impor sekarang' })) return; NC.sibuk($('#mgJalan'), async () => { try { const r = await NC.api('migrasi.jalankan', { sumber: siap }, { timeout: 330000 }); $('#mgHasil').innerHTML = hasilMigrasi(r); NC.toast('ok', r.selesai ? 'Migrasi selesai' : 'Migrasi sebagian. Jalankan lagi untuk melanjutkan'); A.prefetch(); } catch (e) { NC.galat(e); } }); };
    }
  };
  function hasilMigrasi(r) {
    return '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Sheet</th><th>Baris sumber</th><th>Tambah</th><th>Perbarui</th><th>Lewati</th></tr></thead><tbody>' + Object.keys(r.hasil).map(k => '<tr><td class="fw6">' + esc(k) + '</td><td>' + r.hasil[k].sumber + '</td><td style="color:var(--st-terima)">' + r.hasil[k].tambah + '</td><td style="color:var(--st-baru)">' + r.hasil[k].perbarui + '</td><td class="muted">' + r.hasil[k].lewati + '</td></tr>').join('') + '</tbody></table></div>' + (r.tidak_ada.length ? '<p class="help">Tidak ada di sumber: ' + esc(r.tidak_ada.join(', ')) + '</p>' : '') + '<p class="help">' + (r.dry_run ? 'Hasil pindai (belum ada data yang ditulis).' : 'Impor selesai ditulis.') + '</p>';
  }
  function dummyIsi(d) {
    if (!d.total) return '<div class="row"><span class="pill p-ok">' + ic('circle-check', 'ic-sm') + 'Tidak ada data dummy</span><span class="muted fs13">Aplikasi siap go-live.</span></div>';
    const nama = { Hero: 'Hero', Profil: 'Profil', Prestasi: 'Prestasi', Fasilitas: 'Fasilitas', Berita: 'Berita', Kegiatan: 'Kegiatan', Biaya: 'Biaya', Kontak: 'Kontak', Periode_PPDB: 'Periode', Form_Schema: 'Field formulir', Pendaftar: 'Pendaftar uji', Notifikasi_Log: 'Log notifikasi' };
    return '<div class="dummy-grid">' + Object.keys(d.sheet).filter(k => d.sheet[k]).map(k => '<div><b>' + d.sheet[k] + '</b><small>' + esc(nama[k] || k) + '</small></div>').join('') + '<div><b>' + d.file + '</b><small>File gambar Drive</small></div></div>' +
      '<label class="check fs13"><input type="checkbox" id="dmSetuju"><span>Saya memahami pembersihan ini <b>permanen</b>. Hanya data bertanda <span class="mono">is_dummy=TRUE</span> yang dihapus.</span></label><div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn btn-danger" id="dmHapus" disabled data-sibuk="Menghapus…">' + ic('trash-2') + 'Hapus Semua Data Dummy</button></div>';
  }
  function pasangDummy() {
    const c = $('#dmSetuju'), b = $('#dmHapus'); if (!c) return;
    c.onchange = () => { b.disabled = !c.checked; };
    b.onclick = async () => {
      if (!await NC.konfirmasi({ judul: 'Hapus semua data dummy?', html: 'Sebanyak <b>' + S.dummy.total + ' baris</b> dummy dan <b>' + S.dummy.file + ' file</b> akan dihapus permanen. Lanjutkan?', ok: 'Ya, hapus permanen', bahaya: true })) return;
      NC.sibuk(b, async () => {
        try {
          const r = await NC.api('dummy.hapus', { konfirmasi: 'HAPUS' }, { timeout: 330000 });
          S.dummy = { sheet: {}, total: 0, file: 0 }; S.konten = null; S.form = {};
          NC.dialog({ judul: 'Data dummy terhapus', ikon: 'circle-check', isi: '<p>Ringkasan penghapusan:</p><div class="dummy-grid">' + Object.keys(r.sheet).filter(k => r.sheet[k]).map(k => '<div><b>' + r.sheet[k] + '</b><small>' + esc(k) + '</small></div>').join('') + '<div><b>' + r.file + '</b><small>File Drive</small></div></div><p class="help">Langkah berikut: isi konten asli, buat periode PPDB, dan rancang formulir.</p>' });
          const b2 = await NC.api('admin.boot'); S.periode = b2.periode || []; S.pendaftar = b2.pendaftar || []; S.pid = (S.periode[0] || {}).id || null;
          A.renderShell(); A.hal.pengaturan($('#isi'));
        } catch (e) { NC.galat(e); }
      });
    };
  }

  // ==================================================================
  //  AKSES: ROLE & PENGGUNA, MATRIKS RBAC, AKSES DARURAT, AUDIT
  // ==================================================================
  const RBAC = [['Lihat landing page & mode gelap/terang', 1, 1, 1], ['Isi formulir PPDB & cek status', 1, 0, 0], ['CRUD semua section landing page', 0, 0, 1], ['Form Builder & berkas wajib/opsional', 0, 0, 1], ['Buka/tutup periode PPDB', 0, 0, 1], ['Kelola pendaftar & ubah status', 0, 0, 1], ['Ringkasan & unduh Excel', 0, 0, 1], ['Konfigurasi Fonnte & template', 0, 0, 1], ['Pengaturan umum & hapus dummy', 0, 1, 1], ['Manajemen role & akun', 0, 1, 1], ['Akses darurat & rotasi kredensial', 0, 0, 1]];
  let cariAudit = '';
  A.hal.akses = function (el) {
    if (!S.pengguna) { el.innerHTML = A.skel(); NC.api('pengguna.list').then(d => { S.pengguna = d; if (A.halSaatIni() === 'akses') A.hal.akses(el); }).catch(NC.galat); return; }
    const U = S.pengguna, aktif = U.filter(u => u.aktif), dar = S.darurat;
    el.innerHTML = A.kepala('Portal PPDB / <b>Keamanan & Akses</b>', 'Manajemen Pengguna & Role', 'Akun Google yang diizinkan masuk (OAuth 2.0), matriks hak akses, dan protokol akses darurat.', '<button class="btn btn-gold btn-sm" id="uTambah">' + ic('user-plus') + 'Tambah Akun</button>') +
      '<div class="grid-kpi g-info k3">' +
      '<div class="kartu kpi"><div class="kpi-h"><span>Pengguna aktif</span><span class="kpi-ic">' + ic('users') + '</span></div><div class="kpi-v"><b>' + aktif.length + '</b><span class="fs13 muted">' + aktif.filter(u => u.role === 'superadmin').length + ' superadmin · ' + aktif.filter(u => u.role === 'admin').length + ' admin</span></div><div class="kpi-f">' + ic('shield-check', 'ic-sm') + 'Login Google OAuth 2.0</div></div>' +
      '<div class="kartu kpi" style="--c:var(--st-tolak)"><div class="kpi-h"><span>Protokol akses darurat</span><span class="kpi-ic">' + ic('key-round') + '</span></div>' + (dar ? '<div class="kpi-v"><b style="font-size:1.25rem">' + (dar.terkonfigurasi ? 'Siap (1 akun)' : 'Belum') + '</b>' + (dar.terkunci_sampai > Date.now() ? '<span class="pill p-err">Terkunci</span>' : '<span class="pill p-ok">Normal</span>') + '</div><div class="kpi-f">Hash ' + esc(dar.algoritma) + ' di Script Properties · rotasi ' + (dar.diubah_pada ? NC.relatif(dar.diubah_pada) : '-') + '</div>' : '<p class="muted fs13" style="margin-top:12px">' + (A.isSuper() ? 'Memuat…' : 'Khusus Superadmin.') + '</p>') + '</div>' +
      '<div class="kartu kpi" style="--c:var(--st-verif)"><div class="kpi-h"><span>Sesi & keamanan</span><span class="kpi-ic">' + ic('fingerprint') + '</span></div><div class="kpi-v"><b style="font-size:1.25rem">' + (dar ? dar.sesi_jam : 12) + ' jam</b><span class="pill p-cyan">HMAC-SHA256</span></div><div class="kpi-f">' + (dar ? (dar.client_id_ada ? ic('circle-check', 'ic-sm') + 'GOOGLE_CLIENT_ID terpasang' : ic('circle-alert', 'ic-sm') + 'GOOGLE_CLIENT_ID belum diisi') : 'Token sesi stateless, dapat dicabut') + '</div></div></div>' +
      '<div class="bento"><section class="kartu c12"><div class="kartu-h" style="padding:16px 18px 12px;margin:0"><div><h2>' + ic('users') + 'Daftar Pengelola</h2><p>Sheet: <span class="mono">Pengguna</span></p></div></div><div class="tbl-wrap"><table class="tbl tumpuk"><thead><tr><th>Pengguna / Email Google</th><th>Role</th><th>Cakupan</th><th>Aktif</th><th>Login terakhir</th><th class="tr">Aksi</th></tr></thead><tbody id="uTb"></tbody></table></div></section>' +
      '<section class="kartu p c8"><div class="kartu-h"><div><h2>' + ic('shield-check') + 'Matriks Hak Akses (RBAC)</h2><p>Ditegakkan di server pada setiap aksi.</p></div></div><div class="tbl-wrap"><table class="tbl matriks"><thead><tr><th>Fitur</th><th>Pengunjung</th><th>Admin</th><th>Superadmin</th></tr></thead><tbody>' + RBAC.map(r => '<tr><td>' + esc(r[0]) + '</td>' + [1, 2, 3].map(i => '<td>' + (r[i] ? '<span class="y" aria-label="ya">' + ic('circle-check', 'ic-sm') + '</span>' : '<span class="n" aria-label="tidak">-</span>') + '</td>').join('') + '</tr>').join('') + '</tbody></table></div></section>' +
      '<section class="kartu p c4"><div class="kartu-h"><h2>' + ic('shield-alert') + 'Akses Darurat (Break-Glass)</h2></div>' + (A.isSuper() ? '<p class="fs13 muted">Hanya digunakan bila login Google gagal total. Halaman login darurat tidak ditautkan dari situs publik.</p><div class="field"><label>Username (Script Properties)</label><div class="rahasia">' + ic('user', 'ic-sm') + esc(dar ? dar.user : 'darurat') + '</div></div><div class="field"><label>EMERGENCY_PASS_HASH</label><div class="rahasia">' + ic('lock', 'ic-sm') + '•••••••••••••••• <span class="pill p-ok" style="margin-left:auto">Tersimpan</span></div></div><div class="field"><label>URL akses darurat</label><div class="rahasia"><span class="grow putus" id="urlDar">' + esc(location.origin + location.pathname + '#/darurat') + '</span><button class="btn btn-ghost btn-sm" id="salinDar" aria-label="Salin URL">' + ic('copy') + '</button></div></div><ul class="siap" style="list-style:none;padding:0;margin:0 0 14px"><li>' + ic('circle-check', 'ic-sm') + 'Terkunci 15 menit setelah 5× gagal</li><li>' + ic('circle-check', 'ic-sm') + 'Setiap percobaan tercatat di Audit Log</li></ul><button class="btn btn-outline btn-block" id="rotasi" data-sibuk="Merotasi…">' + ic('refresh-cw') + 'Rotasi Sandi Darurat</button>' : '<p class="muted fs13">Pengelolaan akses darurat khusus Superadmin.</p>') + '</section>' +
      '<section class="kartu p c12"><div class="kartu-h"><div><h2>' + ic('history') + 'Audit Log Aktivitas</h2><p>Sheet: <span class="mono">Audit_Log</span> · data sensitif otomatis disamarkan.</p></div><div class="input-ic" style="min-width:240px">' + ic('filter') + '<input class="input" type="search" id="auCari" placeholder="Filter aksi/aktor…" value="' + esc(cariAudit) + '"></div></div><div id="auList"></div></section></div>';
    const tb = $('#uTb');
    const isi = () => { tb.innerHTML = U.map(u => '<tr><td class="utama"><div class="nama-sel"><span class="avatar">' + esc(NC.inisial(u.nama || u.email)) + '</span><span><b>' + esc(u.nama || '-') + (u.email === S.me.email ? ' <span class="pill p-gold" style="font-size:0.625rem;padding:0 6px">Anda</span>' : '') + '</b><small>' + esc(u.email) + '</small></span></div></td><td><span class="pill ' + (u.role === 'superadmin' ? 'p-gold' : 'p-info') + '">' + ic(u.role === 'superadmin' ? 'shield-check' : 'user-cog', 'ic-sm') + (u.role === 'superadmin' ? 'Superadmin' : 'Admin terbatas') + '</span></td><td class="fs12 muted">' + (u.role === 'superadmin' ? 'Akses penuh (semua modul)' : 'Pengaturan & Role saja') + '</td><td>' + A.switchHtml('ua_' + btoa(u.email).replace(/=/g, ''), u.aktif, '') + '</td><td class="fs13">' + (u.login_terakhir ? NC.relatif(u.login_terakhir) : '<span class="muted">Belum pernah</span>') + '</td><td class="aksi-m"><div class="aksi-sel"><button class="btn btn-ghost btn-icon btn-sm" data-ue="' + esc(u.email) + '" aria-label="Ubah">' + ic('pencil') + '</button>' + (u.email !== S.me.email ? '<button class="btn btn-ghost btn-icon btn-sm" data-uh="' + esc(u.email) + '" aria-label="Hapus" style="color:var(--st-tolak)">' + ic('trash-2') + '</button>' : '') + '</div></td></tr>').join(''); };
    isi();
    tb.onchange = async e => {
      const sw = e.target.closest('input[id^="ua_"]'); if (!sw) return;
      const u = U.find(x => 'ua_' + btoa(x.email).replace(/=/g, '') === sw.id);
      try { S.pengguna = await NC.api('pengguna.simpan', { item: Object.assign({}, u, { aktif: sw.checked }) }); NC.toast('ok', u.email + (sw.checked ? ' diaktifkan' : ' dinonaktifkan'), sw.checked ? '' : 'Sesi aktifnya langsung dicabut.'); A.hal.akses(el); } catch (err) { sw.checked = !sw.checked; NC.galat(err); }
    };
    tb.onclick = async e => {
      const ue = e.target.closest('[data-ue]'), uh = e.target.closest('[data-uh]');
      if (ue) formPengguna(U.find(u => u.email === ue.dataset.ue));
      if (uh && await NC.konfirmasi({ judul: 'Hapus akun?', pesan: uh.dataset.uh + ' tidak dapat lagi masuk ke dashboard.', ok: 'Hapus', bahaya: true })) { try { S.pengguna = await NC.api('pengguna.hapus', { email: uh.dataset.uh }); NC.toast('ok', 'Akun dihapus'); A.hal.akses(el); } catch (err) { NC.galat(err); } }
    };
    $('#uTambah').onclick = () => formPengguna(null);
    const sd = $('#salinDar'); if (sd) sd.onclick = async () => { try { await navigator.clipboard.writeText($('#urlDar').textContent); NC.toast('ok', 'URL disalin', 'Simpan secara pribadi, jangan dibagikan.'); } catch (e) { NC.toast('info', $('#urlDar').textContent); } };
    const ro = $('#rotasi'); if (ro) ro.onclick = async () => {
      if (!await NC.konfirmasi({ judul: 'Rotasi sandi darurat?', pesan: 'Sandi lama tidak berlaku lagi dan sesi darurat aktif dicabut. Sandi baru hanya ditampilkan SEKALI.', ok: 'Rotasi sekarang' })) return;
      NC.sibuk(ro, async () => { try { const r = await NC.api('darurat.rotasi', {}); S.darurat = null; NC.dialog({ judul: 'Sandi darurat baru', ikon: 'key-round', wajib: true, isi: '<div class="peringatan">' + ic('triangle-alert') + '<span>' + esc(r.catatan) + '</span></div><div class="field"><label>Username</label><div class="rahasia">' + esc(r.user) + '</div></div><div class="field"><label>Sandi</label><div class="rahasia"><span class="grow" id="sdBaru">' + esc(r.sandi) + '</span><button class="btn btn-ghost btn-sm" id="sdSalin">' + ic('copy') + '</button></div></div>', kaki: '<button class="btn btn-gold" data-tutup>Sudah saya simpan</button>' }).$('#sdSalin').onclick = () => navigator.clipboard.writeText(r.sandi).then(() => NC.toast('ok', 'Sandi disalin')); NC.api('darurat.info').then(d => { S.darurat = d; }); } catch (e) { NC.galat(e); } });
    };
    if (A.isSuper() && !dar) NC.api('darurat.info').then(d => { S.darurat = d; if (A.halSaatIni() === 'akses') A.hal.akses(el); }).catch(() => { });
    const audit = () => {
      const q = cariAudit.toLowerCase(), l = (S.audit || []).filter(a => !q || (a.aksi + ' ' + a.aktor + ' ' + a.entitas).toLowerCase().includes(q)).slice(0, 80);
      $('#auList').innerHTML = S.audit ? (l.map(a => '<div class="log-item"><span class="w">' + NC.tglJam(a.waktu) + '</span><span class="grow"><b>' + esc(a.aktor) + '</b> · <span class="pill ' + (/GAGAL|TERKUNCI|DITOLAK|HAPUS/.test(a.aksi) ? 'p-err' : /DARURAT|ROTASI/.test(a.aksi) ? 'p-gold' : 'p-mut') + '">' + esc(a.aksi) + '</span> <span class="muted">' + esc(a.entitas) + '</span><div class="fs12 muted mono" style="word-break:break-all">' + esc(String(a.detail).slice(0, 220)) + '</div></span></div>').join('') || '<p class="muted fs13">Tidak ada entri yang cocok.</p>') : '<div class="skel" style="height:120px"></div>';
    };
    audit();
    $('#auCari').addEventListener('input', NC.debounce(e => { cariAudit = e.target.value.trim(); audit(); }, 200));
    NC.api('audit.list', { limit: 150 }).then(d => { S.audit = d; if ($('#auList')) audit(); }).catch(() => { });
  };
  function formPengguna(u) {
    const baru = !u; u = u || { email: '', nama: '', role: 'admin', aktif: true };
    const d = NC.dialog({
      judul: baru ? 'Tambah Akun Pengelola' : 'Ubah Akun', ikon: 'user-plus',
      isi: '<div class="field"><label for="uEm">Email Google<span class="req" aria-hidden="true">*</span></label><input class="input" type="email" id="uEm" value="' + esc(u.email) + '"' + (baru ? '' : ' disabled') + ' placeholder="nama@sekolah.sch.id"><div class="help">Harus akun Google (Gmail/Workspace) yang dipakai untuk login.</div></div><div class="field"><label for="uNm">Nama</label><input class="input" id="uNm" value="' + esc(u.nama) + '"></div><div class="field"><label for="uRl">Role</label><select class="select" id="uRl"><option value="admin"' + (u.role === 'admin' ? ' selected' : '') + '>Admin terbatas (Pengaturan & Role)</option>' + (A.isSuper() ? '<option value="superadmin"' + (u.role === 'superadmin' ? ' selected' : '') + '>Superadmin (akses penuh)</option>' : '') + '</select></div><div class="field">' + A.switchHtml('uAk', u.aktif, 'Akun aktif', 'gold') + '</div>',
      kaki: '<button class="btn btn-ghost" data-tutup>Batal</button><button class="btn btn-gold" id="uSimpan" data-sibuk="Menyimpan…">' + ic('save') + 'Simpan</button>'
    });
    d.$('#uSimpan').onclick = () => NC.sibuk(d.$('#uSimpan'), async () => {
      try { S.pengguna = await NC.api('pengguna.simpan', { baru, item: { email: baru ? val(d.el, '#uEm') : u.email, nama: val(d.el, '#uNm'), role: val(d.el, '#uRl'), aktif: d.$('#uAk').checked } }); d.tutup(); NC.toast('ok', baru ? 'Akun ditambahkan' : 'Akun diperbarui'); A.hal.akses($('#isi')); } catch (e) { NC.galat(e); }
    });
  }

  // ==================================================================
  //  GO-LIVE: daftar periksa, privasi, CAPTCHA, akses Drive, cadangan, uji beban
  // ==================================================================
  const ST_G = { ok: ['circle-check', 'Siap'], warn: ['triangle-alert', 'Perlu dicek'], bad: ['circle-x', 'Wajib dibereskan'] };
  const LBL_AKSES = { PRIVATE: 'Dibatasi', ANYONE_WITH_LINK: 'Siapa saja yang punya tautan', ANYONE: 'Publik di internet', DOMAIN_WITH_LINK: 'Domain sekolah + tautan', DOMAIN: 'Seluruh domain sekolah' };
  let ujiJalan = false;

  A.hal.golive = function (el) {
    if (!S.keamanan) { el.innerHTML = A.skel(320); muatKeamanan(el); return; }
    renderGolive(el);
    if (!S._kmT || Date.now() - S._kmT > 60000) muatKeamanan(el, true);
  };
  function muatKeamanan(el, diam) {
    return NC.api('keamanan.info').then(d => {
      const pertama = !S.keamanan; S.keamanan = d; S._kmT = Date.now();
      if (A.halSaatIni() === 'golive') { if (pertama || !$('#glDaftar')) renderGolive(el); else segarkanGolive(); }
      return d;
    }).catch(e => {
      if (!S.keamanan && A.halSaatIni() === 'golive') el.innerHTML = '<div class="kartu p">' + A.kosong('wifi-off', 'Pemeriksaan gagal dimuat', e.message, '<button class="btn btn-gold" data-muat-ulang>' + ic('refresh-cw') + 'Muat ulang</button>') + '</div>';
      if (!diam) NC.galat(e);
    });
  }
  function hitungG(K) { const n = { ok: 0, warn: 0, bad: 0 }; (K.items || []).forEach(x => { n[x.status] = (n[x.status] || 0) + 1; }); return n; }
  function skorG(K) {
    const n = hitungG(K), tot = (K.items || []).length || 1, pct = Math.round(n.ok / tot * 100);
    return '<div class="grid-kpi k3">' +
      '<div class="kartu kpi" style="--c:var(--st-terima)"><div class="kpi-h"><span>Kesiapan</span><span class="kpi-ic">' + ic('rocket') + '</span></div><div class="kpi-v"><b>' + n.ok + '<span class="muted" style="font-size:.5em;font-weight:600"> / ' + tot + ' siap</span></b><span class="pill ' + (pct === 100 ? 'p-ok' : 'p-gold') + '">' + pct + '%</span></div><div class="bar-mini"><i style="width:' + pct + '%"></i></div></div>' +
      '<div class="kartu kpi" style="--c:var(--st-tolak)"><div class="kpi-h"><span>Wajib dibereskan</span><span class="kpi-ic">' + ic('circle-x') + '</span></div><div class="kpi-v"><b>' + n.bad + '</b></div><div class="kpi-f">' + (n.bad ? 'Bereskan sebelum PPDB dibuka' : 'Tidak ada') + '</div></div>' +
      '<div class="kartu kpi" style="--c:var(--gold)"><div class="kpi-h"><span>Perlu dicek</span><span class="kpi-ic">' + ic('triangle-alert') + '</span></div><div class="kpi-v"><b>' + n.warn + '</b></div><div class="kpi-f">Sangat disarankan</div></div></div>';
  }
  function daftarG(K) {
    const urut = { bad: 0, warn: 1, ok: 2 };
    return (K.items || []).slice().sort((a, b) => urut[a.status] - urut[b.status]).map(x => '<div class="cek-item s-' + x.status + '"><span class="ci" title="' + ST_G[x.status][1] + '">' + ic(ST_G[x.status][0]) + '</span><div class="grow"><b>' + esc(x.judul) + '</b><p>' + esc(x.detail) + '</p></div>' +
      (x.aksi ? '<a class="btn btn-ghost btn-sm" href="' + (x.aksi.indexOf('#/') === 0 ? esc(x.aksi) : '#/golive') + '"' + (x.aksi.indexOf('#/') === 0 ? '' : ' data-ke="' + esc(x.aksi.slice(1)) + '"') + '>' + (x.status === 'ok' ? 'Lihat' : 'Bereskan') + ic('arrow-right', 'ic-sm') + '</a>' : '') + '</div>').join('');
  }
  function berbagiG(B) {
    const baris = (label, b) => !b ? '' : '<div class="berbagi"><div class="grow"><b class="fs13">' + label + '</b><div class="fs13 muted" style="margin-top:4px">' + (b.galat ? esc(b.galat) :
      'Akses umum: <span class="pill ' + (/^ANYONE/.test(b.akses) ? 'p-err' : 'p-ok') + '">' + esc(LBL_AKSES[b.akses] || b.akses) + '</span>' + (b.editor && b.editor.length ? '<br>Editor: ' + b.editor.map(esc).join(', ') : '') + (b.viewer && b.viewer.length ? '<br>Pembaca: ' + b.viewer.map(esc).join(', ') : '')) + '</div></div>' +
      (b.url ? '<a class="btn btn-outline btn-sm" href="' + esc(b.url) + '" target="_blank" rel="noopener">Atur akses ' + ic('external-link', 'ic-sm') + '</a>' : '') + '</div>';
    B = B || {};
    return baris('Spreadsheet database', B.database) + baris('Folder utama aplikasi', B.root) + baris('Folder berkas pendaftar', B.berkas) || '<p class="muted fs13">Tersedia setelah backend Apps Script terpasang.</p>';
  }
  function cadG(C) {
    C = C || {};
    return (C.daftar || []).length ? '<div class="stack">' + C.daftar.slice(0, 6).map(x => '<a class="cad-item" href="' + esc(x.url) + '" target="_blank" rel="noopener">' + ic('file-spreadsheet') + '<span class="grow"><b>' + esc(x.nama) + '</b><small>' + NC.relatif(x.waktu) + '</small></span>' + ic('external-link', 'ic-sm') + '</a>').join('') + '</div>'
      : '<div class="info-box fs13">' + ic('info', 'ic-sm') + '<span>Belum ada cadangan. Cadangan pertama dibuat otomatis pukul 02.00, atau klik <b>Cadangkan sekarang</b>.</span></div>';
  }
  const latRingkas = lat => { const a = lat.slice().sort((x, y) => x - y), q = p => a.length ? Math.round(a[Math.min(a.length - 1, Math.floor(p * a.length))]) : 0; return { p50: q(0.5), p95: q(0.95), maks: a.length ? Math.round(a[a.length - 1]) : 0 }; };
  const dtk = ms => (ms / 1000).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' dtk';
  function ujiG(u, berjalan) {
    if (!u) return '<div class="info-box fs13">' + ic('activity', 'ic-sm') + '<span>Belum ada hasil uji. Mulai dengan 50 pendaftar & 10 bersamaan, lalu naikkan bertahap.</span></div>';
    const selesai = u.berhasil + u.ramai + u.gagal_lain, laju = u.durasi ? Math.round(u.berhasil / (u.durasi / 60000)) : 0;
    let simpul = '';
    if (!berjalan) {
      if (u.berhasil === u.jumlah) simpul = '<p class="fs13" style="color:var(--st-terima)">' + ic('circle-check', 'ic-sm') + ' Server sanggup menerima ' + u.jumlah + ' pendaftar (' + u.paralel + ' bersamaan). 95% pendaftar menunggu ≤ ' + dtk(u.p95) + '.</p>';
      if (u.ramai) simpul += '<p class="fs13">' + ic('triangle-alert', 'ic-sm') + ' ' + u.ramai + ' pengiriman ditolak dengan pesan <i>"Server sedang ramai"</i> (pengaman 90 pendaftaran/menit). Pendaftar cukup mengulang 1 menit kemudian; pertimbangkan membuka pendaftaran bertahap per gelombang/jalur.</p>';
      if (u.gagal_lain) simpul += '<p class="fs13" style="color:var(--st-tolak)">' + ic('circle-x', 'ic-sm') + ' ' + u.gagal_lain + ' gagal karena hal lain' + (u.pesan ? ' (' + Object.keys(u.pesan).slice(0, 2).map(esc).join('; ') + ')' : '') + '. Biasanya batas ±30 eksekusi bersamaan Apps Script. Kurangi kiriman bersamaan atau pindah ke akun Google Workspace.</p>';
    }
    return (berjalan ? '<div class="row between fs13"><b>Menguji… ' + selesai + ' / ' + u.jumlah + '</b><span class="muted">' + dtk(u.durasi || 0) + '</span></div><div class="bar-mini" style="margin:8px 0 14px"><i style="width:' + Math.round(selesai / u.jumlah * 100) + '%"></i></div>' : '<div class="fs12 muted" style="margin-bottom:8px">Hasil ' + (u.waktu ? NC.tglJam(u.waktu) : '') + ' · ' + u.jumlah + ' pendaftar, ' + u.paralel + ' bersamaan</div>') +
      '<div class="uji-stat"><div><b style="color:var(--st-terima)">' + u.berhasil + '</b><small>Berhasil</small></div><div><b style="color:var(--gold-text)">' + u.ramai + '</b><small>Ditolak "ramai"</small></div><div><b style="color:var(--st-tolak)">' + u.gagal_lain + '</b><small>Gagal lain</small></div>' +
      '<div><b>' + dtk(u.p50 || 0) + '</b><small>Median waktu</small></div><div><b>' + dtk(u.p95 || 0) + '</b><small>95% di bawah</small></div><div><b>' + laju + '</b><small>Pendaftar / menit</small></div></div>' + simpul;
  }
  const ketHapus = P => (P.kandidat ? '<b>' + P.kandidat + ' pendaftar</b> yang tidak diterima sudah lewat masa simpan.' : 'Belum ada pendaftar yang lewat masa simpan.') + ' Pendaftar yang diterima tidak ikut dihapus.';
  function renderGolive(el) {
    const K = S.keamanan, P = K.privasi || {}, C = K.captcha || {}, kontak = (S.konten && S.konten.kontak && S.konten.kontak[0]) || {};
    let host = 'nama-sekolah.vercel.app'; try { if (S.settings.app_url) host = new URL(S.settings.app_url).host; } catch (e) { /* abaikan */ }
    el.innerHTML = A.kepala('Portal PPDB / <b>Go-Live</b>', 'Kesiapan Go-Live', 'Periksa keamanan, privasi, cadangan, dan ketahanan server sebelum pendaftaran dibuka.', '<button class="btn btn-outline btn-sm" id="glUlang" data-sibuk="Memeriksa…">' + ic('refresh-cw') + 'Periksa ulang</button>') +
      '<div id="glSkor">' + skorG(K) + '</div><div class="bento">' +
      '<section class="kartu p c12"><div class="kartu-h"><div><h2>' + ic('list-checks') + 'Daftar Periksa</h2><p>Merah wajib dibereskan sebelum PPDB dibuka · kuning sangat disarankan.</p></div></div><div class="cek-list" id="glDaftar">' + daftarG(K) + '</div></section>' +
      '<section class="kartu p c7" id="gl-privasi"><div class="kartu-h"><div><h2>' + ic('shield-check') + 'Kebijakan Privasi & Persetujuan</h2><p>Tampil di halaman <a href="./index.html#/privasi" target="_blank" rel="noopener">Kebijakan Privasi</a>. Pendaftar wajib mencentang persetujuan sebelum mengirim formulir (UU PDP).</p></div><span class="pill ' + (P.teks ? 'p-ok">Versi sekolah' : 'p-gold">Templat bawaan') + '</span></div>' +
      '<div class="field"><label for="glPol">Isi kebijakan</label><textarea class="textarea" id="glPol" rows="16">' + esc(P.teks || NC.templatPrivasi(S.settings, kontak)) + '</textarea><div class="help">Baris diawali <b>##</b> menjadi judul, <b>-</b> menjadi poin. Templat hanyalah titik awal. Tinjau bersama pimpinan sekolah sebelum dipublikasikan.</div></div>' +
      '<div class="row wrap between" style="align-items:flex-end"><div class="field" style="margin:0;flex:0 1 260px"><label for="glBln">Masa simpan data pendaftar yang tidak diterima (bulan)</label><input class="input" id="glBln" type="number" min="1" max="120" inputmode="numeric" value="' + esc(P.masa_simpan_bulan || '12') + '"></div>' +
      '<div class="glb-hapus">' + A.switchHtml('glHapus', !!P.hapus_otomatis, 'Hapus otomatis tiap malam') + '<p class="help" id="glHapusKet">' + ketHapus(P) + '</p></div>' +
      '<div class="row wrap"><button class="btn btn-ghost btn-sm" id="glTpl" type="button">' + ic('rotate-ccw') + 'Templat</button><button class="btn btn-outline btn-sm" id="glPrev" type="button">' + ic('eye') + 'Pratinjau</button><button class="btn btn-gold btn-sm" id="glPolSimpan" data-sibuk="Menyimpan…">' + ic('save') + 'Simpan</button></div></div></section>' +
      '<section class="kartu p c5" id="gl-captcha"><div class="kartu-h"><div><h2>' + ic('fingerprint') + 'CAPTCHA Anti-Bot</h2><p>Cloudflare Turnstile: gratis, tanpa teka-teki gambar.</p></div><span class="pill ' + (C.aktif ? 'p-ok">Aktif' : 'p-gold">Nonaktif') + '</span></div>' +
      '<ol class="langkah fs13"><li>Masuk <a href="https://dash.cloudflare.com/" target="_blank" rel="noopener">dash.cloudflare.com</a> → menu <b>Turnstile</b> → <b>Add widget</b>.</li><li>Isi domain situs <span class="mono">' + esc(host) + '</span>, mode <b>Managed</b>.</li><li>Salin <b>Site Key</b> dan <b>Secret Key</b> ke kolom di bawah.</li></ol>' +
      '<div class="field"><label for="glSite">Site Key (publik)</label><input class="input mono" id="glSite" autocomplete="off" value="' + esc(C.site_key || '') + '" placeholder="0x4AAAAAAA…"></div>' +
      '<div class="field"><label for="glSec">Secret Key (rahasia)</label><div class="input-ic">' + ic('lock') + '<input class="input mono" id="glSec" type="password" autocomplete="off" placeholder="' + (C.secret_ada ? esc(C.secret_samar) + ' (kosongkan bila tetap)' : 'Tempel Secret Key') + '"></div><div class="help">Disimpan di Script Properties, tidak pernah dikirim ke browser.</div></div>' +
      '<div class="row wrap" style="justify-content:flex-end">' + (C.site_key || C.secret_ada ? '<button class="btn btn-ghost btn-sm bahaya-teks" id="glCapOff" type="button" data-sibuk="Menonaktifkan…">Nonaktifkan</button>' : '') + '<button class="btn btn-navy btn-sm" id="glCapSimpan" data-sibuk="Menyimpan…">' + ic('save') + 'Simpan CAPTCHA</button></div>' +
      '<p class="help">Honeypot & batas laju per perangkat tetap aktif walau CAPTCHA nonaktif.</p></section>' +
      '<section class="kartu p c6" id="gl-berbagi"><div class="kartu-h"><div><h2>' + ic('lock') + 'Akses File Google Drive</h2><p>Siapa saja yang bisa membuka data pendaftar di luar aplikasi.</p></div></div><div id="glBerbagi">' + berbagiG(K.berbagi) + '</div>' +
      '<details class="help" style="margin-top:12px"><summary><b>Cara membatasi akses</b></summary><ol><li>Klik <b>Atur akses</b> → tombol <b>Bagikan</b>.</li><li>Pada "Akses umum" pilih <b>Dibatasi</b>.</li><li>Hapus orang yang tidak perlu, sisakan panitia inti.</li></ol><p>Gambar konten situs tetap tampil karena dibagikan per file, bukan per folder.</p></details></section>' +
      '<section class="kartu p c6" id="gl-cadangan"><div class="kartu-h"><div><h2>' + ic('history') + 'Cadangan Database</h2><p>Otomatis setiap hari pukul 02.00 · menyimpan ' + ((K.cadangan || {}).simpan || 14) + ' salinan terbaru di folder <b>Cadangan_Database</b>.</p></div><button class="btn btn-gold btn-sm" id="glCad" data-sibuk="Mencadangkan…">' + ic('database-zap') + 'Cadangkan sekarang</button></div><div id="glCadList">' + cadG(K.cadangan) + '</div>' +
      '<details class="help" style="margin-top:12px"><summary><b>Cara memulihkan dari cadangan</b></summary><ol><li>Buka salinan cadangan yang diinginkan dan pastikan isinya benar.</li><li>Di editor Apps Script → <b>Project Settings</b> → <b>Script Properties</b>, ganti nilai <span class="mono">SPREADSHEET_ID</span> dengan ID salinan tersebut.</li><li>Muat ulang dashboard. Aplikasi langsung memakai data cadangan.</li></ol></details></section>' +
      '<section class="kartu p c12" id="gl-uji"><div class="kartu-h"><div><h2>' + ic('activity') + 'Uji Beban Pendaftaran</h2><p>Simulasikan banyak orang mendaftar bersamaan untuk melihat kemampuan server sebelum hari pembukaan.</p></div></div>' +
      '<div class="uji-grid"><div><div class="g2"><div class="field"><label for="ujN">Jumlah pendaftar simulasi</label><select class="select" id="ujN">' + [20, 50, 100, 200, 300].map(n => '<option' + (n === 50 ? ' selected' : '') + '>' + n + '</option>').join('') + '</select></div>' +
      '<div class="field"><label for="ujP">Dikirim bersamaan</label><select class="select" id="ujP">' + [5, 10, 20, 30].map(n => '<option' + (n === 10 ? ' selected' : '') + '>' + n + '</option>').join('') + '</select></div></div>' +
      '<div class="info-box fs13">' + ic('info', 'ic-sm') + '<span>Data uji ditandai <span class="mono">UJI BEBAN</span>, tanpa notifikasi WA/email, dan tidak memakan kuota periode. Jalankan <b>di luar jam pendaftaran</b> karena uji ikut memakai batas 90 pendaftaran/menit.</span></div>' +
      '<div class="row wrap" style="margin-top:12px"><button class="btn btn-gold" id="ujMulai">' + ic('rocket') + 'Mulai uji</button><button class="btn btn-ghost" id="ujBersih" data-sibuk="Membersihkan…">' + ic('trash-2') + 'Bersihkan data uji</button></div></div>' +
      '<div id="ujHasil">' + ujiG(K.uji) + '</div></div></section></div>';
    el.onclick = e => klikGolive(e, el);
    $('#glHapus').onchange = async e => {
      const nyala = e.target.checked, n = (K.privasi || {}).kandidat || 0, bln = val(el, '#glBln');
      if (nyala && !await NC.konfirmasi({ judul: 'Nyalakan penghapusan otomatis?', html: 'Setiap malam, data dan berkas pendaftar yang <b>tidak diterima</b> dihapus permanen <b>' + esc(bln) + ' bulan</b> setelah periodenya ditutup.' + (n ? ' Mulai malam ini, <b>' + n + ' pendaftar</b> terkena.' : ' Saat ini belum ada yang terkena.'), ok: 'Nyalakan', bahaya: n > 0 })) { e.target.checked = false; return; }
      try {
        S.settings = await NC.api('pengaturan.simpan', { data: { hapus_otomatis: nyala, masa_simpan_bulan: bln } });
        K.privasi = Object.assign({}, K.privasi, { hapus_otomatis: nyala, masa_simpan_bulan: bln });
        NC.toast('ok', nyala ? 'Penghapusan otomatis menyala' : 'Penghapusan otomatis dimatikan'); muatKeamanan(el, true);
      } catch (er) { e.target.checked = !nyala; NC.galat(er); }
    };
  }
  function segarkanGolive() {
    const K = S.keamanan;
    if ($('#glSkor')) $('#glSkor').innerHTML = skorG(K);
    if ($('#glDaftar')) $('#glDaftar').innerHTML = daftarG(K);
    if ($('#glBerbagi')) $('#glBerbagi').innerHTML = berbagiG(K.berbagi);
    if ($('#glCadList')) $('#glCadList').innerHTML = cadG(K.cadangan);
    if ($('#ujHasil') && !ujiJalan) $('#ujHasil').innerHTML = ujiG(K.uji);
  }
  function tandaiItem(id, status, detail) { const x = (S.keamanan.items || []).find(i => i.id === id); if (x) { x.status = status; if (detail) x.detail = detail; } segarkanGolive(); }
  async function klikGolive(e, el) {
    if (A.halSaatIni() !== 'golive') return;
    const ke = e.target.closest('[data-ke]');
    if (ke) { e.preventDefault(); const t = $('#gl-' + ke.dataset.ke); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    const b = e.target.closest('button[id]'); if (!b) return;
    const K = S.keamanan;
    if (b.id === 'glUlang') NC.sibuk(b, () => muatKeamanan(el));
    else if (b.id === 'glTpl') {
      if ($('#glPol').value.trim() && !await NC.konfirmasi({ judul: 'Ganti dengan templat?', pesan: 'Isi kebijakan saat ini akan diganti templat bawaan (belum tersimpan sampai Anda klik Simpan).', ok: 'Ganti' })) return;
      $('#glPol').value = NC.templatPrivasi(Object.assign({}, S.settings, { masa_simpan_bulan: val(el, '#glBln') }), (S.konten && S.konten.kontak && S.konten.kontak[0]) || {});
    } else if (b.id === 'glPrev') NC.dialog({ judul: 'Pratinjau Kebijakan Privasi', cls: 'lebar', ikon: 'eye', isi: '<div class="privasi">' + NC.privasiHtml($('#glPol').value) + '</div>', kaki: '<button class="btn btn-gold" data-tutup>Tutup</button>' });
    else if (b.id === 'glPolSimpan') NC.sibuk(b, async () => {
      const teks = $('#glPol').value.trim(), bln = val(el, '#glBln');
      if (teks.length < 200) { NC.toast('warn', 'Kebijakan terlalu singkat', 'Lengkapi isi kebijakan privasi (minimal 200 karakter).'); return; }
      if (!/^\d{1,3}$/.test(bln) || +bln < 1 || +bln > 120) { NC.toast('warn', 'Masa simpan tidak valid', 'Isi angka 1–120 bulan.'); return; }
      try {
        S.settings = await NC.api('pengaturan.simpan', { data: { kebijakan_privasi: teks, masa_simpan_bulan: bln } });
        K.privasi = Object.assign({}, K.privasi, { teks, diperbarui: S.settings.privasi_diperbarui, masa_simpan_bulan: bln });
        const pill = $('#gl-privasi .kartu-h > .pill'); if (pill) { pill.className = 'pill p-ok'; pill.textContent = 'Versi sekolah'; }
        tandaiItem('privasi', 'ok', 'Versi sekolah aktif (diperbarui ' + (S.settings.privasi_diperbarui || 'hari ini') + '). Pendaftar wajib mencentang persetujuan.');
        NC.toast('ok', 'Kebijakan privasi disimpan', 'Langsung tampil di situs publik.');
      } catch (er) { NC.galat(er); }
    });
    else if (b.id === 'glCapSimpan') NC.sibuk(b, async () => {
      const site = val(el, '#glSite'), sec = val(el, '#glSec');
      if (!site && !sec) { NC.toast('warn', 'Isi Site Key / Secret Key', 'Salin dari dashboard Cloudflare Turnstile.'); return; }
      try {
        K.captcha = await NC.api('captcha.simpan', { site_key: site || '__HAPUS__', secret: sec });
        S.settings.turnstile_site_key = K.captcha.site_key; renderGolive(el); $('#gl-captcha').scrollIntoView({ block: 'center' });
        tandaiItem('captcha', K.captcha.aktif ? 'ok' : 'warn', K.captcha.aktif ? 'Cloudflare Turnstile aktif. Honeypot & batas laju juga aktif.' : 'Belum lengkap. Isi Site Key dan Secret Key.');
        NC.toast('ok', K.captcha.aktif ? 'CAPTCHA aktif' : 'CAPTCHA disimpan', K.captcha.aktif ? 'Formulir publik kini meminta verifikasi "bukan robot".' : 'Lengkapi kedua kunci untuk mengaktifkan.');
      } catch (er) { NC.galat(er); }
    });
    else if (b.id === 'glCapOff') {
      if (!await NC.konfirmasi({ judul: 'Nonaktifkan CAPTCHA?', pesan: 'Site Key dan Secret Key dihapus. Formulir tetap dilindungi honeypot & batas laju.', ok: 'Nonaktifkan', bahaya: true })) return;
      NC.sibuk(b, async () => { try { K.captcha = await NC.api('captcha.simpan', { site_key: '__HAPUS__', secret: '__HAPUS__' }); S.settings.turnstile_site_key = ''; renderGolive(el); tandaiItem('captcha', 'warn', 'Belum aktif, hanya honeypot & batas laju.'); NC.toast('ok', 'CAPTCHA dinonaktifkan'); } catch (er) { NC.galat(er); } });
    } else if (b.id === 'glCad') NC.sibuk(b, async () => {
      try {
        const r = await NC.api('cadangan.buat', {}, { timeout: 180000 });
        K.cadangan = Object.assign(K.cadangan || {}, { terakhir: r.terakhir, daftar: r.daftar });
        tandaiItem('cadangan', 'ok', 'Terakhir ' + NC.tglJam(r.terakhir) + '.');
        NC.toast('ok', 'Cadangan dibuat', r.baru.nama);
      } catch (er) { NC.galat(er); }
    });
    else if (b.id === 'ujMulai') jalankanUji(el, b);
    else if (b.id === 'ujBersih') {
      if (!await NC.konfirmasi({ judul: 'Bersihkan data uji?', pesan: 'Semua pendaftar bertanda UJI BEBAN beserta berkas ujinya akan dihapus.', ok: 'Bersihkan', bahaya: true })) return;
      NC.sibuk(b, async () => {
        try {
          const r = await NC.api('uji.bersihkan', {}, { timeout: 330000 });
          const bt = await NC.api('admin.boot'); S.pendaftar = bt.pendaftar || []; S.periode = bt.periode || S.periode; S.dummy = null;
          NC.toast('ok', 'Data uji dibersihkan', r.dihapus + ' pendaftar uji & ' + r.file + ' berkas dihapus.'); muatKeamanan(el, true);
        } catch (er) { NC.galat(er); }
      });
    }
  }
  async function jalankanUji(el, btn) {
    if (ujiJalan) return;
    const N = +val(el, '#ujN'), P = +val(el, '#ujP');
    if (!await NC.konfirmasi({ judul: 'Mulai uji beban?', html: '<b>' + N + '</b> pendaftaran uji akan dikirim, <b>' + P + '</b> sekaligus. Jangan tutup halaman ini sampai selesai. Data uji bisa dibersihkan sesudahnya.', ok: 'Mulai uji' })) return;
    ujiJalan = true; btn.disabled = true; btn.innerHTML = ic('loader-circle', 'spin') + 'Menguji…';
    const run = Date.now().toString(36), lat = [], u = { jumlah: N, paralel: P, berhasil: 0, ramai: 0, gagal_lain: 0, pesan: {} }, t0 = performance.now();
    let i = 0;
    const tampil = () => { const box = $('#ujHasil'); if (box) box.innerHTML = ujiG(Object.assign({}, u, latRingkas(lat), { durasi: performance.now() - t0 }), true); };
    const pekerja = async () => {
      while (i < N) {
        const k = i++, t = performance.now();
        try { await NC.api('uji.daftar', {}, { reqId: 'uji-' + run + '-' + k, timeout: 120000 }); u.berhasil++; lat.push(performance.now() - t); }
        catch (er) { if (er.kode === 'BATAS') u.ramai++; else { u.gagal_lain++; u.pesan[er.message] = (u.pesan[er.message] || 0) + 1; } }
        tampil();
      }
    };
    tampil();
    try { await Promise.all(Array.from({ length: Math.min(P, N) }, pekerja)); }
    finally { ujiJalan = false; btn.disabled = false; btn.innerHTML = ic('rocket') + 'Mulai uji'; }
    const akhir = Object.assign({ jumlah: N, paralel: P, berhasil: u.berhasil, ramai: u.ramai, gagal_lain: u.gagal_lain, durasi: Math.round(performance.now() - t0) }, latRingkas(lat));
    try { S.keamanan.uji = Object.assign(await NC.api('uji.catat', akhir), { pesan: u.pesan }); } catch (er) { S.keamanan.uji = Object.assign({ waktu: new Date().toISOString(), pesan: u.pesan }, akhir); }
    if ($('#ujHasil')) $('#ujHasil').innerHTML = ujiG(S.keamanan.uji);
    tandaiItem('uji', u.berhasil >= N * 0.6 ? 'ok' : 'warn', 'Terakhir: ' + u.berhasil + '/' + N + ' berhasil, p95 ' + dtk(akhir.p95) + '.');
    NC.toast(u.gagal_lain ? 'warn' : 'ok', 'Uji beban selesai', u.berhasil + ' dari ' + N + ' berhasil. Jangan lupa bersihkan data uji.');
  }

  document.dispatchEvent(new Event('adm-modul-siap'));
  if (A.isiKosong) { A.isiKosong(); document.addEventListener('adm-prefetch', A.isiKosong); } // modul ini dan datanya datang setelah Ringkasan tergambar
})();
