/* ==========================================================================
   NC Hub: Inti frontend: lapisan API cepat (gas-instant-ux-pro + gas-scale-turbo),
   SWR cache, UI helper (ikon, toast, dialog), tema, router, PWA, renderer formulir.
   ========================================================================== */
(function () {
  'use strict';
  const URL_API = (typeof GAS_URL !== 'undefined' ? String(GAS_URL) : '').trim();
  const DEMO = !/^https:\/\/script\.google\.com\/macros\/s\/[\w-]{20,}\/exec/.test(URL_API);
  const NC = window.NC = { demo: DEMO, versi: '1.7.1' };
  const $ = NC.$ = (s, r) => (r || document).querySelector(s);
  NC.$$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const ls = NC.ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { /* abaikan */ } }
  };
  const acak = n => { const a = new Uint8Array(n); crypto.getRandomValues(a); return Array.from(a, b => 'abcdefghijkmnpqrstuvwxyz23456789'[b % 32]).join(''); };
  NC.acak = acak;
  const cid = ls.get('nc_cid') || (ls.set('nc_cid', acak(16)), ls.get('nc_cid', acak(16)));

  // ------------------------------------------------------------------------
  //  API: fetch text/plain (tanpa preflight CORS), timeout, retry, dedupe, reqId
  // ------------------------------------------------------------------------
  class GalatAPI extends Error { constructor(m, kode) { super(m); this.kode = kode || 'ERROR'; } }
  NC.GalatAPI = GalatAPI;
  const BACA = /^(ping|public\.|auth\.config|admin\.boot|batch|konten\.all|periode\.list|form\.get|pendaftar\.list|berkas\.ambil|laporan\.excel|notif\.(cfg|template|log)$|pengaturan\.get|dummy\.ringkasan|pengguna\.list|audit\.list|darurat\.info|migrasi\.pindai|ppdb\.cek|notif\.proses|keamanan\.info)/;
  const GET_OK = ['ping', 'public.boot', 'public.form', 'auth.config'];
  const inflight = {};
  let epoch = 0;
  NC.token = null;
  NC.onSesiHabis = null;
  /** Mode demo: muat data & backend tiruan hanya bila GAS_URL belum diisi (tidak membebani produksi). */
  let _demo;
  NC.siapDemo = () => _demo || (_demo = ['js/demo-data.js', 'js/demo-isi.js', 'js/demo.js'].reduce((p, src) => p.then(() => new Promise((ok, gagal) => {
    const s = document.createElement('script'); s.src = src + '?v=' + NC.versi; s.onload = ok; s.onerror = () => gagal(new GalatAPI('Gagal memuat mode demo.', 'JARINGAN')); document.head.appendChild(s);
  })), Promise.resolve()));
  /** Isi contoh untuk situs asli, dimuat hanya bila saklar "Tampilkan isi contoh" menyala. */
  let _contoh;
  NC.siapContoh = () => _contoh || (_contoh = ['js/demo-data.js', 'js/demo-isi.js'].reduce((p, src) => p.then(() => new Promise((ok, gagal) => {
    const s = document.createElement('script'); s.src = (NC.alamatBiasa ? '/' : './') + src + '?v=' + NC.versi; s.onload = ok; s.onerror = () => { _contoh = null; gagal(new Error('Isi contoh gagal dimuat.')); }; document.head.appendChild(s);
  })), Promise.resolve()));
  NC.perf = [];

  async function sekali(action, data, opt, reqId) {
    const t0 = performance.now();
    if (DEMO) {
      await NC.siapDemo();
      await new Promise(r => setTimeout(r, opt.lambat ? 600 : 90 + Math.random() * 120));
      const res = await window.NCDemo.handle(action, data || {}, opt.token || NC.token, cid);
      return catat(action, t0, res);
    }
    const ctl = new AbortController();
    const to = setTimeout(() => ctl.abort(), opt.timeout || (BACA.test(action) ? 25000 : 90000));
    try {
      let r;
      if (GET_OK.includes(action) && !opt.post) {
        r = await fetch(URL_API + '?action=' + encodeURIComponent(action), { redirect: 'follow', signal: ctl.signal });
      } else {
        r = await fetch(URL_API, { method: 'POST', redirect: 'follow', signal: ctl.signal, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action, data: data || {}, token: opt.token || NC.token || undefined, reqId, cid }) });
      }
      if (!r.ok) throw new GalatAPI('Server merespons ' + r.status, r.status >= 500 || r.status === 429 ? 'JARINGAN' : 'ERROR');
      return catat(action, t0, await r.json());
    } catch (e) {
      if (e instanceof GalatAPI) throw e;
      throw new GalatAPI(e.name === 'AbortError' ? 'Koneksi lambat: permintaan melewati batas waktu.' : 'Tidak dapat terhubung ke server. Periksa koneksi internet.', 'JARINGAN');
    } finally { clearTimeout(to); }
  }
  function catat(action, t0, res) {
    const total = Math.round(performance.now() - t0);
    NC.perf.push({ action, total, server: res.ms || 0, net: total - (res.ms || 0) });
    if (NC.perf.length > 60) NC.perf.shift();
    if (!res.success) {
      if (res.kode === 'SESI' && typeof NC.onSesiHabis === 'function') NC.onSesiHabis(res.message);
      throw new GalatAPI(res.message || 'Terjadi kesalahan.', res.kode);
    }
    return res.data;
  }
  async function jalankan(action, data, opt) {
    const baca = BACA.test(action);
    const reqId = baca ? undefined : (opt.reqId || Date.now().toString(36) + acak(10));
    const maks = baca ? (opt.retry != null ? opt.retry : 2) : 1;
    for (let i = 0; ; i++) {
      try { return await sekali(action, data, opt, reqId); } catch (e) {
        if (e.kode !== 'JARINGAN' || i >= maks || !navigator.onLine && i >= 0 && !DEMO) throw e;
        await new Promise(r => setTimeout(r, 600 * Math.pow(2, i))); // backoff; tulis aman karena reqId sama
      }
    }
  }
  /** NC.api(action, data, opt) → Promise<data>. Baca kembar menumpang promise yang sama. */
  NC.api = function (action, data, opt) {
    opt = opt || {};
    if (!BACA.test(action)) {
      epoch++;
      const h = jalankan(action, data, opt);
      // Pengelola yang baru menyimpan harus langsung melihat hasilnya di situs, bukan salinan lama di browsernya
      if (!/^(public|auth)\./.test(action)) h.then(() => { try { ['boot', 'form'].forEach(k => localStorage.removeItem('nc:v1:pub:' + k)); ls.set('nc_ubah', Date.now()); } catch (e) { /* abaikan */ } }, () => { });
      return h;
    }
    const k = epoch + '|' + action + '|' + JSON.stringify(data || {});
    if (inflight[k]) return inflight[k];
    const p = jalankan(action, data, opt);
    inflight[k] = p;
    p.then(() => delete inflight[k], () => delete inflight[k]);
    return p;
  };

  // ------------------------------------------------------------------------
  //  STORE: Stale-While-Revalidate + TTL kesegaran, namespace & versi skema
  // ------------------------------------------------------------------------
  const hash = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33) ^ s.charCodeAt(i); return (h >>> 0).toString(36); };
  NC.hash = hash;
  NC.store = {
    ns: 'pub', mem: {},
    key(k) { return 'nc:v1:' + this.ns + ':' + k; },
    get(k) { return this.mem[k] || (this.mem[k] = ls.get(this.key(k), null)); },
    set(k, d, simpanLokal, t) { const s = JSON.stringify(d); const o = { t: t || Date.now(), h: hash(s), d }; this.mem[k] = o; if (simpanLokal !== false) ls.set(this.key(k), o); return o; },
    patch(k, fn) { const c = this.get(k); if (c) { fn(c.d); this.set(k, c.d); } },
    /** Tampilkan cache seketika, segarkan di latar bila basi. onData dipanggil hanya bila data berubah. */
    async swr(k, fetcher, o) {
      o = o || {};
      const c = this.get(k);
      if (c && o.onData) o.onData(c.d, { cache: true, umur: Date.now() - c.t });
      if (c && !o.force && Date.now() - c.t < (o.ttl || 60000)) return c.d;
      try {
        const d = await fetcher();
        const s = JSON.stringify(d);
        if (!c || c.h !== hash(s)) { this.set(k, d, o.lokal); if (o.onData) o.onData(d, { cache: false }); }
        else { c.t = Date.now(); if (o.lokal !== false) ls.set(this.key(k), c); }
        return d;
      } catch (e) { if (c) { if (o.onError) o.onError(e); return c.d; } throw e; }
    },
    bersih(prefix) { try { Object.keys(localStorage).forEach(x => { if (x.indexOf('nc:v1:' + (prefix || '')) === 0) localStorage.removeItem(x); }); } catch (e) { /* abaikan */ } this.mem = {}; }
  };

  // ------------------------------------------------------------------------
  //  UI HELPER
  // ------------------------------------------------------------------------
  NC.ic = (n, c) => '<svg class="ic ' + (c || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + ((window.NC_ICONS || {})[n] || '') + '</svg>';
  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  NC.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ESC[c]);
  NC.paragraf = s => NC.esc(s).split(/\n{2,}/).map(p => '<p>' + p.replace(/\n/g, '<br>') + '</p>').join('');
  NC.debounce = (fn, ms) => { let t; return function () { clearTimeout(t); const a = arguments; t = setTimeout(() => fn.apply(this, a), ms || 250); }; };
  // Foto Unsplash (contoh bawaan): minta lebar sesuai kebutuhan, tinggi ikut proporsional (potongan wajah tetap)
  const ukurUnsplash = (url, w) => {
    try {
      const u = new URL(url), w0 = Number(u.searchParams.get('w')) || 0, h0 = Number(u.searchParams.get('h')) || 0;
      u.searchParams.set('w', w);
      if (h0 && w0) u.searchParams.set('h', Math.round(h0 * w / w0));
      if (!u.searchParams.has('auto')) u.searchParams.set('auto', 'format');
      if (!u.searchParams.has('q')) u.searchParams.set('q', '75');
      return u.toString();
    } catch (e) { return url; }
  };
  NC.thumb = (id, w) => !id ? '' : /^https:\/\/images\.unsplash\.com\//.test(id) ? ukurUnsplash(id, w || 800) : /^(https?:|data:|blob:)/.test(id) ? id : 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(id) + '&sz=w' + (w || 800);
  NC.fotoContoh = id => /^https:\/\/(images\.unsplash\.com|picsum\.photos|fastly\.picsum\.photos)\//.test(String(id || ''));
  /** rasio = tinggi / lebar (bawaan .625). Ukuran ditulis di elemen supaya halaman tidak bergeser saat gambar masuk. */
  NC.img = (id, alt, w, cls, rasio) => id ? '<img src="' + NC.esc(NC.thumb(id, w)) + '" alt="' + NC.esc(alt || '') + '" width="' + (w || 800) + '" height="' + Math.round((w || 800) * (rasio || .625)) + '" loading="lazy" decoding="async" class="' + (cls || '') + '">' : '';
  const fmtRp = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 });
  NC.rp = n => fmtRp.format(Number(n) || 0);
  NC.angka = n => new Intl.NumberFormat('id-ID').format(Number(n) || 0);
  NC.tgl = (s, o) => { const d = new Date(s); return isNaN(d) ? (s || '-') : d.toLocaleDateString('id-ID', o || { day: 'numeric', month: 'short', year: 'numeric' }); };
  NC.tglJam = s => { const d = new Date(s); return isNaN(d) ? '-' : d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) + ', ' + d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }); };
  NC.relatif = s => {
    const d = new Date(s), m = (Date.now() - d) / 60000;
    if (isNaN(d)) return '-';
    if (m < 1) return 'baru saja'; if (m < 60) return Math.floor(m) + ' menit lalu'; if (m < 1440) return Math.floor(m / 60) + ' jam lalu';
    if (m < 2880) return 'kemarin'; if (m < 10080) return Math.floor(m / 1440) + ' hari lalu';
    return NC.tgl(s);
  };
  NC.tglKey = d => { const x = new Date(d); return isNaN(x) ? '' : x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
  NC.inisial = n => String(n || '?').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('');
  /** Bagian di halaman Struktur organisasi, berurutan dari atas. Sama dengan BAGIAN_ORANG di Admin.gs. */
  NC.BAGIAN = ['Yayasan', 'Kepala sekolah', 'Wakil kepala sekolah', 'Tata usaha', 'Layanan siswa', 'Guru', 'Komite sekolah'];
  NC.PIMPINAN = ['Yayasan', 'Kepala sekolah'];
  /** Bagian seseorang. Bila belum dipilih di dashboard, dibaca dari jabatannya. */
  NC.bagianOrang = g => {
    if (NC.BAGIAN.includes(g.bagian)) return g.bagian;
    const j = String(g.jabatan || '');
    if (/\bkomite\b/i.test(j)) return 'Komite sekolah';
    if (/\b(bk|bp|uks|konselor|konseling|psikolog|pustakawan|perpustakaan|laboran|laboratorium)\b/i.test(j)) return 'Layanan siswa';
    if (/^\s*(guru|wali kelas)\b/i.test(j)) return 'Guru'; // termasuk "Guru Tetap Yayasan"
    if (/\byayasan\b/i.test(j)) return 'Yayasan';
    if (/\b(wakil kepala|waka|wakasek)\b/i.test(j)) return 'Wakil kepala sekolah';
    if (/tata usaha|bendahara|operator|administrasi|keuangan/i.test(j)) return 'Tata usaha';
    if (/\bkepsek\b|\b(kepala|direktur)\s+(sekolah|madrasah|unit|jenjang|pendidikan|(tk|paud|sd|mi|smp|mts|sma|smk|ma)(it)?)\b/i.test(j)) return 'Kepala sekolah';
    return 'Guru';
  };
  /** Jenjang seseorang (singkatan), dari isian atau dari jabatannya. Kosong = semua jenjang. */
  NC.jenjangOrang = (g, daftar) => {
    if (g.jenjang) return g.jenjang;
    return (daftar || []).find(x => x && new RegExp('(^|[^A-Za-z])' + String(x).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '($|[^A-Za-z])').test(String(g.jabatan || ''))) || '';
  };
  NC.waLink = (no, teks) => { let s = String(no || '').replace(/\D/g, ''); if (s[0] === '0') s = '62' + s.slice(1); return 'https://wa.me/' + s + (teks ? '?text=' + encodeURIComponent(teks) : ''); };

  let toastBox;
  const IKON_PESAN = { ok: 'circle-check', err: 'circle-x', warn: 'triangle-alert', info: 'info' };
  NC.toast = function (tipe, judul, pesan, ms) {
    // Jendela modal menutupi pemberitahuan di halaman, jadi pesannya ditulis di dalam jendela itu
    const jendela = [...document.querySelectorAll('dialog[open]')].filter(x => x.pesan).pop();
    if (jendela) { jendela.pesan(tipe, judul, pesan); return; }
    if (!toastBox) { toastBox = document.createElement('div'); toastBox.className = 'toasts'; toastBox.setAttribute('role', 'status'); toastBox.setAttribute('aria-live', 'polite'); document.body.appendChild(toastBox); }
    const ikon = IKON_PESAN[tipe] || 'info';
    [...toastBox.children].forEach(t => { if (t.dataset.j === judul) t.remove(); }); // pesan yang sama tidak menumpuk
    const el = document.createElement('div');
    el.className = 'toast ' + tipe; el.dataset.j = judul;
    el.innerHTML = NC.ic(ikon) + '<div class="grow"><b>' + NC.esc(judul) + '</b>' + (pesan ? '<span>' + NC.esc(pesan) + '</span>' : '') + '</div><button class="btn btn-ghost btn-icon btn-sm" aria-label="Tutup">' + NC.ic('x') + '</button>';
    el.querySelector('button').onclick = () => el.remove();
    toastBox.appendChild(el);
    setTimeout(() => el.remove(), ms || (tipe === 'err' ? 6500 : 3800));
  };
  NC.toast.bersih = () => { if (toastBox) toastBox.innerHTML = ''; };
  const NAMA_BERKAS = { image: 'JPG, PNG, atau WebP', pdf: 'PDF' };
  /** Nama jenis berkas yang dimengerti orang tua, bukan nama teknisnya. */
  NC.jenisBerkas = v => { const j = String(v || 'image,pdf').split(',').map(x => x.trim()); return j.includes('image') && j.includes('pdf') ? 'JPG, PNG, WebP, atau PDF' : j.map(x => NAMA_BERKAS[x] || x).join(', '); };
  NC.galat = e => NC.toast(e && e.kode === 'JARINGAN' ? 'warn' : 'err', e && e.kode === 'JARINGAN' ? 'Koneksi bermasalah' : 'Gagal', e && e.message ? e.message : String(e));

  /**
   * Dialog modal/drawer berbasis <dialog> (top layer, fokus terkunci, Esc menutup).
   * Bila ada tombol simpan dan pengguna sudah mengetik, menutup lewat Batal, Esc, atau klik di luar
   * meminta kepastian dulu supaya ketikan tidak hilang. Penutupan dari kode (sesudah tersimpan) langsung.
   */
  let noJendela = 0;
  NC.dialog = function (o) {
    const d = document.createElement('dialog'), idJudul = 'dlgT' + (++noJendela);
    d.className = 'dlg ' + (o.cls || '');
    d.setAttribute('aria-labelledby', idJudul);
    d.setAttribute('closedby', o.wajib ? 'closerequest' : 'any');
    d.innerHTML = '<div class="dlg-box"><div class="dlg-h">' + (o.ikon ? '<span class="pill p-gold" style="padding:6px">' + NC.ic(o.ikon) + '</span>' : '') + '<h2 id="' + idJudul + '">' + NC.esc(o.judul || '') + '</h2><button class="btn btn-ghost btn-icon btn-sm" data-tutup aria-label="Tutup">' + NC.ic('x') + '</button></div><div class="dlg-b">' + (o.isi || '') + '</div><div class="dlg-pesan" role="alert"></div>' + (o.kaki ? '<div class="dlg-f">' + o.kaki + '</div>' : '') + '</div>';
    document.body.appendChild(d);
    const kotak = d.querySelector('.dlg-pesan'), jaga = o.jaga !== false && !!d.querySelector('.dlg-f button:not([data-tutup])');
    let berubah = false, terakhir = null;
    const tutup = () => { if (d.open) d.close(); };
    /** Pesan untuk pengguna di dalam jendela, tepat di atas tombol. */
    d.pesan = (tipe, judul, isi) => {
      terakhir = { tipe, judul, isi, saat: Date.now() };
      kotak.className = 'dlg-pesan ' + tipe;
      kotak.innerHTML = NC.ic(IKON_PESAN[tipe] || 'info') + '<div class="grow"><b>' + NC.esc(judul) + '</b>' + (isi ? '<span>' + NC.esc(isi) + '</span>' : '') + '</div>';
    };
    const minta = () => {
      if (!jaga || !berubah) { tutup(); return; }
      if (!kotak.querySelector('[data-buang]')) {
        terakhir = null; kotak.className = 'dlg-pesan warn';
        kotak.innerHTML = NC.ic('triangle-alert') + '<div class="grow" id="' + idJudul + 'b"><b>Perubahan belum disimpan</b><span>Isian akan hilang bila jendela ditutup.</span></div><button type="button" class="btn btn-ghost btn-sm" data-buang>Buang</button><button type="button" class="btn btn-navy btn-sm" data-lanjut aria-describedby="' + idJudul + 'b">Lanjut mengisi</button>';
        kotak.querySelector('[data-buang]').onclick = tutup;
        kotak.querySelector('[data-lanjut]').onclick = () => { kotak.innerHTML = ''; const f = d.querySelector('.dlg-b :is(input, textarea, select):not([type=hidden])'); if (f) f.focus(); };
      }
      kotak.querySelector('[data-lanjut]').focus();
    };
    const tandaiBerubah = e => { if (!e.isTrusted) return; berubah = true; if (e.type !== 'change' && kotak.innerHTML) kotak.innerHTML = ''; }; // 'change' juga menyala saat fokus pindah ke tombol pesan
    d.addEventListener('input', tandaiBerubah); d.addEventListener('change', tandaiBerubah);
    // 'cancel' juga muncul dari pemilih berkas; hanya milik jendela ini yang dihitung (Esc, tombol kembali HP, klik di luar)
    d.addEventListener('cancel', e => { if (e.target === d && jaga && berubah) { e.preventDefault(); minta(); } });
    d.addEventListener('close', () => {
      setTimeout(() => d.remove(), 260);
      if (o.onClose) o.onClose();
      if (terakhir && terakhir.tipe !== 'warn' && terakhir.tipe !== 'err' && Date.now() - terakhir.saat < 1500) NC.toast(terakhir.tipe, terakhir.judul, terakhir.isi); // jendela keburu tertutup: ulangi di halaman
    });
    d.addEventListener('click', e => { if (e.target.closest('[data-tutup]')) minta(); if (e.target.closest('.seg button, [aria-pressed]')) tandaiBerubah(e); });
    if (!('closedBy' in HTMLDialogElement.prototype) && !o.wajib) {
      // Browser tanpa closedby (Safari): tutup hanya bila tekan DAN lepas terjadi di luar kotak, bukan saat menyeret pilihan teks keluar
      const luar = e => { const r = d.getBoundingClientRect(); return e.target === d && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom); };
      let tekanLuar = false;
      d.addEventListener('pointerdown', e => { tekanLuar = luar(e); });
      d.addEventListener('click', e => { if (tekanLuar && luar(e)) minta(); });
    }
    d.showModal();
    if (o.onOpen) o.onOpen(d);
    return { el: d, tutup, $: s => d.querySelector(s) };
  };
  NC.konfirmasi = o => new Promise(res => {
    let ok = false;
    const dl = NC.dialog({ judul: o.judul || 'Konfirmasi', ikon: o.bahaya ? 'triangle-alert' : 'circle-help', isi: '<p class="mb0">' + (o.html || NC.esc(o.pesan || '')) + '</p>', kaki: '<button class="btn btn-ghost" data-tutup>Batal</button><button class="btn ' + (o.bahaya ? 'btn-danger' : 'btn-gold') + '" data-ok>' + NC.esc(o.ok || 'Ya, lanjutkan') + '</button>', onClose: () => res(ok) });
    dl.$('[data-ok]').onclick = () => { ok = true; dl.tutup(); };
  });

  /** Tombol sibuk (cegah klik ganda) */
  NC.sibuk = async function (btn, fn) {
    if (!btn || btn.disabled) return;
    const html = btn.innerHTML;
    btn.disabled = true; btn.setAttribute('aria-busy', 'true');
    btn.innerHTML = NC.ic('loader-circle', 'spin') + '<span>' + (btn.dataset.sibuk || 'Memproses…') + '</span>';
    try { return await fn(); } finally { btn.disabled = false; btn.removeAttribute('aria-busy'); btn.innerHTML = html; }
  };

  // ------------------------------------------------------------------------
  //  BERKAS: kompres gambar di klien, base64, unduh
  // ------------------------------------------------------------------------
  NC.bacaB64 = file => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1]); r.onerror = () => rej(new Error('Gagal membaca berkas')); r.readAsDataURL(file); });
  NC.kompres = async function (file, maxW, q, pertahankanPng) {
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return { b64: await NC.bacaB64(file), mime: file.type, nama: file.name, ukuran: file.size };
    try {
      const bmp = await createImageBitmap(file);
      const skala = Math.min(1, (maxW || 1600) / Math.max(bmp.width, bmp.height));
      const c = document.createElement('canvas');
      c.width = Math.round(bmp.width * skala); c.height = Math.round(bmp.height * skala);
      const x = c.getContext('2d');
      const png = pertahankanPng && file.type === 'image/png';
      if (!png) { x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); }
      x.drawImage(bmp, 0, 0, c.width, c.height);
      const mime = png ? 'image/png' : 'image/jpeg';
      const url = c.toDataURL(mime, q || 0.82);
      const b64 = url.split(',')[1];
      const hasil = { b64, mime, nama: file.name.replace(/\.\w+$/, '') + (png ? '.png' : '.jpg'), ukuran: Math.round(b64.length * 0.75), dataUrl: url };
      return hasil.ukuran < file.size || skala < 1 ? hasil : { b64: await NC.bacaB64(file), mime: file.type, nama: file.name, ukuran: file.size };
    } catch (e) { return { b64: await NC.bacaB64(file), mime: file.type, nama: file.name, ukuran: file.size }; }
  };
  NC.unduhB64 = function (b64, mime, nama) {
    const bin = atob(b64), u = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    const url = URL.createObjectURL(new Blob([u], { type: mime }));
    const a = Object.assign(document.createElement('a'), { href: url, download: nama });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  };
  NC.ukuran = b => b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB';

  // ------------------------------------------------------------------------
  //  TEMA terang/gelap (tersimpan, ikut preferensi perangkat saat pertama)
  // ------------------------------------------------------------------------
  NC.tema = {
    kunci: 'nc_tema',
    init(bawaan, kunci) {
      if (kunci) this.kunci = kunci;
      const simpan = ls.get(this.kunci, null);
      let t = simpan;
      if (!t) t = bawaan === 'gelap' ? 'dark' : bawaan === 'terang' ? 'light' : (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
      this.pasang(t);
    },
    pasang(t) {
      document.documentElement.setAttribute('data-theme', t);
      const m = document.querySelector('meta[name="theme-color"]');
      if (m) m.content = t === 'dark' ? '#0B1220' : '#1E3A5F';
      document.dispatchEvent(new CustomEvent('nc-tema', { detail: t }));
    },
    sekarang() { return document.documentElement.getAttribute('data-theme') || 'light'; },
    ganti() { const t = this.sekarang() === 'dark' ? 'light' : 'dark'; ls.set(this.kunci, t); this.pasang(t); return t; }
  };

  // ------------------------------------------------------------------------
  //  ALAMAT HALAMAN
  //  Di Vercel halaman punya alamat biasa (/berita/judul), ditandai <meta name="nc-alamat"> dari api/halaman.js.
  //  Di tempat lain (demo, GitHub Pages) memakai #/berita/judul. Tautan lama dengan tanda # tetap terbuka di keduanya.
  // ------------------------------------------------------------------------
  const metaAlamat = document.querySelector('meta[name="nc-alamat"]');
  NC.alamatBiasa = !!metaAlamat && metaAlamat.content === 'biasa';
  /** U('guru') → "/guru" atau "#/guru". Token ditaruh setelah tanda # supaya tidak pernah terkirim ke server web. */
  NC.U = p => NC.alamatBiasa ? '/' + p.replace(/^cek\?t=/, 'cek#t=') : '#/' + p;
  NC.rute = function () {
    let h = location.hash.replace(/^#\/?/, '');
    if (NC.alamatBiasa) {
      if (/^#\//.test(location.hash)) history.replaceState(null, '', NC.U(h)); // tautan lama: /#/cek?t=… dari email dan WhatsApp
      const sisip = (location.hash.match(/^#(t=.+)$/) || [])[1];
      h = location.pathname.replace(/^\/(index\.html)?/, '') + (location.search || '') + (sisip ? (location.search ? '&' : '?') + sisip : '');
    }
    const [p, q] = h.split('?');
    const query = {};
    (q || '').split('&').filter(Boolean).forEach(x => { const [a, b] = x.split('='); query[decodeURIComponent(a)] = decodeURIComponent(b || ''); });
    return { path: (p || '').split('/').filter(Boolean).map(decodeURIComponent), q: query };
  };
  NC.transisi = fn => (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) ? document.startViewTransition(fn) : fn();

  // ------------------------------------------------------------------------
  //  TABEL → KARTU di HP: beri label kolom (data-l) dari header secara otomatis
  // ------------------------------------------------------------------------
  const labelTabel = () => {
    document.querySelectorAll('table.tumpuk').forEach(t => {
      const h = t.tHead && t.tHead.rows[0];
      if (!h) return;
      const lab = Array.from(h.cells).map(c => c.textContent.replace(/[↕]/g, '').trim());
      t.querySelectorAll('tbody td:not([data-l])').forEach(td => { let i = 0, p = td; while ((p = p.previousElementSibling)) i += p.colSpan; td.dataset.l = lab[i] || ''; });
    });
  };
  new MutationObserver(labelTabel).observe(document.documentElement, { childList: true, subtree: true });

  // ------------------------------------------------------------------------
  //  PWA & status jaringan
  // ------------------------------------------------------------------------
  NC.pasangPWA = function () {
    if ('serviceWorker' in navigator && location.protocol === 'https:' && window.self === window.top) {
      window.addEventListener('load', () => navigator.serviceWorker.register(NC.alamatBiasa ? '/sw.js' : './sw.js').catch(() => { /* abaikan */ }));
    }
    window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); NC.promptPasang = e; document.dispatchEvent(new Event('nc-bisa-pasang')); });
    const bar = () => {
      let b = document.querySelector('.offline-bar');
      if (navigator.onLine) { if (b) b.remove(); return; }
      if (!b) { b = document.createElement('div'); b.className = 'offline-bar'; b.setAttribute('role', 'status'); b.textContent = 'Anda sedang offline. Menampilkan data tersimpan.'; document.body.appendChild(b); }
    };
    window.addEventListener('online', bar); window.addEventListener('offline', bar);
  };
  NC.pasangAplikasi = async function () {
    if (!NC.promptPasang) return;
    NC.promptPasang.prompt();
    await NC.promptPasang.userChoice;
    NC.promptPasang = null;
    document.dispatchEvent(new Event('nc-bisa-pasang'));
  };

  // ------------------------------------------------------------------------
  //  RENDERER FORMULIR DINAMIS (dipakai form publik & pratinjau Form Builder)
  // ------------------------------------------------------------------------
  const ACC = { image: 'image/jpeg,image/png,image/webp', pdf: 'application/pdf' };
  /**
   * Isi otomatis browser menyimpan data ORANG TUA yang memegang HP. Jadi hanya kolom milik orang tua yang boleh terisi
   * sendiri; nama, tanggal lahir, dan data anak lainnya dimatikan supaya tidak terisi dengan data orang tuanya.
   */
  function isiOtomatis(f) {
    const k = String(f.kunci || '').toLowerCase();
    const v = f.tipe === 'telepon' ? 'tel' : f.tipe === 'email' ? 'email' : /^nama_?(ortu|orang_?tua|wali|ayah|ibu)/.test(k) ? 'name' : /^alamat/.test(k) ? 'street-address' : 'off';
    return ' autocomplete="' + v + '"';
  }
  NC.form = {
    bagian(fields) { const b = []; fields.forEach(f => { const n = f.bagian || 'Data Pendaftar'; let x = b.find(y => y.nama === n); if (!x) b.push(x = { nama: n, fields: [] }); x.fields.push(f); }); return b; },
    field(f, nilai, idp) {
      const id = (idp || 'f') + '_' + f.kunci, req = f.wajib ? ' required' : '', v = nilai == null ? '' : nilai, e = NC.esc;
      const val = f.validasi || {};
      const ph = f.placeholder ? ' placeholder="' + e(f.placeholder) + '"' : '';
      const lbl = '<label for="' + id + '">' + e(f.label) + (f.wajib ? '<span class="req" aria-hidden="true">*</span>' : '') + '</label>';
      const help = f.bantuan ? '<div class="help" id="' + id + '_h">' + e(f.bantuan) + '</div>' : '';
      const err = '<div class="err-msg" id="' + id + '_e">' + NC.ic('circle-alert', 'ic-sm') + '<span></span></div>';
      const desc = ' aria-describedby="' + (f.bantuan ? id + '_h' : '') + '" aria-invalid="false" data-error="' + id + '_e"';
      const mm = (val.min ? ' minlength="' + Number(val.min) + '"' : '') + (val.max ? ' maxlength="' + Number(val.max) + '"' : '');
      let inp = '';
      switch (f.tipe) {
        case 'paragraf': inp = '<textarea class="textarea" id="' + id + '" name="' + f.kunci + '"' + req + ph + mm + isiOtomatis(f) + desc + '>' + e(v) + '</textarea>'; break;
        case 'tanggal': inp = '<input class="input" type="date" id="' + id + '" name="' + f.kunci + '" value="' + e(v) + '"' + req + isiOtomatis(f) + desc + '>'; break;
        case 'dropdown': inp = '<select class="select" id="' + id + '" name="' + f.kunci + '"' + req + desc + '><option value="">Pilih salah satu</option>' + f.opsi.map(o => '<option' + (o === v ? ' selected' : '') + '>' + e(o) + '</option>').join('') + '</select>'; break;
        case 'radio':
          return '<fieldset class="field" data-k="' + f.kunci + '" style="border:0;padding:0;margin:0 0 16px"><legend class="lbl" style="margin-bottom:6px">' + e(f.label) + (f.wajib ? '<span class="req" aria-hidden="true">*</span>' : '') + '</legend><div class="opsi-grid">' +
            f.opsi.map((o, i) => '<label class="opsi"><input type="radio" name="' + f.kunci + '" value="' + e(o) + '"' + (o === v ? ' checked' : '') + (i === 0 ? req : '') + '> ' + e(o) + '</label>').join('') + '</div>' + help + err + '</fieldset>';
        case 'checkbox': {
          if (f.opsi.length <= 1) return '<div class="field" data-k="' + f.kunci + '"><label class="check"><input type="checkbox" id="' + id + '" name="' + f.kunci + '" value="Ya"' + (v ? ' checked' : '') + req + '> <span>' + e(f.opsi[0] || f.label) + (f.wajib ? '<span class="req" aria-hidden="true">*</span>' : '') + '</span></label>' + help + err + '</div>';
          const pil = String(v).split(/\s*,\s*/);
          return '<fieldset class="field" data-k="' + f.kunci + '" style="border:0;padding:0;margin:0 0 16px"><legend class="lbl" style="margin-bottom:6px">' + e(f.label) + (f.wajib ? '<span class="req">*</span>' : '') + '</legend><div class="opsi-grid">' + f.opsi.map(o => '<label class="opsi"><input type="checkbox" name="' + f.kunci + '" value="' + e(o) + '"' + (pil.includes(o) ? ' checked' : '') + '> ' + e(o) + '</label>').join('') + '</div>' + help + err + '</fieldset>';
        }
        case 'file': {
          const jenis = String(f.tipe_file || 'image,pdf').split(',').map(x => x.trim());
          const acc = jenis.map(j => ACC[j]).filter(Boolean).join(',');
          return '<div class="field" data-k="' + f.kunci + '">' + lbl + '<label class="drop" for="' + id + '"><input type="file" id="' + id + '" name="' + f.kunci + '" accept="' + acc + '"' + req + desc + ' class="sr-only"><span class="drop-ic">' + NC.ic('cloud-upload') + '</span><span class="drop-t"><b>Pilih atau seret berkas</b><span class="help">' + NC.jenisBerkas(f.tipe_file) + ', maksimal ' + (f.maks_mb || 2) + ' MB</span></span><span class="drop-prev"></span></label>' + help + err + '</div>';
        }
        default: {
          const t = f.tipe === 'email' ? 'email' : f.tipe === 'telepon' ? 'tel' : 'text';
          const im = (f.tipe === 'angka' ? ' inputmode="numeric"' : f.tipe === 'telepon' ? ' inputmode="tel"' : '') + isiOtomatis(f);
          inp = '<input class="input" type="' + t + '" id="' + id + '" name="' + f.kunci + '" value="' + e(v) + '"' + req + ph + mm + im + desc + '>';
        }
      }
      return '<div class="field" data-k="' + f.kunci + '">' + lbl + inp + help + err + '</div>';
    },
    /** Validasi satu field → pesan galat atau '' */
    cekField(root, f, berkas) {
      const els = NC.$$('[name="' + f.kunci + '"]', root);
      if (!els.length) return '';
      let v;
      if (f.tipe === 'radio') v = (els.find(x => x.checked) || {}).value || '';
      else if (f.tipe === 'checkbox') v = els.filter(x => x.checked).map(x => x.value).join(', ');
      else if (f.tipe === 'file') v = berkas && berkas[f.kunci] ? 'ada' : '';
      else v = els[0].value.trim();
      const val = f.validasi || {};
      if (!v) return f.wajib ? (f.tipe === 'file' ? 'Unggah ' + f.label.toLowerCase() + '.' : f.tipe === 'checkbox' && f.opsi.length <= 1 ? 'Centang pernyataan ini untuk melanjutkan.' : f.label + ' wajib diisi.') : '';
      if (f.tipe === 'file') { const b = berkas[f.kunci]; return b.ukuran > (f.maks_mb || 2) * 1048576 ? 'Ukuran berkas maksimal ' + (f.maks_mb || 2) + ' MB.' : ''; }
      if (f.tipe === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'Format email tidak valid.';
      if (f.tipe === 'telepon' && !/^(\+?62|0)8\d{7,12}$/.test(v.replace(/[\s-]/g, ''))) return 'Nomor WhatsApp tidak valid (contoh 08123456789).';
      if (f.tipe === 'angka' && !/^-?\d+([.,]\d+)?$/.test(v)) return f.label + ' harus berupa angka.';
      if (val.min && v.length < Number(val.min)) return f.label + ' minimal ' + val.min + ' karakter.';
      if (val.max && v.length > Number(val.max)) return f.label + ' maksimal ' + val.max + ' karakter.';
      if (val.regex) { try { if (!new RegExp(val.regex).test(v)) return val.pesan || f.label + ' tidak sesuai format.'; } catch (e) { /* abaikan */ } }
      return '';
    },
    tandai(root, f, pesan) {
      const w = root.querySelector('[data-k="' + f.kunci + '"]');
      if (!w) return;
      w.classList.toggle('invalid', !!pesan);
      const e = w.querySelector('.err-msg span'); if (e) e.textContent = pesan || '';
      if (w.tagName === 'FIELDSET') { if (pesan) w.setAttribute('aria-describedby', w.querySelector('.err-msg').id); else w.removeAttribute('aria-describedby'); }
      NC.$$('input,select,textarea', w).forEach(el => {
        el.setAttribute('aria-invalid', pesan ? 'true' : 'false');
        const ids = (el.getAttribute('aria-describedby') || '').split(/\s+/).filter(x => x && x !== el.dataset.error);
        if (pesan && el.dataset.error) ids.push(el.dataset.error);
        if (ids.length) el.setAttribute('aria-describedby', ids.join(' ')); else el.removeAttribute('aria-describedby');
      });
    },
    validasi(root, fields, berkas) {
      let pertama = null;
      fields.forEach(f => { const p = this.cekField(root, f, berkas); this.tandai(root, f, p); if (p && !pertama) pertama = root.querySelector('[data-k="' + f.kunci + '"] input, [data-k="' + f.kunci + '"] select, [data-k="' + f.kunci + '"] textarea'); });
      return pertama;
    },
    nilai(root, fields) {
      const o = {};
      fields.forEach(f => {
        if (f.tipe === 'file') return;
        const els = NC.$$('[name="' + f.kunci + '"]', root);
        if (!els.length) return;
        if (f.tipe === 'radio') o[f.kunci] = (els.find(x => x.checked) || {}).value || '';
        else if (f.tipe === 'checkbox') o[f.kunci] = els.filter(x => x.checked).map(x => x.value).join(', ');
        else o[f.kunci] = els[0].value.trim();
      });
      return o;
    }
  };

  // ------------------------------------------------------------------------
  //  LAPORAN GALAT: superadmin mendapat ringkasan bila halaman rusak di HP pengunjung
  // ------------------------------------------------------------------------
  let _lapor = 0;
  /** Hanya pesan teknis dan nama halaman. Isi formulir, token, dan email tidak pernah ikut. */
  NC.lapor = function (jenis, pesan) {
    if (DEMO || _lapor >= 3) return; _lapor++;
    fetch(URL_API, { method: 'POST', keepalive: true, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'klien.galat', cid, data: { jenis, pesan: String(pesan || '').slice(0, 200), halaman: NC.versi + ' ' + (NC.rute().path[0] || 'beranda') } }) }).catch(() => { });
  };
  window.addEventListener('error', e => { if (e.message && e.filename && e.filename.indexOf(location.origin) === 0) NC.lapor('halaman', e.message + ' (' + e.filename.replace(/^.*\//, '').replace(/\?.*$/, '') + ':' + e.lineno + ')'); });
  window.addEventListener('unhandledrejection', e => { const r = e.reason; if (r && !(r instanceof GalatAPI)) NC.lapor('halaman', r.message || r); });

  // ------------------------------------------------------------------------
  //  CSP-AMAN: tanpa handler inline (onclick/onerror): semua lewat delegasi
  // ------------------------------------------------------------------------
  // Foto gagal dimuat (terhapus di Drive, diblokir, tanpa internet): tampilkan tanda yang jelas, bukan bingkai kosong
  document.addEventListener('error', e => {
    const t = e.target; if (!t || t.tagName !== 'IMG') return;
    if (t.dataset.cadangan && !t.src.endsWith(t.dataset.cadangan.replace(/^\./, ''))) { t.classList.add('pakai-cadangan'); t.src = t.dataset.cadangan; return; }
    t.classList.add('lazy-err');
    const b = t.closest('.ft'); if (b && !b.querySelector('.ft-kosong')) b.insertAdjacentHTML('beforeend', '<span class="ft-kosong ft-gagal" aria-hidden="true">' + NC.ic('image') + '</span>');
  }, true);
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('[data-muat-ulang]')) location.reload(); });

  // ------------------------------------------------------------------------
  //  KEBIJAKAN PRIVASI: templat bawaan (UU PDP No. 27/2022) & perender aman
  // ------------------------------------------------------------------------
  /** Templat awal yang WAJIB ditinjau sekolah. s = settings, k = kontak. */
  NC.templatPrivasi = function (s, k) {
    s = s || {}; k = k || {};
    const nama = s.nama_sekolah || 'Sekolah', bln = s.masa_simpan_bulan || '12';
    const kontak = [k.alamat, k.telepon ? 'Telp. ' + k.telepon : '', k.email ? 'Email ' + k.email : '', s.wa_admin ? 'WhatsApp ' + s.wa_admin : ''].filter(Boolean).join(' · ') || 'kontak resmi sekolah';
    return [
      'Kebijakan ini menjelaskan bagaimana ' + nama + ' mengumpulkan, menggunakan, menyimpan, dan melindungi data pribadi calon peserta didik serta orang tua/wali dalam Penerimaan Peserta Didik Baru (PPDB) daring, sesuai Undang-Undang No. 27 Tahun 2022 tentang Pelindungan Data Pribadi.',
      '## 1. Pengendali data',
      nama + ' bertindak sebagai pengendali data pribadi. Kontak: ' + kontak + '.',
      '## 2. Data yang kami kumpulkan',
      '- Identitas calon peserta didik: nama, NISN/NIK, tempat dan tanggal lahir, jenis kelamin, alamat, asal sekolah.',
      '- Data orang tua/wali: nama, nomor WhatsApp, dan alamat email.',
      '- Dokumen pendukung sesuai formulir, misalnya pas foto, kartu keluarga, akta kelahiran, atau rapor.',
      '- Bukti pembayaran daftar ulang, bila sekolah memintanya.',
      '- Data teknis seperlunya untuk keamanan (misalnya pencegahan pengiriman otomatis/spam).',
      '## 3. Tujuan penggunaan',
      '- Memproses, memverifikasi, dan menyeleksi pendaftaran PPDB.',
      '- Mengirim informasi status pendaftaran melalui email dan/atau WhatsApp.',
      '- Administrasi daftar ulang dan pelaporan wajib ke instansi pendidikan bila calon peserta didik diterima.',
      'Data tidak dijual dan tidak digunakan untuk iklan.',
      '## 4. Dasar pemrosesan',
      'Pemrosesan dilakukan atas persetujuan yang diberikan orang tua/wali saat mengirim formulir, karena data calon peserta didik termasuk data anak.',
      '## 5. Penyimpanan dan keamanan',
      'Data disimpan pada layanan Google (Google Sheets dan Google Drive) milik sekolah dan hanya dapat diakses panitia PPDB yang berwenang. Koneksi dilindungi HTTPS, akses admin memakai akun terverifikasi, dan setiap perubahan dicatat dalam log audit.',
      '## 6. Masa penyimpanan',
      'Data pendaftar yang tidak diterima dihapus paling lambat ' + bln + ' bulan setelah PPDB berakhir. Data pendaftar yang diterima menjadi bagian arsip peserta didik sekolah. Salinan cadangan mengikuti penghapusan ini.',
      '## 7. Pihak lain yang terlibat',
      'Kami menggunakan penyedia layanan untuk menyimpan data dan mengirim notifikasi (Google, penyedia gateway WhatsApp, dan layanan verifikasi anti-bot). Data hanya dibagikan kepada pihak lain bila diwajibkan peraturan perundang-undangan.',
      '## 8. Hak Anda',
      '- Mengakses dan meminta salinan data pribadi.',
      '- Memperbaiki data yang keliru.',
      '- Meminta penghapusan data atau menarik persetujuan (pendaftaran yang sedang berjalan dapat dibatalkan).',
      'Ajukan permintaan melalui ' + kontak + '. Kami menanggapi paling lambat 3 × 24 jam pada hari kerja.',
      '## 9. Perubahan kebijakan',
      'Kebijakan ini dapat diperbarui sewaktu-waktu. Tanggal pembaruan terakhir tercantum di halaman ini.'
    ].join('\n\n').replace(/\n\n- /g, '\n- ');
  };
  /** Teks sederhana → HTML aman: "## " judul, "- " poin, baris kosong = paragraf. */
  NC.privasiHtml = function (teks) {
    const out = []; let li = [];
    const tutupLi = () => { if (li.length) { out.push('<ul>' + li.join('') + '</ul>'); li = []; } };
    String(teks || '').replace(/\r/g, '').split(/\n/).forEach(baris => {
      const b = baris.trim();
      if (!b) { tutupLi(); return; }
      if (/^#{1,3}\s+/.test(b)) { tutupLi(); out.push('<h2>' + NC.esc(b.replace(/^#{1,3}\s+/, '')) + '</h2>'); }
      else if (/^[-•*]\s+/.test(b)) li.push('<li>' + NC.esc(b.replace(/^[-•*]\s+/, '')) + '</li>');
      else { tutupLi(); out.push('<p>' + NC.esc(b) + '</p>'); }
    });
    tutupLi();
    return out.join('');
  };
})();
