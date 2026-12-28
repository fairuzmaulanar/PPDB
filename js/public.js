/* ==========================================================================
   Halaman publik: beranda, halaman daftar (guru, ekskul, galeri, prestasi, fasilitas, berita),
   PPDB (formulir dinamis, token, cek status), kebijakan privasi.
   Data: NC.store.swr, tampil dari cache lalu disegarkan di latar.
   Aturan tampilan ada di DESIGN.md: warna seragam hanya untuk jenjang, emas hanya untuk tindakan utama.
   ========================================================================== */
(function () {
  'use strict';
  const { $, $$, esc, ic, U } = NC;
  const SEKSI = ['beranda', 'jenjang', 'profil', 'sambutan', 'unggulan', 'prestasi', 'fasilitas', 'kegiatan', 'ekskul', 'guru', 'video', 'testimoni', 'ppdb', 'biaya', 'berita', 'agenda', 'faq', 'kontak', 'mitra'];
  /** Menu berkelompok: [id seksi atau halaman, label] */
  const GRUP = [
    ['Sekolah', [['profil', 'Tentang sekolah'], ['sambutan', 'Sambutan kepala sekolah'], ['struktur', 'Struktur organisasi'], ['guru', 'Guru'], ['fasilitas', 'Fasilitas'], ['video', 'Video profil']]],
    ['Belajar', [['jenjang', 'Jenjang'], ['unggulan', 'Program unggulan'], ['ekskul', 'Ekstrakurikuler'], ['prestasi', 'Prestasi']]],
    ['Kabar', [['berita', 'Berita'], ['agenda', 'Agenda'], ['kegiatan', 'Galeri kegiatan']]],
    ['PPDB', [['ppdb', 'Jadwal dan status'], ['biaya', 'Biaya'], ['faq', 'Tanya jawab'], ['daftar', 'Isi formulir'], ['cek', 'Cek status']]]
  ];
  const SEMBUNYI = new Set();
  let D = null, heroI = 0, perluGulir = true;
  NC.store.ns = 'pub';
  NC.pasangPWA();

  // ---------- kerangka statis ----------
  $('#btnMenu').innerHTML = ic('menu');
  $('#fabWa').innerHTML = ic('message-circle');
  $('#menuHp [data-tutup]').innerHTML = ic('x');
  $('#brandLogo').innerHTML = ic('graduation-cap');
  const ikonTema = () => { const g = NC.tema.sekarang() === 'dark'; $('#btnTema').innerHTML = ic(g ? 'sun' : 'moon'); const m = $('#mTema'); if (m) m.textContent = g ? 'Pakai mode terang' : 'Pakai mode gelap'; };
  ikonTema();
  $('#btnTema').onclick = () => { NC.tema.ganti(); ikonTema(); };
  document.addEventListener('nc-tema', ikonTema);

  // ---------- identitas & warna ----------
  const judulTab = t => { document.title = t + ' | ' + ((D && D.settings.nama_sekolah) || 'Sekolah'); };
  function brand(s) {
    const r = document.documentElement.style;
    if (/^#[0-9a-f]{6}$/i.test(s.warna_primer || '')) { r.setProperty('--navy', s.warna_primer); }
    if (/^#[0-9a-f]{6}$/i.test(s.warna_aksen || '')) { r.setProperty('--gold', s.warna_aksen); }
    NC.tema.init(s.mode_default || 'terang'); ikonTema(); // hormati pilihan pengunjung; selain itu pakai bawaan sekolah
    $('#brandNama').textContent = s.nama_sekolah || 'Sekolah';
    $('#brandSub').textContent = [s.jenjang, s.akreditasi ? 'Akreditasi ' + s.akreditasi : ''].filter(Boolean).join(' · ');
    $('#brandLogo').innerHTML = s.logo_id ? NC.img(s.logo_id, 'Logo ' + (s.nama_sekolah || ''), 160, '', 1) : ic('graduation-cap');
    document.title = (s.nama_sekolah || 'Sekolah') + ' | ' + (s.tagline || 'Profil & PPDB');
    const md = $('meta[name="description"]'); if (md && s.deskripsi) md.content = s.deskripsi.slice(0, 160);
  }

  // ---------- utilitas tampilan ----------
  const pad2 = n => String(n).padStart(2, '0');
  const hariIni = () => { const t = new Date(); return t.getFullYear() + '-' + pad2(t.getMonth() + 1) + '-' + pad2(t.getDate()); };
  const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const TGL = { day: 'numeric', month: 'long', year: 'numeric' };
  const GELAR = /^(ibu|bapak|bpk|pak|bu|dr|drs|dra|hj|h|ir|prof|kh|ust|ustadz|ustadzah)\.?$/i;
  function inisial(nama) {
    const k = String(nama || '').split(',')[0].split(/\s+/).filter(w => w && !GELAR.test(w) && !/\./.test(w));
    return ((k[0] || '?')[0] + ((k[1] || '')[0] || '')).toUpperCase();
  }
  /** Avatar tanpa foto: inisial untuk orang asli, ikon orang untuk baris contoh. */
  const avatar = (r, cls) => '<span class="av ' + (cls || '') + '" aria-hidden="true">' + (r.contoh ? ic('user') : esc(inisial(r.nama))) + '</span>';
  const ikonAda = n => !!(n && (window.NC_ICONS || {})[n]);
  const idYoutube = v => { const m = String(v || '').match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([A-Za-z0-9_-]{11})/); return m ? m[1] : ''; };

  /** Warna seragam = kode jenjang. Jenjang lain memakai warna utama. */
  const SERAGAM = { SD: 'sd', MI: 'sd', SMP: 'smp', MTS: 'smp', SMA: 'sma', SMK: 'sma', MA: 'sma' };
  const srg = sk => 'srg-' + (SERAGAM[String(sk || '').toUpperCase().trim()] || 'lain');

  /** Label jujur: isi contoh dan foto stok selalu diberi tanda. */
  const CONTOH = '<span class="contoh">Contoh</span>';
  const semuaContoh = L => L.length > 0 && L.every(r => r.contoh);
  const tanda = (r, L) => r.contoh && !semuaContoh(L) ? CONTOH : '';
  /** Bingkai foto dengan rasio tetap. rasio = tinggi / lebar. */
  function bingkai(cls, id, alt, w, rasio, r, kosongIkon) {
    const img = NC.img(id, alt, w, '', rasio);
    return '<div class="ft ' + cls + '">' + (img || (kosongIkon ? '<span class="ft-kosong">' + ic(kosongIkon) + '</span>' : '')) + (img && NC.fotoContoh(id) && !(r && r.contoh) ? '<span class="ilustrasi">Foto ilustrasi</span>' : '') + '</div>';
  }
  const kepala = (teks, L, o) => '<div class="sec-h"><div class="sec-jdl"><' + ((o && o.h) || 'h2') + '>' + esc(teks) + '</' + ((o && o.h) || 'h2') + '>' + (semuaContoh(L || []) ? '<span class="contoh">Isi contoh</span>' : '') + '</div>' + (o && o.aksi ? o.aksi : '') + '</div>';
  const keHalaman = (id, teks) => '<a class="btn btn-outline" href="' + U('') + id + '">' + esc(teks) + '</a>';

  /** Sembunyikan seksi kosong beserta tautan menunya. */
  function tampilSeksi(id, ada) {
    const el = document.getElementById(id); if (el) el.hidden = !ada;
    if (ada) SEMBUNYI.delete(id); else SEMBUNYI.add(id);
    return ada;
  }
  function kosong(ik, judul, teks, aksi) { return '<div class="empty"><div class="em-ic">' + ic(ik) + '</div><h2>' + esc(judul) + '</h2><p>' + esc(teks) + '</p>' + (aksi || '') + '</div>'; }

  // ---------- kontak sekolah ----------
  const waNo = () => (D && (D.settings.wa_admin || (D.kontak || {}).whatsapp)) || '';
  /** Tautan medsos sah hanya bila menuju akun, bukan halaman depan instagram.com dan sejenisnya. */
  const medsos = () => { const s = ((D && D.kontak) || {}).sosmed || {}; return ['instagram', 'youtube', 'facebook'].filter(x => /^https?:\/\/[^/\s]+\/[^\s/?#]+/.test(s[x] || '')).map(x => [x, s[x]]); };
  const NAMA_MEDSOS = { instagram: 'Instagram', youtube: 'YouTube', facebook: 'Facebook' };
  const tautanMedsos = () => medsos().map(x => '<a href="' + esc(x[1]) + '" target="_blank" rel="noopener">' + NAMA_MEDSOS[x[0]] + '</a>').join('');
  const tel = v => 'tel:' + String(v || '').replace(/[^\d+]/g, '');
  /** Tombol bertanya: WhatsApp bila nomornya ada, kalau tidak ke bagian kontak, kalau kontak kosong tidak tampil. */
  function tombolTanya(teks, pesan, cls) {
    const wa = waNo();
    if (wa) return '<a class="btn ' + (cls || 'btn-wa') + '" href="' + esc(NC.waLink(wa, pesan)) + '" target="_blank" rel="noopener">' + ic('message-circle') + esc(teks) + '</a>';
    return SEMBUNYI.has('kontak') ? '' : '<a class="btn ' + (cls || 'btn-outline') + '" href="' + U('kontak') + '">Hubungi sekolah</a>';
  }
  const pesanKunjungan = () => 'Halo, saya ingin menjadwalkan kunjungan ke ' + (D.settings.nama_sekolah || 'sekolah') + '. Nama: … Jenjang yang diminati: …';

  // Kontak contoh di demo tidak boleh menghubungi orang sungguhan: beri tahu apa yang terjadi di situs asli
  if (NC.demo) {
    document.body.insertAdjacentHTML('afterbegin', '<p class="pita-demo">Situs demo. Nama, foto, dan angka di halaman ini adalah contoh.</p>');
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href]'); if (!a || !D || !(D.kontak || {}).contoh) return;
      const j = /wa\.me\/\d/.test(a.href) ? 'WhatsApp sekolah' : /^tel:/.test(a.href) ? 'panggilan telepon ke sekolah' : /^mailto:/.test(a.href) ? 'email ke sekolah' : /contoh\.sekolah/.test(a.href) ? 'akun media sosial sekolah' : '';
      if (j) { e.preventDefault(); NC.toast('info', 'Kontak contoh', 'Di situs asli, tombol ini membuka ' + j + '.'); }
    });
  }

  function topbar() {
    const k = D.kontak || {};
    const isi = [k.alamat && '<span>' + esc(k.alamat) + '</span>', k.telepon && '<a href="' + esc(tel(k.telepon)) + '">' + esc(k.telepon) + '</a>', k.email && '<a href="mailto:' + esc(k.email) + '">' + esc(k.email) + '</a>'].filter(Boolean).join('');
    $('#topbar').hidden = !isi; $('#tbIsi').innerHTML = isi;
  }

  // Peta dilarang oleh tempat halaman ini dibuka (misalnya pratinjau demo): buang kotak kosongnya, tombol petunjuk arah tetap ada
  document.addEventListener('securitypolicyviolation', e => { if (/^https:\/\/(maps|www)\.google\./.test(e.blockedURI || '')) { const p = $('.peta'); if (p) { p.closest('.ktk').classList.add('tanpa-foto'); p.remove(); } } });

  // ---------- pita warna seragam ----------
  function pita() {
    const L = (D.jenjang || []).map(j => '<i class="' + srg(j.singkatan) + '"></i>').join('');
    ['#pita', '#pitaBawah'].forEach(s => { $(s).hidden = !L; $(s).innerHTML = L; });
  }

  // ---------- hero: pengunjung sendiri yang mengganti foto ----------
  const daftarHero = () => D.hero.length ? D.hero : [{ judul: D.settings.nama_sekolah, subjudul: D.settings.deskripsi, gambar_id: (D.profil || {}).gambar_id }];
  function heroTeks() {
    const L = daftarHero(); if (heroI >= L.length) heroI = 0;
    const h = L[heroI], lebar = innerWidth * Math.min(devicePixelRatio || 1, 2);
    $('#heroJudul').textContent = h.judul || ''; $('#heroSub').textContent = h.subjudul || '';
    const url = NC.thumb(h.gambar_id, lebar <= 900 ? 960 : lebar <= 1500 ? 1440 : 1920), img = $('#heroImg');
    if (url && img.getAttribute('src') !== url) {
      if (heroI === 0) NC.ls.set('nc_hero', url);
      img.classList.remove('lazy-err', 'pakai-cadangan'); img.src = url;
    }
    const n = $('#heroKe'); if (n) n.textContent = (heroI + 1) + ' dari ' + L.length;
    const f = $('#heroFoto'); if (f) f.hidden = !NC.fotoContoh(h.gambar_id);
  }
  function hero() {
    const p = D.ppdb || {}, L = daftarHero(), h = L[Math.min(heroI, L.length - 1)];
    $('#heroMuat').hidden = true; $('#heroIsi').hidden = false;
    $('#heroCta').innerHTML = (p.buka ? '<a class="btn btn-gold" href="' + U('daftar') + '">Daftar PPDB ' + esc(p.periode.tahun_ajaran || '') + '</a>' : '<a class="btn btn-gold" href="' + U('ppdb') + '">Lihat jadwal PPDB</a>') +
      (waNo() ? tombolTanya('Jadwalkan kunjungan', pesanKunjungan(), 'btn-garis') : '');
    // tautan tambahan dari admin (tidak ditampilkan bila tujuannya sedang kosong)
    const x = L.find(r => r.cta_label && r.cta_link && !/#\/(daftar|ppdb|cek)$/.test(r.cta_link)), tuju = x && (String(x.cta_link).match(/^#\/([\w-]+)/) || [])[1];
    if (x && !(tuju && SEMBUNYI.has(tuju))) $('#heroCta').insertAdjacentHTML('beforeend', '<a class="hero-link" href="' + esc(x.cta_link) + '">' + esc(x.cta_label) + '</a>');
    const st = $('#heroStatus');
    st.innerHTML = p.buka ? 'Pendaftaran dibuka sampai ' + NC.tgl(p.periode.tanggal_tutup, TGL) + (p.periode.contoh ? ' <span class="contoh">Tanggal contoh</span>' : '') : p.berikutnya ? 'Pendaftaran berikutnya dibuka ' + NC.tgl(p.berikutnya.tanggal_buka, TGL) : 'Pendaftaran sedang ditutup';
    st.hidden = false;
    const adaStok = L.some(r => NC.fotoContoh(r.gambar_id));
    $('#heroAlat').hidden = L.length < 2 && !adaStok;
    $('#heroAlat').innerHTML = (L.length > 1 ? '<button type="button" class="btn btn-garis btn-icon" data-geser="-1" aria-label="Foto sebelumnya">' + ic('chevron-left') + '</button><span id="heroKe"></span><button type="button" class="btn btn-garis btn-icon" data-geser="1" aria-label="Foto berikutnya">' + ic('chevron-right') + '</button>' : '') + (adaStok ? '<span class="ilustrasi" id="heroFoto">Foto ilustrasi</span>' : '');
    heroTeks();
  }
  $('#heroAlat').onclick = e => { const b = e.target.closest('[data-geser]'); if (!b) return; $('#heroJudul').parentElement.setAttribute('aria-live', 'polite'); const n = daftarHero().length; heroI = (heroI + Number(b.dataset.geser) + n) % n; heroTeks(); };

  // ---------- jenjang ----------
  const gabung = a => a.length < 2 ? a.join('') : a.length === 2 ? a.join(' dan ') : a.slice(0, -1).join(', ') + ', dan ' + a[a.length - 1];
  function jenjang() {
    const L = D.jenjang || [];
    if (!tampilSeksi('jenjang', L.length > 0)) return;
    $('#jjgIsi').innerHTML = kepala('Pilih jenjang sesuai usia anak', L) + '<div class="grid-jjg">' + L.map(j => {
      const sk = j.singkatan || '', adaBiaya = sk && D.biaya.some(b => b.kategori === sk);
      return '<article class="jjg ' + srg(sk) + '"><div class="jjg-h"><b>' + esc(sk || j.nama) + '</b>' + (j.usia ? '<span>' + esc(j.usia) + '</span>' : '') + '</div>' +
        (j.gambar_id ? bingkai('jjg-ft', j.gambar_id, 'Siswa ' + (sk || j.nama), 900, .56, j) : '') +
        '<div class="jjg-bd"><h3>' + esc(j.nama) + '</h3>' + tanda(j, L) + (j.deskripsi ? '<p>' + esc(j.deskripsi) + '</p>' : '') +
        '<dl class="info">' + (j.kurikulum ? '<div><dt>Kurikulum</dt><dd>' + esc(j.kurikulum) + '</dd></div>' : '') + (j.jam_belajar ? '<div><dt>Jam belajar</dt><dd>' + esc(j.jam_belajar) + '</dd></div>' : '') + '</dl>' +
        '<div class="jjg-aksi">' + ((D.ppdb || {}).buka ? '<a class="btn btn-navy" href="' + U('daftar?jenjang=') + encodeURIComponent(sk) + '">Daftar ' + esc(sk) + '</a>' : '') + (adaBiaya ? '<button type="button" class="btn btn-outline" data-biaya="' + esc(sk) + '">Biaya ' + esc(sk) + '</button>' : '') + '</div></div></article>';
    }).join('') + '</div>';
  }
  $('#jjgIsi').onclick = e => { const b = e.target.closest('[data-biaya]'); if (b) bukaBiaya(b.dataset.biaya); };

  // ---------- tentang sekolah: teks, identitas resmi, visi & misi ----------
  function profil() {
    const p = D.profil || {}, s = D.settings;
    if (!tampilSeksi('profil', !!(p.judul || p.isi))) return;
    const misi = String(p.misi || '').split('\n').filter(Boolean), isi = String(p.isi || ''), pendek = isi.length > 420 ? isi.slice(0, 420).replace(/\s+\S*$/, '') + '…' : isi;
    const id = [['Berdiri', s.tahun_berdiri], ['Akreditasi', [s.akreditasi, s.sk_akreditasi].filter(Boolean).join(', ')], ['NPSN', s.npsn], ['Penyelenggara', s.nama_yayasan], ['Lokasi', s.kota], ['Siswa', s.stat_siswa], ['Guru', s.stat_guru], ['Prestasi tercatat', s.stat_prestasi]].filter(x => x[1]);
    $('#profilIsi').innerHTML = '<div class="profil' + (p.gambar_id ? '' : ' tanpa-foto') + '">' + (p.gambar_id ? bingkai('profil-ft', p.gambar_id, 'Gedung sekolah', 1000, .75, null) : '') +
      '<div>' + kepala(p.judul || 'Tentang ' + s.nama_sekolah, [p]) + '<div class="teks" id="profilTeks">' + NC.paragraf(pendek) + '</div>' +
      (isi.length > 420 ? '<button type="button" class="btn btn-outline" id="btnLebih" aria-expanded="false">Baca selengkapnya</button>' : '') +
      (id.length ? '<dl class="info identitas">' + id.map(x => '<div><dt>' + x[0] + '</dt><dd>' + esc(x[1]) + '</dd></div>').join('') + '</dl>' : '') + '</div></div>' +
      (p.visi || misi.length ? '<div class="visi-misi">' + (p.visi ? '<div><h3>Visi</h3><p class="visi">' + esc(p.visi) + '</p></div>' : '') + (misi.length ? '<div><h3>Misi</h3><ol>' + misi.map(m => '<li>' + esc(m) + '</li>').join('') + '</ol></div>' : '') + '</div>' : '');
    const b = $('#btnLebih');
    if (b) b.onclick = () => { const buka = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', String(buka)); $('#profilTeks').innerHTML = NC.paragraf(buka ? isi : pendek); b.textContent = buka ? 'Ringkas lagi' : 'Baca selengkapnya'; };
  }

  // ---------- sambutan kepala sekolah: satu orang, atau satu untuk tiap jenjang ----------
  const jenjangAda = () => (D.jenjang || []).map(j => String(j.singkatan || '').trim()).filter(Boolean);
  const namaPolos = n => String(n || '').toLowerCase().replace(/[^a-z]/g, '');
  /** "Kepala Sekolah" menjadi "kepala sekolah", tetapi "Kepala SD" tetap "kepala SD". */
  const jabatanKecil = t => String(t || '').replace(/\b[A-Z][a-z]+/g, x => x.toLowerCase());
  /** Dari Setelan (satu kepala sekolah) digabung dengan pimpinan di Guru & Staf yang menulis sambutan. Nama yang sama tidak ditulis dua kali. */
  function daftarSambutan() {
    const s = D.settings, L = [];
    if (s.kepsek_sambutan && s.kepsek_nama) {
      const g = (D.guru || []).find(x => namaPolos(x.nama) === namaPolos(s.kepsek_nama)) || {}, jab = s.kepsek_jabatan || 'Kepala Sekolah';
      L.push({ id: g.id || 'utama', nama: s.kepsek_nama, jabatan: jab, foto: s.kepsek_foto_id, isi: s.kepsek_sambutan, contoh: !!s.sambutan_contoh, jenjang: NC.jenjangOrang({ jenjang: g.jenjang, jabatan: jab }, jenjangAda()), bagian: 'Kepala sekolah' });
    }
    (D.guru || []).forEach(g => {
      if (!String(g.sambutan || '').trim() || !NC.PIMPINAN.includes(NC.bagianOrang(g)) || L.some(x => namaPolos(x.nama) === namaPolos(g.nama))) return;
      L.push({ id: g.id, nama: g.nama, jabatan: g.jabatan || NC.bagianOrang(g), foto: g.gambar_id, isi: g.sambutan, contoh: !!g.contoh, jenjang: NC.jenjangOrang(g, jenjangAda()), bagian: NC.bagianOrang(g) });
    });
    return L;
  }
  /** Tiga orang berjabatan "Kepala Sekolah" harus tetap bisa dibedakan jenjangnya. */
  const jabJenjang = g => g.jenjang && !new RegExp('(^|\\W)' + g.jenjang + '(\\W|$)').test(g.jabatan || '') ? g.jabatan + ' ' + g.jenjang : g.jabatan;
  let sbtId = '', sbtPenuh = false;
  function isiSambutan(x, banyak) {
    const par = String(x.isi).split(/\n\s*\n/).map(t => t.trim()).filter(Boolean), tampilPar = sbtPenuh ? par : par.slice(0, banyak ? 3 : 2);
    return (x.foto ? bingkai('sbt-ft', x.foto, x.nama, 700, 1.25, null) : avatar({ nama: x.nama, contoh: x.contoh }, 'av-xl')) +
      '<div>' + (banyak ? '' : kepala('Sambutan ' + jabatanKecil(x.jabatan), [x])) + '<div class="teks" id="sbtPar">' + tampilPar.map(t => '<p>' + esc(t) + '</p>').join('') + '</div>' +
      (par.length > (banyak ? 3 : 2) ? '<button type="button" class="btn btn-outline" id="sbtLebih" aria-expanded="' + sbtPenuh + '">' + (sbtPenuh ? 'Ringkas lagi' : 'Baca sambutan lengkap') + '</button>' : '') +
      '<p class="ttd"><b>' + esc(x.nama) + '</b>' + esc(x.jabatan) + '</p></div>';
  }
  function sambutan() {
    const L = daftarSambutan();
    if (!tampilSeksi('sambutan', L.length > 0)) return;
    const x = L.find(y => y.id === sbtId) || L[0], semuaKepala = L.every(y => y.bagian === 'Kepala sekolah');
    sbtId = x.id;
    if (L.length === 1) { $('#sbtIsi').innerHTML = '<div class="sambutan">' + isiSambutan(x, false) + '</div>'; return; }
    $('#sbtIsi').innerHTML = kepala(semuaKepala ? 'Sambutan kepala sekolah' : 'Sambutan pimpinan sekolah', L) +
      '<div class="sbt-pilih" role="tablist" aria-label="Pilih sambutan">' + L.map(y => '<button type="button" role="tab" id="sbt-' + esc(y.id) + '" data-sbt="' + esc(y.id) + '" class="' + srg(y.jenjang) + '" aria-controls="sbtPanel" aria-selected="' + (y === x) + '"' + (y === x ? '' : ' tabindex="-1"') + '>' + esc(jabJenjang(y)) + '</button>').join('') + '</div>' +
      '<div class="sambutan banyak" id="sbtPanel" role="tabpanel" aria-labelledby="sbt-' + esc(x.id) + '">' + isiSambutan(x, true) + '</div>';
  }
  function pilihSambutan(id, fokus) { sbtId = id; sbtPenuh = false; sambutan(); if (fokus) { const b = $('#sbtIsi [aria-selected="true"]'); if (b) b.focus(); } }
  $('#sbtIsi').addEventListener('click', e => {
    const t = e.target.closest('[data-sbt]'); if (t) { pilihSambutan(t.dataset.sbt, true); return; }
    if (e.target.closest('#sbtLebih')) { sbtPenuh = !sbtPenuh; sambutan(); $('#sbtLebih').focus(); }
  });
  $('#sbtIsi').addEventListener('keydown', e => {
    const n = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!n || !e.target.closest('[role=tab]')) return;
    e.preventDefault(); const L = daftarSambutan(), i = L.findIndex(x => x.id === sbtId); pilihSambutan(L[(i + n + L.length) % L.length].id, true);
  });

  // ---------- struktur organisasi ----------
  /** Orang di Guru & Staf, ditambah kepala sekolah dari Setelan bila belum ada di sana. */
  function daftarOrang() {
    const s = D.settings, L = (D.guru || []).map(g => Object.assign({}, g, { bagian: NC.bagianOrang(g), jenjang: NC.jenjangOrang(g, jenjangAda()) }));
    if (s.kepsek_nama && !L.some(g => namaPolos(g.nama) === namaPolos(s.kepsek_nama))) L.unshift({ id: 'utama', nama: s.kepsek_nama, jabatan: s.kepsek_jabatan || 'Kepala Sekolah', gambar_id: s.kepsek_foto_id, bagian: 'Kepala sekolah', jenjang: NC.jenjangOrang({ jabatan: s.kepsek_jabatan }, jenjangAda()), contoh: !!s.sambutan_contoh });
    return L;
  }
  const pengurus = () => daftarOrang().filter(g => g.bagian !== 'Guru');
  const guruSaja = () => { const L = daftarOrang(), G = L.filter(g => g.bagian === 'Guru'); return G.length ? G : L.filter(g => g.id !== 'utama'); };
  const KET_BAGIAN = {
    'Yayasan': 'Badan yang menyelenggarakan sekolah.', 'Kepala sekolah': 'Memimpin sekolah dan para guru.', 'Wakil kepala sekolah': 'Membantu kepala sekolah menurut bidangnya.',
    'Tata usaha': 'Mengurus surat, data siswa, dan pembayaran.', 'Layanan siswa': 'Mendampingi siswa di luar pelajaran.', 'Komite sekolah': 'Perwakilan orang tua dan masyarakat.'
  };
  const idBagian = b => 'str-' + b.toLowerCase().replace(/[^a-z]+/g, '-');
  function kartuOrang(g, L, adaSbt) {
    return '<li class="org ' + srg(g.jenjang) + (g.jenjang ? ' berjenjang' : '') + '">' + (g.gambar_id ? bingkai('org-ft', g.gambar_id, g.nama, 400, 1, { contoh: true }) : avatar(g, 'org-ft')) +
      '<div><h3>' + esc(g.nama) + '</h3><p class="org-jab">' + esc((g.bagian === 'Kepala sekolah' ? jabJenjang(g) : g.jabatan) || g.bagian) + '</p>' + (g.tugas ? '<p>' + esc(g.tugas) + '</p>' : '') + (!g.contoh && NC.fotoContoh(g.gambar_id) ? '<p>Foto ilustrasi</p>' : '') + tanda(g, L) +
      (adaSbt.has(g.id) ? '<a class="org-sbt" href="' + U('sambutan') + '" data-buka-sbt="' + esc(g.id) + '">Baca sambutan</a>' : '') + '</div></li>';
  }
  function halStruktur() {
    const L = daftarOrang(), ada = NC.BAGIAN.filter(b => L.some(g => g.bagian === b)), adaSbt = new Set(daftarSambutan().map(x => x.id)), dari = b => L.filter(g => g.bagian === b);
    // Bagan ringkas dari atas ke bawah. Tiap baris satu tingkat; komite di luar garis karena bukan atasan atau bawahan.
    const kotak = (b, teks, cls) => '<button type="button" class="' + (cls || '') + '" data-ke="' + idBagian(b) + '">' + esc(teks || b) + '</button>';
    const kepsek = dari('Kepala sekolah'), perJenjang = kepsek.length > 1 && kepsek.every(g => g.jenjang);
    const bkep = perJenjang ? kepsek.map(g => kotak('Kepala sekolah', jabJenjang(g), 'jj ' + srg(g.jenjang))) : kepsek.length ? [kotak('Kepala sekolah')] : [];
    const baris = [ada.includes('Yayasan') ? [kotak('Yayasan', D.settings.nama_yayasan || 'Yayasan')] : [], bkep, ['Wakil kepala sekolah', 'Tata usaha', 'Layanan siswa'].filter(b => ada.includes(b)).map(b => kotak(b)), ada.includes('Guru') ? [kotak('Guru')] : []].filter(x => x.length);
    const G = dari('Guru'), jj = jenjangAda().filter(j => G.some(g => g.jenjang === j)), grup = jj.map(j => [j, G.filter(g => g.jenjang === j)]).concat([[jj.length ? 'Semua jenjang' : 'Guru', G.filter(g => !jj.includes(g.jenjang))]]).filter(x => x[1].length);
    return (baris.length > 1 ? '<section class="str"><div class="str-h"><h2>Bagan</h2><p>Pilih satu kotak untuk melihat orangnya.</p></div><nav class="bagan" aria-label="Bagan organisasi"><ol>' + baris.map(x => '<li' + (x.length > 1 ? ' class="banyak"' : '') + '>' + x.join('') + '</li>').join('') + '</ol>' + (ada.includes('Komite sekolah') ? '<div class="luar">' + kotak('Komite sekolah') + '<p>Mitra sekolah, bukan atasan.</p></div>' : '') + '</nav></section>' : '') +
      ada.filter(b => b !== 'Guru').map(b => { const O = dari(b); return '<section class="str" id="' + idBagian(b) + '"><div class="str-h"><h2>' + esc(b) + '</h2><p>' + (b === 'Kepala sekolah' && perJenjang ? 'Masing-masing memimpin satu jenjang.' : KET_BAGIAN[b]) + '</p></div><ul class="orgs' + (b === 'Kepala sekolah' && O.length > 1 ? ' besar' : '') + '">' + O.map(g => kartuOrang(g, L, adaSbt)).join('') + '</ul></section>'; }).join('') +
      (G.length ? '<section class="str" id="' + idBagian('Guru') + '"><div class="str-h"><h2>Guru</h2><p>Mengajar dan menjadi wali kelas.</p></div><div><dl class="str-guru">' + grup.map(x => '<div><dt>' + esc(x[0]) + '</dt><dd>' + x[1].map(g => esc(g.nama)).join('<br>') + '</dd></div>').join('') + '</dl>' + keHalaman('guru', 'Lihat foto dan mata pelajaran') + '</div></section>' : '') +
      (waNo() || !SEMBUNYI.has('kontak') ? '<div class="str-tanya"><p>Belum tahu harus menemui siapa?</p>' + tombolTanya('Tanya lewat WhatsApp', 'Halo, saya ingin bertanya tentang … Harus menghubungi bagian apa?') + '</div>' : '');
  }

  // ---------- program unggulan: nama program dan buktinya ----------
  function keunggulan() {
    const k = (D.settings.keunggulan || []).filter(x => x.judul);
    if (!tampilSeksi('unggulan', k.length > 0)) return;
    $('#ungIsi').innerHTML = kepala('Program unggulan', k) + '<dl class="ung">' + k.map(x => '<div><dt>' + esc(x.judul) + '</dt><dd>' + esc(x.teks) + '</dd></div>').join('') + '</dl>';
  }

  // ---------- prestasi: yang teratas besar, sisanya daftar ----------
  const rentangTahun = L => { const t = L.map(p => +p.tahun).filter(Boolean), a = Math.min(...t), z = Math.max(...t); return t.length ? (a === z ? ' ' + z : ' ' + a + ' sampai ' + z) : ''; };
  const itemPrestasi = (p, L) => '<li><span class="thn">' + esc(p.tahun) + '</span><div><h3>' + esc(p.judul) + '</h3><p>Tingkat ' + esc(String(p.tingkat || '').toLowerCase()) + (p.deskripsi ? '. ' + esc(p.deskripsi) : '') + '</p>' + tanda(p, L) + '</div></li>';
  /** Dipakai di halaman daftar, supaya foto setiap prestasi yang diunggah sekolah benar-benar tampil. */
  const kartuPrestasi = (p, L) => '<figure class="fas">' + bingkai('', p.gambar_id, p.judul, 700, .66, p, 'trophy') + '<figcaption><h3>' + esc(p.judul) + '</h3>' + tanda(p, L) + '<p>' + [p.tahun, p.tingkat ? 'Tingkat ' + String(p.tingkat).toLowerCase() : ''].filter(Boolean).map(esc).join(', ') + (p.deskripsi ? '. ' + esc(p.deskripsi) : '') + '</p></figcaption></figure>';
  function prestasi() {
    const L = D.prestasi;
    if (!tampilSeksi('prestasi', L.length > 0)) return;
    const u = L[0], sisa = L.slice(1, 4);
    $('#prsIsi').innerHTML = kepala('Prestasi siswa' + rentangTahun(L), L, { aksi: L.length > 4 ? keHalaman('prestasi', 'Lihat ' + L.length + ' prestasi') : '' }) +
      '<div class="prs' + (u.gambar_id ? '' : ' tanpa-foto') + '">' + (u.gambar_id ? '<article class="prs-utama">' + bingkai('', u.gambar_id, u.judul, 1000, .66, u) + '<h3>' + esc(u.judul) + '</h3><p>' + [u.tahun, u.tingkat ? 'Tingkat ' + String(u.tingkat).toLowerCase() : ''].filter(Boolean).map(esc).join(', ') + (u.deskripsi ? '. ' + esc(u.deskripsi) : '') + '</p></article>' : '') +
      (sisa.length || !u.gambar_id ? '<ul class="prs-list">' + (u.gambar_id ? sisa : L.slice(0, 4)).map(p => itemPrestasi(p, L)).join('') + '</ul>' : '') + '</div>';
  }

  // ---------- fasilitas: satu besar, empat kecil ----------
  const kartuFas = (f, L, cls, w) => '<figure class="fas ' + (cls || '') + '">' + bingkai('', f.gambar_id, f.nama, w || 700, .66, f, ikonAda(f.ikon) ? f.ikon : 'building-2') + '<figcaption><h3>' + esc(f.nama) + '</h3>' + tanda(f, L) + (f.deskripsi ? '<p>' + esc(f.deskripsi) + '</p>' : '') + '</figcaption></figure>';
  function fasilitas() {
    const L = D.fasilitas;
    if (!tampilSeksi('fasilitas', L.length > 0)) return;
    $('#fasIsi').innerHTML = kepala('Fasilitas di sekolah', L, { aksi: L.length > 5 ? keHalaman('fasilitas', 'Lihat ' + L.length + ' fasilitas') : '' }) +
      '<div class="fas-susun">' + L.slice(0, 5).map((f, i) => kartuFas(f, L, i === 0 ? 'utama' : '', i === 0 ? 1200 : 600)).join('') + '</div>';
  }

  // ---------- galeri kegiatan ----------
  const kartuKgt = (k, L) => '<button type="button" class="gal" data-id="' + esc(k.id) + '">' + bingkai('', k.gambar_id, '', 700, .75, k, 'camera') + '<span class="gal-cap"><b>' + esc(k.nama) + '</b><small>' + NC.tgl(k.tanggal, TGL) + '</small>' + tanda(k, L) + '</span></button>';
  function kegiatan() {
    const L = D.kegiatan;
    if (!tampilSeksi('kegiatan', L.length > 0)) return;
    $('#kgtIsi').innerHTML = kepala('Kegiatan di sekolah', L, { aksi: L.length > 4 ? keHalaman('kegiatan', 'Lihat ' + L.length + ' kegiatan') : '' }) + '<div class="galeri">' + L.slice(0, 4).map(k => kartuKgt(k, L)).join('') + '</div>';
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('.gal[data-id]'); if (!b || !D) return;
    const k = D.kegiatan.find(x => x.id === b.dataset.id); if (!k) return;
    NC.dialog({ judul: k.nama, cls: 'lebar lightbox', isi: (NC.img(k.gambar_id, k.nama, 1600, '', .66) || '') + (NC.fotoContoh(k.gambar_id) ? '<p class="help">Foto ilustrasi</p>' : '') + '<p class="muted">' + NC.tgl(k.tanggal, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) + '</p>' + (k.deskripsi ? '<p class="mb0">' + esc(k.deskripsi) + '</p>' : ''), onClose: () => b.focus() });
  });

  // ---------- ekstrakurikuler: daftar nama per kategori ----------
  function ekskul() {
    const L = D.ekskul || [];
    if (!tampilSeksi('ekskul', L.length > 0)) return;
    const kat = [...new Set(L.map(e => e.kategori || 'Lainnya'))];
    $('#eksIsi').innerHTML = kepala(L.length + ' pilihan ekstrakurikuler', L, { aksi: keHalaman('ekskul', 'Lihat keterangan ekskul') }) +
      '<dl class="eks-ringkas">' + kat.map(k => '<div><dt>' + esc(k) + '</dt><dd>' + L.filter(e => (e.kategori || 'Lainnya') === k).map(e => esc(e.nama)).join(', ') + '</dd></div>').join('') + '</dl>';
  }

  // ---------- guru ----------
  const kartuGuru = (g, L) => '<li class="gru">' + (g.gambar_id ? bingkai('gru-ft', g.gambar_id, g.nama, 400, 1, { contoh: true }) : avatar(g, 'gru-ft')) + '<div><h3>' + esc(g.nama) + '</h3>' + [g.jabatan, g.mapel, g.pendidikan, !g.contoh && NC.fotoContoh(g.gambar_id) ? 'Foto ilustrasi' : ''].filter(Boolean).map(x => '<p>' + esc(x) + '</p>').join('') + tanda(g, L) + '</div></li>';
  function guru() {
    const L = guruSaja(), str = tampilSeksi('struktur', pengurus().length > 1 || (pengurus().length === 1 && daftarOrang().length > 1));
    if (!tampilSeksi('guru', L.length > 0)) return;
    $('#guruIsi').innerHTML = kepala('Guru dan tenaga pendidik', L, { aksi: (L.length > 4 ? keHalaman('guru', 'Lihat ' + L.length + ' guru') : '') + (str ? keHalaman('struktur', 'Struktur organisasi') : '') }) + '<ul class="grid-guru">' + L.slice(0, 4).map(g => kartuGuru(g, L)).join('') + '</ul>';
  }

  // ---------- video profil (gambar dulu, pemutar dimuat saat diklik) ----------
  function video() {
    const s = D.settings, id = idYoutube(s.video_profil);
    if (!tampilSeksi('video', !!id)) return;
    $('#vidIsi').innerHTML = '<div class="video"><div>' + kepala('Video profil sekolah') + (s.kunjungan_info ? '<p class="teks">' + esc(s.kunjungan_info) + '</p>' : '') + (waNo() ? tombolTanya('Jadwalkan kunjungan', pesanKunjungan(), 'btn-outline') : '') + '</div>' +
      '<div class="vid-box" id="vidBox"><button type="button" class="vid-play" id="vidPlay" aria-label="Putar video profil sekolah"><img src="https://i.ytimg.com/vi/' + id + '/hqdefault.jpg" alt="" width="480" height="360" loading="lazy" decoding="async"><span class="vid-ikon">' + ic('play') + '</span></button></div></div>';
    $('#vidPlay').onclick = () => { $('#vidBox').innerHTML = '<iframe width="960" height="540" src="https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0" title="Video profil ' + esc(s.nama_sekolah) + '" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>'; $('#vidBox iframe').focus(); };
  }

  // ---------- testimoni: kutipan asli dari sekolah; contoh hanya ada di mode demo dan selalu berlabel ----------
  const kartuTesti = t => '<figure><blockquote>' + esc(t.isi) + '</blockquote><figcaption>' + (t.gambar_id ? '<span class="av">' + NC.img(t.gambar_id, '', 160, '', 1) + '</span>' : '') + '<div><b>' + esc(t.nama) + '</b><small>' + esc(t.peran) + '</small></div></figcaption></figure>';
  function testimoni() {
    const L = D.testimoni || [];
    if (!tampilSeksi('testimoni', L.length > 0)) return;
    $('#tstIsi').innerHTML = kepala('Kata orang tua dan alumni', L, { aksi: L.length > 3 ? keHalaman('testimoni', 'Lihat ' + L.length + ' testimoni') : '' }) + '<div class="tst">' + L.slice(0, 3).map(kartuTesti).join('') + '</div>';
  }

  // ---------- PPDB ----------
  function ppdbInfo() {
    const p = D.ppdb || {}, per = p.periode;
    tampilSeksi('ppdb', true);
    $('#navDaftar').innerHTML = p.buka ? 'Daftar <span class="hide-xs">PPDB</span>' : 'Cek <span class="hide-xs">status</span>';
    $('#navDaftar').setAttribute('href', U(p.buka ? 'daftar' : 'cek'));
    if (!p.buka) {
      const n = p.berikutnya;
      $('#ppdbIsi').innerHTML = '<div class="ppdb"><div><h2>Pendaftaran sedang ditutup</h2><p>' + (n ? esc(n.nama) + ' dibuka ' + NC.tgl(n.tanggal_buka, TGL) + '.' : 'Jadwal pembukaan berikutnya akan diumumkan di halaman ini.') + '</p></div><div class="ppdb-aksi"><a class="btn btn-gold" href="' + U('cek') + '">Cek status pendaftaran</a>' + tombolTanya('Tanya panitia', 'Halo panitia PPDB, saya ingin bertanya: ', 'btn-garis') + '</div></div>';
      return;
    }
    const tutup = new Date(per.tanggal_tutup.length <= 16 ? per.tanggal_tutup + ':00+07:00' : per.tanggal_tutup).getTime(), hari = Math.max(0, Math.ceil((tutup - Date.now()) / 864e5));
    const persen = per.kuota ? Math.min(100, Math.round(per.terisi / per.kuota * 100)) : 0;
    $('#ppdbIsi').innerHTML = '<div class="ppdb"><div><h2>Pendaftaran ' + esc(per.tahun_ajaran) + ' dibuka</h2><p>Formulir diisi daring, bisa dari HP. Token untuk mengecek status dikirim ke email atau WhatsApp Anda.</p>' +
      '<dl class="info ppdb-info"><div><dt>Gelombang</dt><dd>' + esc(per.nama) + '</dd></div><div><dt>Ditutup</dt><dd>' + NC.tgl(per.tanggal_tutup, TGL) + ' (' + (hari > 0 ? hari + ' hari lagi' : 'hari ini') + ')</dd></div>' +
      (per.kuota && !per.contoh ? '<div><dt>Kuota terisi</dt><dd>' + NC.angka(per.terisi) + ' dari ' + NC.angka(per.kuota) + '<span class="bar" role="progressbar" aria-label="Kuota terisi" aria-valuenow="' + persen + '" aria-valuemin="0" aria-valuemax="100"><i style="width:' + persen + '%"></i></span></dd></div>' : '') + '</dl>' + (per.contoh ? '<span class="contoh">Jadwal contoh</span>' : '') +
      '</div><div class="ppdb-aksi"><a class="btn btn-gold" href="' + U('daftar') + '">Isi formulir pendaftaran</a><a class="btn btn-garis" href="' + U('cek') + '">Cek status</a></div></div>';
  }

  // ---------- biaya: tabel per jenjang, rincian di jendela ----------
  function biaya() {
    const kat = [...new Set(D.biaya.map(b => b.kategori))];
    if (!tampilSeksi('biaya', kat.length > 0)) return;
    const cari = (rows, re) => rows.find(r => re.test(r.komponen)), rp = r => r ? NC.rp(r.nominal) : '-';
    $('#byIsi').innerHTML = kepala('Biaya pendidikan per jenjang', D.biaya) + '<table class="by"><caption class="sr-only">Biaya pendidikan per jenjang</caption><thead><tr><th scope="col">Jenjang</th><th scope="col">SPP per bulan</th><th scope="col">Uang pangkal</th><th scope="col">Total biaya awal</th><th scope="col"><span class="sr-only">Rincian</span></th></tr></thead><tbody>' + kat.map(k => {
      const rows = D.biaya.filter(b => b.kategori === k), total = rows.reduce((a, b) => a + (+b.nominal || 0), 0);
      return '<tr><th scope="row"><span class="by-jj ' + srg(k) + '">' + esc(k) + '</span></th><td data-l="SPP per bulan">' + rp(cari(rows, /spp|bulanan/i)) + '</td><td data-l="Uang pangkal">' + rp(cari(rows, /pangkal|gedung|masuk/i)) + '</td><td data-l="Total biaya awal"><b>' + NC.rp(total) + '</b></td><td><button type="button" class="btn btn-outline" data-biaya="' + esc(k) + '">Rincian ' + esc(k) + '</button></td></tr>';
    }).join('') + '</tbody></table><p class="catatan">Total biaya awal menjumlahkan semua komponen di rincian, termasuk SPP satu bulan.</p>';
  }
  function bukaBiaya(k) {
    const rows = D.biaya.filter(b => b.kategori === k); if (!rows.length) return;
    const total = rows.reduce((a, b) => a + (+b.nominal || 0), 0);
    NC.dialog({ judul: 'Rincian biaya ' + k, cls: 'lebar', isi: (semuaContoh(rows) ? '<p><span class="contoh">Angka contoh</span></p>' : '') + '<table class="by-rinci"><tbody>' +
      rows.map(r => '<tr><th scope="row">' + esc(r.komponen) + (r.keterangan ? '<small>' + esc(r.keterangan) + '</small>' : '') + '</th><td>' + NC.rp(r.nominal) + '</td></tr>').join('') +
      '</tbody><tfoot><tr><th scope="row">Total biaya awal</th><td>' + NC.rp(total) + '</td></tr></tfoot></table>',
      kaki: '<button class="btn btn-ghost" data-tutup>Tutup</button>' + ((D.ppdb || {}).buka ? '<a class="btn btn-gold" href="' + U('daftar?jenjang=') + encodeURIComponent(k) + '" data-tutup>Daftar ' + esc(k) + '</a>' : '') });
  }
  $('#byIsi').onclick = e => { const b = e.target.closest('[data-biaya]'); if (b) bukaBiaya(b.dataset.biaya); };

  // ---------- berita & agenda ----------
  const kartuBerita = (b, L, utama) => '<a class="brt' + (utama ? ' utama' : '') + '" href="' + U('berita/') + encodeURIComponent(b.slug) + '">' + bingkai('', b.gambar_id, '', utama ? 1100 : 500, .6, b, 'newspaper') + '<div><p class="meta">' + [b.kategori, NC.tgl(b.tanggal, TGL)].filter(Boolean).map(esc).join(', ') + '</p><h3>' + esc(b.judul) + '</h3>' + tanda(b, L) + '<p>' + esc(b.ringkasan) + '</p></div></a>';
  const itemAgenda = (a, L) => { const d = new Date(String(a.tanggal).slice(0, 10) + 'T00:00:00'); return '<li><time datetime="' + esc(a.tanggal) + '"><b>' + d.getDate() + '</b>' + BULAN[d.getMonth()] + '</time><div><h3>' + esc(a.judul) + '</h3><p>' + [a.waktu, a.lokasi].filter(Boolean).map(esc).join(', ') + '</p>' + tanda(a, L) + '</div></li>'; };
  function berita() {
    const L = D.berita, t = hariIni(), A = (D.agenda || []).filter(a => String(a.tanggal) >= t);
    const adaB = tampilSeksi('berita', L.length > 0), adaA = tampilSeksi('agenda', A.length > 0);
    $('#kabar').hidden = !adaB && !adaA; $('#kabar .kabar').classList.toggle('dua', adaB && adaA);
    if (adaB) $('#berita').innerHTML = kepala('Berita terbaru', L, { aksi: L.length > 3 ? keHalaman('berita', 'Lihat ' + L.length + ' berita') : '' }) + '<div class="brt-susun">' + L.slice(0, 3).map((b, i) => kartuBerita(b, L, i === 0)).join('') + '</div>';
    if (adaA) $('#agenda').innerHTML = kepala('Agenda', A) + '<ul class="agd">' + A.slice(0, 4).map(a => itemAgenda(a, A)).join('') + '</ul>' + (D.settings.kunjungan_info ? '<p class="catatan">' + esc(D.settings.kunjungan_info) + '</p>' : '');
  }

  // ---------- tanya jawab ----------
  function faq() {
    const L = D.faq || [];
    if (!tampilSeksi('faq', L.length > 0)) return;
    const tanya = tombolTanya('Tanya lewat WhatsApp', 'Halo panitia PPDB, saya ingin bertanya: ');
    $('#faqIsi').innerHTML = '<div class="faq"><div>' + kepala('Pertanyaan seputar pendaftaran') + (tanya ? '<p class="teks">Belum terjawab? Tanyakan langsung ke panitia.</p>' + tanya : '') + '</div>' +
      '<div class="faq-list">' + L.map(f => '<details><summary><span>' + esc(f.pertanyaan) + '</span>' + ic('chevron-down') + '</summary><div class="teks">' + NC.paragraf(f.jawaban) + '</div></details>').join('') + '</div></div>';
  }

  // ---------- mitra: hanya mitra asli; contoh hanya ada di mode demo dan selalu berlabel ----------
  function mitra() {
    const L = D.mitra || [];
    if (!tampilSeksi('mitra', L.length > 0)) return;
    $('#mitraIsi').innerHTML = kepala('Bekerja sama dengan', L) + '<ul class="mitra">' + L.map(m => {
      const isi = m.gambar_id ? NC.img(m.gambar_id, m.nama, 320, '', .4) : esc(m.nama);
      return '<li>' + (/^https?:\/\//i.test(m.tautan || '') ? '<a href="' + esc(m.tautan) + '" target="_blank" rel="noopener">' + isi + '</a>' : isi) + '</li>';
    }).join('') + '</ul>';
  }

  // ---------- kontak & peta ----------
  function kontak() {
    const k = D.kontak || {}, wa = waNo(), sos = tautanMedsos();
    const koord = (v, maks) => { const t = String(v == null ? '' : v).trim().replace(',', '.'); return /^-?\d{1,3}(\.\d+)?$/.test(t) && Math.abs(+t) <= maks ? t : ''; };
    const lat = koord(k.lat, 90), lng = koord(k.lng, 180), q = lat && lng ? lat + ',' + lng : (k.alamat || '');
    const fab = $('#fabWa'); fab.hidden = !wa; if (wa) fab.href = NC.waLink(wa);
    if (!tampilSeksi('kontak', !!(k.alamat || k.telepon || k.email || wa || sos))) return;
    const item = (l, isi) => isi ? '<div><dt>' + l + '</dt><dd>' + isi + '</dd></div>' : '';
    $('#ktkIsi').innerHTML = kepala('Alamat dan kontak', k.contoh ? [k] : []) + '<div class="ktk' + (q ? '' : ' tanpa-foto') + '"><div><dl class="info">' + item('Alamat', esc(k.alamat)) + item('Telepon', k.telepon && '<a href="' + esc(tel(k.telepon)) + '">' + esc(k.telepon) + '</a>') + item('Email', k.email && '<a href="mailto:' + esc(k.email) + '">' + esc(k.email) + '</a>') + item('Jam layanan', esc(k.jam_layanan)) + item('Media sosial', sos && '<span class="sos">' + sos + '</span>') + '</dl>' +
      '<div class="ktk-aksi">' + (wa ? tombolTanya('Kirim pesan WhatsApp', 'Halo, saya ingin bertanya tentang ' + (D.settings.nama_sekolah || 'sekolah')) : '') + (q ? '<a class="btn btn-outline" href="https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q) + '" target="_blank" rel="noopener">Buka petunjuk arah</a>' : '') + '</div></div>' +
      (q ? '<iframe class="peta" width="640" height="400" title="Peta lokasi sekolah" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=' + encodeURIComponent(q) + '&z=16&hl=id&output=embed"></iframe>' : '') + '</div>';
  }

  function footer() {
    const s = D.settings, k = D.kontak || {};
    const tautan = arr => arr.filter(x => !SEMBUNYI.has(x[0])).map(x => '<li><a href="' + U('') + x[0] + '">' + x[1] + '</a></li>').join('');
    const resmi = [s.npsn ? 'NPSN ' + s.npsn : '', s.akreditasi ? 'Akreditasi ' + s.akreditasi : '', s.nama_yayasan].filter(Boolean).map(esc).join('<br>');
    const ktk = [k.alamat && esc(k.alamat), k.telepon && '<a href="' + esc(tel(k.telepon)) + '">' + esc(k.telepon) + '</a>', k.email && '<a href="mailto:' + esc(k.email) + '">' + esc(k.email) + '</a>'].filter(Boolean).map(x => '<li>' + x + '</li>').join('') + medsos().map(x => '<li><a href="' + esc(x[1]) + '" target="_blank" rel="noopener">' + NAMA_MEDSOS[x[0]] + '</a></li>').join('');
    $('#footer').innerHTML = '<div class="wrap"><div class="foot"><div class="foot-id"><b>' + esc(s.nama_sekolah) + '</b>' + (s.tagline ? '<p>' + esc(s.tagline) + '</p>' : '') + (resmi ? '<p>' + resmi + '</p>' : '') + '<button type="button" class="btn btn-garis" id="btnPasang" hidden>Pasang di layar utama</button></div>' +
      '<div><h2>Sekolah</h2><ul>' + tautan([['profil', 'Tentang sekolah'], ['jenjang', 'Jenjang'], ['guru', 'Guru'], ['fasilitas', 'Fasilitas'], ['ekskul', 'Ekstrakurikuler'], ['prestasi', 'Prestasi'], ['berita', 'Berita']]) + '</ul></div>' +
      '<div><h2>Pendaftaran</h2><ul>' + tautan([['daftar', 'Isi formulir'], ['cek', 'Cek status'], ['biaya', 'Biaya'], ['faq', 'Tanya jawab'], ['privasi', 'Kebijakan privasi']]) + '</ul></div>' +
      (ktk ? '<div><h2>Kontak</h2><ul>' + ktk + '</ul></div>' : '') + '</div>' +
      '<div class="foot-bawah"><span>© ' + new Date().getFullYear() + ' ' + esc(s.nama_sekolah) + (NC.demo ? '. Mode demo, semua isi adalah contoh.' : '') + '</span><a href="' + (NC.alamatBiasa ? '/' : './') + 'admin.html">Masuk pengelola</a></div></div>';
    const bp = $('#btnPasang'); bp.hidden = !NC.promptPasang; bp.onclick = NC.pasangAplikasi;
  }
  document.addEventListener('nc-bisa-pasang', () => { const b = $('#btnPasang'); if (b) b.hidden = !NC.promptPasang; });

  // ---------- isi contoh di situs asli (saklar di dashboard) ----------
  const ya = v => String(v).toUpperCase() === 'TRUE';
  const geserHari = n => { const t = new Date(Date.now() + (+n || 0) * 864e5); return t.getFullYear() + '-' + pad2(t.getMonth() + 1) + '-' + pad2(t.getDate()); };
  /**
   * Bagian yang belum diisi sekolah dilengkapi isi contoh, dan semuanya berlabel "Contoh".
   * Begitu bagian itu punya satu isi asli, contohnya hilang. Yang tidak pernah dicontohkan di situs asli:
   * testimoni, mitra, kontak, akreditasi, NPSN, dan jumlah siswa.
   */
  function gabungContoh(d) {
    const S = window.NC_BARIS_CONTOH(), I = window.NC_ISI_DEMO.settings, o = Object.assign({}, d, { settings: Object.assign({}, d.settings) }), asli = k => (d[k] || []).filter(r => !r.contoh);
    const ambil = n => (S[n] || []).filter(r => ya(r.aktif === undefined ? 'TRUE' : r.aktif)).map(r => { const x = Object.assign({}, r, { contoh: true }); delete x.is_dummy; delete x.aktif; if (/^seed:/.test(x.gambar_id || '')) x.gambar_id = ''; return x; }).sort((a, b) => (+a.urutan || 999) - (+b.urutan || 999));
    const bertanggal = L => L.map(r => Object.assign(r, { tanggal: geserHari(r.tanggal) }));
    const isi = { guru: () => ambil('Guru'), prestasi: () => ambil('Prestasi'), biaya: () => ambil('Biaya'), kegiatan: () => bertanggal(ambil('Kegiatan')), agenda: () => bertanggal(ambil('Agenda')).sort((a, b) => a.tanggal.localeCompare(b.tanggal)), berita: () => bertanggal(ambil('Berita').filter(b => b.status === 'terbit')).sort((a, b) => b.tanggal.localeCompare(a.tanggal)) };
    Object.keys(isi).forEach(k => { const A = asli(k); o[k] = A.length ? A : isi[k](); });
    const s = o.settings;
    if (!(s.kepsek_nama && s.kepsek_sambutan) && !asli('guru').length) { ['kepsek_nama', 'kepsek_jabatan', 'kepsek_foto_id', 'kepsek_sambutan'].forEach(k => { s[k] = I[k]; }); s.sambutan_contoh = true; }
    if (!(s.keunggulan || []).some(k => k.judul)) s.keunggulan = I.keunggulan.map(k => Object.assign({ contoh: true }, k));
    return o;
  }
  let urutTerima = 0;
  /** Pintu masuk data dari cache maupun server. */
  function terimaIsi(d) {
    const no = ++urutTerima, pita = $('#pitaContoh');
    if (NC.demo || !ya(d.settings.tampil_contoh)) { if (pita) pita.remove(); renderSemua(d); return; }
    const gambar = () => {
      if (no !== urutTerima) return; // sudah ada data yang lebih baru
      if (!$('#pitaContoh')) document.body.insertAdjacentHTML('afterbegin', '<p class="pita-demo" id="pitaContoh">Bagian bertanda "Contoh" belum diisi sekolah.</p>');
      renderSemua(gabungContoh(d));
    };
    if (window.NC_BARIS_CONTOH) gambar();
    else NC.siapContoh().then(gambar).catch(e => { console.error(e); if (no === urutTerima) renderSemua(d); });
  }
  function renderSemua(d) {
    D = d;
    brand(d.settings);
    // Satu bagian yang datanya cacat hanya menyembunyikan bagian itu, bukan menjatuhkan seluruh halaman
    [['', topbar], ['kontak', kontak], ['jenjang', jenjang], ['profil', profil], ['sambutan', sambutan], ['unggulan', keunggulan], ['prestasi', prestasi], ['fasilitas', fasilitas], ['kegiatan', kegiatan], ['ekskul', ekskul], ['guru', guru], ['video', video], ['testimoni', testimoni], ['ppdb', ppdbInfo], ['biaya', biaya], ['berita', berita], ['faq', faq], ['mitra', mitra], ['', pita], ['', hero]].forEach(([id, gambar]) => {
      try { gambar(); } catch (e) { console.error('Bagian "' + (id || gambar.name) + '" gagal digambar:', e); if (id) tampilSeksi(id, false); }
    });
    $('#muat').hidden = true; document.body.dataset.muat = 'siap';
    rapatkan(); menuUtama(); footer(); menuHp();
    const r = NC.rute(), p = r.path[0];
    if (p === 'berita' && r.path[1]) halBerita(r.path[1]); else if (LENGKAP[p]) halLengkap(p); else if (p === 'privasi') halPrivasi();
    else if (perluGulir && SEKSI.includes(p)) keSeksi(p, true); // tautan langsung ke bagian beranda
    perluGulir = false;
  }
  /** Dua seksi tampil berurutan dengan latar sama tidak perlu jarak ganda. */
  function rapatkan() {
    let lalu = null;
    [...$('#vHome').children].filter(el => !el.hidden && !el.classList.contains('pita')).forEach(el => {
      const jenis = !el.classList.contains('sec') ? '' : el.classList.contains('alt') ? 'alt' : 'putih';
      el.classList.toggle('rapat', !!jenis && jenis === lalu); lalu = jenis;
    });
  }
  /** Data pertama gagal dimuat: jangan sisakan judul tanpa isi. */
  function gagalMuat(e) {
    SEKSI.filter(x => x !== 'beranda').forEach(x => tampilSeksi(x, false));
    $('#kabar').hidden = true; $('#muat').hidden = true; $('#pita').hidden = true; $('#pitaBawah').hidden = true;
    document.body.dataset.muat = 'gagal';
    $('#heroMuat').hidden = true; $('#heroIsi').hidden = false; $('#heroStatus').hidden = true; $('#heroAlat').hidden = true;
    $('#heroJudul').textContent = 'Halaman belum bisa dimuat';
    $('#heroSub').textContent = String(e.message || 'Server tidak menjawab').trim().replace(/[^.!?]$/, '$&.') + ' Data yang sudah Anda kirim tetap tersimpan.';
    $('#heroCta').innerHTML = '<button type="button" class="btn btn-gold" data-muat-ulang>Muat ulang</button>';
    menuUtama(); menuHp();
  }

  // ---------- menu utama (dropdown) ----------
  const tampak = g => g[1].filter(x => !SEMBUNYI.has(x[0]));
  function menuUtama() {
    $('#menu').innerHTML = GRUP.map((g, i) => {
      const it = tampak(g); if (!it.length) return '';
      return '<div class="dd"><button type="button" class="dd-btn" aria-expanded="false" aria-controls="dd' + i + '">' + g[0] + ic('chevron-down', 'ic-sm') + '</button>' +
        '<div class="dd-menu" id="dd' + i + '">' + it.map(x => '<a href="' + U('') + x[0] + '" data-s="' + x[0] + '">' + x[1] + '</a>').join('') + '</div></div>';
    }).join('') + (SEMBUNYI.has('kontak') ? '' : '<a href="' + U('kontak') + '" data-s="kontak">Kontak</a>');
  }
  const tutupDD = () => $$('#menu .dd.buka').forEach(d => { d.classList.remove('buka'); d.querySelector('.dd-btn').setAttribute('aria-expanded', 'false'); });
  $('#menu').addEventListener('click', e => {
    const b = e.target.closest('.dd-btn');
    if (b) { const dd = b.parentElement, buka = !dd.classList.contains('buka'); tutupDD(); if (buka) { dd.classList.add('buka'); b.setAttribute('aria-expanded', 'true'); } return; }
    if (e.target.closest('.dd-menu a')) tutupDD();
  });
  document.addEventListener('click', e => { if (!e.target.closest('#menu .dd')) tutupDD(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { const o = $('#menu .dd.buka'); tutupDD(); if (o) o.querySelector('.dd-btn').focus(); } });

  // ---------- menu seluler (laci) ----------
  function menuHp() {
    $('#menuHpIsi').innerHTML = '<a href="' + U('') + '" data-s="beranda">Beranda</a>' + GRUP.map(g => {
      const it = tampak(g); if (!it.length) return '';
      return '<h3>' + g[0] + '</h3>' + it.map(x => '<a href="' + U('') + x[0] + '" data-s="' + x[0] + '">' + x[1] + '</a>').join('');
    }).join('') + '<h3>Lainnya</h3>' + (SEMBUNYI.has('kontak') ? '' : '<a href="' + U('kontak') + '" data-s="kontak">Kontak</a>') + '<a href="' + U('privasi') + '">Kebijakan privasi</a><button type="button" id="mTema"></button>';
    $('#mTema').onclick = () => { NC.tema.ganti(); ikonTema(); };
    ikonTema();
  }
  const dlgMenu = $('#menuHp');
  $('#btnMenu').onclick = () => { dlgMenu.showModal(); $('#btnMenu').setAttribute('aria-expanded', 'true'); };
  dlgMenu.addEventListener('close', () => $('#btnMenu').setAttribute('aria-expanded', 'false'));
  dlgMenu.addEventListener('click', e => { if (e.target === dlgMenu || e.target.closest('[data-tutup]') || e.target.closest('a')) dlgMenu.close(); });

  // ---------- penanda menu aktif saat gulir ----------
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    $$('#menu a').forEach(a => { const ya = a.dataset.s === e.target.id; a.classList.toggle('aktif', ya); if (ya) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    $$('#menu .dd').forEach(d => d.classList.toggle('aktif', !!d.querySelector('a[data-s="' + e.target.id + '"]')));
  }), { rootMargin: '-45% 0px -50% 0px' }) : null;
  if (io) SEKSI.forEach(s => { const el = document.getElementById(s); if (el) io.observe(el); });

  // ---------- halaman daftar lengkap ----------
  let katEks = 'Semua';
  const LENGKAP = {
    guru: {
      judul: 'Guru dan tenaga pendidik', data: () => guruSaja(), tingkat: true, isi: L => {
        const jj = jenjangAda().filter(j => L.some(g => g.jenjang === j)), daftar = (G, h) => '<ul class="grid-guru penuh">' + G.map(g => kartuGuru(g, L)).join('').replace(/<(\/?)h3>/g, h ? '<$1h3>' : '<$1h2>') + '</ul>';
        if (jj.length < 2) return daftar(L, false);
        return jj.map(j => [j, 'Guru ' + j]).concat([['', 'Guru semua jenjang']]).map(x => { const G = L.filter(g => x[0] ? g.jenjang === x[0] : !jj.includes(g.jenjang)); return G.length ? '<section class="guru-jj ' + srg(x[0]) + '"><h2>' + esc(x[1]) + '</h2>' + daftar(G, true) + '</section>' : ''; }).join('');
      }
    },
    struktur: { judul: 'Struktur organisasi', data: () => daftarOrang(), tingkat: true, isi: () => halStruktur() },
    fasilitas: { judul: 'Fasilitas di sekolah', data: () => D.fasilitas, isi: L => '<div class="fas-grid">' + L.map(f => kartuFas(f, L)).join('') + '</div>' },
    kegiatan: { judul: 'Galeri kegiatan', data: () => D.kegiatan, isi: L => '<div class="galeri penuh">' + L.map(k => kartuKgt(k, L)).join('') + '</div>' },
    prestasi: { judul: 'Prestasi siswa', data: () => D.prestasi, isi: L => L.some(p => p.gambar_id) ? '<div class="fas-grid foto-besar">' + L.map(p => kartuPrestasi(p, L)).join('') + '</div>' : '<ul class="prs-list penuh">' + L.map(p => itemPrestasi(p, L)).join('') + '</ul>' },
    testimoni: { judul: 'Kata orang tua dan alumni', data: () => D.testimoni || [], isi: L => '<div class="tst">' + L.map(kartuTesti).join('') + '</div>' },
    berita: { judul: 'Berita sekolah', data: () => D.berita, isi: L => '<div class="brt-grid">' + L.map(b => kartuBerita(b, L)).join('') + '</div>' },
    ekskul: {
      judul: 'Ekstrakurikuler', data: () => D.ekskul, isi: L => {
        const kat = ['Semua'].concat([...new Set(L.map(e => e.kategori).filter(Boolean))]); if (!kat.includes(katEks)) katEks = 'Semua';
        return (kat.length > 2 ? '<div class="saring" role="group" aria-label="Saring kategori">' + kat.map(k => '<button type="button" aria-pressed="' + (k === katEks) + '" data-kat="' + esc(k) + '">' + esc(k) + '</button>').join('') + '</div>' : '') +
          '<ul class="eks-list" aria-live="polite">' + L.filter(e => katEks === 'Semua' || e.kategori === katEks).map(e => '<li>' + (e.gambar_id ? bingkai('eks-ft', e.gambar_id, e.nama, 400, .75, e) : '<span class="eks-ic">' + (ikonAda(e.ikon) ? ic(e.ikon) : '') + '</span>') + '<div><h2>' + esc(e.nama) + '</h2>' + tanda(e, L) + '<p class="meta">' + [e.kategori, e.jadwal].filter(Boolean).map(esc).join(', ') + '</p>' + (e.deskripsi ? '<p>' + esc(e.deskripsi) + '</p>' : '') + '</div></li>').join('') + '</ul>';
      }
    }
  };
  function halLengkap(id) {
    const v = $('#vLengkap'), H = LENGKAP[id];
    const bungkus = isi => '<div class="wrap hal-isi"><nav class="crumb" aria-label="Lokasi halaman"><ol><li><a href="' + U('') + '">Beranda</a></li><li><a href="' + U('') + id + '" aria-current="page">' + H.judul + '</a></li></ol></nav>' + isi + '</div>';
    if (!D) { v.innerHTML = bungkus(document.body.dataset.muat === 'gagal' ? kosong('wifi-off', 'Halaman belum bisa dimuat', 'Periksa koneksi internet, lalu coba lagi.', '<button type="button" class="btn btn-gold" data-muat-ulang>Muat ulang</button>') : '<div aria-busy="true"><span class="skel" style="display:block;width:50%;height:36px;margin-bottom:28px"></span><div class="muat-grid"><span class="skel"></span><span class="skel"></span><span class="skel"></span></div></div>'); return; }
    judulTab(H.judul);
    const L = H.data() || [];
    // Kartu yang di beranda berjudul H3 menjadi H2 di sini, karena langsung berada di bawah H1
    const isi = () => H.tingkat ? H.isi(L) : H.isi(L).replace(/<(\/?)h3>/g, '<$1h2>');
    v.innerHTML = bungkus(kepala(H.judul, L, { h: 'h1' }) + (L.length ? isi() : kosong('inbox', 'Belum ada isi', 'Sekolah belum mengisi halaman ini.', '<a class="btn btn-outline" href="' + U('') + '">Kembali ke beranda</a>')));
  }
  $('#vLengkap').addEventListener('click', e => {
    const k = e.target.closest('[data-ke]'), h = k && $('#' + k.dataset.ke + ' h2'), s = e.target.closest('[data-buka-sbt]');
    if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); h.closest('.str').scrollIntoView({ block: 'start' }); }
    if (s) { sbtId = s.dataset.bukaSbt; sbtPenuh = true; sambutan(); } // tautannya sendiri yang membawa ke bagian sambutan
  });
  $('#vLengkap').addEventListener('click', e => { const b = e.target.closest('[data-kat]'); if (!b) return; katEks = b.dataset.kat; halLengkap('ekskul'); const x = $$('#vLengkap [data-kat]').find(y => y.dataset.kat === katEks); if (x) x.focus(); });

  // ---------- router ----------
  let viewAktif = 'vHome', pertama = true;
  function tampil(id) {
    document.body.dataset.v = id;
    if (viewAktif === id) return false;
    $$('.view').forEach(v => { v.hidden = v.id !== id; });
    viewAktif = id;
    return true;
  }
  function keSeksi(p, langsung) { const el = document.getElementById(p); if (el && !el.hidden) requestAnimationFrame(() => el.scrollIntoView({ block: 'start', behavior: langsung ? 'instant' : 'auto' })); }
  /** Pindahkan fokus ke judul halaman baru supaya pembaca layar dan keyboard ikut pindah. */
  function fokusJudul() { if (pertama) return; const h = $('#' + viewAktif + ' h1'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
  function rute() {
    const r = NC.rute(), p = r.path[0] || '';
    if (p === 'daftar') { tampil('vDaftar'); scrollTo(0, 0); halDaftar(r.q.jenjang); judulTab('Formulir PPDB'); fokusJudul(); }
    else if (p === 'cek') { tampil('vCek'); scrollTo(0, 0); halCek(r.q.t); judulTab('Cek status PPDB'); fokusJudul(); }
    else if (p === 'berita' && r.path[1]) { tampil('vBerita'); scrollTo(0, 0); halBerita(r.path[1]); fokusJudul(); }
    else if (p === 'privasi') { tampil('vPrivasi'); scrollTo(0, 0); halPrivasi(); fokusJudul(); }
    else if (LENGKAP[p]) { tampil('vLengkap'); scrollTo(0, 0); halLengkap(p); fokusJudul(); }
    else {
      const ganti = tampil('vHome');
      if (D) brand(D.settings);
      if (SEKSI.includes(p)) keSeksi(p); else if (ganti || !p) scrollTo(0, 0);
    }
    pertama = false;
  }
  /** Berpindah halaman tanpa memuat ulang. */
  function pergi(url) {
    if (NC.alamatBiasa) { history.pushState(null, '', url); rute(); } else location.hash = url;
  }
  window.addEventListener('hashchange', () => { if (/^#(main)?$/.test(location.hash) && location.hash) return; rute(); });
  if (NC.alamatBiasa) {
    window.addEventListener('popstate', rute);
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href^="/"]');
      if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.hasAttribute('download') || /^\/(admin\.html|api\/)/.test(a.getAttribute('href'))) return;
      e.preventDefault(); pergi(a.getAttribute('href'));
    });
  }
  // "Lewati ke konten utama" memindahkan fokus saja, tanpa mengubah alamat halaman
  $('.skip').addEventListener('click', e => { e.preventDefault(); const m = $('#main'); m.focus({ preventScroll: true }); m.scrollIntoView(); });

  // ---------- isi berita ----------
  function halBerita(slug) {
    const v = $('#vBerita');
    if (!D) { v.innerHTML = '<div class="artikel" aria-busy="true"><div class="skel" style="height:40px;width:70%;margin-bottom:16px"></div><div class="skel" style="aspect-ratio:16/9"></div></div>'; return; }
    const b = D.berita.find(x => x.slug === slug);
    if (!b) { v.innerHTML = '<div class="artikel">' + kosong('newspaper', 'Berita tidak ditemukan', 'Berita mungkin sudah dihapus atau dipindahkan.', '<a class="btn btn-outline" href="' + U('') + '">Kembali ke beranda</a>') + '</div>'; return; }
    judulTab(b.judul);
    const lain = D.berita.filter(x => x.slug !== slug).slice(0, 3);
    v.innerHTML = '<article class="artikel"><nav class="crumb" aria-label="Lokasi halaman"><ol><li><a href="' + U('') + '">Beranda</a></li><li><a href="' + U('berita') + '">Berita</a></li></ol></nav>' +
      '<h1>' + esc(b.judul) + '</h1><p class="meta">' + [b.kategori, NC.tgl(b.tanggal, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }), b.penulis].filter(Boolean).map(esc).join(', ') + '</p>' + (b.contoh ? '<p><span class="contoh">Berita contoh</span></p>' : '') +
      (b.gambar_id ? bingkai('sampul', b.gambar_id, b.judul, 1600, .56, b) : '') + '<div class="teks isi">' + NC.paragraf(b.isi || b.ringkasan) + '</div>' +
      '<div class="artikel-aksi"><a class="btn btn-outline" href="' + U('berita') + '">Semua berita</a><a class="btn btn-ghost" target="_blank" rel="noopener" href="' + esc(NC.waLink('', b.judul + ' ' + location.href)) + '">Bagikan ke WhatsApp</a></div>' +
      (lain.length ? '<h2>Berita lainnya</h2><div class="brt-susun rata">' + lain.map(x => kartuBerita(x, D.berita)).join('') + '</div>' : '') + '</article>';
  }

  // ---------- FORMULIR PPDB ----------
  const F = { fields: [], periode: null, step: 0, nilai: {}, berkas: {}, versi: 0, siap: false };
  const kunciDraft = () => 'nc_draft_' + (F.periode ? F.periode.id : 'x');
  const simpanDraft = NC.debounce(() => NC.ls.set(kunciDraft(), F.nilai), 400);

  function kerangkaHal(judul, sub, isi) {
    return '<div class="hal"><div class="hal-kartu"><div class="hal-h"><h1>' + judul + '</h1>' + (sub ? '<p>' + sub + '</p>' : '') + '</div>' + isi + '</div></div>';
  }
  function halDaftar(jenjang) {
    const v = $('#vDaftar');
    if (jenjang) F.nilai.jenjang = jenjang; // datang dari tombol "Daftar SD/SMP/SMA"
    if (jenjang && F.siap && F.periode && $('#formPPDB') && F.step === 0) { renderStep(); }
    if (!F.siap) v.innerHTML = kerangkaHal('Formulir pendaftaran', 'Memuat formulir…', '<div class="card form-bd"><div class="skel" style="height:14px;width:40%;margin-bottom:22px"></div>' + '<div class="skel" style="height:44px;margin-bottom:16px"></div>'.repeat(4) + '</div>');
    NC.store.swr('form', () => NC.api('public.form'), { ttl: 20000, onData: d => terimaForm(d), onError: NC.galat }).catch(e => {
      v.innerHTML = kerangkaHal('Formulir pendaftaran', '', '<div class="card tutup-box">' + kosong('wifi-off', 'Formulir belum dapat dimuat', e.message, '<button class="btn btn-gold" data-muat-ulang>' + 'Coba lagi</button>') + '</div>');
    });
  }
  function terimaForm(d) {
    if (NC.rute().path[0] !== 'daftar') return;
    if (F.siap && !d.buka === !F.periode && d.versi === F.versi && d.periode && F.periode && d.periode.id === F.periode.id) return;
    const v = $('#vDaftar');
    if (!d.buka) {
      F.siap = true; F.periode = null;
      const n = d.berikutnya;
      v.innerHTML = kerangkaHal('Pendaftaran sedang ditutup', n ? esc(n.nama) + ' dibuka ' + NC.tgl(n.tanggal_buka, TGL) + '.' : 'Jadwal pembukaan berikutnya akan diumumkan di situs ini.', '<div class="card tutup-box"><p>Sudah pernah mendaftar? Anda tetap bisa mengecek statusnya.</p><div class="row wrap" style="justify-content:center"><a class="btn btn-gold" href="' + U('cek') + '">Cek status pendaftaran</a><a class="btn btn-outline" href="' + U('') + '">Kembali ke beranda</a></div></div>');
      return;
    }
    if (F.siap && F.periode) F.nilai = Object.assign(F.nilai, NC.form.nilai($('#vDaftar'), F.fields));
    F.fields = d.fields; F.periode = d.periode; F.versi = d.versi; F.siap = true; F.mulai = F.mulai || Date.now();
    F.nilai = Object.assign(NC.ls.get(kunciDraft(), {}) || {}, F.nilai);
    F.bagian = NC.form.bagian(F.fields);
    if (F.step > F.bagian.length) F.step = 0;
    renderStep();
  }
  /** Tombol yang tadi ditekan sudah diganti, jadi fokus dipindah ke nama langkah supaya pembaca layar dan keyboard tidak tersesat. */
  function keLangkah() { $('.hal').scrollIntoView(); const b = $('.step-info b'); if (b) b.focus({ preventScroll: true }); }
  function renderStep() {
    NC.toast.bersih();
    const v = $('#vDaftar'), n = F.bagian.length, tinjau = F.step === n;
    const bagian = F.bagian[F.step];
    let isi;
    if (tinjau) {
      isi = '<div class="ringkas">' + F.bagian.map(b => '<h3>' + esc(b.nama) + '</h3>' + b.fields.map(f => '<div><span class="k">' + esc(f.label) + '</span><span class="v">' + (f.tipe === 'file' ? (F.berkas[f.kunci] ? ic('paperclip', 'ic-sm') + ' ' + esc(F.berkas[f.kunci].nama) + ' (' + NC.ukuran(F.berkas[f.kunci].ukuran) + ')' : '<span class="muted">Belum dipilih</span>') : esc(f.tipe === 'tanggal' && F.nilai[f.kunci] ? NC.tgl(F.nilai[f.kunci], { day: 'numeric', month: 'long', year: 'numeric' }) : F.nilai[f.kunci] || '-')) + '</span></div>').join('')).join('') + '</div><p class="help" style="margin-top:16px">Pastikan data sudah benar. Setelah dikirim, Anda akan menerima token pendaftaran.</p>' +
        '<div class="field setuju" data-k="__setuju"><label class="check"><input type="checkbox" id="pfSetuju"' + (F.setuju ? ' checked' : '') + ' aria-describedby="pfSetujuErr"><span>Saya, orang tua/wali calon peserta didik, menyatakan data yang diisi benar dan <b>menyetujui pengolahan data pribadi</b> untuk keperluan PPDB sesuai <a href="' + U('privasi') + '" target="_blank" rel="noopener">Kebijakan Privasi</a>.</span></label><div class="err-msg" id="pfSetujuErr">' + ic('circle-alert', 'ic-sm') + '<span>Centang persetujuan untuk mengirim pendaftaran.</span></div></div>' +
        (D && D.settings.turnstile_site_key && !NC.demo ? '<div class="ts-box" id="tsBox"></div>' : '') +
        '<div class="hp-field" aria-hidden="true"><label for="pfWeb">Biarkan kosong</label><input id="pfWeb" name="konfirmasi_situs_web" tabindex="-1" autocomplete="off"></div>';
    } else isi = bagian.fields.map(f => NC.form.field(f, F.nilai[f.kunci], 'pf')).join('');
    v.innerHTML = kerangkaHal('Formulir pendaftaran', esc(F.periode.nama) + ', tahun ajaran ' + esc(F.periode.tahun_ajaran) + '. Isian tersimpan otomatis di perangkat ini.',
      '<div class="stepper" aria-hidden="true">' + Array.from({ length: n + 1 }, (_, i) => '<div class="' + (i <= F.step ? 'on' : '') + '"></div>').join('') + '</div>' +
      '<div class="step-info"><span>Langkah ' + (F.step + 1) + ' dari ' + (n + 1) + '</span><b tabindex="-1">' + (tinjau ? 'Periksa lalu kirim' : esc(bagian.nama)) + '</b>' + (!tinjau && bagian.fields.some(f => f.wajib) ? '<span class="ket-wajib">Kolom bertanda <span class="req">*</span> wajib diisi.</span>' : '') + '</div>' +
      '<form class="card" id="formPPDB" novalidate><div class="form-bd">' + isi + '</div><div class="form-kaki"><button type="button" class="btn btn-ghost" id="btnKembali"' + (F.step === 0 ? ' disabled' : '') + '>Kembali</button>' +
      (tinjau ? '<button type="submit" class="btn btn-gold" id="btnKirim" data-sibuk="Mengirim…">Kirim pendaftaran</button>' : '<button type="submit" class="btn btn-gold">Lanjut</button>') + '</div></form>');
    if (!tinjau) bagian.fields.filter(f => f.tipe === 'file' && F.berkas[f.kunci]).forEach(f => pratinjauBerkas($('#formPPDB'), f, F.berkas));
    else { $('#pfSetuju').onchange = e => { F.setuju = e.target.checked; if (F.setuju) $('[data-k="__setuju"]').classList.remove('invalid'); }; pasangTurnstile(); }
    const form = $('#formPPDB');
    form.addEventListener('input', onUbah); form.addEventListener('change', onUbah);
    form.addEventListener('submit', onLanjut);
    $('#btnKembali').onclick = () => { simpanNilai(); F.step--; renderStep(); keLangkah(); };
    pasangSeret(form, F.fields, F.berkas);
  }
  function simpanNilai() { const b = F.bagian[F.step]; if (b) { Object.assign(F.nilai, NC.form.nilai($('#formPPDB'), b.fields)); simpanDraft(); } }
  function onUbah(e) {
    const el = e.target, f = F.fields.find(x => x.kunci === el.name);
    if (!f) return;
    if (f.tipe === 'file') { if (e.type === 'change' && el.files[0]) terimaBerkas($('#formPPDB'), f, F.berkas, el.files[0]); return; }
    simpanNilai();
    const w = el.closest('.field');
    if (w && w.classList.contains('invalid')) NC.form.tandai($('#formPPDB'), f, NC.form.cekField($('#formPPDB'), f, F.berkas));
  }
  /** Kolom unggah dipakai di tiga tempat: formulir, ganti berkas, dan bukti daftar ulang. wadah = tempat berkas terpilih disimpan. */
  async function terimaBerkas(form, f, wadah, file) {
    const jenis = String(f.tipe_file || 'image,pdf').split(',').map(x => x.trim());
    const ok = (jenis.includes('image') && /^image\/(jpeg|png|webp)$/.test(file.type)) || (jenis.includes('pdf') && file.type === 'application/pdf');
    if (!ok) { NC.form.tandai(form, f, 'Jenis berkas harus ' + NC.jenisBerkas(f.tipe_file) + '.'); return; }
    const kunci = f.kunci, w = form.querySelector('[data-k="' + kunci + '"] .drop-prev');
    if (w) w.innerHTML = ic('loader-circle', 'spin') + '<span class="help">Memproses…</span>';
    const b = await NC.kompres(file, 1600, 0.82);
    if (b.ukuran > (f.maks_mb || 2) * 1048576) { delete wadah[kunci]; if (w) w.innerHTML = ''; NC.form.tandai(form, f, 'Ukuran berkas ' + NC.ukuran(b.ukuran) + ' melebihi batas ' + (f.maks_mb || 2) + ' MB.'); return; }
    wadah[kunci] = b;
    pratinjauBerkas(form, f, wadah);
    NC.form.tandai(form, f, '');
  }
  function pratinjauBerkas(form, f, wadah) {
    const b = wadah[f.kunci], w = form.querySelector('[data-k="' + f.kunci + '"] .drop-prev');
    if (!w || !b) return;
    w.innerHTML = (b.dataUrl ? '<img src="' + b.dataUrl + '" alt="Pratinjau ' + esc(f.label) + '">' : '<span class="file-ic">' + ic('file-text') + '</span>') + '<span class="grow"><b class="trunc" style="display:block">' + esc(b.nama) + '</b><span class="help">' + NC.ukuran(b.ukuran) + ' · siap diunggah</span></span><button type="button" class="btn btn-ghost btn-sm" data-hapus="' + f.kunci + '">Hapus</button>';
    w.querySelector('[data-hapus]').onclick = e => { e.preventDefault(); delete wadah[f.kunci]; w.innerHTML = ''; const inp = form.querySelector('[name="' + f.kunci + '"]'); if (inp) { inp.value = ''; inp.focus(); } };
  }
  function pasangSeret(form, fields, wadah) {
    $$('.drop', form).forEach(dz => {
      dz.addEventListener('dragover', e => { e.preventDefault(); dz.classList.add('seret'); });
      dz.addEventListener('dragleave', () => dz.classList.remove('seret'));
      dz.addEventListener('drop', e => { e.preventDefault(); dz.classList.remove('seret'); const inp = dz.querySelector('input'), f = fields.find(x => x.kunci === inp.name); if (f && e.dataTransfer.files[0]) terimaBerkas(form, f, wadah, e.dataTransfer.files[0]); });
    });
  }
  async function onLanjut(e) {
    e.preventDefault();
    const form = $('#formPPDB'), n = F.bagian.length;
    if (F.step < n) {
      const salah = NC.form.validasi(form, F.bagian[F.step].fields, F.berkas);
      if (salah) { salah.focus({ preventScroll: true }); salah.closest('.field, fieldset').scrollIntoView({ behavior: 'smooth', block: 'center' }); return; } // fokus pindah ke kolom yang salah dan pesannya ada di situ; tidak perlu pemberitahuan kedua
      simpanNilai(); F.step++; renderStep(); keLangkah(); return;
    }
    // validasi ulang semua langkah sebelum kirim
    for (let i = 0; i < n; i++) {
      const kurang = F.bagian[i].fields.find(f => f.wajib && (f.tipe === 'file' ? !F.berkas[f.kunci] : !String(F.nilai[f.kunci] || '').trim()));
      if (kurang) { F.step = i; renderStep(); const s = NC.form.validasi($('#formPPDB'), F.bagian[i].fields, F.berkas); if (s) { s.focus({ preventScroll: true }); s.closest('.field, fieldset').scrollIntoView({ block: 'center' }); } return; }
    }
    if (!$('#pfSetuju').checked) {
      $('[data-k="__setuju"]').classList.add('invalid'); $('#pfSetuju').focus({ preventScroll: true });
      $('[data-k="__setuju"]').scrollIntoView({ behavior: 'smooth', block: 'center' }); return;
    }
    if ($('#tsBox') && !F.ts) { NC.toast('warn', 'Verifikasi keamanan', 'Selesaikan centang verifikasi "Saya bukan robot" terlebih dahulu.'); $('#tsBox').scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    const jawaban = {}, berkas = {};
    F.fields.forEach(f => { if (f.tipe === 'file') { if (F.berkas[f.kunci]) berkas[f.kunci] = { b64: F.berkas[f.kunci].b64, mime: F.berkas[f.kunci].mime, nama: F.berkas[f.kunci].nama }; } else if (F.nilai[f.kunci] != null) jawaban[f.kunci] = F.nilai[f.kunci]; });
    await NC.sibuk($('#btnKirim'), async () => {
      try {
        const r = await NC.api('ppdb.daftar', { periode_id: F.periode.id, jawaban, berkas, asal: location.origin + (NC.alamatBiasa ? '/' : location.pathname), persetujuan: true, hp: ($('#pfWeb') || {}).value || '', durasi: Date.now() - (F.mulai || Date.now()), captcha: F.ts || '' }, { reqId: F.reqId || (F.reqId = Date.now().toString(36) + NC.acak(8)) });
        sukses(r);
      } catch (err) {
        if (window.turnstile && F.tsId != null) { try { window.turnstile.reset(F.tsId); } catch (x) { /* abaikan */ } F.ts = ''; }
        if (/CAPTCHA/.test(err.message || '') && !$('#tsBox')) { F.siap = false; halDaftar(); }
        if (err.kode === 'DITUTUP') { NC.store.mem = {}; NC.ls.del(NC.store.key('form')); F.siap = false; halDaftar(); }
        if (err.kode === 'JARINGAN') setTimeout(() => NC.lapor('daftar', err.message), 8000); // server sempat tidak terjangkau: admin diberi tahu begitu tersambung lagi
        NC.galat(err);
      }
    });
  }
  // ---------- CAPTCHA Cloudflare Turnstile (aktif bila Site Key diisi admin) ----------
  let tsMuat = null;
  function muatTurnstile() {
    return tsMuat || (tsMuat = new Promise((ok, gagal) => {
      const sc = document.createElement('script');
      sc.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'; sc.async = true;
      sc.onload = () => (window.turnstile ? ok(window.turnstile) : gagal(new Error('CAPTCHA tidak tersedia')));
      sc.onerror = () => { tsMuat = null; gagal(new Error('CAPTCHA gagal dimuat')); };
      document.head.appendChild(sc);
    }));
  }
  function pasangTurnstile() {
    const box = $('#tsBox'), key = D && D.settings.turnstile_site_key;
    F.ts = ''; F.tsId = null;
    if (!box || !key) return;
    box.innerHTML = '<span class="help">' + ic('loader-circle', 'spin ic-sm') + ' Memuat verifikasi keamanan…</span>';
    muatTurnstile().then(ts => {
      if (!document.body.contains(box)) return;
      box.innerHTML = '';
      F.tsId = ts.render(box, { sitekey: key, language: 'id', theme: document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light', callback: t => { F.ts = t; }, 'expired-callback': () => { F.ts = ''; }, 'error-callback': () => { F.ts = ''; } });
    }).catch(() => { box.innerHTML = '<span class="help">' + ic('wifi-off', 'ic-sm') + ' Verifikasi keamanan tidak dapat dimuat. Periksa koneksi lalu <button type="button" class="btn btn-ghost btn-sm" data-muat-ulang>muat ulang</button>.</span>'; });
  }

  // ---------- KEBIJAKAN PRIVASI ----------
  function halPrivasi() {
    const s = (D && D.settings) || {}, k = (D && D.kontak) || {};
    if (!D) { $('#vPrivasi').innerHTML = kerangkaHal('Kebijakan privasi', 'Memuat…', '<div class="card privasi"><div class="skel" style="height:240px"></div></div>'); return; }
    judulTab('Kebijakan privasi');
    $('#vPrivasi').innerHTML = kerangkaHal('Kebijakan privasi', esc(s.nama_sekolah || '') + (s.privasi_diperbarui ? ', diperbarui ' + NC.tgl(s.privasi_diperbarui, { day: 'numeric', month: 'long', year: 'numeric' }) : ''),
      '<article class="card privasi">' + NC.privasiHtml(s.kebijakan_privasi || NC.templatPrivasi(s, k)) + '</article>' +
      '<div class="row wrap" style="margin-top:18px"><a class="btn btn-outline" href="' + U('') + '">Kembali ke beranda</a><a class="btn btn-gold" href="' + U('daftar') + '">Isi formulir PPDB</a></div>');
  }

  function sukses(r) {
    NC.toast.bersih();
    NC.ls.del(kunciDraft());
    const simpanTok = (NC.ls.get('nc_token_saya', []) || []).filter(t => t !== r.token); simpanTok.unshift(r.token); NC.ls.set('nc_token_saya', simpanTok.slice(0, 5));
    F.nilai = {}; F.berkas = {}; F.step = 0; F.reqId = null; F.setuju = false; F.mulai = Date.now(); F.ts = '';
    NC.api('notif.proses', {}).catch(() => { /* trigger 1 menit sebagai cadangan */ });
    NC.store.swr('boot', () => NC.api('public.boot'), { force: true, onData: terimaIsi }).catch(() => { });
    $('#vDaftar').innerHTML = kerangkaHal('Pendaftaran terkirim', esc(r.periode) + ', tahun ajaran ' + esc(r.tahun_ajaran), '<div class="card sukses"><div class="centang">' + ic('check') + '</div><h2>Terima kasih, ' + esc(r.nama) + '</h2><p class="muted">Data diterima pada ' + NC.tglJam(r.tanggal) + '.</p>' +
      '<div class="token-box"><div class="fs13 muted">Token pendaftaran Anda</div><div class="tk" id="tkTeks">' + esc(r.token) + '</div><button class="btn btn-outline btn-sm" id="btnSalin" style="margin-top:10px">Salin token</button></div>' +
      '<p class="help">Konfirmasi dikirim ke ' + esc(r.email || 'email Anda') + (r.no_wa ? ' dan WhatsApp ' + esc(r.no_wa) : '') + '. Simpan token ini, karena status hanya bisa dibuka dengan token.</p>' +
      '<div class="row wrap" style="justify-content:center;margin-top:18px"><button type="button" class="btn btn-gold" id="btnBukti" data-sibuk="Menyiapkan…">Unduh bukti (PDF)</button><a class="btn btn-outline" href="' + U('cek?t=') + encodeURIComponent(r.token) + '">Cek status</a></div></div>');
    $('#btnBukti').onclick = () => unduhBukti($('#btnBukti'), r.token);
    $('#btnSalin').onclick = async () => { try { await navigator.clipboard.writeText(r.token); NC.toast('ok', 'Token disalin'); } catch (e) { NC.toast('info', 'Salin manual', r.token); } };
    $('.hal').scrollIntoView();
  }

  /** Bukti pendaftaran: PDF satu halaman ber-QR, dibuat di HP orang tua (js/bukti.js dimuat hanya saat diperlukan). */
  let muatBukti = null;
  const unduhBukti = (btn, token) => NC.sibuk(btn, async () => {
    try {
      muatBukti = muatBukti || ['js/qr.js', 'js/bukti.js'].reduce((p, src) => p.then(() => new Promise((ok, gagal) => {
        const sc = document.createElement('script'); sc.src = (NC.alamatBiasa ? '/' : './') + src + '?v=' + NC.versi; sc.onload = ok; sc.onerror = () => { muatBukti = null; gagal(new Error('Pembuat PDF gagal dimuat. Periksa koneksi internet.')); }; document.head.appendChild(sc);
      })), Promise.resolve());
      const [d] = await Promise.all([NC.api('ppdb.bukti', { token }), muatBukti]);
      const situs = location.origin + (NC.alamatBiasa ? '/' : location.pathname);
      await NC.unduhB64(window.NCBukti(d, { sekolah: (D && D.settings.nama_sekolah) || 'Sekolah', alamat: ((D && D.kontak) || {}).alamat || '', telepon: ((D && D.kontak) || {}).telepon || '', situs, tautan: situs + '#/cek?t=' + encodeURIComponent(d.token), demo: NC.demo, tglJam: tglTes }), 'application/pdf', 'Bukti-PPDB-' + d.token + '.pdf');
      NC.toast('ok', 'Bukti diunduh', 'Berkasnya ada di folder Unduhan.');
    } catch (e) { NC.galat(e); }
  });
  const tglTes = v => NC.tgl(v, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) + (/T\d\d:\d\d/.test(v) ? ', pukul ' + v.slice(11, 16).replace(':', '.') : '');

  // ---------- CEK STATUS ----------
  // Hanya token yang membuka status. Email cukup dipakai untuk mengirim ulang token ke pemiliknya.
  function halCek(t) {
    const v = $('#vCek'), simpan = NC.ls.get('nc_token_saya', []) || [];
    v.innerHTML = kerangkaHal('Cek status pendaftaran', 'Masukkan token yang Anda terima setelah mendaftar.',
      '<form class="card form-bd" id="formCek" novalidate><div class="field"><label for="cekQ">Token pendaftaran</label><input class="input mono" id="cekQ" required minlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="NC27-XXXX-XXXX" aria-describedby="cekErr" value="' + esc(t || '') + '">' +
      '<div class="err-msg" id="cekErr">' + ic('circle-alert', 'ic-sm') + '<span></span></div>' +
      (simpan.length ? '<div class="row wrap fs13 muted" style="margin-top:6px">Tersimpan di perangkat ini: ' + simpan.map(x => '<button type="button" class="btn btn-ghost btn-sm mono" data-t="' + esc(x) + '">' + esc(x) + '</button>').join('') + '</div>' : '') +
      '</div><button class="btn btn-gold btn-block" id="btnCek" data-sibuk="Mencari…">Cek status</button></form><div class="cek-hasil" id="cekHasil" aria-live="polite"></div>' +
      '<details class="card lupa" id="lupaToken"><summary>Lupa token?</summary><form id="formLupa" novalidate><div class="field"><label for="lupaE">Email yang dipakai saat mendaftar</label><input class="input" type="email" id="lupaE" required autocomplete="email" inputmode="email" aria-describedby="lupaErr"><div class="err-msg" id="lupaErr">' + ic('circle-alert', 'ic-sm') + '<span></span></div></div><button class="btn btn-outline" id="btnLupa" data-sibuk="Mengirim…">Kirim token ke email</button><p class="lupa-hasil" id="lupaHasil" role="status"></p></form></details>');
    if (NC.demo) NC.api('demo.token').then(L => { const f = $('#formCek .field'); if (f && L.length) f.insertAdjacentHTML('beforeend', '<div class="row wrap fs13 muted" style="margin-top:6px">Token contoh: ' + L.map(x => '<button type="button" class="btn btn-ghost btn-sm" data-t="' + esc(x.token) + '">' + esc(x.label) + '</button>').join('') + '</div>'); }).catch(() => { });
    const salah = (inp, pesan) => { const w = inp.closest('.field'); w.classList.toggle('invalid', !!pesan); w.querySelector('.err-msg span').textContent = pesan || ''; inp.setAttribute('aria-invalid', String(!!pesan)); if (pesan) inp.focus(); };
    const form = $('#formCek');
    form.onsubmit = async e => {
      e.preventDefault();
      const q = $('#cekQ').value.trim();
      if (q.includes('@')) { salah($('#cekQ'), 'Ini alamat email. Kalau token hilang, minta kirim ulang di bawah.'); $('#lupaToken').open = true; $('#lupaE').value = q; return; }
      if (q.length < 6) { salah($('#cekQ'), 'Token belum lengkap. Contoh: NC27-7K4M-Q9TX.'); return; }
      salah($('#cekQ'), '');
      await NC.sibuk($('#btnCek'), async () => {
        try { tampilHasil((await NC.api('ppdb.cek', { q }))[0]); }
        catch (err) { $('#cekHasil').innerHTML = ''; salah($('#cekQ'), err.message); }
      });
    };
    form.onclick = e => { const b = e.target.closest('[data-t]'); if (b) { $('#cekQ').value = b.dataset.t; form.requestSubmit(); } };
    $('#formLupa').onsubmit = async e => {
      e.preventDefault();
      const email = $('#lupaE').value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { salah($('#lupaE'), 'Tulis alamat email yang lengkap.'); return; }
      salah($('#lupaE'), ''); $('#lupaHasil').textContent = '';
      await NC.sibuk($('#btnLupa'), async () => {
        try {
          await NC.api('ppdb.token', { email }); NC.api('notif.proses', {}).catch(() => { /* dikirim trigger 1 menit */ });
          $('#lupaHasil').textContent = NC.demo ? 'Mode demo tidak mengirim email. Di situs asli, token dikirim kalau email itu terdaftar.' : 'Kalau email itu terdaftar, tokennya kami kirim dalam beberapa menit. Periksa juga folder spam.';
        } catch (err) { salah($('#lupaE'), err.message); }
      });
    };
    if (t) form.requestSubmit();
  }

  const rupiah = n => 'Rp' + Number(n || 0).toLocaleString('id-ID');
  function blokPerbaiki(r) {
    if (!r.perbaiki || !r.perbaiki.length) return '';
    return '<form class="blok-aksi" id="formPerbaiki" novalidate><h3>Ganti berkas</h3><p>Panitia meminta ' + (r.perbaiki.length > 1 ? r.perbaiki.length + ' berkas' : 'berkas') + ' ini diganti. Berkas lain tetap tersimpan.</p>' + r.perbaiki.map(f => NC.form.field(f, '', 'pb')).join('') + '<button class="btn btn-gold" id="btnPerbaiki" data-sibuk="Mengunggah…">Kirim berkas pengganti</button></form>';
  }
  function blokTes(r) {
    if (!r.tes) return '';
    return '<div class="blok-aksi"><h3>Jadwal tes</h3><dl class="info"><div><dt>Waktu</dt><dd>' + esc(tglTes(r.tes.waktu)) + '</dd></div>' + (r.tes.lokasi ? '<div><dt>Tempat</dt><dd>' + esc(r.tes.lokasi) + '</dd></div>' : '') + (r.tes.catatan ? '<div><dt>Catatan</dt><dd>' + esc(r.tes.catatan) + '</dd></div>' : '') + '</dl></div>';
  }
  const F_BUKTI = { kunci: 'bukti', label: 'Bukti pembayaran', tipe: 'file', tipe_file: 'image,pdf', maks_mb: 3, opsi: [], validasi: {}, bantuan: '' };
  function blokDaftarUlang(r) {
    const u = r.daftar_ulang; if (!u) return '';
    const info = '<dl class="info">' + (u.batas ? '<div><dt>Batas</dt><dd>' + NC.tgl(u.batas, TGL) + '</dd></div>' : '') + (u.nominal ? '<div><dt>Biaya</dt><dd>' + rupiah(u.nominal) + '</dd></div>' : '') + (u.rekening ? '<div><dt>Rekening tujuan</dt><dd style="white-space:pre-line">' + esc(u.rekening) + '</dd></div>' : '') + '</dl>' + (u.petunjuk ? '<p style="white-space:pre-line">' + esc(u.petunjuk) + '</p>' : '');
    const kepala = '<h3>Daftar ulang</h3>';
    if (u.status === 'Selesai') return '<div class="blok-aksi">' + kepala + '<p class="tanda-ok">' + ic('circle-check') + '<b>Daftar ulang sudah selesai.</b></p>' + (u.catatan ? '<p>' + esc(u.catatan) + '</p>' : '') + '</div>';
    if (u.status === 'Menunggu') return '<div class="blok-aksi">' + kepala + '<p>' + (u.bukti ? 'Bukti pembayaran sudah diterima.' : 'Konfirmasi sudah diterima.') + ' Panitia akan memeriksanya, lalu statusnya berubah di halaman ini.</p></div>';
    if (u.lewat) return '<div class="blok-aksi">' + kepala + info + '<p><b>Batas daftar ulang sudah lewat.</b> Hubungi sekolah kalau Anda masih ingin melanjutkan.</p></div>';
    return '<form class="blok-aksi" id="formDU" novalidate>' + kepala + (u.status === 'Ditolak' ? '<div class="catatan-panitia"><h4>Perlu dikirim ulang</h4><p class="mb0">' + esc(u.catatan) + '</p></div>' : '') + info + (u.bukti ? NC.form.field(Object.assign({}, F_BUKTI, { wajib: true }), '', 'du') : '') + '<button class="btn btn-gold" id="btnDU" data-sibuk="Mengirim…">' + (u.bukti ? 'Kirim bukti pembayaran' : 'Konfirmasi daftar ulang') + '</button></form>';
  }
  /** Formulir kecil di halaman status: pilih berkas, validasi, kirim, lalu tampilkan status terbaru. */
  function pasangFormStatus(sel, btn, fields, kirim, selesai) {
    const form = $(sel); if (!form) return;
    const wadah = {}; let reqId = null;
    pasangSeret(form, fields, wadah);
    form.addEventListener('change', e => { const f = fields.find(x => x.kunci === e.target.name); if (f && e.target.files && e.target.files[0]) { reqId = null; terimaBerkas(form, f, wadah, e.target.files[0]); } });
    form.onsubmit = async e => {
      e.preventDefault();
      const salah = fields.length ? NC.form.validasi(form, fields, wadah) : null;
      if (salah) { salah.focus({ preventScroll: true }); salah.closest('.field').scrollIntoView({ block: 'center' }); return; }
      const berkas = {}; Object.keys(wadah).forEach(k => { berkas[k] = { b64: wadah[k].b64, mime: wadah[k].mime, nama: wadah[k].nama }; });
      await NC.sibuk($(btn), async () => {
        try { const r = await kirim(berkas, { reqId: reqId || (reqId = Date.now().toString(36) + NC.acak(8)) }); tampilHasil(r); NC.toast('ok', selesai); $('#cekHasil h2').focus({ preventScroll: true }); $('#cekHasil').scrollIntoView({ block: 'start' }); } catch (err) { NC.galat(err); }
      });
    };
  }
  const WARNA_STATUS = { Diterima: 'var(--ok)', Ditolak: 'var(--err)', Cadangan: '#7E22CE', 'Perlu Perbaikan': 'var(--warn)' };
  function tampilHasil(r) {
    const L = ['Baru', 'Diverifikasi', 'Keputusan'];
    const tahap = r.status === 'Baru' || r.status === 'Perlu Perbaikan' ? 0 : r.status === 'Diverifikasi' ? 1 : 2;
    $('#cekHasil').innerHTML = '<div class="card pad"><div class="row between wrap"><div><span class="tag-token">' + esc(r.token) + '</span><h2 class="hasil-nama" tabindex="-1">' + esc(r.nama) + '</h2><div class="muted fs13">' + esc(r.periode) + '</div></div><span class="pill s-' + esc(r.status) + '"><span class="dot"></span>' + esc(r.status) + '</span></div>' +
      '<div class="timeline" style="--c:' + (WARNA_STATUS[r.status] || 'var(--gold)') + '">' + L.map((x, i) => '<div class="tl' + (i <= tahap ? ' on' : '') + '"><div class="b">' + ic(i < tahap ? 'check' : i === 2 && tahap === 2 ? (r.status === 'Ditolak' ? 'x' : r.status === 'Cadangan' ? 'hourglass' : 'check') : r.status === 'Perlu Perbaikan' && i === 0 ? 'circle-alert' : 'circle-dot', 'ic-sm') + '</div>' + (i === 2 && tahap === 2 || i === 0 && tahap === 0 ? esc(r.status) : x) + '</div>').join('') + '</div>' +
      (r.catatan ? '<div class="catatan-panitia"><h3>Catatan panitia</h3><p class="mb0">' + esc(r.catatan) + '</p></div>' : '') +
      blokPerbaiki(r) + blokTes(r) + blokDaftarUlang(r) +
      '<div class="hasil-kaki"><button type="button" class="btn btn-outline" id="btnBuktiCek" data-sibuk="Menyiapkan…">Unduh bukti pendaftaran (PDF)</button><p class="muted fs13 mb0">Didaftarkan ' + NC.tglJam(r.tanggal_daftar) + ', diperbarui ' + NC.relatif(r.diperbarui_pada) + '. Nama disamarkan di layar.</p></div></div>';
    $('#btnBuktiCek').onclick = () => unduhBukti($('#btnBuktiCek'), r.token);
    if (r.perbaiki) pasangFormStatus('#formPerbaiki', '#btnPerbaiki', r.perbaiki, (berkas, o) => NC.api('ppdb.perbaiki', { token: r.token, berkas }, o), 'Berkas pengganti terkirim');
    if (r.daftar_ulang) pasangFormStatus('#formDU', '#btnDU', r.daftar_ulang.bukti ? [Object.assign({}, F_BUKTI, { wajib: true })] : [], (b, o) => NC.api('ppdb.daftarulang', { token: r.token, bukti: b.bukti }, o), 'Daftar ulang terkirim');
  }

  // ---------- mulai ----------
  // Isi yang sudah disisipkan api/halaman.js: beranda langsung tergambar tanpa menunggu server Google
  (function isiAwal() {
    const el = $('#nc-awal'); if (!el) return;
    try {
      const a = JSON.parse(el.textContent), t = Math.min(Number(a.t) || 0, Date.now()), c = NC.store.get('boot');
      if (a.d && a.d.settings && t > (Number(NC.ls.get('nc_ubah', 0)) || 0) && (!c || c.t < t)) NC.store.set('boot', a.d, true, t); // pengelola yang baru menyimpan menunggu isi terbaru
    } catch (e) { console.error('Isi awal tidak terbaca:', e); }
  })();
  rute();
  NC.store.swr('boot', () => NC.api('public.boot'), { ttl: 120000, onData: terimaIsi, onError: () => NC.toast('warn', 'Menampilkan data tersimpan', 'Server belum merespons, data akan diperbarui otomatis.') })
    .catch(gagalMuat);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && D) NC.store.swr('boot', () => NC.api('public.boot'), { ttl: 120000, onData: terimaIsi }).catch(() => { }); });
})();
