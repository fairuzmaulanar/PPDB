/* ==========================================================================
   Landing page publik + PPDB (formulir dinamis, sukses/token, cek status)
   Data: NC.store.swr → tampil instan dari cache, segarkan di latar (SWR).
   ========================================================================== */
(function () {
  'use strict';
  const { $, $$, esc, ic } = NC;
  const SEKSI = ['beranda', 'jenjang', 'sambutan', 'profil', 'unggulan', 'prestasi', 'fasilitas', 'ekskul', 'kegiatan', 'video', 'guru', 'testimoni', 'berita', 'agenda', 'ppdb', 'biaya', 'faq', 'mitra', 'kontak'];
  /** Menu berkelompok (dropdown desktop & laci HP): [id seksi/rute, label, ikon] */
  const GRUP = [
    ['Profil', [['sambutan', 'Sambutan Kepala Sekolah', 'user-round'], ['profil', 'Tentang Kami & Visi Misi', 'school'], ['guru', 'Guru & Tenaga Pendidik', 'users'], ['fasilitas', 'Fasilitas', 'building-2']]],
    ['Akademik', [['jenjang', 'Jenjang Pendidikan', 'backpack'], ['unggulan', 'Program Unggulan', 'sparkles'], ['prestasi', 'Prestasi', 'trophy'], ['ekskul', 'Ekstrakurikuler', 'palette']]],
    ['Kabar', [['berita', 'Berita', 'newspaper'], ['agenda', 'Agenda Sekolah', 'calendar-days'], ['kegiatan', 'Galeri Kegiatan', 'camera'], ['video', 'Video Profil', 'circle-play']]],
    ['PPDB', [['ppdb', 'Info PPDB', 'megaphone'], ['biaya', 'Biaya Pendidikan', 'wallet'], ['faq', 'Tanya Jawab', 'circle-help'], ['daftar', 'Formulir Pendaftaran', 'clipboard-list'], ['cek', 'Cek Status', 'search']]]
  ];
  const SEMBUNYI = new Set();
  let D = null, heroI = 0, heroT = null, hitungT = null;
  NC.store.ns = 'pub';
  NC.pasangPWA();

  // ---------- kerangka statis (ikon) ----------
  $('#btnMenu').innerHTML = ic('menu');
  $('#navWa').innerHTML = ic('message-circle');
  $('#fabWa').innerHTML = ic('message-circle');
  $('#prsKiri').innerHTML = ic('chevron-left');
  $('#prsKanan').innerHTML = ic('chevron-right');
  $('#menuHp [data-tutup]').innerHTML = ic('x');
  $('#brandLogo').innerHTML = ic('graduation-cap');
  const ikonTema = () => { const g = NC.tema.sekarang() === 'dark'; $('#btnTema').innerHTML = ic(g ? 'sun' : 'moon'); const m = $('#mTema'); if (m) m.innerHTML = ic(g ? 'sun' : 'moon') + (g ? 'Mode terang' : 'Mode gelap'); };
  ikonTema();
  $('#btnTema').onclick = () => { NC.tema.ganti(); ikonTema(); };
  document.addEventListener('nc-tema', ikonTema);

  // ---------- brand & warna ----------
  function brand(s) {
    const r = document.documentElement.style;
    if (/^#[0-9a-f]{6}$/i.test(s.warna_primer || '')) { r.setProperty('--navy', s.warna_primer); }
    if (/^#[0-9a-f]{6}$/i.test(s.warna_aksen || '')) { r.setProperty('--gold', s.warna_aksen); }
    NC.tema.init(s.mode_default || 'terang'); ikonTema(); // hormati pilihan pengunjung; selain itu pakai bawaan sekolah
    $('#brandNama').textContent = s.nama_sekolah || 'Sekolah';
    $('#brandSub').textContent = [s.jenjang, s.akreditasi ? 'Akreditasi ' + s.akreditasi : ''].filter(Boolean).join(' · ');
    $('#brandLogo').innerHTML = s.logo_id ? NC.img(s.logo_id, 'Logo ' + (s.nama_sekolah || ''), 160) : ic('graduation-cap');
    document.title = (s.nama_sekolah || 'Sekolah') + ' — ' + (s.tagline || 'Profil & PPDB');
    const md = $('meta[name="description"]'); if (md && s.deskripsi) md.content = s.deskripsi.slice(0, 160);
  }
  const waNo = () => (D && (D.settings.wa_admin || (D.kontak || {}).whatsapp)) || '';

  // ---------- render bagian beranda ----------
  function topbar() {
    const k = D.kontak || {}, s = k.sosmed || {};
    $('#tbKiri').innerHTML = [k.alamat && '<span>' + ic('map-pin', 'ic-sm') + esc(k.alamat) + '</span>', k.telepon && '<a href="tel:' + esc(k.telepon.replace(/[^\d+]/g, '')) + '">' + ic('phone', 'ic-sm') + esc(k.telepon) + '</a>', k.email && '<a href="mailto:' + esc(k.email) + '">' + ic('mail', 'ic-sm') + esc(k.email) + '</a>'].filter(Boolean).join('');
    $('#tbKanan').innerHTML = ['instagram', 'youtube', 'facebook'].filter(x => s[x]).map(x => '<a href="' + esc(s[x]) + '" target="_blank" rel="noopener" aria-label="' + x + '">' + ic(x, 'ic-sm') + '</a>').join('');
  }

  // ---------- utilitas tampilan ----------
  const pad2 = n => String(n).padStart(2, '0');
  const hariIni = () => { const t = new Date(); return t.getFullYear() + '-' + pad2(t.getMonth() + 1) + '-' + pad2(t.getDate()); };
  const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const GELAR = /^(ibu|bapak|bpk|pak|bu|dr|drs|dra|hj|h|ir|prof|kh|ust|ustadz|ustadzah)\.?$/i;
  function inisial(nama) {
    const k = String(nama || '').split(',')[0].split(/\s+/).filter(w => w && !GELAR.test(w) && !/\./.test(w));
    return ((k[0] || '?')[0] + ((k[1] || '')[0] || '')).toUpperCase();
  }
  function avatar(nama, uk) {
    let h = 0; for (const c of String(nama || '')) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return '<span class="av av-' + (uk || 'md') + ' av-w' + (h % 5) + '" aria-hidden="true">' + esc(inisial(nama)) + '</span>';
  }
  const ikonAda = n => !!(n && (window.NC_ICONS || {})[n]);
  const idYoutube = v => { const m = String(v || '').match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([A-Za-z0-9_-]{11})/); return m ? m[1] : ''; };
  const linkKunjungan = () => { const wa = waNo(); return wa ? NC.waLink(wa, 'Halo, saya ingin menjadwalkan kunjungan ke ' + ((D && D.settings.nama_sekolah) || 'sekolah') + '. Nama: … Jenjang yang diminati: …') : '#/kontak'; };
  const atrKunjungan = () => waNo() ? ' target="_blank" rel="noopener"' : '';
  /** Sembunyikan seksi kosong beserta tautan menunya. */
  function tampilSeksi(id, ada) {
    const el = document.getElementById(id); if (el) el.hidden = !ada;
    if (ada) SEMBUNYI.delete(id); else SEMBUNYI.add(id);
  }

  // ---------- hero: foto penuh + identitas + 2 ajakan ----------
  function hero() {
    const s = D.settings, p = D.ppdb || {};
    const list = D.hero.length ? D.hero : [{ judul: s.tagline || s.nama_sekolah, subjudul: s.deskripsi, gambar_id: (D.profil || {}).gambar_id }];
    if (heroI >= list.length) heroI = 0;
    const h = list[heroI];
    const identitas = [s.jenjang, s.kota].filter(Boolean).join(' · ');
    const cta = p.buka ? ['#/daftar', 'Daftar PPDB ' + (p.periode.tahun_ajaran || '')] : ['#/ppdb', 'Info PPDB'];
    const ekstra = h.cta_label && h.cta_link && !/#\/(daftar|ppdb|cek)$/.test(h.cta_link) ? '<a class="hero-link" href="' + esc(h.cta_link) + '">' + esc(h.cta_label) + ic('arrow-right', 'ic-sm') + '</a>' : '';
    const chips = [
      p.buka ? '<span class="hero-chip ok"><span class="dot"></span>PPDB ' + esc(p.periode.tahun_ajaran || '') + ' dibuka</span>' : '',
      s.akreditasi ? '<span class="hero-chip">' + ic('badge-check', 'ic-sm') + 'Akreditasi ' + esc(s.akreditasi) + '</span>' : '',
      s.tahun_berdiri ? '<span class="hero-chip">' + ic('landmark', 'ic-sm') + 'Berdiri sejak ' + esc(s.tahun_berdiri) + '</span>' : ''
    ].join('');
    $('#heroTeks').innerHTML = (identitas ? '<p class="hero-id">' + ic('map-pin', 'ic-sm') + esc(identitas) + '</p>' : '') +
      '<h1>' + esc(h.judul || '') + '</h1><p class="hero-sub">' + esc(h.subjudul || '') + '</p>' +
      '<div class="hero-cta"><a class="btn btn-gold btn-pill" href="' + cta[0] + '">' + ic('clipboard-list') + esc(cta[1].trim()) + '</a>' +
      '<a class="btn btn-kaca btn-pill" href="' + esc(linkKunjungan()) + '"' + atrKunjungan() + '>' + ic('calendar-check') + 'Jadwalkan Kunjungan</a>' + ekstra + '</div>' +
      (chips ? '<div class="hero-chips">' + chips + '</div>' : '');
    const bg = $('#heroBg'), kunci = list.map(x => x.gambar_id || '').join('|');
    if (bg.dataset.k !== kunci) {
      bg.dataset.k = kunci;
      bg.innerHTML = list.map((x, i) => '<div class="hero-slide" data-i="' + i + '">' + (i === 0 ? (NC.img(x.gambar_id, '', 1920) || '').replace('loading="lazy"', 'loading="eager" fetchpriority="high"') : NC.img(x.gambar_id, '', 1920)) + '</div>').join('');
    }
    $$('.hero-slide', bg).forEach(e => e.classList.toggle('aktif', +e.dataset.i === heroI));
    $('#heroDots').innerHTML = list.length > 1 ? list.map((x, i) => '<button aria-label="Slide ' + (i + 1) + '" aria-current="' + (i === heroI) + '" data-i="' + i + '"></button>').join('') : '';
    clearTimeout(heroT);
    if (list.length > 1 && !matchMedia('(prefers-reduced-motion: reduce)').matches) heroT = setTimeout(() => { heroI = (heroI + 1) % list.length; hero(); }, 7000);
  }
  $('#heroDots').onclick = e => { const b = e.target.closest('button'); if (b) { heroI = +b.dataset.i; hero(); } };

  // ---------- fakta resmi (pengganti kartu keunggulan generik) ----------
  function fakta() {
    const s = D.settings, ak = String(s.akreditasi || ''), m = ak.match(/\(([^)]+)\)/);
    const it = [
      s.tahun_berdiri && ['landmark', s.tahun_berdiri, 'Tahun berdiri'],
      ak && ['badge-check', ak.replace(/\s*\(.*\)/, ''), 'Akreditasi' + (m ? ' ' + m[1] : '')],
      s.stat_siswa && ['users', s.stat_siswa, 'Siswa aktif'],
      s.stat_guru && ['graduation-cap', s.stat_guru, 'Guru & tenaga pendidik'],
      s.stat_prestasi && ['trophy', s.stat_prestasi, 'Prestasi diraih']
    ].filter(Boolean);
    $('#faktaIsi').innerHTML = it.map(x => '<div class="fk"><span class="fk-ic">' + ic(x[0]) + '</span><div><b>' + esc(x[1]) + '</b><small>' + esc(x[2]) + '</small></div></div>').join('');
    $('#faktaIsi').closest('.fakta').hidden = !it.length;
  }

  // ---------- jenjang ----------
  function jenjang() {
    const L = D.jenjang || [];
    tampilSeksi('jenjang', L.length);
    $('#jjgIsi').innerHTML = L.map(j => {
      const sk = j.singkatan || '', adaBiaya = sk && D.biaya.some(b => b.kategori === sk);
      return '<article class="card jjg"><div class="jjg-media' + (j.gambar_id ? '' : ' tanpa') + '">' + (NC.img(j.gambar_id, j.nama, 900) || '<span class="jjg-huruf">' + esc(sk || String(j.nama).slice(0, 2)) + '</span>') +
        (j.usia ? '<span class="jjg-usia">' + ic('user-round', 'ic-sm') + esc(j.usia) + '</span>' : '') + '</div>' +
        '<div class="bd"><h3>' + esc(j.nama) + (sk ? ' <span class="muted">(' + esc(sk) + ')</span>' : '') + '</h3><p>' + esc(j.deskripsi) + '</p><ul class="jjg-info">' +
        (j.kurikulum ? '<li>' + ic('book-open', 'ic-sm') + '<span>' + esc(j.kurikulum) + '</span></li>' : '') + (j.jam_belajar ? '<li>' + ic('clock', 'ic-sm') + '<span>' + esc(j.jam_belajar) + '</span></li>' : '') + '</ul>' +
        '<div class="jjg-aksi"><a class="btn btn-navy btn-sm" href="#/daftar">Daftar' + (sk ? ' ' + esc(sk) : '') + '</a>' + (adaBiaya ? '<button type="button" class="btn btn-ghost btn-sm" data-biaya="' + esc(sk) + '">Lihat biaya' + ic('arrow-right', 'ic-sm') + '</button>' : '') + '</div></div></article>';
    }).join('');
  }
  $('#jjgIsi').onclick = e => { const b = e.target.closest('[data-biaya]'); if (b) bukaBiaya(b.dataset.biaya); };

  // ---------- sambutan kepala sekolah ----------
  function sambutan() {
    const s = D.settings, ada = !!(s.kepsek_sambutan && s.kepsek_nama);
    tampilSeksi('sambutan', ada);
    if (!ada) return;
    const par = String(s.kepsek_sambutan).split(/\n\s*\n/).map(x => x.trim()).filter(Boolean), jab = s.kepsek_jabatan || 'Kepala Sekolah';
    const isiPar = n => par.slice(0, n).map(x => '<p>' + esc(x) + '</p>').join('');
    $('#sbtIsi').innerHTML = '<div class="sambutan"><figure class="sbt-foto">' + (NC.img(s.kepsek_foto_id, s.kepsek_nama, 800) || '<div class="sbt-ph">' + avatar(s.kepsek_nama, 'xl') + '</div>') +
      '<figcaption><b>' + esc(s.kepsek_nama) + '</b><small>' + esc(jab) + '</small></figcaption></figure>' +
      '<div class="sbt-teks"><span class="eyebrow">Sambutan ' + esc(jab) + '</span><h2>Selamat datang di ' + esc(s.nama_sekolah) + '</h2>' +
      '<div class="sbt-kutip"><span class="sbt-q">' + ic('quote') + '</span><div id="sbtPar">' + isiPar(2) + '</div></div>' +
      (par.length > 2 ? '<button type="button" class="btn btn-outline btn-sm" id="sbtLebih" aria-expanded="false">Baca sambutan lengkap' + ic('chevron-down') + '</button>' : '') +
      '<p class="sbt-ttd">' + esc(s.kepsek_nama) + '<small>' + esc(jab) + ', ' + esc(s.nama_sekolah) + '</small></p></div></div>';
    const b = $('#sbtLebih');
    if (b) b.onclick = () => { const buka = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', String(buka)); $('#sbtPar').innerHTML = isiPar(buka ? par.length : 2); b.innerHTML = (buka ? 'Tutup' : 'Baca sambutan lengkap') + ic(buka ? 'chevron-up' : 'chevron-down'); };
  }

  // ---------- program unggulan ----------
  function keunggulan() {
    const k = D.settings.keunggulan || [];
    tampilSeksi('unggulan', k.length);
    $('#keunggulan').innerHTML = k.map(x => '<article class="card ung"><span class="ung-ic">' + ic(ikonAda(x.ikon) ? x.ikon : 'star') + '</span><h3>' + esc(x.judul) + '</h3><p>' + esc(x.teks) + '</p></article>').join('');
  }

  function profil() {
    const p = D.profil || {}, s = D.settings;
    if (!p.judul && !p.isi) { $('#profilIsi').innerHTML = kosong('school', 'Profil belum diisi', 'Profil sekolah akan tampil di sini.'); return; }
    const misi = String(p.misi || '').split('\n').filter(Boolean);
    const isi = String(p.isi || ''), pendek = isi.length > 320 ? isi.slice(0, 320).replace(/\s+\S*$/, '') + '…' : isi;
    $('#profilIsi').innerHTML = '<div class="profil"><div class="profil-foto">' + (NC.img(p.gambar_id, 'Gedung sekolah', 1000) || '<div class="thumb-ph" style="height:100%">' + ic('building-2', 'ic-lg') + '</div>') +
      (s.akreditasi ? '<div class="lencana"><small>Akreditasi</small>' + esc(s.akreditasi) + '</div>' : '') + '</div><div><span class="eyebrow">Profil Sekolah</span><h2>' + esc(p.judul) + '</h2>' +
      '<div id="profilTeks">' + NC.paragraf(pendek) + '</div>' +
      '<div class="visi-misi">' + (p.visi ? '<div class="vm"><h3>' + ic('target') + 'Visi</h3><p class="mb0">' + esc(p.visi) + '</p></div>' : '') +
      (misi.length ? '<div class="vm"><h3>' + ic('list-checks') + 'Misi</h3><ul>' + misi.map(m => '<li>' + ic('circle-check', 'ic-sm') + '<span>' + esc(m) + '</span></li>').join('') + '</ul></div>' : '') + '</div>' +
      (isi.length > 320 ? '<button class="btn btn-navy" id="btnLebih">Selengkapnya' + ic('chevron-down') + '</button>' : '') + '</div></div>';
    const b = $('#btnLebih');
    if (b) b.onclick = () => { const buka = b.dataset.buka !== '1'; b.dataset.buka = buka ? '1' : ''; $('#profilTeks').innerHTML = NC.paragraf(buka ? isi : pendek); b.innerHTML = (buka ? 'Tutup' : 'Selengkapnya') + ic(buka ? 'chevron-up' : 'chevron-down'); };
  }

  function fasilitas() {
    // Foto opsional: bila sebagian fasilitas berfoto, semua kartu memakai tata letak berfoto agar seragam
    const adaFoto = D.fasilitas.some(f => f.gambar_id);
    $('#fasIsi').innerHTML = D.fasilitas.length ? D.fasilitas.map(f => {
      const ikon = '<div class="ikon">' + ic(f.ikon && (window.NC_ICONS || {})[f.ikon] ? f.ikon : 'building-2') + '</div><h3>' + esc(f.nama) + '</h3><p>' + esc(f.deskripsi) + '</p>';
      return adaFoto ? '<article class="card fas ada-foto"><div class="fas-foto">' + (NC.img(f.gambar_id, f.nama, 700) || '') + '</div><div class="fas-bd">' + ikon + '</div></article>' : '<article class="card fas">' + ikon + '</article>';
    }).join('') : kosong('building-2', 'Belum ada fasilitas', 'Data fasilitas akan tampil di sini.');
  }

  function prestasi() {
    $('#prsIsi').innerHTML = D.prestasi.length ? D.prestasi.map(p => '<article class="card prs"><div class="media">' + (NC.img(p.gambar_id, p.judul, 700) || '<div class="thumb-ph" style="height:100%">' + ic('trophy', 'ic-lg') + '</div>') + '<span class="pill tk-' + esc(String(p.tingkat).replace(/\W/g, '')) + '">' + ic('medal', 'ic-sm') + esc(p.tingkat) + '</span></div><div class="bd"><span class="muted fs13">' + esc(p.tahun) + '</span><h3>' + esc(p.judul) + '</h3><p>' + esc(p.deskripsi) + '</p></div></article>').join('') : kosong('trophy', 'Belum ada prestasi', 'Prestasi siswa dan guru akan tampil di sini.');
    $$('.tk-Internasional,.tk-Nasional,.tk-Provinsi,.tk-KabupatenKota', $('#prsIsi')).forEach(x => x.style.setProperty('--c', { 'tk-Internasional': 'var(--st-cadangan)', 'tk-Nasional': 'var(--gold-text)', 'tk-Provinsi': 'var(--st-baru)', 'tk-KabupatenKota': 'var(--st-terima)' }[x.classList[1]]));
  }
  const geser = arah => { const c = $('#prsIsi'), k = c.querySelector('.prs'); c.scrollBy({ left: arah * ((k ? k.offsetWidth : 300) + 16), behavior: 'smooth' }); };
  $('#prsKiri').onclick = () => geser(-1);
  $('#prsKanan').onclick = () => geser(1);

  function kegiatan() {
    $('#kgtIsi').innerHTML = D.kegiatan.length ? D.kegiatan.map((k, i) => '<button class="gal" data-i="' + i + '" aria-label="Lihat foto ' + esc(k.nama) + '">' + (NC.img(k.gambar_id, k.nama, 800) || '<div class="thumb-ph" style="aspect-ratio:4/3">' + ic('camera', 'ic-lg') + '</div>') + '<span class="cap"><b>' + esc(k.nama) + '</b><small>' + NC.tgl(k.tanggal) + '</small></span></button>').join('') : kosong('camera', 'Belum ada kegiatan', 'Dokumentasi kegiatan akan tampil di sini.');
  }
  $('#kgtIsi').onclick = e => {
    const b = e.target.closest('.gal'); if (!b) return;
    const k = D.kegiatan[+b.dataset.i];
    NC.dialog({ judul: k.nama, cls: 'lebar lightbox', isi: (NC.img(k.gambar_id, k.nama, 1600) || '') + '<p class="muted mt0" style="margin-top:14px">' + NC.tgl(k.tanggal, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) + '</p><p class="mb0">' + esc(k.deskripsi) + '</p>' });
  };

  // ---------- ekstrakurikuler ----------
  let katEks = 'Semua';
  function ekskul() {
    const L = D.ekskul || [];
    tampilSeksi('ekskul', L.length);
    if (!L.length) return;
    const kat = ['Semua'].concat([...new Set(L.map(e => e.kategori).filter(Boolean))]);
    if (!kat.includes(katEks)) katEks = 'Semua';
    $('#eksFilter').innerHTML = kat.length > 2 ? kat.map(k => '<button type="button" class="chip" aria-pressed="' + (k === katEks) + '" data-k="' + esc(k) + '">' + esc(k) + '</button>').join('') : '';
    $('#eksIsi').innerHTML = L.filter(e => katEks === 'Semua' || e.kategori === katEks).map(e => '<article class="card eks">' + (e.gambar_id ? '<div class="eks-foto">' + NC.img(e.gambar_id, e.nama, 600) + '</div>' : '') +
      '<div class="eks-h"><span class="eks-ic">' + ic(ikonAda(e.ikon) ? e.ikon : 'star') + '</span><div><h3>' + esc(e.nama) + '</h3>' + (e.kategori ? '<small>' + esc(e.kategori) + '</small>' : '') + '</div></div>' +
      (e.deskripsi ? '<p>' + esc(e.deskripsi) + '</p>' : '') + (e.jadwal ? '<span class="eks-jadwal">' + ic('calendar-days', 'ic-sm') + esc(e.jadwal) + '</span>' : '') + '</article>').join('');
  }
  $('#eksFilter').onclick = e => { const b = e.target.closest('[data-k]'); if (b) { katEks = b.dataset.k; ekskul(); } };

  // ---------- video profil (lite embed: gambar dulu, iframe saat diklik) ----------
  function video() {
    const s = D.settings, id = idYoutube(s.video_profil);
    tampilSeksi('video', !!id);
    if (!id) return;
    $('#vidIsi').innerHTML = '<div class="vid-teks"><span class="eyebrow">Video Profil</span><h2>Lihat suasana belajar di ' + esc(s.nama_sekolah) + '</h2><p>' + esc(s.kunjungan_info || 'Kenali ruang kelas, laboratorium, dan kegiatan siswa kami dari dekat.') + '</p>' +
      '<a class="btn btn-gold btn-pill" href="' + esc(linkKunjungan()) + '"' + atrKunjungan() + '>' + ic('calendar-check') + 'Jadwalkan Kunjungan</a></div>' +
      '<div class="vid-box" id="vidBox"><button type="button" class="vid-play" id="vidPlay" aria-label="Putar video profil sekolah"><img src="https://i.ytimg.com/vi/' + id + '/hqdefault.jpg" alt="" loading="lazy" decoding="async"><span class="vid-ikon">' + ic('play') + '</span></button></div>';
    $('#vidPlay').onclick = () => { $('#vidBox').innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0" title="Video profil ' + esc(s.nama_sekolah) + '" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>'; };
  }

  // ---------- guru & tenaga pendidik ----------
  let guruSemua = false;
  function guru() {
    const L = D.guru || [];
    tampilSeksi('guru', L.length);
    if (!L.length) return;
    $('#guruIsi').innerHTML = L.slice(0, guruSemua ? L.length : 8).map(g => '<article class="card gru"><div class="gru-foto">' + (NC.img(g.gambar_id, g.nama, 500) || avatar(g.nama, 'lg')) + '</div>' +
      '<h3>' + esc(g.nama) + '</h3>' + (g.jabatan ? '<p class="gru-jab">' + esc(g.jabatan) + '</p>' : '') + (g.mapel ? '<span class="pill p-gold">' + esc(g.mapel) + '</span>' : '') + (g.pendidikan ? '<small>' + esc(g.pendidikan) + '</small>' : '') + '</article>').join('') +
      (L.length > 8 && !guruSemua ? '<div class="semua"><button type="button" class="btn btn-outline" id="guruLebih">Lihat semua ' + L.length + ' pendidik' + ic('chevron-down') + '</button></div>' : '');
    const b = $('#guruLebih'); if (b) b.onclick = () => { guruSemua = true; guru(); };
  }

  // ---------- testimoni ----------
  function testimoni() {
    const L = D.testimoni || [];
    tampilSeksi('testimoni', L.length);
    $('#tstIsi').innerHTML = L.map(t => '<figure class="card tst"><span class="tst-q">' + ic('quote') + '</span><blockquote>' + esc(t.isi) + '</blockquote><figcaption>' +
      (t.gambar_id ? '<span class="av av-md">' + NC.img(t.gambar_id, t.nama, 200) + '</span>' : avatar(t.nama, 'md')) + '<div><b>' + esc(t.nama) + '</b><small>' + esc(t.peran) + '</small></div></figcaption></figure>').join('');
  }

  function kartuBerita(b, utama) {
    return '<a class="card brt' + (utama ? ' utama' : '') + '" href="#/berita/' + encodeURIComponent(b.slug) + '"><div class="media">' + (NC.img(b.gambar_id, b.judul, utama ? 1400 : 800) || '<div class="thumb-ph" style="height:100%">' + ic('newspaper', 'ic-lg') + '</div>') + '</div><div class="bd"><div class="meta">' + (b.kategori ? '<span class="pill p-gold">' + esc(b.kategori) + '</span>' : '') + '<span>' + NC.tgl(b.tanggal) + '</span></div><h3>' + esc(b.judul) + '</h3><p>' + esc(b.ringkasan) + '</p><span class="lanjut">Baca selengkapnya' + ic('arrow-right', 'ic-sm') + '</span></div></a>';
  }
  function berita() {
    $('#brtIsi').innerHTML = D.berita.length ? D.berita.slice(0, 5).map((b, i) => kartuBerita(b, i === 0 && D.berita.length > 2)).join('') : kosong('newspaper', 'Belum ada berita', 'Kabar terbaru sekolah akan tampil di sini.');
  }

  // ---------- agenda & ajakan kunjungan ----------
  function agenda() {
    const t = hariIni(), L = (D.agenda || []).filter(a => String(a.tanggal) >= t).slice(0, 5), s = D.settings;
    $('#agdIsi').innerHTML = '<div class="card agd"><h3>' + ic('calendar-days') + 'Agenda Sekolah</h3>' + (L.length ? '<ul class="agd-list">' + L.map(a => {
      const d = new Date(String(a.tanggal).slice(0, 10) + 'T00:00:00');
      return '<li><div class="agd-tgl"><b>' + d.getDate() + '</b><small>' + BULAN[d.getMonth()] + '</small></div><div class="agd-isi"><span class="agd-judul">' + esc(a.judul) + '</span><small>' + [a.waktu, a.lokasi].filter(Boolean).map(esc).join(' · ') + '</small>' + (a.kategori ? '<span class="agd-kat">' + esc(a.kategori) + '</span>' : '') + '</div></li>';
    }).join('') + '</ul>' : '<p class="muted fs13 mb0">Belum ada agenda terdekat.</p>') + '</div>' +
      '<div class="card kunjungan"><span class="kj-ic">' + ic('calendar-check') + '</span><h3>Kunjungi sekolah kami</h3><p>' + esc(s.kunjungan_info || 'Lihat langsung suasana belajar dan bertemu guru kami.') + '</p><a class="btn btn-gold btn-block" href="' + esc(linkKunjungan()) + '"' + atrKunjungan() + '>' + ic('calendar-check') + 'Jadwalkan Kunjungan</a></div>';
  }

  // ---------- biaya: ringkas per jenjang, rincian di dialog ----------
  function biaya() {
    const kat = [...new Set(D.biaya.map(b => b.kategori))];
    tampilSeksi('biaya', kat.length);
    if (!kat.length) return;
    const cari = (rows, re) => rows.find(r => re.test(r.komponen));
    $('#byIsi').innerHTML = '<div class="grid-by">' + kat.map(k => {
      const rows = D.biaya.filter(b => b.kategori === k), spp = cari(rows, /spp|bulanan/i), pangkal = cari(rows, /pangkal|gedung|masuk/i);
      const total = rows.reduce((a, b) => a + (+b.nominal || 0), 0), j = (D.jenjang || []).find(x => x.singkatan === k);
      return '<article class="card by-kartu"><div class="by-h"><span class="by-jj">' + esc(k) + '</span>' + (j ? '<small>' + esc(j.nama) + '</small>' : '') + '</div>' +
        (spp ? '<div class="by-utama"><small>' + esc(spp.komponen) + '</small><b>' + NC.rp(spp.nominal) + '</b><span>per bulan</span></div>' : '') +
        '<ul class="by-list">' + (pangkal ? '<li><span>' + esc(pangkal.komponen) + '</span><b>' + NC.rp(pangkal.nominal) + '</b></li>' : '') + '<li><span>Total biaya awal</span><b>' + NC.rp(total) + '</b></li></ul>' +
        '<button type="button" class="btn btn-outline btn-block" data-biaya="' + esc(k) + '">Lihat rincian biaya</button></article>';
    }).join('') + '</div><p class="by-catat">' + ic('info', 'ic-sm') + '<span>Biaya dapat berubah sewaktu-waktu. Uang pangkal dapat diangsur dan tersedia beasiswa prestasi — lihat <a href="#/faq">tanya jawab</a> atau hubungi bagian keuangan.</span></p>';
  }
  function bukaBiaya(k) {
    const rows = D.biaya.filter(b => b.kategori === k); if (!rows.length) return;
    const total = rows.reduce((a, b) => a + (+b.nominal || 0), 0);
    NC.dialog({ judul: 'Rincian Biaya ' + k, ikon: 'wallet', cls: 'lebar', isi: '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Komponen</th><th>Keterangan</th><th style="text-align:right">Nominal</th></tr></thead><tbody>' +
      rows.map(r => '<tr><td class="fw6">' + esc(r.komponen) + '</td><td class="ket">' + esc(r.keterangan) + '</td><td class="by-nom">' + NC.rp(r.nominal) + '</td></tr>').join('') +
      '<tr class="total"><td>Total biaya awal ' + esc(k) + '</td><td class="ket"></td><td class="by-nom">' + NC.rp(total) + '</td></tr></tbody></table></div><p class="by-catat">' + ic('info', 'ic-sm') + '<span>Biaya dapat berubah sewaktu-waktu. Tersedia skema angsuran & beasiswa.</span></p>',
      kaki: '<button class="btn btn-ghost" data-tutup>Tutup</button><a class="btn btn-gold" href="#/daftar" data-tutup>Daftar Sekarang</a>' });
  }
  $('#byIsi').onclick = e => { const b = e.target.closest('[data-biaya]'); if (b) bukaBiaya(b.dataset.biaya); };

  // ---------- tanya jawab ----------
  function faq() {
    const L = D.faq || [], wa = waNo();
    tampilSeksi('faq', L.length);
    if (!L.length) return;
    $('#faqIsi').innerHTML = '<div class="faq-kiri"><span class="eyebrow">Tanya Jawab</span><h2>Pertanyaan yang sering diajukan</h2><p class="muted">Belum menemukan jawaban? Panitia PPDB siap membantu pada jam layanan.</p>' +
      (wa ? '<a class="btn btn-wa" href="' + NC.waLink(wa, 'Halo panitia PPDB, saya ingin bertanya: ') + '" target="_blank" rel="noopener">' + ic('message-circle') + 'Tanya via WhatsApp</a>' : '<a class="btn btn-outline" href="#/kontak">Hubungi kami</a>') + '</div>' +
      '<div class="faq-list">' + L.map((f, i) => '<details class="faq-it"' + (i === 0 ? ' open' : '') + '><summary><span>' + esc(f.pertanyaan) + '</span>' + ic('chevron-down', 'faq-chev') + '</summary><div class="faq-jwb">' + NC.paragraf(f.jawaban) + '</div></details>').join('') + '</div>';
  }

  // ---------- mitra ----------
  function mitra() {
    const L = D.mitra || [];
    tampilSeksi('mitra', L.length);
    $('#mitraIsi').innerHTML = L.length ? '<p class="mitra-judul">Berkolaborasi dengan</p><div class="mitra-list">' + L.map(m => {
      const isi = m.gambar_id ? NC.img(m.gambar_id, m.nama, 320) : '<span>' + esc(m.nama) + '</span>';
      return /^https?:\/\//i.test(m.tautan || '') ? '<a class="mitra-it" href="' + esc(m.tautan) + '" target="_blank" rel="noopener" title="' + esc(m.nama) + '">' + isi + '</a>' : '<div class="mitra-it" title="' + esc(m.nama) + '">' + isi + '</div>';
    }).join('') + '</div>' : '';
  }

  function ppdbBanner() {
    const p = D.ppdb || {}, per = p.periode;
    clearInterval(hitungT);
    $('#navDaftar').innerHTML = p.buka ? 'Daftar<span class="hide-xs">&nbsp;PPDB</span>' : 'Cek<span class="hide-xs">&nbsp;Status</span>';
    $('#navDaftar').setAttribute('href', p.buka ? '#/daftar' : '#/cek');
    if (p.buka) {
      const persen = per.kuota ? Math.min(100, Math.round(per.terisi / per.kuota * 100)) : 0;
      $('#ppdbIsi').innerHTML = '<div class="banner"><div><span class="pill"><span class="dot"></span>Pendaftaran Dibuka</span><h2>PPDB ' + esc(per.nama) + ' · TA ' + esc(per.tahun_ajaran) + '</h2><p>Daftar secara daring dalam ±10 menit. Token pendaftaran dikirim via email & WhatsApp.</p>' +
        (per.kuota ? '<div class="kuota"><div class="row between fs13"><span>Kuota terisi</span><b>' + NC.angka(per.terisi) + ' / ' + NC.angka(per.kuota) + ' (' + persen + '%)</b></div><div class="bar" role="progressbar" aria-valuenow="' + persen + '" aria-valuemin="0" aria-valuemax="100"><i style="width:' + persen + '%"></i></div></div>' : '') +
        '</div><div class="stack"><div class="fs13" style="opacity:.85">Pendaftaran ditutup dalam</div><div class="hitung" id="hitung"></div><div class="row wrap"><a class="btn btn-gold btn-pill" href="#/daftar">Daftar Sekarang' + ic('arrow-right') + '</a><a class="btn btn-outline btn-pill" style="color:#fff;border-color:rgba(255,255,255,.4)" href="#/cek">Cek Status</a></div></div></div>';
      const tutup = new Date(per.tanggal_tutup.length <= 16 ? per.tanggal_tutup + ':00+07:00' : per.tanggal_tutup).getTime();
      const tik = () => { const s = Math.max(0, tutup - Date.now()), h = $('#hitung'); if (!h) return; h.innerHTML = [[Math.floor(s / 864e5), 'Hari'], [Math.floor(s / 36e5) % 24, 'Jam'], [Math.floor(s / 6e4) % 60, 'Menit']].map(x => '<div><b>' + x[0] + '</b><small>' + x[1] + '</small></div>').join(''); };
      tik(); hitungT = setInterval(tik, 30000);
    } else {
      const n = p.berikutnya;
      $('#ppdbIsi').innerHTML = '<div class="banner tutup"><div><span class="pill" style="--c:#E2E8F0"><span class="dot"></span>Pendaftaran Ditutup</span><h2>Pendaftaran Ditutup</h2><p>' + (n ? 'Gelombang berikutnya (' + esc(n.nama) + ') dibuka ' + NC.tgl(n.tanggal_buka, { day: 'numeric', month: 'long', year: 'numeric' }) + '.' : 'Pantau informasi pembukaan PPDB berikutnya di halaman ini.') + '</p></div><div class="row wrap"><a class="btn btn-gold btn-pill" href="#/cek">Cek Status Pendaftaran</a><a class="btn btn-outline btn-pill" style="color:#fff;border-color:rgba(255,255,255,.4)" href="#/kontak">Tanya Panitia</a></div></div>';
    }
  }

  function kontak() {
    const k = D.kontak || {}, wa = waNo();
    const koord = (v, maks) => { const t = String(v == null ? '' : v).trim().replace(',', '.'); return /^-?\d{1,3}(\.\d+)?$/.test(t) && Math.abs(+t) <= maks ? t : ''; };
    const lat = koord(k.lat, 90), lng = koord(k.lng, 180), q = lat && lng ? lat + ',' + lng : (k.alamat || '');
    const item = (ik, l, v, href) => v ? '<div class="card ktk"><span class="bulat">' + ic(ik) + '</span><div><b>' + l + '</b>' + (href ? '<a href="' + esc(href) + '">' + esc(v) + '</a>' : '<span>' + esc(v) + '</span>') + '</div></div>' : '';
    $('#ktkIsi').innerHTML = '<div class="ktk-list">' + item('map-pin', 'Alamat', k.alamat) + item('phone', 'Telepon', k.telepon, 'tel:' + String(k.telepon || '').replace(/[^\d+]/g, '')) + item('mail', 'Email', k.email, 'mailto:' + (k.email || '')) + item('clock', 'Jam Layanan', k.jam_layanan) +
      (wa ? '<a class="btn btn-block" style="background:#16A34A;color:#fff;min-height:52px" href="' + NC.waLink(wa, 'Halo, saya ingin bertanya tentang ' + (D.settings.nama_sekolah || 'sekolah')) + '" target="_blank" rel="noopener">' + ic('message-circle') + 'Chat WhatsApp Sekolah</a>' : '') + '</div>' +
      '<div class="peta">' + (q ? '<iframe title="Peta lokasi sekolah" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=' + encodeURIComponent(q) + '&z=16&hl=id&output=embed"></iframe><a class="peta-buka" href="https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q) + '" target="_blank" rel="noopener">' + ic('map-pin', 'ic-sm') + 'Petunjuk arah</a>' : '<div class="empty">' + ic('map') + '<p>Lokasi belum diatur.</p></div>') + '</div>';
    ['#navWa', '#fabWa'].forEach(s => { const a = $(s); a.hidden = !wa; if (wa) a.href = NC.waLink(wa); });
  }

  function footer() {
    const s = D.settings, k = D.kontak || {}, so = k.sosmed || {};
    const tautan = arr => arr.filter(x => !SEMBUNYI.has(x[0])).map(x => '<li><a href="#/' + x[0] + '">' + x[1] + '</a></li>').join('');
    const identitas = [s.npsn ? 'NPSN ' + esc(s.npsn) : '', s.akreditasi ? 'Terakreditasi ' + esc(s.akreditasi) : ''].filter(Boolean).join(' · ');
    $('#footer').innerHTML = '<div class="wrap"><div class="foot-grid"><div><div class="row" style="margin-bottom:12px"><span class="brand-logo">' + (s.logo_id ? NC.img(s.logo_id, 'Logo', 160) : ic('graduation-cap')) + '</span><b style="color:#fff;font-family:var(--font-h);font-size:17px">' + esc(s.nama_sekolah) + '</b></div><p>' + esc(s.tagline) + '</p>' +
      (identitas || s.nama_yayasan ? '<p class="foot-id">' + (identitas ? identitas + '<br>' : '') + (s.sk_akreditasi ? '<small>' + esc(s.sk_akreditasi) + '</small><br>' : '') + (s.nama_yayasan ? 'Di bawah naungan ' + esc(s.nama_yayasan) : '') + '</p>' : '') +
      '<div class="foot-sos">' + ['instagram', 'youtube', 'facebook'].filter(x => /^https?:\/\//.test(so[x] || '')).map(x => '<a href="' + esc(so[x]) + '" target="_blank" rel="noopener" aria-label="' + x + '">' + ic(x, 'ic-sm') + '</a>').join('') + '</div></div>' +
      '<div><h3>Jelajahi</h3><ul>' + tautan([['sambutan', 'Sambutan Kepala Sekolah'], ['jenjang', 'Jenjang Pendidikan'], ['guru', 'Guru & Tenaga Pendidik'], ['prestasi', 'Prestasi'], ['ekskul', 'Ekstrakurikuler'], ['berita', 'Berita & Agenda']]) + '</ul></div>' +
      '<div><h3>Kontak</h3><ul>' + (k.alamat ? '<li>' + esc(k.alamat) + '</li>' : '') + (k.telepon ? '<li>' + esc(k.telepon) + '</li>' : '') + (k.email ? '<li><a href="mailto:' + esc(k.email) + '">' + esc(k.email) + '</a></li>' : '') + (k.jam_layanan ? '<li>' + esc(k.jam_layanan) + '</li>' : '') + '</ul></div>' +
      '<div><h3>PPDB</h3><ul>' + tautan([['ppdb', 'Info PPDB'], ['biaya', 'Biaya Pendidikan'], ['faq', 'Tanya Jawab']]) + '<li><a href="#/daftar">Formulir Pendaftaran</a></li><li><a href="#/cek">Cek Status Pendaftaran</a></li><li><a href="#/privasi">Kebijakan Privasi</a></li></ul><button class="btn btn-gold btn-sm" id="btnPasang" hidden style="margin-top:14px">' + ic('download') + 'Pasang Aplikasi</button></div></div>' +
      '<div class="foot-bawah"><span>© ' + new Date().getFullYear() + ' ' + esc(s.nama_sekolah) + (s.npsn ? ' · NPSN ' + esc(s.npsn) : '') + '</span><span><a href="./admin.html">Masuk Pengelola</a>' + (NC.demo ? ' · <b style="color:var(--gold)">Mode Demo</b>' : '') + '</span></div></div>';
    const bp = $('#btnPasang'); bp.hidden = !NC.promptPasang; bp.onclick = NC.pasangAplikasi;
  }
  document.addEventListener('nc-bisa-pasang', () => { const b = $('#btnPasang'); if (b) b.hidden = !NC.promptPasang; });

  function kosong(ik, judul, teks, aksi) { return '<div class="empty" style="grid-column:1/-1"><div class="em-ic">' + ic(ik) + '</div><h3>' + esc(judul) + '</h3><p>' + esc(teks) + '</p>' + (aksi || '') + '</div>'; }

  function renderSemua(d) {
    D = d;
    brand(d.settings); topbar(); hero(); fakta(); jenjang(); sambutan(); profil(); keunggulan(); prestasi(); fasilitas(); ekskul(); kegiatan(); video(); guru(); testimoni(); berita(); agenda(); ppdbBanner(); biaya(); faq(); mitra(); kontak();
    menuUtama(); footer(); menuHp();
    const r = NC.rute(); if (r.path[0] === 'berita' && r.path[1]) halBerita(r.path[1]);
    if (r.path[0] === 'privasi') halPrivasi();
  }

  // ---------- menu seluler ----------
  // ---------- menu utama berkelompok (dropdown) ----------
  const tampak = g => g[1].filter(x => !SEMBUNYI.has(x[0]));
  function menuUtama() {
    $('#menu').innerHTML = '<a href="#/beranda" data-s="beranda">Beranda</a>' + GRUP.map((g, i) => {
      const it = tampak(g); if (!it.length) return '';
      return '<div class="dd" data-g="' + i + '"><button type="button" class="dd-btn" aria-expanded="false" aria-controls="dd' + i + '">' + g[0] + ic('chevron-down', 'ic-sm') + '</button>' +
        '<div class="dd-menu" id="dd' + i + '">' + it.map(x => '<a href="#/' + x[0] + '" data-s="' + x[0] + '">' + ic(x[2]) + '<span>' + x[1] + '</span></a>').join('') + '</div></div>';
    }).join('') + '<a href="#/kontak" data-s="kontak">Kontak</a>';
  }
  menuUtama();
  const tutupDD = () => $$('#menu .dd.buka').forEach(d => { d.classList.remove('buka'); d.querySelector('.dd-btn').setAttribute('aria-expanded', 'false'); });
  $('#menu').addEventListener('click', e => {
    const b = e.target.closest('.dd-btn');
    if (b) { const dd = b.parentElement, buka = !dd.classList.contains('buka'); tutupDD(); if (buka) { dd.classList.add('buka'); b.setAttribute('aria-expanded', 'true'); } return; }
    const a = e.target.closest('.dd-menu a');
    if (a) { tutupDD(); const dd = a.closest('.dd'); dd.classList.add('tutup-paksa'); dd.addEventListener('mouseleave', () => dd.classList.remove('tutup-paksa'), { once: true }); if (document.activeElement) document.activeElement.blur(); }
  });
  document.addEventListener('click', e => { if (!e.target.closest('#menu .dd')) tutupDD(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { const o = $('#menu .dd.buka'); tutupDD(); if (o) o.querySelector('.dd-btn').focus(); } });

  // ---------- menu seluler (laci) ----------
  function menuHp() {
    $('#menuHpIsi').innerHTML = '<a href="#/beranda" data-s="beranda">' + ic('home') + 'Beranda</a>' + GRUP.map(g => {
      const it = tampak(g); if (!it.length) return '';
      return '<p class="menu-hp-grup">' + g[0] + '</p>' + it.map(x => '<a href="#/' + x[0] + '" data-s="' + x[0] + '">' + ic(x[2]) + x[1] + '</a>').join('');
    }).join('') + '<p class="menu-hp-grup">Lainnya</p><a href="#/kontak" data-s="kontak">' + ic('phone') + 'Kontak & Lokasi</a>';
    $('#menuHpIsi').insertAdjacentHTML('beforeend', '<button type="button" class="menu-hp-tema" id="mTema"></button>');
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
    $$('#menu a').forEach(a => a.classList.toggle('aktif', a.dataset.s === e.target.id));
    $$('#menu .dd').forEach(d => d.classList.toggle('aktif', !!d.querySelector('a[data-s="' + e.target.id + '"]')));
  }), { rootMargin: '-45% 0px -50% 0px' }) : null;
  if (io) SEKSI.forEach(s => { const el = document.getElementById(s); if (el) io.observe(el); });

  // ---------- router ----------
  let viewAktif = 'vHome';
  function tampil(id) {
    document.body.dataset.v = id;
    if (viewAktif === id) return false;
    NC.transisi(() => { $$('.view').forEach(v => { v.hidden = v.id !== id; }); });
    viewAktif = id;
    return true;
  }
  function rute() {
    const r = NC.rute(), p = r.path[0] || '';
    if (p === 'daftar') { tampil('vDaftar'); scrollTo(0, 0); halDaftar(); document.title = 'Formulir PPDB — ' + ((D && D.settings.nama_sekolah) || ''); }
    else if (p === 'cek') { tampil('vCek'); scrollTo(0, 0); halCek(r.q.t); document.title = 'Cek Status PPDB — ' + ((D && D.settings.nama_sekolah) || ''); }
    else if (p === 'berita' && r.path[1]) { tampil('vBerita'); scrollTo(0, 0); halBerita(r.path[1]); }
    else if (p === 'privasi') { tampil('vPrivasi'); scrollTo(0, 0); halPrivasi(); }
    else {
      const ganti = tampil('vHome');
      if (D) brand(D.settings);
      const el = SEKSI.includes(p) && document.getElementById(p);
      requestAnimationFrame(() => { if (el) el.scrollIntoView({ block: 'start' }); else if (ganti) scrollTo(0, 0); });
    }
  }
  window.addEventListener('hashchange', rute);

  // ---------- detail berita ----------
  function halBerita(slug) {
    const v = $('#vBerita');
    if (!D) { v.innerHTML = '<div class="artikel"><div class="skel" style="height:40px;width:70%;margin-bottom:16px"></div><div class="skel" style="aspect-ratio:16/9"></div></div>'; return; }
    const b = D.berita.find(x => x.slug === slug);
    if (!b) { v.innerHTML = '<div class="artikel">' + kosong('newspaper', 'Berita tidak ditemukan', 'Berita mungkin sudah dihapus atau dipindahkan.', '<a class="btn btn-gold" href="#/berita">Lihat semua berita</a>') + '</div>'; return; }
    document.title = b.judul + ' — ' + D.settings.nama_sekolah;
    const lain = D.berita.filter(x => x.slug !== slug).slice(0, 3);
    v.innerHTML = '<article class="artikel"><nav class="crumb" aria-label="Breadcrumb"><a href="#/">Beranda</a>' + ic('chevron-right', 'ic-sm') + '<a href="#/berita">Berita</a>' + ic('chevron-right', 'ic-sm') + '<span class="trunc" style="max-width:240px">' + esc(b.judul) + '</span></nav>' +
      (b.kategori ? '<span class="pill p-gold">' + esc(b.kategori) + '</span>' : '') + '<h1 style="margin-top:12px">' + esc(b.judul) + '</h1><div class="row wrap muted fs13">' + ic('calendar', 'ic-sm') + NC.tgl(b.tanggal, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) + (b.penulis ? ' · ' + ic('user', 'ic-sm') + esc(b.penulis) : '') + '</div>' +
      (b.gambar_id ? '<div class="sampul">' + NC.img(b.gambar_id, b.judul, 1600) + '</div>' : '<div style="height:24px"></div>') + '<div class="isi">' + NC.paragraf(b.isi || b.ringkasan) + '</div>' +
      '<div class="row wrap" style="margin-top:28px"><a class="btn btn-outline" href="#/berita">' + ic('arrow-left') + 'Kembali ke berita</a><a class="btn btn-ghost" target="_blank" rel="noopener" href="' + NC.waLink('', b.judul + ' — ' + location.href) + '">' + ic('send') + 'Bagikan</a></div>' +
      (lain.length ? '<h2 style="margin-top:48px;font-size:22px">Berita lainnya</h2><div class="grid-berita">' + lain.map(x => kartuBerita(x)).join('') + '</div>' : '') + '</article>';
  }

  // ---------- FORMULIR PPDB ----------
  const F = { fields: [], periode: null, step: 0, nilai: {}, berkas: {}, versi: 0, siap: false };
  const kunciDraft = () => 'nc_draft_' + (F.periode ? F.periode.id : 'x');
  const simpanDraft = NC.debounce(() => NC.ls.set(kunciDraft(), F.nilai), 400);

  function kerangkaHal(eyebrow, judul, sub, isi) {
    return '<div class="hal"><div class="hal-kartu"><div class="hal-h"><span class="eyebrow">' + eyebrow + '</span><h1>' + judul + '</h1><p>' + sub + '</p></div>' + isi + '</div></div>';
  }
  function halDaftar() {
    const v = $('#vDaftar');
    if (!F.siap) v.innerHTML = kerangkaHal('PPDB Online', 'Formulir Pendaftaran', 'Memuat formulir…', '<div class="card form-bd"><div class="skel" style="height:14px;width:40%;margin-bottom:22px"></div>' + '<div class="skel" style="height:44px;margin-bottom:16px"></div>'.repeat(4) + '</div>');
    NC.store.swr('form', () => NC.api('public.form'), { ttl: 20000, onData: d => terimaForm(d), onError: NC.galat }).catch(e => {
      v.innerHTML = kerangkaHal('PPDB Online', 'Formulir Pendaftaran', '', '<div class="card tutup-box">' + kosong('wifi-off', 'Formulir belum dapat dimuat', e.message, '<button class="btn btn-gold" data-muat-ulang>' + ic('refresh-cw') + 'Coba lagi</button>') + '</div>');
    });
  }
  function terimaForm(d) {
    if (NC.rute().path[0] !== 'daftar') return;
    if (F.siap && !d.buka === !F.periode && d.versi === F.versi && d.periode && F.periode && d.periode.id === F.periode.id) return;
    const v = $('#vDaftar');
    if (!d.buka) {
      F.siap = true; F.periode = null;
      const n = d.berikutnya;
      v.innerHTML = kerangkaHal('PPDB Online', 'Pendaftaran Ditutup', 'Terima kasih atas minat Anda.', '<div class="card tutup-box"><div class="empty"><div class="em-ic">' + ic('lock') + '</div><h3>Pendaftaran sedang ditutup</h3><p>' + (n ? 'Gelombang berikutnya <b>' + esc(n.nama) + '</b> dibuka ' + NC.tgl(n.tanggal_buka, { day: 'numeric', month: 'long', year: 'numeric' }) + '.' : 'Silakan pantau pengumuman pembukaan PPDB berikutnya.') + '</p><div class="row wrap" style="justify-content:center"><a class="btn btn-gold" href="#/cek">Cek Status Pendaftaran</a><a class="btn btn-outline" href="#/">Kembali ke Beranda</a></div></div></div>');
      return;
    }
    if (F.siap && F.periode) F.nilai = Object.assign(F.nilai, NC.form.nilai($('#vDaftar'), F.fields));
    F.fields = d.fields; F.periode = d.periode; F.versi = d.versi; F.siap = true; F.mulai = F.mulai || Date.now();
    F.nilai = Object.assign(NC.ls.get(kunciDraft(), {}) || {}, F.nilai);
    F.bagian = NC.form.bagian(F.fields);
    if (F.step > F.bagian.length) F.step = 0;
    renderStep();
  }
  function renderStep() {
    const v = $('#vDaftar'), n = F.bagian.length, tinjau = F.step === n;
    const bagian = F.bagian[F.step];
    let isi;
    if (tinjau) {
      isi = '<div class="ringkas">' + F.bagian.map(b => '<h3>' + esc(b.nama) + '</h3>' + b.fields.map(f => '<div><span class="k">' + esc(f.label) + '</span><span class="v">' + (f.tipe === 'file' ? (F.berkas[f.kunci] ? ic('paperclip', 'ic-sm') + ' ' + esc(F.berkas[f.kunci].nama) + ' (' + NC.ukuran(F.berkas[f.kunci].ukuran) + ')' : '<span class="muted">—</span>') : esc(F.nilai[f.kunci] || '—')) + '</span></div>').join('')).join('') + '</div><p class="help" style="margin-top:16px">' + ic('info', 'ic-sm') + ' Pastikan data sudah benar. Setelah dikirim, Anda akan menerima token pendaftaran.</p>' +
        '<div class="field setuju" data-k="__setuju"><label class="check"><input type="checkbox" id="pfSetuju"' + (F.setuju ? ' checked' : '') + ' aria-describedby="pfSetujuErr"><span>Saya, orang tua/wali calon peserta didik, menyatakan data yang diisi benar dan <b>menyetujui pengolahan data pribadi</b> untuk keperluan PPDB sesuai <a href="#/privasi" target="_blank" rel="noopener">Kebijakan Privasi</a>.</span></label><div class="err-msg" id="pfSetujuErr">' + ic('circle-alert', 'ic-sm') + '<span>Centang persetujuan untuk mengirim pendaftaran.</span></div></div>' +
        (D && D.settings.turnstile_site_key && !NC.demo ? '<div class="ts-box" id="tsBox"></div>' : '') +
        '<div class="hp-field" aria-hidden="true"><label for="pfWeb">Biarkan kosong</label><input id="pfWeb" name="konfirmasi_situs_web" tabindex="-1" autocomplete="off"></div>';
    } else isi = bagian.fields.map(f => NC.form.field(f, F.nilai[f.kunci], 'pf')).join('');
    v.innerHTML = kerangkaHal('PPDB · ' + esc(F.periode.nama) + ' · TA ' + esc(F.periode.tahun_ajaran), 'Formulir Pendaftaran', 'Isi data dengan benar. Draf tersimpan otomatis di perangkat ini.',
      '<div class="stepper" aria-hidden="true">' + Array.from({ length: n + 1 }, (_, i) => '<div class="' + (i <= F.step ? 'on' : '') + '"></div>').join('') + '</div>' +
      '<div class="step-info"><span>Langkah ' + (F.step + 1) + ' dari ' + (n + 1) + '</span><b>' + (tinjau ? 'Tinjau & Kirim' : esc(bagian.nama)) + '</b></div>' +
      '<form class="card" id="formPPDB" novalidate><div class="form-bd">' + isi + '</div><div class="form-kaki"><button type="button" class="btn btn-ghost" id="btnKembali"' + (F.step === 0 ? ' disabled' : '') + '>' + ic('arrow-left') + 'Kembali</button>' +
      (tinjau ? '<button type="submit" class="btn btn-gold" id="btnKirim" data-sibuk="Mengirim…">' + ic('send') + 'Kirim Pendaftaran</button>' : '<button type="submit" class="btn btn-gold">Lanjut' + ic('arrow-right') + '</button>') + '</div></form>');
    if (!tinjau) bagian.fields.filter(f => f.tipe === 'file' && F.berkas[f.kunci]).forEach(f => pratinjauBerkas(f));
    else { $('#pfSetuju').onchange = e => { F.setuju = e.target.checked; if (F.setuju) $('[data-k="__setuju"]').classList.remove('invalid'); }; pasangTurnstile(); }
    const form = $('#formPPDB');
    form.addEventListener('input', onUbah); form.addEventListener('change', onUbah);
    form.addEventListener('submit', onLanjut);
    $('#btnKembali').onclick = () => { simpanNilai(); F.step--; renderStep(); $('.hal').scrollIntoView(); };
    NC.$$('.drop', form).forEach(dz => {
      dz.addEventListener('dragover', e => { e.preventDefault(); dz.classList.add('seret'); });
      dz.addEventListener('dragleave', () => dz.classList.remove('seret'));
      dz.addEventListener('drop', e => { e.preventDefault(); dz.classList.remove('seret'); const inp = dz.querySelector('input'); if (e.dataTransfer.files[0]) terimaBerkas(inp.name, e.dataTransfer.files[0]); });
    });
  }
  function simpanNilai() { const b = F.bagian[F.step]; if (b) { Object.assign(F.nilai, NC.form.nilai($('#formPPDB'), b.fields)); simpanDraft(); } }
  function onUbah(e) {
    const el = e.target, f = F.fields.find(x => x.kunci === el.name);
    if (!f) return;
    if (f.tipe === 'file') { if (e.type === 'change' && el.files[0]) terimaBerkas(f.kunci, el.files[0]); return; }
    simpanNilai();
    const w = el.closest('.field');
    if (w && w.classList.contains('invalid')) NC.form.tandai($('#formPPDB'), f, NC.form.cekField($('#formPPDB'), f, F.berkas));
  }
  async function terimaBerkas(kunci, file) {
    const f = F.fields.find(x => x.kunci === kunci), form = $('#formPPDB');
    const jenis = String(f.tipe_file || 'image,pdf').split(',').map(x => x.trim());
    const ok = (jenis.includes('image') && /^image\/(jpeg|png|webp)$/.test(file.type)) || (jenis.includes('pdf') && file.type === 'application/pdf');
    if (!ok) { NC.form.tandai(form, f, 'Jenis berkas harus ' + jenis.join('/').toUpperCase() + '.'); return; }
    const w = form.querySelector('[data-k="' + kunci + '"] .drop-prev');
    if (w) w.innerHTML = ic('loader-circle', 'spin') + '<span class="help">Memproses…</span>';
    const b = await NC.kompres(file, 1600, 0.82);
    if (b.ukuran > (f.maks_mb || 2) * 1048576) { delete F.berkas[kunci]; if (w) w.innerHTML = ''; NC.form.tandai(form, f, 'Ukuran berkas ' + NC.ukuran(b.ukuran) + ' melebihi batas ' + f.maks_mb + ' MB.'); return; }
    F.berkas[kunci] = b;
    pratinjauBerkas(f);
    NC.form.tandai(form, f, '');
  }
  function pratinjauBerkas(f) {
    const b = F.berkas[f.kunci], w = $('#formPPDB [data-k="' + f.kunci + '"] .drop-prev');
    if (!w || !b) return;
    w.innerHTML = (b.dataUrl ? '<img src="' + b.dataUrl + '" alt="Pratinjau ' + esc(f.label) + '">' : '<span class="file-ic">' + ic('file-text') + '</span>') + '<span class="grow"><b class="trunc" style="display:block">' + esc(b.nama) + '</b><span class="help">' + NC.ukuran(b.ukuran) + ' · siap diunggah</span></span><button type="button" class="btn btn-ghost btn-sm" data-hapus="' + f.kunci + '">' + ic('trash-2') + 'Hapus</button>';
    w.querySelector('[data-hapus]').onclick = e => { e.preventDefault(); delete F.berkas[f.kunci]; w.innerHTML = ''; const inp = $('#formPPDB [name="' + f.kunci + '"]'); if (inp) inp.value = ''; };
  }
  async function onLanjut(e) {
    e.preventDefault();
    const form = $('#formPPDB'), n = F.bagian.length;
    if (F.step < n) {
      const salah = NC.form.validasi(form, F.bagian[F.step].fields, F.berkas);
      if (salah) { salah.focus({ preventScroll: true }); salah.closest('.field, fieldset').scrollIntoView({ behavior: 'smooth', block: 'center' }); NC.toast('warn', 'Periksa kembali isian', 'Beberapa kolom belum sesuai.'); return; }
      simpanNilai(); F.step++; renderStep(); $('.hal').scrollIntoView(); return;
    }
    // validasi ulang semua langkah sebelum kirim
    for (let i = 0; i < n; i++) {
      const kurang = F.bagian[i].fields.find(f => f.wajib && (f.tipe === 'file' ? !F.berkas[f.kunci] : !String(F.nilai[f.kunci] || '').trim()));
      if (kurang) { F.step = i; renderStep(); NC.form.validasi($('#formPPDB'), F.bagian[i].fields, F.berkas); NC.toast('warn', 'Data belum lengkap', kurang.label + ' wajib diisi.'); return; }
    }
    if (!$('#pfSetuju').checked) {
      $('[data-k="__setuju"]').classList.add('invalid'); $('#pfSetuju').focus({ preventScroll: true });
      $('[data-k="__setuju"]').scrollIntoView({ behavior: 'smooth', block: 'center' });
      NC.toast('warn', 'Persetujuan diperlukan', 'Centang persetujuan Kebijakan Privasi terlebih dahulu.'); return;
    }
    if ($('#tsBox') && !F.ts) { NC.toast('warn', 'Verifikasi keamanan', 'Selesaikan centang verifikasi "Saya bukan robot" terlebih dahulu.'); $('#tsBox').scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    const jawaban = {}, berkas = {};
    F.fields.forEach(f => { if (f.tipe === 'file') { if (F.berkas[f.kunci]) berkas[f.kunci] = { b64: F.berkas[f.kunci].b64, mime: F.berkas[f.kunci].mime, nama: F.berkas[f.kunci].nama }; } else if (F.nilai[f.kunci] != null) jawaban[f.kunci] = F.nilai[f.kunci]; });
    await NC.sibuk($('#btnKirim'), async () => {
      try {
        const r = await NC.api('ppdb.daftar', { periode_id: F.periode.id, jawaban, berkas, asal: location.origin + location.pathname, persetujuan: true, hp: ($('#pfWeb') || {}).value || '', durasi: Date.now() - (F.mulai || Date.now()), captcha: F.ts || '' }, { reqId: F.reqId || (F.reqId = Date.now().toString(36) + NC.acak(8)) });
        sukses(r);
      } catch (err) {
        if (window.turnstile && F.tsId != null) { try { window.turnstile.reset(F.tsId); } catch (x) { /* abaikan */ } F.ts = ''; }
        if (/CAPTCHA/.test(err.message || '') && !$('#tsBox')) { F.siap = false; halDaftar(); }
        if (err.kode === 'DITUTUP') { NC.store.mem = {}; NC.ls.del(NC.store.key('form')); F.siap = false; halDaftar(); }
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
    if (!D) { $('#vPrivasi').innerHTML = kerangkaHal('Pelindungan Data Pribadi', 'Kebijakan Privasi', 'Memuat…', '<div class="card privasi"><div class="skel" style="height:240px"></div></div>'); return; }
    document.title = 'Kebijakan Privasi — ' + (s.nama_sekolah || '');
    $('#vPrivasi').innerHTML = kerangkaHal('Pelindungan Data Pribadi', 'Kebijakan Privasi', esc(s.nama_sekolah || '') + (s.privasi_diperbarui ? ' · Diperbarui ' + NC.tgl(s.privasi_diperbarui, { day: 'numeric', month: 'long', year: 'numeric' }) : ''),
      '<article class="card privasi">' + NC.privasiHtml(s.kebijakan_privasi || NC.templatPrivasi(s, k)) + '</article>' +
      '<div class="row wrap" style="margin-top:18px"><a class="btn btn-outline" href="#/">' + ic('arrow-left') + 'Kembali ke beranda</a><a class="btn btn-gold" href="#/daftar">' + ic('clipboard-list') + 'Daftar PPDB</a></div>');
  }

  function sukses(r) {
    NC.ls.del(kunciDraft());
    const simpanTok = (NC.ls.get('nc_token_saya', []) || []).filter(t => t !== r.token); simpanTok.unshift(r.token); NC.ls.set('nc_token_saya', simpanTok.slice(0, 5));
    F.nilai = {}; F.berkas = {}; F.step = 0; F.reqId = null; F.setuju = false; F.mulai = Date.now(); F.ts = '';
    NC.api('notif.proses', {}).catch(() => { /* trigger 1 menit sebagai cadangan */ });
    NC.store.swr('boot', () => NC.api('public.boot'), { force: true, onData: renderSemua }).catch(() => { });
    $('#vDaftar').innerHTML = kerangkaHal('PPDB Online', 'Pendaftaran Berhasil', esc(r.periode) + ' · TA ' + esc(r.tahun_ajaran), '<div class="card sukses"><div class="centang">' + ic('check') + '</div><h2>Terima kasih, ' + esc(r.nama) + '!</h2><p class="muted">Data Anda telah kami terima pada ' + NC.tglJam(r.tanggal) + '.</p>' +
      '<div class="token-box"><div class="fs13 muted">Token pendaftaran Anda</div><div class="tk" id="tkTeks">' + esc(r.token) + '</div><button class="btn btn-outline btn-sm" id="btnSalin" style="margin-top:10px">' + ic('copy') + 'Salin token</button></div>' +
      '<p class="help">' + ic('mail', 'ic-sm') + ' Konfirmasi dikirim ke ' + esc(r.email || 'email Anda') + (r.no_wa ? ' dan WhatsApp ' + esc(r.no_wa) : '') + '. Simpan token untuk mengecek status.</p>' +
      '<div class="row wrap" style="justify-content:center;margin-top:18px"><a class="btn btn-gold" href="#/cek?t=' + encodeURIComponent(r.token) + '">' + ic('search') + 'Cek Status</a><a class="btn btn-outline" href="#/">Kembali ke Beranda</a></div></div>');
    $('#btnSalin').onclick = async () => { try { await navigator.clipboard.writeText(r.token); NC.toast('ok', 'Token disalin'); } catch (e) { NC.toast('info', 'Salin manual', r.token); } };
    $('.hal').scrollIntoView();
  }

  // ---------- CEK STATUS ----------
  function halCek(t) {
    const v = $('#vCek'), simpan = NC.ls.get('nc_token_saya', []) || [];
    v.innerHTML = kerangkaHal('PPDB Online', 'Cek Status Pendaftaran', 'Masukkan token pendaftaran atau email yang didaftarkan.',
      '<form class="card form-bd" id="formCek" novalidate><div class="field"><label for="cekQ">Token atau email</label><div class="input-ic">' + ic('search') + '<input class="input mono" id="cekQ" required minlength="6" autocomplete="off" placeholder="NC27-XXXX-XXXX atau nama@email.com" value="' + esc(t || '') + '"></div>' +
      (simpan.length ? '<div class="row wrap fs13 muted" style="margin-top:6px">Tersimpan di perangkat ini: ' + simpan.map(x => '<button type="button" class="btn btn-ghost btn-sm mono" data-t="' + esc(x) + '">' + esc(x) + '</button>').join('') + '</div>' : '') +
      '<div class="err-msg" id="cekErr">' + ic('circle-alert', 'ic-sm') + '<span></span></div></div><button class="btn btn-gold btn-block" id="btnCek" data-sibuk="Mencari…">' + ic('search') + 'Cek Status</button><p class="help" style="margin-top:12px">' + ic('shield-check', 'ic-sm') + ' Demi privasi, nama ditampilkan tersamar dan jumlah percobaan dibatasi.</p></form><div class="cek-hasil" id="cekHasil" aria-live="polite"></div>');
    const form = $('#formCek');
    form.onsubmit = async e => {
      e.preventDefault();
      const q = $('#cekQ').value.trim();
      if (q.length < 6) { form.querySelector('.field').classList.add('invalid'); $('#cekErr span').textContent = 'Masukkan token atau email yang valid.'; $('#cekQ').focus(); return; }
      form.querySelector('.field').classList.remove('invalid');
      await NC.sibuk($('#btnCek'), async () => {
        try { tampilHasil(await NC.api('ppdb.cek', { q })); }
        catch (err) { $('#cekHasil').innerHTML = '<div class="card pad" style="border-color:var(--err)"><div class="row">' + ic('circle-x') + '<b>' + esc(err.message) + '</b></div></div>'; }
      });
    };
    form.onclick = e => { const b = e.target.closest('[data-t]'); if (b) { $('#cekQ').value = b.dataset.t; form.requestSubmit(); } };
    if (t) form.requestSubmit();
  }
  function tampilHasil(list) {
    const L = ['Baru', 'Diverifikasi', 'Keputusan'];
    $('#cekHasil').innerHTML = list.map(r => {
      const tahap = r.status === 'Baru' ? 0 : r.status === 'Diverifikasi' ? 1 : 2;
      const warna = { Diterima: 'var(--ok)', Ditolak: 'var(--err)', Cadangan: '#7E22CE' }[r.status] || 'var(--gold)';
      return '<div class="card pad"><div class="row between wrap"><div><span class="tag-token">' + esc(r.token) + '</span><h3 style="margin:10px 0 2px;font-size:19px">' + esc(r.nama) + '</h3><div class="muted fs13">' + esc(r.periode) + '</div></div><span class="pill s-' + esc(r.status) + '"><span class="dot"></span>' + esc(r.status) + '</span></div>' +
        '<div class="timeline" style="--c:' + warna + '">' + L.map((x, i) => '<div class="tl' + (i <= tahap ? ' on' : '') + '"><div class="b">' + ic(i < tahap ? 'check' : i === 2 && tahap === 2 ? (r.status === 'Ditolak' ? 'x' : r.status === 'Cadangan' ? 'hourglass' : 'check') : 'circle-dot', 'ic-sm') + '</div>' + (i === 2 && tahap === 2 ? esc(r.status) : x) + '</div>').join('') + '</div>' +
        (r.catatan ? '<div class="vm" style="margin-top:12px"><h3>' + ic('message-circle', 'ic-sm') + 'Catatan panitia</h3><p class="mb0">' + esc(r.catatan) + '</p></div>' : '') +
        '<div class="row wrap muted fs12" style="margin-top:12px"><span>Didaftarkan ' + NC.tglJam(r.tanggal_daftar) + '</span><span>· Diperbarui ' + NC.relatif(r.diperbarui_pada) + '</span></div></div>';
    }).join('');
  }

  // ---------- mulai ----------
  rute();
  NC.store.swr('boot', () => NC.api('public.boot'), { ttl: 120000, onData: renderSemua, onError: () => NC.toast('warn', 'Menampilkan data tersimpan', 'Server belum merespons, data akan diperbarui otomatis.') })
    .catch(e => { $('#heroTeks').innerHTML = '<h1>Gagal memuat data</h1><p class="hero-sub">' + esc(e.message) + '</p><button class="btn btn-gold" data-muat-ulang>' + ic('refresh-cw') + 'Muat ulang</button>'; });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && D) NC.store.swr('boot', () => NC.api('public.boot'), { ttl: 120000, onData: renderSemua }).catch(() => { }); });
})();
