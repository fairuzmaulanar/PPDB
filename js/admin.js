/* ==========================================================================
   Dashboard Admin: shell, login (Google OAuth + darurat), Ringkasan, Pendaftar.
   Modul lain (Konten, Periode, Form Builder, Notifikasi, Pengaturan, Akses)
   ada di admin-modul.js dan dimuat di latar setelah layar pertama tampil.
   Pola cepat: login → bootstrap 1 panggilan → prefetch batch 1 panggilan →
   semua menu dirender dari memori (instan), revalidasi di latar (SWR).
   ========================================================================== */
(function () {
  'use strict';
  const { $, $$, esc, ic } = NC;
  const STATUS = ['Baru', 'Perlu Perbaikan', 'Diverifikasi', 'Diterima', 'Ditolak', 'Cadangan'];
  /* Urutan & warna grafik komposisi divalidasi (dataviz validate_palette, terang & gelap) */
  const WARNA_GRAFIK = { Diterima: '#16A34A', Diverifikasi: '#0891B2', Cadangan: '#A855F7', Ditolak: '#EF4444', 'Perlu Perbaikan': '#EA580C', Baru: '#3B82F6' };
  const URUT_GRAFIK = ['Diterima', 'Diverifikasi', 'Perlu Perbaikan', 'Cadangan', 'Ditolak', 'Baru'];
  const S = { me: null, settings: {}, periode: [], pendaftar: [], notif: null, konten: null, template: null, log: null, pengguna: null, audit: null, form: {}, pid: null, kotor: false, filter: { q: '', status: '', dari: '', sampai: '', jalur: '', hal: 1, per: 25, urut: 'tgl' }, pilih: new Set() };
  const A = window.ADM = { S, hal: {}, STATUS };
  const SESI_K = 'nc_sesi_admin';
  NC.tema.init('gelap', 'nc_tema_admin');
  NC.pasangPWA();

  const MENU = [
    { id: 'ringkasan', label: 'Ringkasan', ikon: 'layout-dashboard', super: 1 },
    { id: 'konten', label: 'Konten', ikon: 'file-text', super: 1 },
    { id: 'periode', label: 'PPDB', ikon: 'calendar-days', super: 1 },
    { id: 'form', label: 'Form', ikon: 'clipboard-list', super: 1 },
    { id: 'pendaftar', label: 'Pendaftar', ikon: 'users', super: 1 },
    { id: 'notifikasi', label: 'Notifikasi', ikon: 'bell', super: 1 },
    { id: 'golive', label: 'Go-Live', ikon: 'rocket', super: 1 },
    { id: 'pengaturan', label: 'Setelan', ikon: 'sliders-horizontal' },
    { id: 'akses', label: 'Akses', ikon: 'user-cog' }
  ];
  const isSuper = () => S.me && S.me.role === 'superadmin';
  const menuSaya = () => MENU.filter(m => !m.super || isSuper());
  A.isSuper = isSuper;

  // ------------------------------------------------------------------
  //  UTILITAS BERSAMA (dipakai admin-modul.js juga)
  // ------------------------------------------------------------------
  A.kepala = (crumb, judul, sub, aksi) => '<div class="kepala"><div><div class="crumb">' + crumb + '</div><h1>' + judul + '</h1>' + (sub ? '<p class="sub">' + sub + '</p>' : '') + '</div><div class="row wrap">' + (aksi || '') + '</div></div>';
  A.kosong = (ik, j, t, aksi) => '<div class="empty"><div class="em-ic">' + ic(ik) + '</div><h3>' + esc(j) + '</h3><p>' + esc(t) + '</p>' + (aksi || '') + '</div>';
  A.skel = n => '<div class="grid-kpi">' + '<div class="kartu kpi"><div class="skel" style="height:90px"></div></div>'.repeat(4) + '</div><div class="kartu p"><div class="skel" style="height:' + (n || 260) + 'px"></div></div>';
  A.pill = st => '<span class="pill s-' + esc(st) + '"><span class="dot"></span>' + esc(st) + '</span>';
  A.periodeAktif = () => S.periode.find(p => p.id === S.pid) || S.periode[0] || null;
  A.simpanStore = (k, d) => NC.store.set(k, d);
  A.switchHtml = (id, on, label, cls) => '<label class="switch ' + (cls || '') + '"><input type="checkbox" id="' + id + '"' + (on ? ' checked' : '') + '><span class="trk"></span>' + (label ? '<span>' + label + '</span>' : '') + '</label>';
  A.jaw = (p, k) => (p.jawaban || {})[k] || '';
  A.navigasi = h => { if (location.hash === '#/' + h) rute(); else location.hash = '#/' + h; };

  // ------------------------------------------------------------------
  //  SESI & LOGIN
  // ------------------------------------------------------------------
  NC.onSesiHabis = msg => { if (!NC.token) return; NC.token = null; NC.ls.del(SESI_K); NC.toast('warn', 'Sesi berakhir', msg); tampilLogin(); };

  function logoHtml() { return S.settings.logo_id ? NC.img(S.settings.logo_id, 'Logo', 160) : ic('graduation-cap'); }

  async function tampilLogin() {
    $('#vApp').hidden = true; $('#vLogin').hidden = false;
    $('#lgLogo').innerHTML = ic('graduation-cap');
    $('#lgFitur').innerHTML = [['shield-check', 'Login Google OAuth 2.0 terverifikasi server'], ['zap', 'Data tersaji instan dengan cache berlapis'], ['message-circle', 'Notifikasi WhatsApp & email otomatis'], ['file-spreadsheet', 'Laporan Excel satu klik']].map(x => '<li>' + ic(x[0]) + x[1] + '</li>').join('');
    const darurat = /^#\/darurat/.test(location.hash);
    const k = $('#lgKartu');
    k.innerHTML = '<div class="logo-kotak">' + ic(darurat ? 'key-round' : 'graduation-cap') + '</div><div class="skel" style="height:120px;margin-top:20px"></div>';
    let cfg;
    try { cfg = await NC.api('auth.config'); } catch (e) { k.innerHTML = A.kosong('wifi-off', 'Server tidak dapat dihubungi', e.message, '<button class="btn btn-gold" data-muat-ulang>Coba lagi</button>'); return; }
    if (darurat) {
      k.innerHTML = '<div class="logo-kotak">' + ic('key-round') + '</div><h1>Akses Darurat</h1><p class="muted fs13">Gunakan hanya bila login Google bermasalah.</p><div class="peringatan">' + ic('triangle-alert') + '<span>Setiap percobaan tercatat di Audit Log. 5× gagal = terkunci 15 menit.</span></div>' +
        '<form id="fDarurat" novalidate><div class="field"><label for="dUser">Username</label><input class="input" id="dUser" autocomplete="username" required></div><div class="field"><label for="dPass">Sandi</label><div class="input-ic">' + ic('lock') + '<input class="input" type="password" id="dPass" autocomplete="current-password" required></div></div>' +
        '<button class="btn btn-gold btn-block" id="btnDarurat" data-sibuk="Memeriksa…">' + ic('log-in') + 'Masuk</button></form><p class="fs13 tc" style="margin-top:16px"><a href="#/" id="keGoogle">← Kembali ke login Google</a></p>';
      $('#fDarurat').onsubmit = e => { e.preventDefault(); NC.sibuk($('#btnDarurat'), () => masuk('auth.darurat', { user: $('#dUser').value.trim(), pass: $('#dPass').value })); };
      $('#keGoogle').onclick = e => { e.preventDefault(); history.replaceState(null, '', '#/'); tampilLogin(); };
      return;
    }
    k.innerHTML = '<div class="logo-kotak">' + ic('graduation-cap') + '</div><h1>Masuk Pengelola</h1><p class="muted fs13">' + esc(cfg.sekolah || 'NC Hub') + ' · Dashboard PPDB & Konten</p>' +
      (cfg.demo ? '<div class="insight" style="margin:18px 0"><b class="fs13">' + ic('sparkles', 'ic-sm') + ' Mode Demo</b><p class="fs13 muted mb0" style="margin-top:6px">GAS_URL belum diisi, jadi dashboard memakai data contoh di browser ini. Pilih peran untuk mencoba.</p></div><div class="stack"><button class="btn btn-gold btn-block" data-demo="superadmin@demo.sch.id">' + ic('shield-check') + 'Masuk sebagai Superadmin</button><button class="btn btn-outline btn-block" data-demo="admin@demo.sch.id">' + ic('user-cog') + 'Masuk sebagai Admin (terbatas)</button></div>'
        : cfg.clientId ? '<div id="gBtn"><span class="skel" style="width:240px;height:44px;display:block"></span></div><p class="help tc">Hanya akun Google yang terdaftar di menu Akses yang dapat masuk.</p>'
          : '<div class="peringatan" style="margin-top:18px">' + ic('triangle-alert') + '<span>GOOGLE_CLIENT_ID belum diisi di Script Properties. Gunakan akses darurat atau lengkapi konfigurasi (lihat Panduan).</span></div>') +
      '<div class="atau">atau</div><p class="fs13 tc mb0"><a href="./index.html">Kembali ke situs sekolah</a></p>';
    $$('[data-demo]', k).forEach(b => b.onclick = () => NC.sibuk(b, () => masuk('auth.demo', { email: b.dataset.demo })));
    if (!cfg.demo && cfg.clientId) pasangGoogle(cfg.clientId);
  }

  function pasangGoogle(clientId) {
    const render = () => {
      google.accounts.id.initialize({ client_id: clientId, callback: r => masuk('auth.google', { idToken: r.credential }), auto_select: false, ux_mode: 'popup', itp_support: true });
      $('#gBtn').innerHTML = '';
      google.accounts.id.renderButton($('#gBtn'), { theme: NC.tema.sekarang() === 'dark' ? 'filled_black' : 'outline', size: 'large', shape: 'pill', text: 'signin_with', locale: 'id', width: 300 });
    };
    if (window.google && google.accounts) return render();
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = render;
    s.onerror = () => { $('#gBtn').innerHTML = '<p class="help">Gagal memuat tombol Google. Periksa koneksi atau pemblokir iklan.</p>'; };
    document.head.appendChild(s);
  }

  async function masuk(action, data) {
    try {
      const r = await NC.api(action, data);
      NC.token = r.token;
      NC.ls.set(SESI_K, { token: r.token, email: r.boot.me.email, foto: r.foto || '', t: Date.now() });
      S.foto = r.foto || '';
      terimaBoot(r.boot);
      if (/^#\/darurat/.test(location.hash)) history.replaceState(null, '', '#/');
      mulaiApp();
      NC.toast('ok', 'Selamat datang, ' + (r.boot.me.nama || r.boot.me.email));
    } catch (e) { NC.galat(e); }
  }

  async function keluar(semua) {
    try { await NC.api('auth.keluar', { semua: !!semua }); } catch (e) { /* tetap keluar */ }
    NC.token = null; NC.ls.del(SESI_K); NC.store.bersih('adm_');
    if (window.google && google.accounts) google.accounts.id.disableAutoSelect();
    location.hash = '#/'; tampilLogin();
  }

  function terimaBoot(b) {
    S.me = b.me; S.settings = b.settings || {};
    if (b.periode) S.periode = b.periode;
    if (b.pendaftar) S.pendaftar = b.pendaftar;
    if (b.notif) S.notif = b.notif;
    NC.store.ns = 'adm_' + b.me.email;
    NC.store.set('boot', b);
    if (!S.pid || !S.periode.some(p => p.id === S.pid)) {
      const aktif = S.periode.find(p => p.buka) || S.periode.find(p => p.status === 'Terjadwal') || S.periode[0];
      S.pid = aktif ? aktif.id : null;
    }
    brand();
  }
  function brand() {
    const r = document.documentElement.style, s = S.settings;
    if (/^#[0-9a-f]{6}$/i.test(s.warna_primer || '')) r.setProperty('--navy', s.warna_primer);
    if (/^#[0-9a-f]{6}$/i.test(s.warna_aksen || '')) r.setProperty('--gold', s.warna_aksen);
  }

  // ------------------------------------------------------------------
  //  SHELL
  // ------------------------------------------------------------------
  let shellSiap = false;
  function mulaiApp() {
    $('#vLogin').hidden = true; $('#vApp').hidden = false;
    renderShell();
    rute();
    prefetch();
    polling();
    muatModul();
  }
  function renderShell() {
    $('#railLogo').innerHTML = logoHtml();
    $('#railNama').textContent = (S.settings.singkatan || 'NC') + ' HUB';
    const nav = menuSaya().map(m => '<a href="#/' + m.id + '" data-h="' + m.id + '">' + ic(m.ikon) + '<span>' + m.label + '</span>' + (m.id === 'pendaftar' ? '<span class="badge" id="bdgBaru" hidden></span>' : '') + '</a>').join('');
    $('#railNav').innerHTML = nav;
    $('#railBawah').innerHTML = '<a href="./index.html" target="_blank" rel="noopener">' + ic('globe') + '<span>Situs</span></a>';
    const ms = menuSaya(), bawah = ms.length > 5 ? ms.slice(0, 4) : ms;
    $('#bnav').style.gridTemplateColumns = 'repeat(' + (bawah.length + (ms.length > 5 ? 1 : 0)) + ',1fr)';
    $('#bnav').innerHTML = bawah.map(m => '<a href="#/' + m.id + '" data-h="' + m.id + '">' + ic(m.ikon) + '<span>' + m.label + '</span></a>').join('') + (ms.length > 5 ? '<a href="#" id="bnLain">' + ic('ellipsis-vertical') + '<span>Lainnya</span></a>' : '');
    const bl = $('#bnLain');
    if (bl) bl.onclick = e => { e.preventDefault(); const d = NC.dialog({ judul: 'Menu', cls: '', isi: '<nav class="stack">' + ms.slice(4).map(m => '<a class="btn btn-outline btn-block" style="justify-content:flex-start" href="#/' + m.id + '">' + ic(m.ikon) + m.label + '</a>').join('') + '</nav>' }); d.el.addEventListener('click', ev => { if (ev.target.closest('a')) d.tutup(); }); };
    $('#akNama').textContent = S.me.nama || S.me.email;
    $('#akRole').textContent = S.me.darurat ? 'Akses Darurat' : S.me.role === 'superadmin' ? 'Superadmin' : 'Admin';
    $('#akAv').innerHTML = S.foto ? '<img src="' + esc(S.foto) + '" alt="" referrerpolicy="no-referrer">' : esc(NC.inisial(S.me.nama || S.me.email));
    const p = A.periodeAktif();
    const ta = $('#chipTa'); ta.hidden = !p; if (p) ta.lastElementChild.textContent = 'TA ' + p.tahun_ajaran + ' · ' + p.status;
    $('#cariIc').innerHTML = ic('search');
    $('#cari').hidden = !isSuper();
    $('#btnSitus').innerHTML = ic('external-link');
    const ikT = () => { $('#btnTemaA').innerHTML = ic(NC.tema.sekarang() === 'dark' ? 'sun' : 'moon'); };
    ikT();
    $('#btnTemaA').onclick = () => { NC.tema.ganti(); ikT(); };
    lencanaBaru();
    if (shellSiap) return;
    shellSiap = true;
    // menu akun
    const ma = $('#menuAkun');
    $('#btnAkun').onclick = e => {
      e.stopPropagation();
      ma.hidden = !ma.hidden; $('#btnAkun').setAttribute('aria-expanded', String(!ma.hidden));
      ma.innerHTML = '<div style="padding:10px 12px"><b>' + esc(S.me.nama) + '</b><div class="fs12 muted trunc">' + esc(S.me.email) + '</div></div>' +
        (NC.demo ? '<button data-a="reset">' + ic('rotate-ccw') + 'Reset data demo</button>' : '') +
        '<a href="./index.html" target="_blank" rel="noopener">' + ic('globe') + 'Buka situs publik</a><button data-a="keluar">' + ic('log-out') + 'Keluar</button><button data-a="semua">' + ic('power') + 'Keluar dari semua perangkat</button>';
    };
    ma.onclick = e => {
      const b = e.target.closest('[data-a]'); if (!b) return;
      ma.hidden = true;
      if (b.dataset.a === 'keluar') keluar(false);
      if (b.dataset.a === 'semua') keluar(true);
      if (b.dataset.a === 'reset') NC.konfirmasi({ judul: 'Reset data demo?', pesan: 'Semua perubahan di mode demo pada browser ini akan dikembalikan ke data contoh.', ok: 'Reset' }).then(ok => { if (ok) { window.NCDemo.reset(); NC.store.bersih(); location.reload(); } });
    };
    document.addEventListener('click', e => { if (!e.target.closest('#menuAkun')) ma.hidden = true; if (!e.target.closest('#cari')) $('#cariHasil').hidden = true; });
    // pencarian cepat
    $('#cariQ').addEventListener('input', NC.debounce(cariCepat, 150));
    $('#cariQ').addEventListener('keydown', e => { if (e.key === 'Enter') { const b = $('#cariHasil button'); if (b) b.click(); } if (e.key === 'Escape') $('#cariHasil').hidden = true; });
  }
  function cariCepat() {
    const q = $('#cariQ').value.trim().toLowerCase(), box = $('#cariHasil');
    if (q.length < 2) { box.hidden = true; return; }
    const h = S.pendaftar.filter(p => (p.nama + ' ' + p.token + ' ' + p.email + ' ' + p.no_wa).toLowerCase().includes(q)).slice(0, 8);
    box.innerHTML = h.length ? h.map(p => '<button role="option" data-id="' + esc(p.id) + '"><span class="avatar" style="width:30px;height:30px;font-size:0.6875rem">' + esc(NC.inisial(p.nama)) + '</span><span class="grow"><b class="fs13 trunc" style="display:block">' + esc(p.nama) + '</b><span class="mono fs12 muted">' + esc(p.token) + '</span></span>' + A.pill(p.status) + '</button>').join('') : '<p class="muted fs13 tc" style="padding:12px">Tidak ada hasil untuk “' + esc(q) + '”.</p>';
    box.hidden = false;
    $$('button', box).forEach(b => b.onclick = () => { box.hidden = true; $('#cariQ').value = ''; A.bukaPendaftar(b.dataset.id); });
  }
  function lencanaBaru() {
    const b = $('#bdgBaru'); if (!b) return;
    const n = S.pendaftar.filter(p => p.status === 'Baru' && p.periode_id === S.pid).length;
    b.hidden = !n; b.textContent = n > 99 ? '99+' : n;
  }
  A.lencanaBaru = lencanaBaru;
  A.renderShell = renderShell;

  // ------------------------------------------------------------------
  //  ROUTER
  // ------------------------------------------------------------------
  let halSaatIni = null;
  function rute() {
    if (!S.me) return;
    const r = NC.rute();
    let id = r.path[0];
    if (id === 'darurat') { history.replaceState(null, '', '#/'); id = ''; }
    const boleh = menuSaya().map(m => m.id);
    if (!boleh.includes(id)) { id = boleh[0]; history.replaceState(null, '', '#/' + id); }
    if (halSaatIni === 'form' && id !== 'form' && S.kotor) {
      history.replaceState(null, '', '#/form');
      NC.konfirmasi({ judul: 'Tinggalkan Form Builder?', pesan: 'Perubahan formulir belum disimpan dan akan hilang.', ok: 'Tinggalkan', bahaya: true }).then(ok => { if (ok) { S.kotor = false; location.hash = '#/' + id; } });
      return;
    }
    halSaatIni = id;
    $$('#railNav a, #bnav a').forEach(a => { if (a.dataset.h === id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    const isi = $('#isi');
    const def = A.hal[id];
    document.title = (MENU.find(m => m.id === id) || {}).label + ' | Dashboard ' + (S.settings.singkatan || 'NC') + ' Hub';
    NC.transisi(() => {
      if (def) { isi.innerHTML = ''; def(isi, r.q); }
      else { isi.innerHTML = A.skel(); muatModul().then(() => { if (halSaatIni === id && A.hal[id]) { isi.innerHTML = ''; A.hal[id](isi, r.q); } }); }
    });
    scrollTo(0, 0);
  }
  A.rute = rute;
  A.halSaatIni = () => halSaatIni;
  window.addEventListener('hashchange', () => { if (S.me && NC.token) rute(); else if (!$('#vLogin').hidden) tampilLogin(); });

  let _modul;
  function muatModul() {
    return _modul || (_modul = new Promise((ok, gagal) => {
      const s = document.createElement('script'); s.src = './js/admin-modul.js?v=1.7.1'; s.onload = ok;
      s.onerror = () => { _modul = null; gagal(new Error('Gagal memuat modul')); NC.toast('err', 'Gagal memuat modul dashboard', 'Periksa koneksi lalu muat ulang.'); };
      document.head.appendChild(s);
    }));
  }
  A.muatModul = muatModul;

  // ------------------------------------------------------------------
  //  PREFETCH (1 batch) & POLLING ADAPTIF
  // ------------------------------------------------------------------
  async function prefetch() {
    const calls = isSuper()
      ? [{ action: 'konten.all' }, { action: 'notif.template' }, { action: 'notif.log', data: {} }, { action: 'pengguna.list' }, { action: 'audit.list', data: { limit: 150 } }, { action: 'form.get', data: { periode_id: S.pid } }, { action: 'darurat.info' }, { action: 'dummy.ringkasan' }]
      : [{ action: 'pengguna.list' }, { action: 'audit.list', data: { limit: 150 } }, { action: 'dummy.ringkasan' }, { action: 'pengaturan.get' }];
    const kunci = isSuper() ? ['konten', 'template', 'log', 'pengguna', 'audit', 'formAktif', 'darurat', 'dummy'] : ['pengguna', 'audit', 'dummy', 'pengaturan'];
    kunci.forEach(k => { const c = NC.store.get('pf_' + k); if (c && S[k] == null) S[k] = c.d; });
    if (S.formAktif && S.pid) S.form[S.pid] = S.formAktif;
    try {
      const r = await NC.api('batch', { calls });
      r.forEach((x, i) => { if (x.success) { S[kunci[i]] = x.data; NC.store.set('pf_' + kunci[i], x.data); } });
      if (S.formAktif && S.formAktif.periode_id) S.form[S.formAktif.periode_id] = S.formAktif;
      if (S.pengaturan) S.settings = S.pengaturan.settings;
      document.dispatchEvent(new Event('adm-prefetch'));
    } catch (e) { /* modul akan memuat sendiri saat dibuka */ }
  }
  A.prefetch = prefetch;

  let terakhirAktif = Date.now(), pollT = null;
  ['pointerdown', 'keydown', 'scroll'].forEach(ev => addEventListener(ev, () => { terakhirAktif = Date.now(); }, { passive: true }));
  function polling() {
    clearTimeout(pollT);
    if (!isSuper()) return;
    const jeda = Date.now() - terakhirAktif < 120000 ? 30000 : 90000;
    pollT = setTimeout(async () => {
      if (document.visibilityState === 'visible' && NC.token && !document.querySelector('dialog[open]')) {
        try {
          const d = await NC.api('pendaftar.list', {});
          if (NC.hash(JSON.stringify(d)) !== NC.hash(JSON.stringify(S.pendaftar))) {
            const baru = d.length - S.pendaftar.length;
            S.pendaftar = d; lencanaBaru();
            if (baru > 0) NC.toast('info', baru + ' pendaftar baru masuk');
            if (['ringkasan', 'pendaftar'].includes(halSaatIni)) A.hal[halSaatIni]($('#isi'), NC.rute().q, true);
          }
        } catch (e) { /* senyap */ }
      }
      polling();
    }, jeda);
  }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && NC.token) { terakhirAktif = Date.now(); polling(); } });

  // ------------------------------------------------------------------
  //  GRAFIK (SVG ringan, tanpa pustaka): batang, cincin, daftar-batang
  // ------------------------------------------------------------------
  A.grafikBatang = function (el, data, o) {
    o = o || {};
    if (el._ro) el._ro.disconnect();
    const gambar = () => {
      const W = Math.max(260, Math.round(el.clientWidth || 640)), H = o.tinggi || (W < 480 ? 190 : 230), pb = 26, pt = 20, n = data.length || 1;
      const maks = Math.max(1, ...data.map(d => d.nilai)), langkah = Math.max(1, Math.ceil(maks / 4));
      const atas = langkah * 4, gap = n > 20 ? Math.max(2, Math.round(W / n * 0.18)) : Math.max(6, Math.round(W / n * 0.22)), bw = Math.max(3, (W - gap * (n - 1)) / n), r = Math.min(4, bw / 2);
      const y = v => pt + (H - pt - pb) * (1 - v / atas);
      const tiapLabel = Math.max(1, Math.ceil(n * (W < 480 ? 34 : 40) / W));
      let svg = '<svg width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(o.label || 'Grafik') + '"><g class="grid">';
      for (let i = 0; i <= 4; i++) svg += '<line x1="0" x2="' + W + '" y1="' + y(langkah * i) + '" y2="' + y(langkah * i) + '"/>';
      svg += '</g>';
      data.forEach((d, i) => {
        const x = i * (bw + gap), yy = y(d.nilai), h = Math.max(d.nilai ? 3 : 0, H - pb - yy);
        svg += '<rect class="hit" x="' + x + '" y="' + pt + '" width="' + bw + '" height="' + (H - pb - pt) + '" tabindex="0" data-i="' + i + '" aria-label="' + esc(d.tip || d.label) + ': ' + d.nilai + '"/>';
        svg += h ? '<path class="bar' + (d.sorot ? ' on' : '') + '" d="M' + x + ',' + (H - pb) + 'V' + (yy + r) + 'q0,-' + r + ' ' + r + ',-' + r + 'h' + Math.max(0, bw - 2 * r) + 'q' + r + ',0 ' + r + ',' + r + 'V' + (H - pb) + 'Z"/>' : '';
        if (d.sorot && d.nilai) svg += '<text class="lbl-v" x="' + (x + bw / 2) + '" y="' + (yy - 6) + '" text-anchor="middle">' + d.nilai + '</text>';
        if (i % tiapLabel === 0) svg += '<text class="ax" x="' + (x + bw / 2) + '" y="' + (H - 8) + '" text-anchor="middle">' + esc(d.label) + '</text>';
      });
      svg += '</svg>';
      el.innerHTML = '<div class="chart">' + svg + '<div class="tip" hidden></div></div>';
      const tip = el.querySelector('.tip'), ch = el.querySelector('.chart');
      const tunjuk = t => {
        const d = data[+t.dataset.i], rr = t.getBoundingClientRect(), c = ch.getBoundingClientRect();
        tip.innerHTML = '<span class="muted">' + esc(d.tip || d.label) + '</span><b>' + d.nilai + ' ' + esc(o.satuan || '') + '</b>';
        tip.style.left = Math.min(c.width - 70, Math.max(70, rr.left - c.left + rr.width / 2)) + 'px'; tip.style.top = y(d.nilai) + 'px'; tip.hidden = false;
      };
      $$('.hit', el).forEach(t => { t.addEventListener('pointerenter', () => tunjuk(t)); t.addEventListener('focus', () => tunjuk(t)); t.addEventListener('pointerleave', () => { tip.hidden = true; }); t.addEventListener('blur', () => { tip.hidden = true; }); });
      el._w = W;
    };
    gambar();
    if ('ResizeObserver' in window) { el._ro = new ResizeObserver(() => { if (Math.abs((el.clientWidth || 0) - (el._w || 0)) > 8) gambar(); }); el._ro.observe(el); }
  };
  A.cincin = (persen, label) => { const r = 48, k = 2 * Math.PI * r, p = Math.max(0, Math.min(100, persen)); return '<div class="ring" role="img" aria-label="' + esc(label) + ' ' + p + '%"><svg viewBox="0 0 120 120"><circle class="trk" cx="60" cy="60" r="' + r + '" fill="none" stroke-width="10"/><circle class="val" cx="60" cy="60" r="' + r + '" fill="none" stroke-width="10" stroke-linecap="round" stroke-dasharray="' + k.toFixed(2) + '" stroke-dashoffset="' + (k * (1 - p / 100)).toFixed(2) + '"/></svg><div class="tengah"><b>' + p + '%</b><small>' + esc(label) + '</small></div></div>'; };
  A.daftarBar = (items, total) => '<div class="daftar-bar">' + items.map(x => { const p = total ? Math.round(x.nilai / total * 100) : 0; return '<div style="--c:' + x.warna + '"><div class="db-h"><span><i></i>' + esc(x.label) + '</span><b>' + p + '% (' + NC.angka(x.nilai) + ')</b></div><div class="db-trk" role="progressbar" aria-label="' + esc(x.label) + '" aria-valuenow="' + p + '" aria-valuemin="0" aria-valuemax="100"><i style="width:' + p + '%"></i></div></div>'; }).join('') + '</div>';

  // ------------------------------------------------------------------
  //  HALAMAN: RINGKASAN
  // ------------------------------------------------------------------
  const pendaftarPeriode = () => S.pendaftar.filter(p => !S.pid || p.periode_id === S.pid);
  A.pendaftarPeriode = pendaftarPeriode;
  let rentang = 7;
  A.hal.ringkasan = function (el) {
    const per = A.periodeAktif(), list = pendaftarPeriode();
    const hariIni = NC.tglKey(new Date()), kemarin = NC.tglKey(Date.now() - 864e5);
    const nHari = list.filter(p => NC.tglKey(p.tanggal_daftar) === hariIni).length, nKemarin = list.filter(p => NC.tglKey(p.tanggal_daftar) === kemarin).length;
    const hit = {}; STATUS.forEach(s => { hit[s] = 0; }); list.forEach(p => { hit[p.status] = (hit[p.status] || 0) + 1; });
    const kuota = per ? per.kuota : 0, terisi = list.length, persen = kuota ? Math.round(terisi / kuota * 100) : 0;
    const delta = nKemarin ? Math.round((nHari - nKemarin) / nKemarin * 100) : (nHari ? 100 : 0);
    const kpi = (c, judul, ikon, nilai, kanan, kaki, extra) => '<div class="kartu kpi" style="--c:' + c + '"><div class="kpi-h"><span>' + judul + '</span><span class="kpi-ic">' + ic(ikon) + '</span></div><div class="kpi-v"><b>' + nilai + '</b>' + (kanan || '') + '</div>' + (kaki ? '<div class="kpi-f">' + kaki + '</div>' : '') + (extra || '') + '</div>';
    el.innerHTML = A.kepala('<span class="chip-mc"><span class="dot"></span>Mission Control</span> ' + esc(S.settings.nama_sekolah || ''), 'Ringkasan Seleksi PPDB' + (per ? ' ' + esc(per.tahun_ajaran) : ''), per ? esc(per.nama) + ' · ' + per.status + ' · ' + NC.tgl(per.tanggal_buka) + ' – ' + NC.tgl(per.tanggal_tutup) : 'Belum ada periode PPDB.',
      '<div class="seg" role="group" aria-label="Pilih periode">' + S.periode.slice(0, 4).map(p => '<button data-pid="' + esc(p.id) + '" aria-pressed="' + (p.id === S.pid) + '">' + esc(p.nama.length > 22 ? p.nama.slice(0, 20) + '…' : p.nama) + '</button>').join('') + '</div><button class="btn btn-gold btn-sm" id="btnXls" data-sibuk="Menyiapkan…">' + ic('download') + 'Unduh Excel</button>') +
      '<div id="tempatKosong"></div><div class="grid-kpi">' +
      kpi('var(--gold)', 'Total Pendaftar', 'users', NC.angka(terisi), '<span class="pill p-gold">' + ic('trending-up', 'ic-sm') + '+' + nHari + ' hari ini</span>', 'Kuota: <b>' + (kuota ? NC.angka(kuota) + ' kursi' : 'tanpa batas') + '</b>') +
      kpi('var(--st-baru)', 'Perlu Verifikasi', 'clipboard-check', NC.angka(hit.Baru), hit.Baru ? '<a class="pill p-info" href="#/pendaftar?status=Baru">Tinjau</a>' : '<span class="pill p-ok">Beres</span>', '<span class="dot"></span>Status “Baru” menunggu verifikator') +
      kpi('var(--st-terima)', 'Pendaftar Hari Ini', 'zap', NC.angka(nHari), '<span class="pill ' + (delta >= 0 ? 'p-ok' : 'p-err') + '">' + ic(delta >= 0 ? 'arrow-up' : 'arrow-down', 'ic-sm') + Math.abs(delta) + '%</span>', 'Kemarin: <b>' + nKemarin + ' pendaftar</b>') +
      kpi('var(--gold)', 'Kuota Terisi', 'layers', kuota ? NC.angka(terisi) + '<small> / ' + NC.angka(kuota) + '</small>' : NC.angka(terisi), kuota ? '<span class="pill p-gold">' + persen + '%</span>' : '', '', kuota ? '<div class="bar-mini"><i style="width:' + Math.min(100, persen) + '%"></i></div>' : '') +
      '</div><div class="bento">' +
      '<section class="kartu p c6" aria-labelledby="hTren"><div class="kartu-h"><div><h2 id="hTren">' + ic('chart-column') + 'Tren Pendaftaran Harian</h2><p>Jumlah formulir masuk per hari</p></div><div class="seg" id="segRentang">' + [[7, '7 Hari'], [30, '30 Hari'], [0, 'Semua']].map(x => '<button data-r="' + x[0] + '" aria-pressed="' + (rentang === x[0]) + '">' + x[1] + '</button>').join('') + '</div></div><div id="grafTren"></div><div class="row between fs13 muted" style="margin-top:10px" id="trenKaki"></div></section>' +
      '<section class="kartu p c3" aria-labelledby="hKuota"><div class="kartu-h"><h3 id="hKuota">' + ic('target') + 'Penyerapan Kuota</h3></div>' + A.cincin(persen, 'Kapasitas') + '<div class="baris-info"><span>Diterima</span><b>' + NC.angka(hit.Diterima) + ' siswa</b></div><div class="baris-info"><span>Pagu maksimal</span><b>' + (kuota ? NC.angka(kuota) + ' siswa' : '-') + '</b></div><div class="baris-info"><span>Daftar tunggu</span><b style="color:var(--st-cadangan)">' + NC.angka(hit.Cadangan) + ' siswa</b></div></section>' +
      '<section class="kartu p c3" aria-labelledby="hKomp"><div class="kartu-h"><h3 id="hKomp">' + ic('chart-pie') + 'Komposisi Status</h3></div>' + A.daftarBar(URUT_GRAFIK.map(s => ({ label: s, nilai: hit[s] || 0, warna: WARNA_GRAFIK[s] })), terisi) + '<a class="btn btn-outline btn-sm btn-block" style="margin-top:16px" href="#/pendaftar">Kelola pendaftar' + ic('chevron-right') + '</a></section>' +
      '<section class="kartu p c4" aria-labelledby="hIns"><div class="kartu-h"><h3 id="hIns">' + ic('sparkles') + 'Insight Otomatis</h3></div><div class="insight"><b class="fs13">Analisis data periode ini</b><ul id="insight"></ul></div></section>' +
      '<section class="kartu p c4" aria-labelledby="hJalur"><div class="kartu-h"><h3 id="hJalur">' + ic('list-checks') + 'Per Jalur Pendaftaran</h3></div><div id="perJalur"></div></section>' +
      '<section class="kartu p c4" aria-labelledby="hJen"><div class="kartu-h"><h3 id="hJen">' + ic('graduation-cap') + 'Per Jenjang Tujuan</h3></div><div id="perJenjang"></div></section>' +
      '<section class="kartu p c9" aria-labelledby="hTerbaru"><div class="kartu-h"><div class="row"><h2 id="hTerbaru">' + ic('inbox') + 'Pendaftar Terbaru</h2><span class="pill p-gold">Live</span></div><a class="btn btn-ghost btn-sm" href="#/pendaftar">Lihat semua' + ic('arrow-right') + '</a></div><div class="tbl-wrap"><table class="tbl tumpuk"><thead><tr><th>Token</th><th>Nama</th><th>Jalur</th><th>Waktu masuk</th><th>Status</th><th class="tr">Aksi</th></tr></thead><tbody id="tbTerbaru"></tbody></table></div></section>' +
      '<div class="c3 stack" style="margin:0"><section class="kartu p" aria-labelledby="hGw"><div class="kartu-h"><h3 id="hGw">' + ic('message-circle') + 'Gateway Notifikasi</h3></div><div id="gw"></div></section><section class="kartu p" aria-labelledby="hJdw"><div class="kartu-h"><h3 id="hJdw">' + ic('calendar-clock') + 'Jadwal Penutupan</h3></div><div id="jadwal"></div></section></div></div>';

    // tren harian
    const gambarTren = () => {
      const peta = {}; list.forEach(p => { const k = NC.tglKey(p.tanggal_daftar); peta[k] = (peta[k] || 0) + 1; });
      let hari = rentang;
      if (!hari) { const awal = list.reduce((m, p) => Math.min(m, Date.parse(p.tanggal_daftar) || Date.now()), Date.now()); hari = Math.min(120, Math.max(7, Math.ceil((Date.now() - awal) / 864e5) + 1)); }
      const data = [];
      for (let i = hari - 1; i >= 0; i--) { const d = new Date(Date.now() - i * 864e5), k = NC.tglKey(d); data.push({ label: hari <= 7 ? d.toLocaleDateString('id-ID', { weekday: 'short' }) : String(d.getDate()), tip: d.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short' }), nilai: peta[k] || 0 }); }
      const maks = Math.max(...data.map(d => d.nilai));
      data.forEach((d, i) => { d.sorot = d.nilai === maks && maks > 0 || i === data.length - 1; });
      A.grafikBatang($('#grafTren'), data, { label: 'Pendaftar per hari', satuan: 'pendaftar' });
      const tot = data.reduce((a, d) => a + d.nilai, 0), puncak = data.find(d => d.nilai === maks);
      $('#trenKaki').innerHTML = '<span>' + (puncak && maks ? 'Puncak: ' + esc(puncak.tip) + ' (' + maks + ')' : 'Belum ada data') + '</span><b style="color:var(--gold-text)">Rata-rata ' + (tot / data.length).toFixed(1) + '/hari</b>';
      return { data, tot };
    };
    const tren = gambarTren();
    $('#segRentang').onclick = e => { const b = e.target.closest('[data-r]'); if (!b) return; rentang = +b.dataset.r; $$('#segRentang button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); gambarTren(); };

    // per jalur & jenjang
    const kelompok = (k, kosongTeks) => { const m = {}; list.forEach(p => { const v = A.jaw(p, k) || 'Tidak diisi'; m[v] = (m[v] || 0) + 1; }); const it = Object.keys(m).sort((a, b) => m[b] - m[a]).map(x => ({ label: x, nilai: m[x], warna: 'var(--gold)' })); return it.length ? A.daftarBar(it, list.length) : '<p class="muted fs13">' + kosongTeks + '</p>'; };
    $('#perJalur').innerHTML = kelompok('jalur', 'Field “jalur” tidak ada di formulir.');
    $('#perJenjang').innerHTML = kelompok('jenjang', 'Field “jenjang” tidak ada di formulir.');

    // insight otomatis (teks dari data)
    const ins = [];
    if (terisi) {
      const rata = tren.tot / tren.data.length;
      ins.push('Total <b>' + terisi + '</b> pendaftar; <b>' + nHari + '</b> masuk hari ini' + (nKemarin ? ' (kemarin ' + nKemarin + ')' : '') + '.');
      if (hit.Baru) ins.push('<b>' + hit.Baru + '</b> berkas berstatus Baru. Prioritaskan verifikasi agar notifikasi cepat terkirim.');
      if (kuota) { const sisa = kuota - terisi; ins.push(sisa > 0 ? 'Sisa kuota <b>' + sisa + '</b> kursi' + (rata > 0 ? '; dengan rata-rata ' + rata.toFixed(1) + '/hari, kuota penuh dalam ±<b>' + Math.ceil(sisa / rata) + ' hari</b>.' : '.') : 'Kuota sudah <b>penuh</b>; periode tertutup otomatis untuk pendaftar baru.'); }
      const nDu = list.filter(duMenunggu).length; if (nDu) ins.push('<b>' + nDu + '</b> daftar ulang menunggu diperiksa. <a href="#/pendaftar?status=du">Buka daftarnya</a>.');
      const tolak = terisi ? Math.round((hit.Ditolak || 0) / terisi * 100) : 0;
      if (tolak >= 10) ins.push('Rasio ditolak <b>' + tolak + '%</b> cukup tinggi. Cek kejelasan persyaratan berkas di formulir.');
      const hariMaks = {}; list.forEach(p => { const d = new Date(p.tanggal_daftar).toLocaleDateString('id-ID', { weekday: 'long' }); hariMaks[d] = (hariMaks[d] || 0) + 1; });
      const hm = Object.keys(hariMaks).sort((a, b) => hariMaks[b] - hariMaks[a])[0];
      if (hm) ins.push('Pendaftaran paling ramai pada hari <b>' + hm + '</b>. Jadwalkan piket verifikator.');
    } else ins.push('Belum ada pendaftar pada periode ini. Bagikan tautan formulir PPDB ke calon orang tua.');
    if (S.notif && S.notif.gagal) ins.push('<b>' + S.notif.gagal + '</b> notifikasi gagal terkirim. Cek menu Notifikasi.');
    $('#insight').innerHTML = ins.map(x => '<li>' + ic('circle-check', 'ic-sm') + '<span>' + x + '</span></li>').join('');

    // terbaru
    $('#tbTerbaru').innerHTML = list.slice(0, 6).map(p => '<tr class="klik" data-id="' + esc(p.id) + '"><td><span class="tag-token">' + esc(p.token) + '</span></td><td class="utama"><div class="nama-sel"><span class="avatar">' + esc(NC.inisial(p.nama)) + '</span><span><b>' + esc(p.nama) + '</b><small>' + esc(A.jaw(p, 'asal_sekolah') || p.email) + '</small></span></div></td><td>' + esc(A.jaw(p, 'jalur') || '-') + '</td><td class="muted" style="white-space:nowrap">' + NC.relatif(p.tanggal_daftar) + '</td><td>' + A.pill(p.status) + '</td><td class="tr m-sembunyi"><button class="btn btn-ghost btn-icon btn-sm" aria-label="Lihat detail ' + esc(p.nama) + '">' + ic('eye') + '</button></td></tr>').join('') || '<tr><td colspan="6">' + A.kosong('inbox', 'Belum ada pendaftar', 'Pendaftar baru akan muncul di sini secara otomatis.') + '</td></tr>';
    $('#tbTerbaru').onclick = e => { const tr = e.target.closest('tr[data-id]'); if (tr) A.bukaPendaftar(tr.dataset.id); };

    // gateway & jadwal
    const n = S.notif;
    $('#gw').innerHTML = n ? '<div class="baris-info"><span>WhatsApp (Fonnte)</span>' + (n.wa_aktif && n.token_ada ? '<span class="pill p-ok">Aktif</span>' : '<span class="pill p-mut">' + (n.token_ada ? 'Nonaktif' : 'Token kosong') + '</span>') + '</div><div class="baris-info"><span>Email (MailApp)</span>' + (n.email_aktif ? '<span class="pill p-ok">Aktif</span>' : '<span class="pill p-mut">Nonaktif</span>') + '</div><div class="baris-info"><span>Sisa kuota email</span><b>' + (n.kuota_email == null ? '-' : n.kuota_email) + '</b></div><div class="baris-info"><span>Antre / Gagal</span><b>' + n.antri + ' / <span style="color:var(--st-tolak)">' + n.gagal + '</span></b></div><a class="btn btn-outline btn-sm btn-block" style="margin-top:10px" href="#/notifikasi">Kelola notifikasi</a>' : '<div class="skel" style="height:120px"></div>';
    if (per) {
      const tutup = new Date(per.tanggal_tutup.length <= 16 ? per.tanggal_tutup + ':00+07:00' : per.tanggal_tutup), sisaH = Math.ceil((tutup - Date.now()) / 864e5);
      $('#jadwal').innerHTML = '<div class="baris-info"><span>Dibuka</span><b>' + NC.tgl(per.tanggal_buka) + '</b></div><div class="baris-info"><span>Ditutup</span><b>' + NC.tgl(per.tanggal_tutup) + '</b></div><div class="baris-info"><span>Status</span>' + (sisaH > 0 && per.buka ? '<span class="pill ' + (sisaH <= 7 ? 'p-err' : 'p-gold') + '">H-' + sisaH + '</span>' : '<span class="pill p-mut">' + esc(per.status) + '</span>') + '</div><a class="btn btn-outline btn-sm btn-block" style="margin-top:10px" href="#/periode">Kelola periode</a>';
    } else $('#jadwal').innerHTML = '<p class="muted fs13">Belum ada periode.</p><a class="btn btn-gold btn-sm" href="#/periode">Buat periode</a>';

    el.querySelector('.kepala .seg').onclick = e => { const b = e.target.closest('[data-pid]'); if (b) { S.pid = b.dataset.pid; S.pilih.clear(); renderShell(); A.hal.ringkasan(el); } };
    A.isiKosong();
    $('#btnXls').onclick = () => A.unduhExcel($('#btnXls'), { periode_id: S.pid });
  };

  /** Kartu "bagian belum diisi" menunggu modul Konten dan datanya, jadi disusulkan. Demo tidak perlu diingatkan di sini. */
  A.isiKosong = () => { const t = $('#tempatKosong'); if (t && !NC.demo && A.kartuKosong) t.innerHTML = A.kartuKosong(); };
  A.unduhExcel = (btn, f) => NC.sibuk(btn, async () => {
    try {
      const r = await NC.api('laporan.excel', f, { timeout: 150000 });
      await NC.unduhB64(r.b64, r.mime, r.nama);
      NC.toast('ok', 'Laporan diunduh', r.jumlah + ' pendaftar' + (r.demo ? ' · mode demo: format CSV' : ''));
    } catch (e) { NC.galat(e); }
  });

  // ------------------------------------------------------------------
  //  HALAMAN: PENDAFTAR (filter lokal instan, bulk, detail drawer)
  // ------------------------------------------------------------------
  const duMenunggu = p => !!(p.du && p.du.status === 'Menunggu');
  function terfilter() {
    const f = S.filter, q = f.q.toLowerCase();
    let l = pendaftarPeriode();
    if (q) l = l.filter(p => (p.nama + ' ' + p.token + ' ' + p.email + ' ' + p.no_wa + ' ' + A.jaw(p, 'nisn') + ' ' + A.jaw(p, 'asal_sekolah')).toLowerCase().includes(q));
    if (f.status) l = l.filter(p => f.status === 'du' ? duMenunggu(p) : p.status === f.status);
    if (f.jalur) l = l.filter(p => A.jaw(p, 'jalur') === f.jalur);
    if (f.dari) l = l.filter(p => NC.tglKey(p.tanggal_daftar) >= f.dari);
    if (f.sampai) l = l.filter(p => NC.tglKey(p.tanggal_daftar) <= f.sampai);
    const u = f.urut;
    l = l.slice().sort((a, b) => u === 'nama' ? a.nama.localeCompare(b.nama) : u === 'status' ? STATUS.indexOf(a.status) - STATUS.indexOf(b.status) : String(b.tanggal_daftar).localeCompare(String(a.tanggal_daftar)));
    return l;
  }
  A.hal.pendaftar = function (el, q, segarkan) {
    if (q && q.status && !segarkan) S.filter.status = q.status;
    const per = A.periodeAktif(), list = pendaftarPeriode();
    const hit = {}; STATUS.forEach(s => { hit[s] = list.filter(p => p.status === s).length; });
    const jalur = [...new Set(list.map(p => A.jaw(p, 'jalur')).filter(Boolean))];
    if (segarkan && el.querySelector('#tbPdf')) { tabel(); return; }
    el.innerHTML = A.kepala('Portal PPDB / <b>Pendaftar</b>', 'Pendaftar PPDB', 'Verifikasi berkas, ubah status, kirim notifikasi, dan unduh laporan.',
      '<button class="btn btn-gold btn-sm" id="btnXls2" data-sibuk="Menyiapkan…">' + ic('file-spreadsheet') + 'Ekspor Excel (filter aktif)</button>') +
      '<div class="grid-kpi">' + [['Total terdaftar', list.length, 'users', 'var(--gold)'], ['Perlu verifikasi', hit.Baru, 'clipboard-check', 'var(--st-baru)'], ['Diterima', hit.Diterima, 'badge-check', 'var(--st-terima)'], ['Kuota', per && per.kuota ? per.kuota : '-', 'layers', 'var(--gold)']].map(x => '<div class="kartu kpi" style="--c:' + x[3] + ';padding:14px 16px"><div class="kpi-h"><span>' + x[0] + '</span><span class="kpi-ic" style="width:34px;height:34px">' + ic(x[2], 'ic-sm') + '</span></div><div class="kpi-v"><b style="font-size:1.75rem">' + (typeof x[1] === 'number' ? NC.angka(x[1]) : x[1]) + '</b></div></div>').join('') + '</div>' +
      '<div class="kartu p" style="margin-bottom:14px"><div class="filter-bar" id="fBar">' +
      '<div class="field f-lebar"><label for="fQ">Cari</label><div class="row"><div class="input-ic grow">' + ic('search') + '<input class="input" id="fQ" type="search" placeholder="Nama, token, email, NISN…" value="' + esc(S.filter.q) + '"></div><button type="button" class="btn btn-outline f-toggle" id="fTgl" aria-expanded="false" aria-controls="fBar">' + ic('filter') + '<span>Filter</span><span class="pill p-gold" id="fN" hidden></span></button></div></div>' +
      '<div class="field"><label for="fPer">Periode</label><select class="select" id="fPer">' + S.periode.map(p => '<option value="' + esc(p.id) + '"' + (p.id === S.pid ? ' selected' : '') + '>' + esc(p.nama + ' · ' + p.tahun_ajaran) + '</option>').join('') + '</select></div>' +
      '<div class="field"><label for="fSt">Status</label><select class="select" id="fSt"><option value="">Semua status</option>' + STATUS.map(s => '<option' + (s === S.filter.status ? ' selected' : '') + '>' + s + '</option>').join('') + '<option value="du"' + (S.filter.status === 'du' ? ' selected' : '') + '>Daftar ulang perlu diperiksa</option></select></div>' +
      (jalur.length ? '<div class="field"><label for="fJl">Jalur</label><select class="select" id="fJl"><option value="">Semua jalur</option>' + jalur.map(s => '<option' + (s === S.filter.jalur ? ' selected' : '') + '>' + esc(s) + '</option>').join('') + '</select></div>' : '') +
      '<div class="field"><label for="fDari">Dari tanggal</label><input class="input" type="date" id="fDari" value="' + esc(S.filter.dari) + '"></div><div class="field"><label for="fSmp">Sampai</label><input class="input" type="date" id="fSmp" value="' + esc(S.filter.sampai) + '"></div></div></div>' +
      '<div id="bulk"></div><div class="kartu"><div class="tbl-wrap"><table class="tbl tumpuk"><thead><tr><th style="width:40px"><input type="checkbox" id="cekSemua" aria-label="Pilih semua di halaman ini" style="width:18px;height:18px;accent-color:var(--gold)"></th><th>Token</th><th><button class="btn btn-ghost btn-sm" data-u="nama" style="padding:0;min-height:0;font-size:inherit;letter-spacing:inherit;text-transform:inherit;color:inherit">Nama calon siswa ↕</button></th><th>Jalur / Jenjang</th><th>WhatsApp</th><th>Berkas</th><th><button class="btn btn-ghost btn-sm" data-u="tgl" style="padding:0;min-height:0;font-size:inherit;letter-spacing:inherit;text-transform:inherit;color:inherit">Tgl daftar ↕</button></th><th><button class="btn btn-ghost btn-sm" data-u="status" style="padding:0;min-height:0;font-size:inherit;letter-spacing:inherit;text-transform:inherit;color:inherit">Status ↕</button></th><th class="tr">Aksi</th></tr></thead><tbody id="tbPdf"></tbody></table></div><div class="paginasi" style="padding:12px 16px" id="pgPdf"></div></div>';
    const f = S.filter, nFilter = () => { const n = [f.status, f.jalur, f.dari, f.sampai].filter(Boolean).length; const b = $('#fN'); if (b) { b.hidden = !n; b.textContent = n; } };
    const ulang = () => { f.hal = 1; nFilter(); tabel(); };
    nFilter();
    $('#fTgl').onclick = () => { const t = $('#fBar').classList.toggle('terbuka'); $('#fTgl').setAttribute('aria-expanded', String(t)); };
    $('#fQ').addEventListener('input', NC.debounce(e => { f.q = e.target.value.trim(); ulang(); }, 220));
    $('#fSt').onchange = e => { f.status = e.target.value; ulang(); };
    if ($('#fJl')) $('#fJl').onchange = e => { f.jalur = e.target.value; ulang(); };
    $('#fDari').onchange = e => { f.dari = e.target.value; ulang(); };
    $('#fSmp').onchange = e => { f.sampai = e.target.value; ulang(); };
    $('#fPer').onchange = e => { S.pid = e.target.value; S.pilih.clear(); renderShell(); A.hal.pendaftar(el); };
    $$('[data-u]', el).forEach(b => b.onclick = () => { f.urut = b.dataset.u; tabel(); });
    $('#btnXls2').onclick = () => A.unduhExcel($('#btnXls2'), { periode_id: S.pid, status: f.status === 'du' ? 'Diterima' : f.status, q: f.q, dari: f.dari, sampai: f.sampai });
    $('#cekSemua').onchange = e => { const ids = halamanIni().map(p => p.id); ids.forEach(id => e.target.checked ? S.pilih.add(id) : S.pilih.delete(id)); tabel(); };
    $('#tbPdf').onclick = e => {
      const cb = e.target.closest('input[data-pilih]');
      if (cb) { cb.checked ? S.pilih.add(cb.dataset.pilih) : S.pilih.delete(cb.dataset.pilih); cb.closest('tr').classList.toggle('terpilih', cb.checked); bulk(); return; }
      if (e.target.closest('a')) return;
      const tr = e.target.closest('tr[data-id]'); if (tr) A.bukaPendaftar(tr.dataset.id);
    };
    tabel();
  };
  let _list = [];
  const halamanIni = () => _list.slice((S.filter.hal - 1) * S.filter.per, S.filter.hal * S.filter.per);
  function tabel() {
    _list = terfilter();
    const f = S.filter, total = _list.length, nh = Math.max(1, Math.ceil(total / f.per));
    if (f.hal > nh) f.hal = nh;
    const rows = halamanIni(), tb = $('#tbPdf');
    if (!tb) return;
    tb.innerHTML = rows.map(p => {
      const lengkap = (p.berkas || []).length;
      return '<tr class="klik' + (S.pilih.has(p.id) ? ' terpilih' : '') + '" data-id="' + esc(p.id) + '"><td class="cb"><input type="checkbox" data-pilih="' + esc(p.id) + '"' + (S.pilih.has(p.id) ? ' checked' : '') + ' aria-label="Pilih ' + esc(p.nama) + '" style="width:18px;height:18px;accent-color:var(--gold)"></td><td><span class="tag-token">' + esc(p.token) + '</span></td>' +
        '<td class="utama"><div class="nama-sel"><span class="avatar">' + esc(NC.inisial(p.nama)) + '</span><span class="grow"><b class="trunc">' + esc(p.nama) + (p.is_dummy ? ' <span class="pill p-mut" style="font-size:0.625rem;padding:0 6px">dummy</span>' : '') + '</b><small class="trunc" style="display:block">' + esc(p.email || A.jaw(p, 'nisn')) + '</small></span></div></td>' +
        '<td><div><span class="fs13">' + esc(A.jaw(p, 'jalur') || '-') + '</span><div class="fs12 muted">' + esc(A.jaw(p, 'jenjang')) + '</div></div></td>' +
        '<td>' + (p.no_wa ? '<a class="pill p-ok" href="' + NC.waLink(p.no_wa, 'Halo ' + p.nama + ', ') + '" target="_blank" rel="noopener">' + ic('message-circle', 'ic-sm') + esc(p.no_wa) + '</a>' : '-') + '</td>' +
        '<td><span class="pill ' + (lengkap ? 'p-ok' : 'p-err') + '">' + ic(lengkap ? 'paperclip' : 'circle-x', 'ic-sm') + lengkap + ' berkas</span></td>' +
        '<td class="fs13" style="white-space:nowrap">' + NC.tglJam(p.tanggal_daftar) + '</td><td><div>' + A.pill(p.status) + (p.du ? '<div class="fs12 muted">Daftar ulang: ' + esc(p.du.status) + '</div>' : p.tes ? '<div class="fs12 muted">Tes ' + NC.tglJam(p.tes.waktu) + '</div>' : '') + '</div></td><td class="tr m-sembunyi"><button class="btn btn-ghost btn-icon btn-sm" aria-label="Detail ' + esc(p.nama) + '">' + ic('eye') + '</button></td></tr>';
    }).join('') || '<tr><td colspan="9">' + A.kosong('search', 'Tidak ada pendaftar yang cocok', 'Ubah kata kunci atau filter untuk melihat data lain.') + '</td></tr>';
    const awal = total ? (f.hal - 1) * f.per + 1 : 0;
    const tombol = [];
    for (let i = 1; i <= nh; i++) if (i === 1 || i === nh || Math.abs(i - f.hal) <= 1) tombol.push(i); else if (tombol[tombol.length - 1] !== '…') tombol.push('…');
    $('#pgPdf').innerHTML = '<span>Menampilkan <b>' + awal + '–' + Math.min(total, f.hal * f.per) + '</b> dari <b>' + total + '</b> · <label>Baris <select class="select" id="pgPer" style="min-height:32px;width:auto;padding:4px 30px 4px 10px;display:inline-block">' + [25, 50, 100].map(n => '<option' + (n === f.per ? ' selected' : '') + '>' + n + '</option>').join('') + '</select></label></span><div class="hal-btn"><button data-p="' + (f.hal - 1) + '"' + (f.hal <= 1 ? ' disabled' : '') + ' aria-label="Sebelumnya">‹</button>' + tombol.map(t => t === '…' ? '<span style="padding:8px 4px">…</span>' : '<button data-p="' + t + '" aria-current="' + (t === f.hal) + '">' + t + '</button>').join('') + '<button data-p="' + (f.hal + 1) + '"' + (f.hal >= nh ? ' disabled' : '') + ' aria-label="Berikutnya">›</button></div>';
    $('#pgPdf').onclick = e => { const b = e.target.closest('[data-p]'); if (b && !b.disabled) { f.hal = +b.dataset.p; tabel(); $('#tbPdf').closest('.kartu').scrollIntoView({ block: 'start' }); } };
    $('#pgPer').onchange = e => { f.per = +e.target.value; f.hal = 1; tabel(); };
    const cs = $('#cekSemua'); if (cs) cs.checked = rows.length > 0 && rows.every(p => S.pilih.has(p.id));
    bulk();
  }
  function bulk() {
    const b = $('#bulk'); if (!b) return;
    const n = S.pilih.size;
    if (!n) { b.innerHTML = ''; return; }
    b.innerHTML = '<div class="bulk"><b>' + n + ' terpilih</b><button class="btn btn-ghost btn-sm" id="bkBatal">Batal pilih</button><span class="grow"></span><select class="select" id="bkSt" style="width:auto;min-height:36px" aria-label="Status baru"><option value="">Ubah status ke…</option>' + STATUS.filter(s => s !== 'Perlu Perbaikan').map(s => '<option>' + s + '</option>').join('') + '</select><label class="check fs13"><input type="checkbox" id="bkNotif" checked> Kirim notifikasi</label><button class="btn btn-gold btn-sm" id="bkTerap" data-sibuk="Menyimpan…">' + ic('check') + 'Terapkan</button><button class="btn btn-outline btn-sm" id="bkTes">' + ic('calendar-clock') + 'Atur jadwal tes</button><button class="btn btn-outline btn-sm" id="bkIngat">' + ic('megaphone') + 'Kirim pengingat</button></div>';
    $('#bkBatal').onclick = () => { S.pilih.clear(); tabel(); };
    $('#bkTerap').onclick = () => { const st = $('#bkSt').value; if (!st) { NC.toast('warn', 'Pilih status terlebih dulu'); return; } ubahStatus([...S.pilih], st, null, $('#bkNotif').checked, $('#bkTerap')); };
    $('#bkTes').onclick = () => formTes([...S.pilih], null, () => { S.pilih.clear(); tabel(); });
    $('#bkIngat').onclick = () => {
      const d = NC.dialog({ judul: 'Kirim pengingat ke ' + n + ' pendaftar', ikon: 'megaphone', isi: '<div class="field"><label for="ingPesan">Isi pengingat</label><textarea class="textarea" id="ingPesan" rows="4">Mohon segera melengkapi berkas persyaratan sebelum batas akhir pendaftaran.</textarea><div class="help">Dikirim lewat WhatsApp & email sesuai template “Pengingat”.</div></div>', kaki: '<button class="btn btn-ghost" data-tutup>Batal</button><button class="btn btn-gold" id="ingKirim" data-sibuk="Mengirim…">' + ic('send') + 'Kirim</button>' });
      d.$('#ingKirim').onclick = () => NC.sibuk(d.$('#ingKirim'), async () => { try { const r = await NC.api('pendaftar.pengingat', { ids: [...S.pilih], pesan: d.$('#ingPesan').value }); d.tutup(); NC.toast('ok', 'Pengingat diantrekan', r.antri + ' pesan akan dikirim.'); NC.api('notif.proses', {}).catch(() => { }); } catch (e) { NC.galat(e); } });
    };
  }

  /** Jadwal tes untuk satu atau banyak pendaftar. */
  function formTes(ids, tes, selesai) {
    const d = NC.dialog({
      judul: 'Jadwal tes, ' + ids.length + ' pendaftar', ikon: 'calendar-clock',
      isi: '<div class="field"><label for="tsW">Tanggal & jam<span class="req" aria-hidden="true">*</span></label><input class="input" type="datetime-local" id="tsW" value="' + esc(tes ? tes.waktu : '') + '"></div><div class="field"><label for="tsL">Tempat</label><input class="input" id="tsL" maxlength="200" value="' + esc(tes ? tes.lokasi : '') + '" placeholder="Gedung SMP, ruang 7A"></div><div class="field"><label for="tsC">Catatan</label><textarea class="textarea" id="tsC" rows="2" maxlength="500" placeholder="Bawa bukti pendaftaran dan alat tulis.">' + esc(tes ? tes.catatan : '') + '</textarea></div><label class="check fs13"><input type="checkbox" id="tsK" checked><span>Kabari orang tua lewat WhatsApp dan email</span></label>',
      kaki: (tes ? '<button class="btn btn-ghost bahaya-teks" id="tsH" data-sibuk="Menghapus…">Hapus jadwal</button>' : '') + '<button class="btn btn-ghost" data-tutup>Batal</button><button class="btn btn-gold" id="tsS" data-sibuk="Menyimpan…">' + ic('save') + 'Simpan jadwal</button>'
    });
    const kirim = (btn, waktu) => NC.sibuk(btn, async () => {
      try {
        const r = await NC.api('pendaftar.jadwal', { ids, waktu, lokasi: d.$('#tsL').value, catatan: d.$('#tsC').value, kirim: !!waktu && d.$('#tsK').checked });
        S.pendaftar.forEach(p => { if (ids.includes(p.id)) p.tes = r.tes; });
        d.tutup(); NC.toast('ok', waktu ? 'Jadwal tes disimpan' : 'Jadwal tes dihapus', r.antri ? r.antri + ' pesan akan dikirim.' : '');
        if (r.antri) NC.api('notif.proses', {}).catch(() => { });
        if (selesai) selesai();
      } catch (e) { NC.galat(e); }
    });
    d.$('#tsS').onclick = () => {
      const w = d.$('#tsW'); if (!w.value) { w.setAttribute('aria-invalid', 'true'); w.addEventListener('input', () => w.removeAttribute('aria-invalid'), { once: true }); w.focus(); NC.toast('warn', 'Tanggal dan jam wajib diisi'); return; }
      kirim(d.$('#tsS'), w.value.slice(0, 16));
    };
    if (tes) d.$('#tsH').onclick = () => kirim(d.$('#tsH'), '');
  }

  /** Ubah status: optimistic UI: tampilan berubah dulu, rollback bila server gagal. */
  async function ubahStatus(ids, status, catatan, kirim, btn, minta) {
    const cadangan = ids.map(id => { const p = S.pendaftar.find(x => x.id === id); return p && { p, status: p.status, catatan: p.catatan, minta_berkas: p.minta_berkas }; }).filter(Boolean);
    cadangan.forEach(c => { c.p.status = status; if (catatan != null) c.p.catatan = catatan; c.p.minta_berkas = minta || []; c.p.diperbarui_pada = new Date().toISOString(); });
    S.pilih.clear(); lencanaBaru();
    if (halSaatIni === 'pendaftar') tabel(); else if (halSaatIni === 'ringkasan') A.hal.ringkasan($('#isi'));
    const jalan = async () => {
      try {
        const r = await NC.api('pendaftar.status', { ids, status, catatan, kirim, minta_berkas: minta || [] });
        NC.toast('ok', r.diperbarui + ' pendaftar → ' + status, kirim ? r.antri + ' notifikasi diantrekan' : 'Tanpa notifikasi');
        if (kirim && r.antri) NC.api('notif.proses', {}).catch(() => { });
      } catch (e) {
        cadangan.forEach(c => { c.p.status = c.status; c.p.catatan = c.catatan; c.p.minta_berkas = c.minta_berkas; });
        if (halSaatIni === 'pendaftar') tabel();
        lencanaBaru(); NC.galat(e);
      }
    };
    return btn ? NC.sibuk(btn, jalan) : jalan();
  }
  A.ubahStatus = ubahStatus;

  // ---------- detail pendaftar (drawer) ----------
  A.bukaPendaftar = function (id) {
    const p = S.pendaftar.find(x => x.id === id);
    if (!p) { NC.toast('warn', 'Data pendaftar tidak ditemukan'); return; }
    const fields = ((S.form[p.periode_id] || {}).fields) || [];
    const label = k => (fields.find(f => f.kunci === k) || {}).label || k.replace(/_/g, ' ');
    const foto = (p.berkas || []).find(b => /^image\//.test(b.mime) && b.id);
    const ST_IK = { Baru: 'circle-dot', 'Perlu Perbaikan': 'pencil', Diverifikasi: 'clipboard-check', Diterima: 'badge-check', Ditolak: 'circle-x', Cadangan: 'hourglass' };
    const CATATAN = { 'Perlu Perbaikan': 'Berkas di bawah ini belum bisa kami periksa karena kurang jelas. Mohon unggah ulang.', Diterima: 'Selamat, Ananda dinyatakan DITERIMA. Langkah berikutnya tertulis di halaman cek status.', Diverifikasi: 'Berkas lengkap dan valid. Mohon menunggu pengumuman hasil seleksi.', Ditolak: 'Mohon maaf, pendaftaran belum dapat kami terima karena persyaratan belum terpenuhi.', Cadangan: 'Ananda masuk daftar cadangan. Kami akan menghubungi bila ada kursi tersedia.', Baru: '' };
    // Berkas yang bisa diminta ulang: semua kolom berkas di formulir periode itu, ditambah yang sudah pernah diunggah
    const berkasForm = fields.filter(f => f.tipe === 'file').map(f => [f.kunci, f.label]);
    (p.berkas || []).forEach(b => { if (!berkasForm.some(x => x[0] === b.kunci)) berkasForm.push([b.kunci, b.label || label(b.kunci)]); });
    const du = p.du, WD = { Menunggu: 'p-gold', Selesai: 'p-ok', Ditolak: 'p-err' };
    const kartuTes = () => '<div class="kartu-h"><h3>' + ic('calendar-clock') + 'Jadwal tes</h3><button class="btn btn-outline btn-sm" id="dTes" type="button">' + (p.tes ? 'Ubah' : 'Atur jadwal') + '</button></div>' + (p.tes ? '<p class="fs13 mb0"><b>' + NC.tglJam(p.tes.waktu) + '</b>' + (p.tes.lokasi ? ', ' + esc(p.tes.lokasi) : '') + (p.tes.catatan ? '<br><span class="muted">' + esc(p.tes.catatan) + '</span>' : '') + '</p>' : '<p class="fs13 muted mb0">Belum dijadwalkan.</p>');
    const kartuDu = () => p.status !== 'Diterima' && !du ? '' : '<div class="kartu p" style="margin-top:12px;background:var(--surface-2)" id="dDu"><div class="kartu-h"><h3>' + ic('wallet') + 'Daftar ulang</h3>' + (p.du ? '<span class="pill ' + (WD[p.du.status] || 'p-mut') + '">' + esc(p.du.status) + '</span>' : '<span class="pill p-mut">Belum ada kiriman</span>') + '</div>' +
      (p.du && p.du.pada ? '<p class="fs12 muted">Diperbarui ' + NC.tglJam(p.du.pada) + '</p>' : '') + (p.du && p.du.catatan ? '<p class="fs13">' + esc(p.du.catatan) + '</p>' : '') +
      '<div class="row wrap">' + ((p.du && p.du.berkas) || []).map((b, i) => '<button class="btn btn-outline btn-sm" type="button" data-dulihat="' + i + '">' + ic('eye') + 'Lihat bukti</button>').join('') + (!p.du || p.du.status !== 'Selesai' ? '<button class="btn btn-navy btn-sm" type="button" data-du="Selesai" data-sibuk="Menyimpan…">' + ic('circle-check') + 'Tandai selesai</button>' : '') + (p.du && p.du.status !== 'Ditolak' ? '<button class="btn btn-ghost btn-sm" type="button" data-du="Ditolak">Minta kirim ulang</button>' : '') + '</div></div>';
    const jaw = Object.keys(p.jawaban || {}).filter(k => !['nama'].includes(k));
    const d = NC.dialog({
      judul: 'Detail Calon Siswa', cls: 'drawer', ikon: 'badge-check',
      isi: '<div class="ident"><div class="foto34" id="dFoto">' + ic('user', 'ic-lg') + '</div><div class="grow"><b style="font-size:1.0625rem;font-family:var(--font-h)">' + esc(p.nama) + '</b><div class="row wrap" style="margin:6px 0"><span class="tag-token">' + esc(p.token) + '</span>' + A.pill(p.status) + '</div><div class="fs13 muted">' + esc(A.jaw(p, 'jalur') ? 'Jalur ' + A.jaw(p, 'jalur') : '') + (A.jaw(p, 'jenjang') ? ' · ' + esc(A.jaw(p, 'jenjang')) : '') + '</div><div class="fs12 muted">Daftar ' + NC.tglJam(p.tanggal_daftar) + '</div></div></div>' +
        '<div class="row wrap" style="margin:12px 0">' + (p.no_wa ? '<a class="btn btn-outline btn-sm" href="' + NC.waLink(p.no_wa, 'Halo ' + p.nama + ', ') + '" target="_blank" rel="noopener">' + ic('message-circle') + 'WhatsApp</a>' : '') + (p.email ? '<a class="btn btn-outline btn-sm" href="mailto:' + esc(p.email) + '">' + ic('mail') + 'Email</a>' : '') + '</div>' +
        '<div class="tabs" role="tablist"><button role="tab" aria-selected="true" data-t="f">Formulir</button><button role="tab" aria-selected="false" data-t="b">Berkas <span class="n">' + (p.berkas || []).length + '</span></button><button role="tab" aria-selected="false" data-t="n">Notifikasi</button></div>' +
        '<div data-p="f"><dl class="kv">' + jaw.map(k => '<div><dt>' + esc(label(k)) + '</dt><dd>' + esc(p.jawaban[k]) + '</dd></div>').join('') + '</dl></div>' +
        '<div data-p="b" hidden class="stack">' + ((p.berkas || []).map((b, i) => '<div class="berkas"><span class="bi ' + (/^image/.test(b.mime) ? 'img' : '') + '">' + ic(/^image/.test(b.mime) ? 'image' : 'file-text') + '</span><div class="grow"><b class="fs13 trunc" style="display:block">' + esc(b.label || label(b.kunci)) + '</b><span class="fs12 muted">' + esc(b.nama) + ' · ' + NC.ukuran(b.ukuran || 0) + '</span></div><button class="btn btn-outline btn-sm" data-lihat="' + i + '">' + ic('eye') + 'Lihat</button><button class="btn btn-ghost btn-icon btn-sm" data-unduh="' + i + '" aria-label="Unduh">' + ic('download') + '</button></div>').join('') || A.kosong('paperclip', 'Tidak ada berkas', 'Pendaftar ini belum mengunggah berkas.')) + '</div>' +
        '<div data-p="n" hidden id="dNotif"></div>' +
        '<div class="kartu p" style="margin-top:18px;background:var(--surface-2)"><div class="kartu-h"><h3>' + ic('clipboard-check') + 'Keputusan Verifikator</h3></div><div class="pilih-status" role="radiogroup" aria-label="Status pendaftar">' + STATUS.map(s => '<label class="s-' + s.split(' ')[0] + '"><input type="radio" name="dSt" value="' + s + '"' + (s === p.status ? ' checked' : '') + '><span>' + ic(ST_IK[s]) + s + '</span></label>').join('') + '</div>' +
        '<fieldset class="minta-berkas" id="dMinta"' + (p.status === 'Perlu Perbaikan' ? '' : ' hidden') + '><legend class="lbl">Berkas yang harus diganti orang tua</legend>' + (berkasForm.map(b => '<label class="check fs13"><input type="checkbox" name="dMb" value="' + esc(b[0]) + '"' + ((p.minta_berkas || []).includes(b[0]) ? ' checked' : '') + '><span>' + esc(b[1]) + '</span></label>').join('') || '<p class="fs13 muted mb0">Formulir periode ini tidak punya kolom berkas.</p>') + '</fieldset>' +
        '<div class="field" style="margin-top:14px"><div class="row between"><label for="dCat">Catatan untuk pendaftar</label><button class="btn btn-ghost btn-sm" id="dTpl" type="button">Gunakan template</button></div><textarea class="textarea" id="dCat" rows="3" placeholder="Catatan tampil di halaman cek status & notifikasi">' + esc(p.catatan || '') + '</textarea></div>' +
        '<label class="check fs13"><input type="checkbox" id="dKirim" checked><span><b>Kirim notifikasi otomatis</b> via WhatsApp (Fonnte) & email ke orang tua.</span></label></div>' +
        '<div class="kartu p" style="margin-top:12px;background:var(--surface-2)" id="dTesKartu">' + kartuTes() + '</div><div id="dDuBungkus">' + kartuDu() + '</div>' +
        '<div class="hapus-data"><div><b>Hapus data pendaftar ini</b><p>Untuk permintaan penghapusan data / penarikan persetujuan (UU PDP). Baris & berkas Drive dihapus.</p></div><button class="btn btn-ghost btn-sm bahaya-teks" id="dHapus" type="button" data-sibuk="Menghapus…">' + ic('trash-2') + 'Hapus data</button></div>',
      kaki: '<button class="btn btn-ghost" data-tutup>Tutup</button><button class="btn btn-gold" id="dSimpan" data-sibuk="Menyimpan…">' + ic('send') + 'Simpan & Kirim Notifikasi</button>'
    });
    d.el.addEventListener('click', e => {
      const t = e.target.closest('[role=tab]');
      if (t) { $$('[role=tab]', d.el).forEach(x => x.setAttribute('aria-selected', String(x === t))); $$('[data-p]', d.el).forEach(x => { x.hidden = x.dataset.p !== t.dataset.t; }); if (t.dataset.t === 'n') notifPendaftar(); }
      const l = e.target.closest('[data-lihat]'), u = e.target.closest('[data-unduh]');
      if (l) lihatBerkas(p.berkas[+l.dataset.lihat], false);
      if (u) lihatBerkas(p.berkas[+u.dataset.unduh], true);
      const bl = e.target.closest('[data-dulihat]'), bd = e.target.closest('[data-du]');
      if (bl) lihatBerkas(p.du.berkas[+bl.dataset.dulihat], false);
      if (e.target.closest('#dTes')) formTes([p.id], p.tes, () => { d.$('#dTesKartu').innerHTML = kartuTes(); if (halSaatIni === 'pendaftar') tabel(); });
      if (bd) periksaDu(bd);
    });
    d.el.addEventListener('change', e => { if (e.target.name === 'dSt') d.$('#dMinta').hidden = e.target.value !== 'Perlu Perbaikan'; });
    /** Selesai langsung disimpan; penolakan meminta alasan karena alasannya dibaca orang tua. */
    async function periksaDu(btn) {
      const st = btn.dataset.du, simpan = async catatan => {
        const r = await NC.api('pendaftar.daftarulang', { ids: [p.id], status: st, catatan, kirim: true });
        p.du = Object.assign({ berkas: [] }, p.du, { status: st, catatan, pada: new Date().toISOString() });
        d.$('#dDuBungkus').innerHTML = kartuDu(); if (halSaatIni === 'pendaftar') tabel();
        NC.toast('ok', st === 'Selesai' ? 'Daftar ulang selesai' : 'Orang tua diminta mengirim ulang', r.antri ? r.antri + ' pesan akan dikirim.' : '');
        if (r.antri) NC.api('notif.proses', {}).catch(() => { });
      };
      if (st === 'Selesai') { NC.sibuk(btn, () => simpan('').catch(NC.galat)); return; }
      const x = NC.dialog({ judul: 'Minta kirim ulang', ikon: 'wallet', isi: '<div class="field"><label for="duC">Apa yang harus diperbaiki?<span class="req" aria-hidden="true">*</span></label><textarea class="textarea" id="duC" rows="3" maxlength="500" placeholder="Nominal di bukti transfer kurang Rp50.000."></textarea><div class="help">Dikirim ke orang tua dan tampil di halaman cek status.</div></div>', kaki: '<button class="btn btn-ghost" data-tutup>Batal</button><button class="btn btn-gold" id="duK" data-sibuk="Mengirim…">' + ic('send') + 'Kirim</button>' });
      x.$('#duK').onclick = () => {
        const c = x.$('#duC'); if (c.value.trim().length < 5) { c.setAttribute('aria-invalid', 'true'); c.focus(); NC.toast('warn', 'Tulis alasannya dulu'); return; }
        NC.sibuk(x.$('#duK'), async () => { try { await simpan(c.value.trim()); x.tutup(); } catch (er) { NC.galat(er); } });
      };
    }
    d.$('#dKirim').onchange = e => { d.$('#dSimpan').innerHTML = ic(e.target.checked ? 'send' : 'save') + (e.target.checked ? 'Simpan & Kirim Notifikasi' : 'Simpan Perubahan'); };
    d.$('#dHapus').onclick = async () => {
      if (!await NC.konfirmasi({ judul: 'Hapus data ' + p.nama + '?', html: 'Data formulir, riwayat notifikasi, dan <b>' + (p.berkas || []).length + ' berkas</b> milik <b>' + esc(p.nama) + '</b> (' + esc(p.token) + ') akan dihapus permanen. Berkas Drive masuk Sampah (terhapus otomatis setelah 30 hari). Tindakan ini tidak dapat dibatalkan.', ok: 'Ya, hapus permanen', bahaya: true })) return;
      NC.sibuk(d.$('#dHapus'), async () => {
        try {
          const r = await NC.api('pendaftar.hapus', { ids: [p.id], konfirmasi: 'HAPUS', alasan: 'Permintaan penghapusan data' });
          d.tutup();
          S.pendaftar = S.pendaftar.filter(x => x.id !== p.id); S.pilih && S.pilih.delete && S.pilih.delete(p.id);
          NC.toast('ok', 'Data pendaftar dihapus', r.file + ' berkas dipindahkan ke Sampah Drive.');
          if (['ringkasan', 'pendaftar'].includes(halSaatIni)) A.hal[halSaatIni]($('#isi'), NC.rute().q, true);
        } catch (e) { NC.galat(e); }
      });
    };
    d.$('#dTpl').onclick = () => { const s = (d.el.querySelector('[name=dSt]:checked') || {}).value; d.$('#dCat').value = CATATAN[s] || ''; };
    d.$('#dSimpan').onclick = () => {
      const s = d.el.querySelector('[name=dSt]:checked').value, minta = $$('[name=dMb]:checked', d.el).map(x => x.value);
      if (s === 'Perlu Perbaikan' && !minta.length) { const c = d.el.querySelector('[name=dMb]'); if (c) c.focus(); NC.toast('warn', 'Pilih berkas yang harus diganti'); return; }
      NC.sibuk(d.$('#dSimpan'), async () => { d.tutup(); await ubahStatus([p.id], s, d.$('#dCat').value, d.$('#dKirim').checked, null, s === 'Perlu Perbaikan' ? minta : []); });
    };
    function notifPendaftar() {
      const l = (S.log || []).filter(x => x.pendaftar_id === p.id);
      $('#dNotif', d.el).innerHTML = l.length ? l.map(x => '<div class="log-item"><span class="w">' + NC.tglJam(x.waktu) + '</span><span class="grow">' + ic(x.kanal === 'wa' ? 'message-circle' : 'mail', 'ic-sm') + ' ' + esc(x.event) + ' → ' + esc(x.tujuan) + (x.pesan_error ? '<div class="fs12" style="color:var(--st-tolak)">' + esc(x.pesan_error) + '</div>' : '') + '</span><span class="pill ' + (x.status === 'Terkirim' ? 'p-ok' : x.status === 'Gagal' ? 'p-err' : 'p-gold') + '">' + esc(x.status) + '</span></div>').join('') : A.kosong('bell', 'Belum ada riwayat', 'Notifikasi untuk pendaftar ini akan tercatat di sini.');
    }
    if (foto) NC.api('berkas.ambil', { id: foto.id }).then(r => { const f = d.el.querySelector('#dFoto'); if (f) f.innerHTML = '<img alt="Pas foto ' + esc(p.nama) + '" src="data:' + r.mime + ';base64,' + r.b64 + '">'; }).catch(() => { });
  };

  async function lihatBerkas(b, unduh) {
    if (!b.id && !NC.demo) { NC.toast('info', 'Berkas contoh', 'Data dummy tidak memiliki berkas asli.'); return; }
    const t = NC.toast; let r;
    try { r = await NC.api('berkas.ambil', { id: b.id || 'demo' }); } catch (e) { NC.galat(e); return; }
    if (unduh) { try { await NC.unduhB64(r.b64, r.mime, b.nama || r.nama); t('ok', 'Berkas diunduh'); } catch (e) { NC.galat(e); } return; }
    const src = 'data:' + r.mime + ';base64,' + r.b64;
    const isi = /^image\//.test(r.mime) ? '<img src="' + src + '" alt="' + esc(b.label || b.nama) + '">' : r.mime === 'application/pdf' ? '<iframe title="' + esc(b.nama) + '" src="' + src + '"></iframe>' : '<p>Pratinjau tidak tersedia untuk jenis berkas ini.</p>';
    const d = NC.dialog({ judul: b.label || b.nama, cls: 'lebar pratinjau-berkas', ikon: 'file-text', isi, kaki: '<button class="btn btn-ghost" data-tutup>Tutup</button><button class="btn btn-gold" id="pbUnduh">' + ic('download') + 'Unduh</button>' });
    d.$('#pbUnduh').onclick = async () => { try { await NC.unduhB64(r.b64, r.mime, b.nama || r.nama); } catch (e) { NC.galat(e); } };
  }

  // ------------------------------------------------------------------
  //  MULAI
  // ------------------------------------------------------------------
  (function mulai() {
    const sesi = NC.ls.get(SESI_K, null);
    if (!sesi || !sesi.token || Date.now() - (sesi.t || 0) > 12 * 3600e3) { NC.ls.del(SESI_K); tampilLogin(); return; }
    NC.token = sesi.token; S.foto = sesi.foto || '';
    NC.store.ns = 'adm_' + sesi.email;
    const c = NC.store.get('boot');
    if (c) { terimaBoot(c.d); mulaiApp(); }
    else { $('#vLogin').hidden = true; $('#vApp').hidden = false; $('#isi').innerHTML = A.skel(); }
    NC.api('admin.boot').then(b => {
      const lama = JSON.stringify([S.periode, S.pendaftar.length, S.settings, S.me]);
      terimaBoot(b);
      if (!c) mulaiApp();
      else if (lama !== JSON.stringify([S.periode, S.pendaftar.length, S.settings, S.me])) { renderShell(); rute(); }
    }).catch(e => { if (e.kode !== 'SESI') { NC.galat(e); if (!c) tampilLogin(); } });
  })();
})();
