/* ==========================================================================
   Landing page publik + PPDB (formulir dinamis, sukses/token, cek status)
   Data: NC.store.swr → tampil instan dari cache, segarkan di latar (SWR).
   ========================================================================== */
(function () {
  'use strict';
  const { $, $$, esc, ic } = NC;
  const SEKSI = ['beranda', 'profil', 'prestasi', 'fasilitas', 'berita', 'kegiatan', 'biaya', 'ppdb', 'kontak'];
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

  function hero() {
    const s = D.settings, list = D.hero.length ? D.hero : [{ judul: s.nama_sekolah, subjudul: s.deskripsi || s.tagline, cta_label: 'Jelajahi Sekolah', cta_link: '#/profil', gambar_id: (D.profil || {}).gambar_id }];
    if (heroI >= list.length) heroI = 0;
    const h = list[heroI], p = D.ppdb || {};
    const badge = p.buka ? '<span class="hero-badge"><span class="dot"></span>PPDB ' + esc(p.periode.tahun_ajaran || '') + ' dibuka</span>' : (s.akreditasi ? '<span class="hero-badge">' + ic('badge-check', 'ic-sm') + 'Terakreditasi ' + esc(s.akreditasi) + '</span>' : '');
    $('#heroTeks').innerHTML = badge + '<h1>' + esc(h.judul || '') + '</h1><p class="hero-sub">' + esc(h.subjudul || '') + '</p><div class="hero-cta">' +
      (h.cta_label ? '<a class="btn btn-gold btn-pill" href="' + esc(h.cta_link || '#/profil') + '">' + esc(h.cta_label) + ic('arrow-right') + '</a>' : '') +
      '<a class="btn btn-outline btn-pill" href="#/kontak">' + ic('phone') + 'Hubungi Kami</a></div>';
    $('#heroMedia').innerHTML = '<div class="hero-foto">' + (NC.img(h.gambar_id, h.judul, 1200) || '<div class="thumb-ph" style="height:100%">' + ic('school', 'ic-lg') + '</div>') + '</div>' +
      (s.stat_siswa ? '<div class="hero-stat"><span class="bulat">' + ic('users') + '</span><div><b>' + esc(s.stat_siswa) + '</b><small>Siswa aktif</small></div></div>' : '') +
      (s.stat_prestasi ? '<div class="hero-stat dua"><span class="bulat">' + ic('trophy') + '</span><div><b>' + esc(s.stat_prestasi) + '</b><small>Prestasi diraih</small></div></div>' : '');
    $('#heroDots').innerHTML = list.length > 1 ? list.map((x, i) => '<button aria-label="Slide ' + (i + 1) + '" aria-current="' + (i === heroI) + '" data-i="' + i + '"></button>').join('') : '';
    clearTimeout(heroT);
    if (list.length > 1 && !matchMedia('(prefers-reduced-motion: reduce)').matches) heroT = setTimeout(() => { heroI = (heroI + 1) % list.length; if (!$('#vHome').hidden && document.visibilityState === 'visible') NC.transisi(hero); else hero(); }, 7000);
  }
  $('#heroDots').onclick = e => { const b = e.target.closest('button'); if (b) { heroI = +b.dataset.i; NC.transisi(hero); } };

  function keunggulan() {
    const k = D.settings.keunggulan || [];
    $('#keunggulan').innerHTML = k.map(x => '<div class="kg"><span class="bulat">' + ic(x.ikon || 'star') + '</span><div><b>' + esc(x.judul) + '</b><small>' + esc(x.teks) + '</small></div></div>').join('');
    $('#keunggulan').parentElement.parentElement.hidden = !k.length;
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
    $('#fasIsi').innerHTML = D.fasilitas.length ? D.fasilitas.map(f => '<article class="card fas"><div class="ikon">' + ic(f.ikon && (window.NC_ICONS || {})[f.ikon] ? f.ikon : 'building-2') + '</div><h3>' + esc(f.nama) + '</h3><p>' + esc(f.deskripsi) + '</p></article>').join('') : kosong('building-2', 'Belum ada fasilitas', 'Data fasilitas akan tampil di sini.');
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

  function kartuBerita(b, utama) {
    return '<a class="card brt' + (utama ? ' utama' : '') + '" href="#/berita/' + encodeURIComponent(b.slug) + '"><div class="media">' + (NC.img(b.gambar_id, b.judul, utama ? 1400 : 800) || '<div class="thumb-ph" style="height:100%">' + ic('newspaper', 'ic-lg') + '</div>') + '</div><div class="bd"><div class="meta">' + (b.kategori ? '<span class="pill p-gold">' + esc(b.kategori) + '</span>' : '') + '<span>' + NC.tgl(b.tanggal) + '</span></div><h3>' + esc(b.judul) + '</h3><p>' + esc(b.ringkasan) + '</p><span class="lanjut">Baca selengkapnya' + ic('arrow-right', 'ic-sm') + '</span></div></a>';
  }
  function berita() {
    $('#brtIsi').innerHTML = D.berita.length ? D.berita.slice(0, 7).map((b, i) => kartuBerita(b, i === 0 && D.berita.length > 2)).join('') : kosong('newspaper', 'Belum ada berita', 'Kabar terbaru sekolah akan tampil di sini.');
  }

  let katBiaya = null;
  function biaya() {
    const kat = [...new Set(D.biaya.map(b => b.kategori))];
    if (!kat.length) { $('#byIsi').innerHTML = kosong('wallet', 'Informasi biaya belum tersedia', 'Silakan hubungi sekolah untuk rincian biaya.'); return; }
    if (!kat.includes(katBiaya)) katBiaya = kat[0];
    const rows = D.biaya.filter(b => b.kategori === katBiaya), total = rows.reduce((a, b) => a + (+b.nominal || 0), 0);
    $('#byIsi').innerHTML = '<div class="seg tab-by" role="group" aria-label="Pilih jenjang">' + kat.map(k => '<button aria-pressed="' + (k === katBiaya) + '" data-k="' + esc(k) + '">' + esc(k) + '</button>').join('') + '</div>' +
      '<div class="card by-tabel"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Komponen</th><th>Keterangan</th><th>Nominal</th></tr></thead><tbody>' +
      rows.map(r => '<tr><td class="fw6">' + esc(r.komponen) + '</td><td class="ket">' + esc(r.keterangan) + '</td><td class="by-nom">' + NC.rp(r.nominal) + '</td></tr>').join('') +
      '<tr class="total"><td>Total ' + esc(katBiaya) + '</td><td class="ket"></td><td class="by-nom">' + NC.rp(total) + '</td></tr></tbody></table></div></div>' +
      '<p class="by-catat">' + ic('info', 'ic-sm') + 'Biaya dapat berubah sewaktu-waktu. Tersedia skema angsuran & beasiswa — hubungi bagian keuangan sekolah.</p>';
  }
  $('#byIsi').onclick = e => { const b = e.target.closest('[data-k]'); if (b) { katBiaya = b.dataset.k; biaya(); } };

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
    const item = (ik, l, v, href) => v ? '<div class="card ktk"><span class="bulat">' + ic(ik) + '</span><div><b>' + l + '</b>' + (href ? '<a href="' + esc(href) + '">' + esc(v) + '</a>' : '<span>' + esc(v) + '</span>') + '</div></div>' : '';
    $('#ktkIsi').innerHTML = '<div class="ktk-list">' + item('map-pin', 'Alamat', k.alamat) + item('phone', 'Telepon', k.telepon, 'tel:' + String(k.telepon || '').replace(/[^\d+]/g, '')) + item('mail', 'Email', k.email, 'mailto:' + (k.email || '')) + item('clock', 'Jam Layanan', k.jam_layanan) +
      (wa ? '<a class="btn btn-block" style="background:#16A34A;color:#fff;min-height:52px" href="' + NC.waLink(wa, 'Halo, saya ingin bertanya tentang ' + (D.settings.nama_sekolah || 'sekolah')) + '" target="_blank" rel="noopener">' + ic('message-circle') + 'Chat WhatsApp Sekolah</a>' : '') + '</div>' +
      '<div class="peta">' + (k.lat && k.lng ? '<iframe title="Peta lokasi sekolah" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=' + encodeURIComponent(k.lat + ',' + k.lng) + '&z=16&output=embed"></iframe>' : '<div class="empty">' + ic('map') + '<p>Lokasi belum diatur.</p></div>') + '</div>';
    ['#navWa', '#fabWa'].forEach(s => { const a = $(s); a.hidden = !wa; if (wa) a.href = NC.waLink(wa); });
  }

  function footer() {
    const s = D.settings, k = D.kontak || {}, so = k.sosmed || {};
    $('#footer').innerHTML = '<div class="wrap"><div class="foot-grid"><div><div class="row" style="margin-bottom:12px"><span class="brand-logo">' + (s.logo_id ? NC.img(s.logo_id, 'Logo', 160) : ic('graduation-cap')) + '</span><b style="color:#fff;font-family:var(--font-h);font-size:17px">' + esc(s.nama_sekolah) + '</b></div><p>' + esc(s.tagline) + '</p><div class="foot-sos">' + ['instagram', 'youtube', 'facebook'].filter(x => so[x]).map(x => '<a href="' + esc(so[x]) + '" target="_blank" rel="noopener" aria-label="' + x + '">' + ic(x, 'ic-sm') + '</a>').join('') + '</div></div>' +
      '<div><h3>Tautan Cepat</h3><ul>' + [['profil', 'Profil'], ['prestasi', 'Prestasi'], ['fasilitas', 'Fasilitas'], ['berita', 'Berita'], ['biaya', 'Biaya']].map(x => '<li><a href="#/' + x[0] + '">' + x[1] + '</a></li>').join('') + '</ul></div>' +
      '<div><h3>Kontak</h3><ul>' + (k.alamat ? '<li>' + esc(k.alamat) + '</li>' : '') + (k.telepon ? '<li>' + esc(k.telepon) + '</li>' : '') + (k.email ? '<li><a href="mailto:' + esc(k.email) + '">' + esc(k.email) + '</a></li>' : '') + '</ul></div>' +
      '<div><h3>PPDB</h3><ul><li><a href="#/daftar">Formulir Pendaftaran</a></li><li><a href="#/cek">Cek Status Pendaftaran</a></li><li><a href="#/kontak">Tanya Panitia</a></li><li><a href="#/privasi">Kebijakan Privasi</a></li></ul><button class="btn btn-gold btn-sm" id="btnPasang" hidden style="margin-top:14px">' + ic('download') + 'Pasang Aplikasi</button></div></div>' +
      '<div class="foot-bawah"><span>© ' + new Date().getFullYear() + ' ' + esc(s.nama_sekolah) + (s.npsn ? ' · NPSN ' + esc(s.npsn) : '') + '</span><span><a href="./admin.html">Masuk Pengelola</a>' + (NC.demo ? ' · <b style="color:var(--gold)">Mode Demo</b>' : '') + '</span></div></div>';
    const bp = $('#btnPasang'); bp.hidden = !NC.promptPasang; bp.onclick = NC.pasangAplikasi;
  }
  document.addEventListener('nc-bisa-pasang', () => { const b = $('#btnPasang'); if (b) b.hidden = !NC.promptPasang; });

  function kosong(ik, judul, teks, aksi) { return '<div class="empty" style="grid-column:1/-1"><div class="em-ic">' + ic(ik) + '</div><h3>' + esc(judul) + '</h3><p>' + esc(teks) + '</p>' + (aksi || '') + '</div>'; }

  function renderSemua(d) {
    D = d;
    brand(d.settings); topbar(); hero(); keunggulan(); profil(); fasilitas(); prestasi(); kegiatan(); berita(); biaya(); ppdbBanner(); kontak(); footer(); menuHp();
    const r = NC.rute(); if (r.path[0] === 'berita' && r.path[1]) halBerita(r.path[1]);
    if (r.path[0] === 'privasi') halPrivasi();
  }

  // ---------- menu seluler ----------
  function menuHp() {
    $('#menuHpIsi').innerHTML = [['beranda', 'home', 'Beranda'], ['profil', 'school', 'Profil'], ['prestasi', 'trophy', 'Prestasi'], ['fasilitas', 'building-2', 'Fasilitas'], ['berita', 'newspaper', 'Berita'], ['kegiatan', 'camera', 'Kegiatan'], ['biaya', 'wallet', 'Biaya'], ['kontak', 'phone', 'Kontak'], ['daftar', 'clipboard-list', 'Daftar PPDB'], ['cek', 'search', 'Cek Status']].map(x => '<a href="#/' + x[0] + '">' + ic(x[1]) + x[2] + '</a>').join('');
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
    if (e.isIntersecting) $$('#menu a').forEach(a => a.classList.toggle('aktif', a.dataset.s === e.target.id));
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
