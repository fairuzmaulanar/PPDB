/* ==========================================================================
   MODE DEMO — backend tiruan di browser, aktif otomatis bila GAS_URL belum diisi.
   Meniru kontrak API Apps Script agar seluruh UI bisa dicoba tanpa server.
   Data tersimpan di localStorage perangkat ini saja.
   ========================================================================== */
(function () {
  'use strict';
  const KUNCI = 'nc_demo_db_v3'; // v1.4: foto contoh baru → data demo lama di browser diganti
  const STATUS = ['Baru', 'Diverifikasi', 'Diterima', 'Ditolak', 'Cadangan'];
  const KONTEN = { hero: 'Hero', profil: 'Profil', prestasi: 'Prestasi', fasilitas: 'Fasilitas', berita: 'Berita', kegiatan: 'Kegiatan', biaya: 'Biaya', kontak: 'Kontak', jenjang: 'Jenjang', guru: 'Guru', testimoni: 'Testimoni', ekskul: 'Ekskul', agenda: 'Agenda', faq: 'Faq', mitra: 'Mitra' };
  const LEMBAR_DUMMY = ['Hero', 'Profil', 'Prestasi', 'Fasilitas', 'Berita', 'Kegiatan', 'Biaya', 'Kontak', 'Jenjang', 'Guru', 'Testimoni', 'Ekskul', 'Agenda', 'Faq', 'Mitra', 'Periode_PPDB', 'Form_Schema', 'Pendaftar', 'Notifikasi_Log'];
  const SETTING_CONTOH = ['kepsek_nama', 'kepsek_foto_id', 'kepsek_sambutan', 'nama_yayasan', 'sk_akreditasi', 'tahun_berdiri', 'kota', 'kunjungan_info'];
  const PUB = ['nama_sekolah', 'singkatan', 'tagline', 'deskripsi', 'logo_id', 'warna_primer', 'warna_aksen', 'mode_default', 'jenjang', 'akreditasi', 'npsn', 'wa_admin', 'stat_siswa', 'stat_guru', 'stat_prestasi', 'keunggulan', 'kebijakan_privasi', 'privasi_diperbarui', 'masa_simpan_bulan', 'turnstile_site_key', 'tahun_berdiri', 'kota', 'nama_yayasan', 'sk_akreditasi', 'kepsek_nama', 'kepsek_jabatan', 'kepsek_foto_id', 'kepsek_sambutan', 'video_profil', 'kunjungan_info'];
  const pad = n => String(n).padStart(2, '0');
  const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':00+07:00';
  const tgl = off => { const d = new Date(Date.now() + off * 864e5); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  const waktu = v => { const [o, j] = String(v).split('|'); return tgl(+o) + 'T' + (j || '08:00') + ':00+07:00'; };
  const id = p => p + '-' + Math.random().toString(36).slice(2, 10).toUpperCase();
  const now = () => iso(new Date());
  const b = v => v === true || String(v).toUpperCase() === 'TRUE';
  const salin = o => JSON.parse(JSON.stringify(o));
  const urut = a => a.slice().sort((x, y) => (+x.urutan || 999) - (+y.urutan || 999));
  const err = (kode, m) => { const e = new Error(m); e.kode = kode; throw e; };

  function bangun() {
    const S = salin(window.NC_SEED), db = { settings: S.settings };
    const gbr = v => /^seed:/.test(v || '') ? 'https://picsum.photos/seed/' + v.slice(5) + '/1280/800' : v;
    Object.keys(S).filter(k => k !== 'settings').forEach(k => {
      db[k] = S[k].map(r => {
        const o = Object.assign({}, r);
        if (o.gambar_id) o.gambar_id = gbr(o.gambar_id);
        if ((k === 'Berita' || k === 'Kegiatan' || k === 'Agenda') && o.tanggal) o.tanggal = tgl(+o.tanggal);
        if (k === 'Periode_PPDB') { o.tanggal_buka = tgl(+o.tanggal_buka) + 'T00:00'; o.tanggal_tutup = tgl(+o.tanggal_tutup) + 'T23:59'; }
        if (k === 'Pendaftar') { o.tanggal_daftar = waktu(o.tanggal_daftar); o.diperbarui_pada = waktu(o.diperbarui_pada); }
        if (k === 'Notifikasi_Log') { o.waktu = waktu(o.waktu); if (o.dikirim_pada) o.dikirim_pada = waktu(o.dikirim_pada); }
        return o;
      });
    });
    db.Pengguna = [
      { email: 'superadmin@demo.sch.id', nama: 'Superadmin Demo', role: 'superadmin', aktif: 'TRUE', dibuat_pada: waktu('-90|08:00'), login_terakhir: waktu('0|07:30') },
      { email: 'admin@demo.sch.id', nama: 'Admin Pengaturan', role: 'admin', aktif: 'TRUE', dibuat_pada: waktu('-60|08:00'), login_terakhir: waktu('-2|10:10') },
      { email: 'staf.lama@demo.sch.id', nama: 'Staf Lama', role: 'admin', aktif: 'FALSE', dibuat_pada: waktu('-200|08:00'), login_terakhir: waktu('-120|09:00') }
    ];
    db.Audit_Log = [
      { waktu: waktu('-1|09:15'), aktor: 'superadmin@demo.sch.id', aksi: 'UBAH_STATUS', entitas: 'Pendaftar', detail: '{"jumlah":3,"status":"Diterima"}' },
      { waktu: waktu('-2|14:20'), aktor: 'admin@demo.sch.id', aksi: 'UBAH_PENGATURAN', entitas: 'Pengaturan', detail: '{"kunci":["wa_admin"]}' },
      { waktu: waktu('-3|08:05'), aktor: 'superadmin@demo.sch.id', aksi: 'LOGIN', entitas: 'Pengguna', detail: 'Google OAuth' }
    ];
    db.props = { FONNTE_TOKEN: '', DARURAT_GAGAL: 0, DARURAT_KUNCI: 0, darurat_sandi: 'Demo-Darurat-2026', darurat_diubah: waktu('-42|09:00') };
    return db;
  }
  let DB = (NC.ls.get(KUNCI, null)) || bangun();
  LEMBAR_DUMMY.forEach(n => { if (!DB[n]) DB[n] = []; });
  const simpan = () => NC.ls.set(KUNCI, DB);
  const set = () => DB.settings;
  const audit = (s, aksi, entitas, detail) => { DB.Audit_Log.push({ waktu: now(), aktor: s ? s.email : 'publik', aksi, entitas, detail: typeof detail === 'string' ? detail : JSON.stringify(detail || {}) }); };

  function terisi(pid) { return DB.Pendaftar.filter(p => p.periode_id === pid).length; }
  function statusP(p) {
    const t = terisi(p.id), k = +p.kuota || 0, n = Date.now(), m = p.status_manual || 'otomatis';
    let st = { buka: true, label: 'Dibuka' };
    if (m === 'tutup') st = { buka: false, label: 'Ditutup' };
    else if (k > 0 && t >= k) st = { buka: false, label: 'Penuh' };
    else if (m === 'buka') st = { buka: true, label: 'Dibuka' };
    else if (n < Date.parse(p.tanggal_buka + ':00+07:00')) st = { buka: false, label: 'Terjadwal' };
    else if (n > Date.parse(p.tanggal_tutup + ':00+07:00')) st = { buka: false, label: 'Selesai' };
    return { id: p.id, nama: p.nama_periode, tahun_ajaran: p.tahun_ajaran, tanggal_buka: p.tanggal_buka, tanggal_tutup: p.tanggal_tutup, kuota: k, terisi: t, status: st.label, buka: st.buka, status_manual: m };
  }
  function ppdb() {
    const l = DB.Periode_PPDB.map(statusP);
    return { buka: l.some(p => p.buka), periode: l.filter(p => p.buka).sort((a, b) => a.tanggal_tutup.localeCompare(b.tanggal_tutup))[0] || null, berikutnya: l.filter(p => p.status === 'Terjadwal').sort((a, b) => a.tanggal_buka.localeCompare(b.tanggal_buka))[0] || null };
  }
  function form(pid) {
    const r = DB.Form_Schema.filter(f => f.periode_id === pid);
    if (!r.length) return { versi: 0, fields: [] };
    const v = Math.max(...r.map(f => +f.versi || 1));
    return { versi: v, fields: urut(r.filter(f => (+f.versi || 1) === v)).map(f => ({ kunci: f.kunci, label: f.label, tipe: f.tipe_field, wajib: b(f.wajib), bagian: f.bagian, opsi: String(f.opsi || '').split('\n').filter(Boolean), validasi: (() => { try { return JSON.parse(f.validasi || '{}'); } catch (e) { return {}; } })(), bantuan: f.bantuan_teks, placeholder: f.placeholder, tipe_file: f.tipe_file, maks_mb: +f.maks_mb || 2 })) };
  }
  function ringan(r) { return { id: r.id, token: r.token, periode_id: r.periode_id, email: r.email, no_wa: r.no_wa, nama: r.nama, status: r.status, tanggal_daftar: r.tanggal_daftar, catatan: r.catatan, diperbarui_pada: r.diperbarui_pada, jawaban: JSON.parse(r.jawaban_json || '{}'), berkas: JSON.parse(r.berkas_json || '[]'), is_dummy: b(r.is_dummy) }; }
  function antre(event, list) {
    const n = now(); let c = 0;
    list.forEach(r => {
      if (b(set().notif_email_aktif) && r.email) { DB.Notifikasi_Log.push({ id: id('NTF'), pendaftar_id: r.id, kanal: 'email', status: 'Terkirim', pesan_error: '', waktu: n, percobaan_ke: '1', tujuan: r.email, nama: r.nama, event, subjek: '', pesan: '(mode demo — tidak benar-benar dikirim)', dikirim_pada: n, is_dummy: 'FALSE' }); c++; }
      if (b(set().notif_wa_aktif) && r.no_wa) { const ok = !!DB.props.FONNTE_TOKEN; DB.Notifikasi_Log.push({ id: id('NTF'), pendaftar_id: r.id, kanal: 'wa', status: ok ? 'Terkirim' : 'Gagal', pesan_error: ok ? '' : 'Token Fonnte belum diatur', waktu: n, percobaan_ke: ok ? '1' : '3', tujuan: r.no_wa, nama: r.nama, event, subjek: '', pesan: '(mode demo)', dikirim_pada: ok ? n : '', is_dummy: 'FALSE' }); c++; }
    });
    return c;
  }
  const samar = v => !v ? '' : v.length <= 8 ? '••••••' : v.slice(0, 4) + '••••••' + v.slice(-3);
  const sesi = t => { const m = /^DEMO:(.+)$/.exec(t || ''); if (!m) return null; if (m[1] === 'darurat') return { email: 'darurat', role: 'superadmin', nama: 'Akses Darurat', darurat: true }; const u = DB.Pengguna.find(x => x.email === m[1]); return u && b(u.aktif) ? { email: u.email, role: u.role, nama: u.nama } : null; };
  const SUPER = /^(konten\.|periode\.|form\.|pendaftar\.|berkas\.|laporan\.|notif\.(cfg|uji|template|log|ulang)|darurat\.|migrasi\.|keamanan\.|captcha\.|cadangan\.|uji\.)/;
  const LOGIN = /^(admin\.boot|upload\.|pengaturan\.|dummy\.|pengguna\.|audit\.|auth\.keluar|batch)/;

  function boot(s) {
    const o = { me: { email: s.email, nama: s.nama, role: s.role, darurat: !!s.darurat }, settings: salin(set()), app: { versi: '1.0.0-demo', nama: 'NC Hub — PPDB' } };
    if (s.role === 'superadmin') { o.periode = H['periode.list'](); o.pendaftar = H['pendaftar.list']({}); o.notif = H['notif.cfg'](); }
    return o;
  }

  const H = {
    'ping': () => ({ pong: true }),
    'auth.config': () => ({ clientId: '', demo: true, sekolah: set().nama_sekolah }),
    'auth.demo': (d) => { const u = DB.Pengguna.find(x => x.email === d.email && b(x.aktif)); if (!u) err('AKSES', 'Akun demo tidak aktif.'); audit(u, 'LOGIN', 'Pengguna', 'Demo'); simpan(); return { token: 'DEMO:' + u.email, boot: boot(u) }; },
    'auth.darurat': (d) => {
      if (DB.props.DARURAT_KUNCI > Date.now()) err('BATAS', 'Akses darurat terkunci. Coba lagi dalam ' + Math.ceil((DB.props.DARURAT_KUNCI - Date.now()) / 60000) + ' menit.');
      if (d.user !== 'darurat' || d.pass !== DB.props.darurat_sandi) {
        DB.props.DARURAT_GAGAL++;
        if (DB.props.DARURAT_GAGAL >= 5) { DB.props.DARURAT_KUNCI = Date.now() + 15 * 60000; DB.props.DARURAT_GAGAL = 0; }
        audit(null, 'DARURAT_GAGAL', 'Akses Darurat', { percobaan: DB.props.DARURAT_GAGAL }); simpan();
        err('AKSES', 'Username atau sandi salah. Sisa percobaan: ' + Math.max(0, 5 - DB.props.DARURAT_GAGAL) + '. (Demo: darurat / ' + DB.props.darurat_sandi + ')');
      }
      DB.props.DARURAT_GAGAL = 0; const s = sesi('DEMO:darurat'); audit(s, 'DARURAT_MASUK', 'Akses Darurat', ''); simpan();
      return { token: 'DEMO:darurat', boot: boot(s) };
    },
    'auth.keluar': () => ({ keluar: true }),
    'admin.boot': (d, s) => boot(s),
    'public.boot': () => {
      const st = set(), s = {}; PUB.forEach(k => { s[k] = st[k] || ''; });
      try { s.keunggulan = JSON.parse(s.keunggulan || '[]'); } catch (e) { s.keunggulan = []; }
      const a = r => b(r.aktif), k = DB.Kontak[0] || {};
      return { settings: s, hero: urut(DB.Hero.filter(a)), profil: urut(DB.Profil)[0] || {}, prestasi: urut(DB.Prestasi.filter(a)), fasilitas: urut(DB.Fasilitas.filter(a)), berita: DB.Berita.filter(r => r.status === 'terbit').sort((x, y) => y.tanggal.localeCompare(x.tanggal)), kegiatan: urut(DB.Kegiatan.filter(a)), biaya: urut(DB.Biaya.filter(a)), jenjang: urut(DB.Jenjang.filter(a)), guru: urut(DB.Guru.filter(a)), testimoni: urut(DB.Testimoni.filter(a)), ekskul: urut(DB.Ekskul.filter(a)), agenda: DB.Agenda.filter(a).sort((x, y) => String(x.tanggal).localeCompare(String(y.tanggal))), faq: urut(DB.Faq.filter(a)), mitra: urut(DB.Mitra.filter(a)), kontak: Object.assign({}, k, { sosmed: (() => { try { return JSON.parse(k.sosmed || '{}'); } catch (e) { return {}; } })() }), ppdb: ppdb() };
    },
    'public.form': () => { const p = ppdb(); if (!p.buka) return { buka: false, berikutnya: p.berikutnya }; const f = form(p.periode.id); return { buka: true, periode: p.periode, versi: f.versi, fields: f.fields }; },
    'ppdb.daftar': (d) => {
      if (String(d.hp || '').trim()) err('VALIDASI', 'Pengiriman ditolak. Muat ulang halaman lalu coba lagi.');
      if (d.persetujuan !== true) err('VALIDASI', 'Centang persetujuan Kebijakan Privasi sebelum mengirim pendaftaran.');
      const p = ppdb(); if (!p.buka) err('DITUTUP', 'Pendaftaran sedang ditutup.');
      const j = d.jawaban || {}, f = form(p.periode.id).fields;
      const kurang = f.filter(x => x.wajib && (x.tipe === 'file' ? !(d.berkas || {})[x.kunci] : !String(j[x.kunci] || '').trim()));
      if (kurang.length) err('VALIDASI', kurang[0].label + ' wajib diisi.');
      const huruf = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', r = () => Array.from({ length: 4 }, () => huruf[Math.floor(Math.random() * huruf.length)]).join('');
      const tok = 'NC' + String(new Date().getFullYear()).slice(2) + '-' + r() + '-' + r();
      const berkas = f.filter(x => x.tipe === 'file' && (d.berkas || {})[x.kunci]).map(x => ({ kunci: x.kunci, label: x.label, nama: d.berkas[x.kunci].nama, id: '', mime: d.berkas[x.kunci].mime, ukuran: Math.round(d.berkas[x.kunci].b64.length * 0.75) }));
      const row = { id: id('PDF'), token: tok, periode_id: p.periode.id, email: String(j.email || '').toLowerCase(), no_wa: j.no_wa || '', nama: j.nama || 'Pendaftar', status: 'Baru', tanggal_daftar: now(), jawaban_json: JSON.stringify(j), berkas_json: JSON.stringify(berkas), catatan: '', diperbarui_pada: now(), is_dummy: 'FALSE' };
      DB.Pendaftar.push(row); antre('DAFTAR', [row]); simpan();
      return { token: tok, nama: row.nama, periode: p.periode.nama, tahun_ajaran: p.periode.tahun_ajaran, tanggal: row.tanggal_daftar, email: row.email, no_wa: row.no_wa ? row.no_wa.slice(0, 4) + '••••' + row.no_wa.slice(-3) : '' };
    },
    'ppdb.cek': (d) => {
      const q = String(d.q || '').trim(); if (q.length < 6) err('VALIDASI', 'Masukkan token pendaftaran atau email.');
      const h = DB.Pendaftar.filter(r => q.includes('@') ? r.email.toLowerCase() === q.toLowerCase() : r.token.toUpperCase() === q.toUpperCase());
      if (!h.length) err('VALIDASI', 'Data pendaftaran tidak ditemukan. Periksa kembali token/email Anda.');
      const per = {}; DB.Periode_PPDB.forEach(p => { per[p.id] = p.nama_periode + ' · TA ' + p.tahun_ajaran; });
      return h.slice(0, 5).map(r => ({ token: r.token, nama: r.nama.split(/\s+/).map(w => w.slice(0, 2) + '*'.repeat(Math.max(1, Math.min(w.length - 2, 5)))).join(' '), status: r.status, catatan: r.catatan, periode: per[r.periode_id] || '', tanggal_daftar: r.tanggal_daftar, diperbarui_pada: r.diperbarui_pada }));
    },
    'notif.proses': () => ({ diproses: 0 }),
    'batch': (d, s) => Promise.all((d.calls || []).slice(0, 8).map(async c => { try { return { success: true, data: await jalan(c.action, c.data || {}, s) }; } catch (e) { return { success: false, message: e.message }; } })),
    'konten.all': () => { const o = {}; Object.keys(KONTEN).forEach(k => { o[k] = k === 'berita' ? DB.Berita.slice().sort((a, b) => b.tanggal.localeCompare(a.tanggal)) : k === 'agenda' ? DB.Agenda.slice().sort((a, b) => String(a.tanggal).localeCompare(String(b.tanggal))) : urut(DB[KONTEN[k]]); }); return salin(o); },
    'konten.simpan': (d, s) => {
      const n = KONTEN[d.section]; if (!n) err('VALIDASI', 'Section tidak dikenal.');
      const it = Object.assign({}, d.item), arr = DB[n];
      if (d.section === 'kontak' && it.sosmed && typeof it.sosmed === 'object') it.sosmed = JSON.stringify(it.sosmed);
      const wajib = { jenjang: 'nama', guru: 'nama', testimoni: 'isi', ekskul: 'nama', agenda: 'judul', faq: 'pertanyaan', mitra: 'nama' }[d.section];
      if (wajib && !it.id && !String(it[wajib] || '').trim()) err('VALIDASI', 'Kolom ' + wajib + ' wajib diisi.');
      if (d.section === 'kontak') ['lat', 'lng'].forEach(k => { if (it[k] === undefined) return; const v = String(it[k]).trim().replace(',', '.'); if (v && !(/^-?\d{1,3}(\.\d+)?$/.test(v) && Math.abs(+v) <= (k === 'lat' ? 90 : 180))) err('VALIDASI', (k === 'lat' ? 'Latitude' : 'Longitude') + ' tidak valid. Contoh: -6.2415 dan 106.8021 (pakai titik).'); it[k] = v; });
      if (d.section === 'agenda' && it.tanggal !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(it.tanggal)) err('VALIDASI', 'Tanggal agenda wajib diisi (format tanggal).');
      if (d.section === 'mitra' && it.tautan && !/^https?:\/\//i.test(it.tautan)) it.tautan = 'https://' + it.tautan;
      if (d.section === 'berita') { it.slug = String(it.slug || it.judul || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'berita'; if (!it.id) { it.tanggal = it.tanggal || tgl(0); it.status = it.status || 'draf'; } }
      let h = arr.find(r => r.id === it.id); const ada = !!h;
      if (h) Object.assign(h, it); else { delete it.id; h = Object.assign({ id: id(d.section.slice(0, 3).toUpperCase()), urutan: String(arr.length + 1), aktif: 'TRUE', is_dummy: 'FALSE' }, it); arr.push(h); }
      audit(s, ada ? 'UBAH_KONTEN' : 'TAMBAH_KONTEN', n, { id: h.id }); simpan(); return salin(h);
    },
    'konten.hapus': (d, s) => { const n = KONTEN[d.section], ids = [].concat(d.ids || d.id); const a = DB[n].length; DB[n] = DB[n].filter(r => !ids.includes(r.id)); audit(s, 'HAPUS_KONTEN', n, { ids }); simpan(); return { dihapus: a - DB[n].length }; },
    'konten.urut': (d, s) => { const n = KONTEN[d.section]; d.ids.forEach((x, i) => { const r = DB[n].find(y => y.id === x); if (r) r.urutan = String(i + 1); }); audit(s, 'URUT_KONTEN', n, {}); simpan(); return { ok: true }; },
    'upload.gambar': (d) => ({ id: 'data:' + d.mime + ';base64,' + d.b64, publik: true, url: '' }),
    'periode.list': () => DB.Periode_PPDB.map(p => Object.assign({}, p, statusP(p))).sort((a, b) => b.tanggal_buka.localeCompare(a.tanggal_buka)),
    'periode.simpan': (d, s) => {
      const it = d.item; if (!it.nama_periode) err('VALIDASI', 'Nama periode wajib diisi.');
      if (!(it.tanggal_tutup > it.tanggal_buka)) err('VALIDASI', 'Tanggal tutup harus setelah tanggal buka.');
      let p = DB.Periode_PPDB.find(x => x.id === it.id);
      const data = { nama_periode: it.nama_periode, tanggal_buka: it.tanggal_buka, tanggal_tutup: it.tanggal_tutup, status_manual: it.status_manual || 'otomatis', kuota: String(+it.kuota || 0), tahun_ajaran: it.tahun_ajaran || '' };
      if (p) Object.assign(p, data); else {
        p = Object.assign({ id: id('PER'), is_dummy: 'FALSE' }, data); DB.Periode_PPDB.push(p);
        if (it.salin_form_dari) DB.Form_Schema.filter(f => f.periode_id === it.salin_form_dari && +f.versi === form(it.salin_form_dari).versi).forEach(f => DB.Form_Schema.push(Object.assign({}, f, { id: id('FRM'), periode_id: p.id, versi: '1', is_dummy: 'FALSE' })));
      }
      audit(s, 'SIMPAN_PERIODE', 'Periode_PPDB', data); simpan(); return H['periode.list']();
    },
    'periode.hapus': (d, s) => { if (DB.Pendaftar.some(r => r.periode_id === d.id)) err('VALIDASI', 'Periode yang sudah memiliki pendaftar tidak dapat dihapus. Tutup saja periodenya.'); DB.Periode_PPDB = DB.Periode_PPDB.filter(p => p.id !== d.id); DB.Form_Schema = DB.Form_Schema.filter(f => f.periode_id !== d.id); audit(s, 'HAPUS_PERIODE', 'Periode_PPDB', { id: d.id }); simpan(); return H['periode.list'](); },
    'form.get': (d) => { const f = form(d.periode_id); return { periode_id: d.periode_id, versi: f.versi, fields: f.fields, versi_list: [...new Set(DB.Form_Schema.filter(x => x.periode_id === d.periode_id).map(x => +x.versi))].sort((a, b) => b - a) }; },
    'form.simpan': (d, s) => {
      const k = {}; (d.fields || []).forEach(f => { if (!/^[a-z][a-z0-9_]{1,39}$/.test(f.kunci)) err('VALIDASI', 'Kunci field "' + f.kunci + '" tidak valid.'); if (k[f.kunci]) err('VALIDASI', 'Kunci "' + f.kunci + '" dipakai dua kali.'); k[f.kunci] = 1; if ((f.tipe === 'dropdown' || f.tipe === 'radio') && !(f.opsi || []).length) err('VALIDASI', 'Field "' + f.label + '" butuh minimal satu opsi.'); });
      if (!k.nama) err('VALIDASI', 'Field sistem "nama" wajib ada.');
      const v = form(d.periode_id).versi + 1;
      d.fields.forEach((f, i) => DB.Form_Schema.push({ id: id('FRM'), periode_id: d.periode_id, versi: String(v), urutan: String(i + 1), bagian: f.bagian, kunci: f.kunci, label: f.label, tipe_field: f.tipe, wajib: f.wajib ? 'TRUE' : 'FALSE', opsi: (f.opsi || []).join('\n'), validasi: JSON.stringify(f.validasi || {}), bantuan_teks: f.bantuan || '', placeholder: f.placeholder || '', tipe_file: f.tipe_file || '', maks_mb: String(f.maks_mb || ''), is_dummy: 'FALSE' }));
      audit(s, 'SIMPAN_FORM', 'Form_Schema', { versi: v }); simpan(); return H['form.get'](d);
    },
    'pendaftar.list': (d) => DB.Pendaftar.filter(r => !d.periode_id || r.periode_id === d.periode_id).map(ringan).sort((a, b) => b.tanggal_daftar.localeCompare(a.tanggal_daftar)),
    'pendaftar.status': (d, s) => {
      if (!STATUS.includes(d.status)) err('VALIDASI', 'Status tidak valid.');
      const n = now(), t = DB.Pendaftar.filter(r => d.ids.includes(r.id));
      t.forEach(r => { r.status = d.status; r.diperbarui_pada = n; if (d.catatan != null) r.catatan = d.catatan; });
      const a = d.kirim ? antre('STATUS', t) : 0; audit(s, 'UBAH_STATUS', 'Pendaftar', { jumlah: t.length, status: d.status }); simpan();
      return { diperbarui: t.length, antri: a, diperbarui_pada: n };
    },
    'pendaftar.pengingat': (d, s) => { const t = DB.Pendaftar.filter(r => d.ids.includes(r.id)); const a = antre('PENGINGAT', t); audit(s, 'KIRIM_PENGINGAT', 'Pendaftar', { jumlah: t.length }); simpan(); return { antri: a }; },
    'berkas.ambil': () => { const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800"><rect width="600" height="800" fill="#EEF4FB"/><rect x="40" y="40" width="520" height="720" rx="24" fill="#fff" stroke="#CBD5E1"/><text x="300" y="380" font-family="Arial" font-size="28" text-anchor="middle" fill="#1E3A5F">Berkas contoh</text><text x="300" y="420" font-family="Arial" font-size="18" text-anchor="middle" fill="#5B6B82">Mode demo — berkas asli tersimpan privat di Google Drive</text></svg>'; return { nama: 'contoh.svg', mime: 'image/svg+xml', b64: btoa(svg) }; },
    'laporan.excel': (d) => {
      let l = H['pendaftar.list']({ periode_id: d.periode_id }); if (d.status) l = l.filter(r => r.status === d.status);
      const f = d.periode_id ? form(d.periode_id).fields.filter(x => !['nama', 'email', 'no_wa'].includes(x.kunci) && x.tipe !== 'file') : [];
      const q = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
      const csv = [['No', 'Token', 'Nama', 'Email', 'WhatsApp', 'Status', 'Tanggal Daftar', 'Catatan'].concat(f.map(x => x.label)).map(q).join(',')].concat(l.map((r, i) => [i + 1, r.token, r.nama, r.email, r.no_wa, r.status, r.tanggal_daftar.slice(0, 16).replace('T', ' '), r.catatan].concat(f.map(x => r.jawaban[x.kunci])).map(q).join(','))).join('\r\n');
      return { nama: 'Laporan_PPDB_demo.csv', mime: 'text/csv', b64: btoa(unescape(encodeURIComponent('﻿' + csv))), jumlah: l.length, demo: true };
    },
    'notif.cfg': () => { const L = DB.Notifikasi_Log; return { wa_aktif: b(set().notif_wa_aktif), email_aktif: b(set().notif_email_aktif), token_ada: !!DB.props.FONNTE_TOKEN, token_samar: samar(DB.props.FONNTE_TOKEN), kuota_email: 100, antri: L.filter(x => x.status === 'Antri').length, gagal: L.filter(x => x.status === 'Gagal').length, terkirim: L.filter(x => x.status === 'Terkirim').length, pengirim: set().nama_sekolah }; },
    'notif.cfg.simpan': (d, s) => { if (d.wa_aktif !== undefined) set().notif_wa_aktif = d.wa_aktif ? 'TRUE' : 'FALSE'; if (d.email_aktif !== undefined) set().notif_email_aktif = d.email_aktif ? 'TRUE' : 'FALSE'; if (d.fonnte_token === '__HAPUS__') DB.props.FONNTE_TOKEN = ''; else if (d.fonnte_token) DB.props.FONNTE_TOKEN = d.fonnte_token; audit(s, 'UBAH_NOTIFIKASI', 'Konfigurasi', { token: d.fonnte_token ? 'diganti' : 'tetap' }); simpan(); return H['notif.cfg'](); },
    'notif.uji': (d) => { if (d.kanal === 'wa' && !DB.props.FONNTE_TOKEN) err('ERROR', 'Gagal mengirim: Token Fonnte belum diatur'); return { terkirim: true }; },
    'notif.template': () => salin(DB.Template_Notifikasi),
    'notif.template.simpan': (d, s) => { const t = DB.Template_Notifikasi.find(x => x.id === d.item.id); if (!t) err('VALIDASI', 'Template tidak ditemukan.'); Object.assign(t, { subjek: d.item.subjek || '', isi: d.item.isi, aktif: d.item.aktif === false ? 'FALSE' : 'TRUE' }); audit(s, 'UBAH_TEMPLATE', 'Template_Notifikasi', { id: t.id }); simpan(); return salin(DB.Template_Notifikasi); },
    'notif.log': (d) => DB.Notifikasi_Log.slice().reverse().filter(x => (!d.status || x.status === d.status) && (!d.kanal || x.kanal === d.kanal)).slice(0, 300).map(x => Object.assign({}, x, { cuplikan: String(x.pesan || '').slice(0, 140) })),
    'notif.ulang': (d, s) => { let n = 0; DB.Notifikasi_Log.forEach(x => { if (x.status === 'Gagal' && (!d.ids || !d.ids.length || d.ids.includes(x.id))) { n++; const ok = x.kanal === 'email' || !!DB.props.FONNTE_TOKEN; x.status = ok ? 'Terkirim' : 'Gagal'; x.percobaan_ke = '1'; x.pesan_error = ok ? '' : 'Token Fonnte belum diatur'; x.dikirim_pada = ok ? now() : ''; } }); audit(s, 'ULANG_NOTIFIKASI', 'Notifikasi_Log', { diproses: n }); simpan(); return { diproses: n, log: H['notif.log']({}) }; },
    'pengaturan.get': () => ({ settings: salin(set()), info: { versi: '1.0.0-demo', spreadsheet_url: '', folder_url: '', zona_waktu: 'Asia/Jakarta' } }),
    'pengaturan.simpan': (d, s) => { const x = d.data || {}; if (x.video_profil && !/(youtu\.be\/|youtube(-nocookie)?\.com\/(watch|embed|shorts|live))/.test(x.video_profil)) err('VALIDASI', 'Tautan video profil harus tautan YouTube (contoh: https://youtu.be/xxxxxxxxxxx).'); if (x.tahun_berdiri && !/^(19|20)\d{2}$/.test(x.tahun_berdiri)) err('VALIDASI', 'Tahun berdiri tidak valid (contoh: 1998).'); ['warna_primer', 'warna_aksen'].forEach(k => { if (x[k] && !/^#[0-9a-fA-F]{6}$/.test(x[k])) err('VALIDASI', 'Format warna harus HEX, contoh #1E3A5F.'); }); if (x.masa_simpan_bulan !== undefined && x.masa_simpan_bulan !== '' && !/^\d{1,3}$/.test(x.masa_simpan_bulan)) err('VALIDASI', 'Masa simpan data harus berupa angka bulan (1–120).'); if (x.kebijakan_privasi !== undefined && x.kebijakan_privasi !== (set().kebijakan_privasi || '')) set().privasi_diperbarui = tgl(0); PUB.filter(k => k !== 'turnstile_site_key' && k !== 'privasi_diperbarui').concat(['app_url']).forEach(k => { if (x[k] !== undefined) set()[k] = typeof x[k] === 'object' ? JSON.stringify(x[k]) : String(x[k]); }); audit(s, 'UBAH_PENGATURAN', 'Pengaturan', { kunci: Object.keys(x) }); simpan(); return salin(set()); },
    'dummy.ringkasan': () => { const o = { sheet: {}, total: 0, file: 0, status: set().status_dummy }; LEMBAR_DUMMY.forEach(n => { const c = (DB[n] || []).filter(r => b(r.is_dummy)); o.sheet[n] = c.length; o.total += c.length; o.file += c.filter(r => r.gambar_id).length; }); return o; },
    'dummy.hapus': (d, s) => { if (d.konfirmasi !== 'HAPUS') err('VALIDASI', 'Konfirmasi tidak valid.'); const h = H['dummy.ringkasan'](); Object.keys(h.sheet).forEach(n => { DB[n] = DB[n].filter(r => !b(r.is_dummy)); }); SETTING_CONTOH.forEach(k => { if (set()[k] && set()[k] === window.NC_SEED.settings[k]) set()[k] = ''; }); set().status_dummy = 'dihapus'; audit(s, 'HAPUS_DUMMY', 'Semua Sheet', h); simpan(); return h; },
    'pengguna.list': () => DB.Pengguna.map(u => Object.assign({}, u, { aktif: b(u.aktif) })),
    'pengguna.simpan': (d, s) => {
      const it = d.item, e = String(it.email || '').trim().toLowerCase(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e)) err('VALIDASI', 'Email Google tidak valid.');
      const l = DB.Pengguna.find(u => u.email === e);
      if (s.role !== 'superadmin' && (it.role === 'superadmin' || (l && l.role === 'superadmin'))) err('AKSES', 'Hanya Superadmin yang dapat mengelola akun Superadmin.');
      if (d.baru && l) err('VALIDASI', 'Email sudah terdaftar.');
      const aktif = it.aktif === false ? 'FALSE' : 'TRUE';
      if (l && l.role === 'superadmin' && (it.role !== 'superadmin' || aktif === 'FALSE') && DB.Pengguna.filter(u => u.role === 'superadmin' && b(u.aktif) && u.email !== e).length === 0) err('VALIDASI', 'Minimal harus ada satu Superadmin aktif.');
      if (l) Object.assign(l, { nama: it.nama || l.nama, role: it.role, aktif }); else DB.Pengguna.push({ email: e, nama: it.nama || '', role: it.role === 'superadmin' ? 'superadmin' : 'admin', aktif, dibuat_pada: now(), login_terakhir: '' });
      audit(s, l ? 'UBAH_PENGGUNA' : 'TAMBAH_PENGGUNA', 'Pengguna', { email: e, role: it.role }); simpan(); return H['pengguna.list']();
    },
    'pengguna.hapus': (d, s) => { if (d.email === s.email) err('VALIDASI', 'Anda tidak dapat menghapus akun sendiri.'); const u = DB.Pengguna.find(x => x.email === d.email); if (u && u.role === 'superadmin' && s.role !== 'superadmin') err('AKSES', 'Hanya Superadmin yang dapat menghapus Superadmin.'); DB.Pengguna = DB.Pengguna.filter(x => x.email !== d.email); audit(s, 'HAPUS_PENGGUNA', 'Pengguna', { email: d.email }); simpan(); return H['pengguna.list'](); },
    'audit.list': () => DB.Audit_Log.slice().reverse().slice(0, 150),
    'darurat.info': () => ({ user: 'darurat', terkonfigurasi: true, algoritma: 'HMAC-SHA256 ×300 + salt', terkunci_sampai: DB.props.DARURAT_KUNCI, gagal: DB.props.DARURAT_GAGAL, diubah_pada: DB.props.darurat_diubah, client_id_ada: false, sesi_jam: 12 }),
    'darurat.rotasi': (d, s) => { DB.props.darurat_sandi = 'Demo-' + Math.random().toString(36).slice(2, 12); DB.props.darurat_diubah = now(); audit(s, 'ROTASI_DARURAT', 'Akses Darurat', ''); simpan(); return { user: 'darurat', sandi: DB.props.darurat_sandi, catatan: 'Sandi hanya ditampilkan sekali. Simpan di tempat aman.' }; },
    'migrasi.pindai': () => err('VALIDASI', 'Migrasi antarspreadsheet hanya tersedia setelah backend Apps Script terpasang.'),
    'migrasi.jalankan': () => err('VALIDASI', 'Migrasi antarspreadsheet hanya tersedia setelah backend Apps Script terpasang.'),
    // ---- v1.2: keamanan & kesiapan go-live (tiruan) ----
    'keamanan.info': () => {
      const st = set(), P = DB.props, nd = H['dummy.ringkasan']().total, cap = H['captcha.info'](), uji = P.uji || null, cadT = P.cadangan_terakhir || '';
      const jam = cadT ? (Date.now() - Date.parse(cadT)) / 3600e3 : null;
      const foto = (() => {
        const lbl = { Hero: 'Hero', Profil: 'Profil', Jenjang: 'Jenjang', Guru: 'Guru', Prestasi: 'Prestasi', Fasilitas: 'Fasilitas', Berita: 'Berita', Kegiatan: 'Kegiatan', Ekskul: 'Ekskul', Testimoni: 'Testimoni', Mitra: 'Mitra' }, per = {};
        let total = 0;
        Object.keys(lbl).forEach(n => (DB[n] || []).forEach(r => { if (NC.fotoContoh(r.gambar_id)) { per[lbl[n]] = (per[lbl[n]] || 0) + 1; total++; } }));
        if (NC.fotoContoh(st.kepsek_foto_id)) { per['Kepala sekolah'] = 1; total++; }
        return { total, ringkas: Object.keys(per).map(k => k + ' ' + per[k]).join(', ') };
      })();
      const items = [
        { id: 'akun', judul: 'Akun pemilik sistem', status: 'warn', aksi: '', detail: 'Mode demo. Setelah dipasang, periksa apakah sistem berjalan di akun Google Workspace milik sekolah (bukan Gmail pribadi).' },
        { id: 'dummy', judul: 'Data contoh (dummy) dibersihkan', status: nd ? 'bad' : 'ok', aksi: '#/pengaturan', detail: nd ? nd + ' baris data contoh masih ada (termasuk foto contoh). Hapus di Setelan → Zona Berbahaya.' : 'Tidak ada data contoh.' },
        { id: 'foto', judul: 'Foto asli sekolah', status: foto.total ? 'warn' : 'ok', aksi: '#/konten', detail: foto.total ? foto.total + ' foto masih foto stok contoh (' + foto.ringkas + '). Ganti dengan foto asli gedung, guru, dan kegiatan sekolah di menu Konten & Setelan.' : 'Semua foto yang tampil adalah foto sekolah sendiri.' },
        { id: 'privasi', judul: 'Kebijakan privasi & persetujuan', status: st.kebijakan_privasi ? 'ok' : 'warn', aksi: '#privasi', detail: st.kebijakan_privasi ? 'Versi sekolah aktif (diperbarui ' + (st.privasi_diperbarui || '—') + '). Pendaftar wajib mencentang persetujuan.' : 'Masih memakai templat bawaan. Tinjau, sesuaikan, lalu simpan versi sekolah.' },
        { id: 'captcha', judul: 'CAPTCHA anti-bot di formulir', status: cap.aktif ? 'ok' : 'warn', aksi: '#captcha', detail: cap.aktif ? 'Cloudflare Turnstile aktif. Honeypot & batas laju juga aktif.' : 'Belum aktif — hanya honeypot & batas laju. Isi Site Key & Secret Key Turnstile.' },
        { id: 'berbagi_db', judul: 'Akses spreadsheet database', status: 'ok', aksi: '#berbagi', detail: 'Mode demo: data tersimpan di browser ini saja.' },
        { id: 'berbagi_berkas', judul: 'Akses folder berkas pendaftar', status: 'ok', aksi: '#berbagi', detail: 'Mode demo: tidak ada berkas asli.' },
        { id: 'cadangan', judul: 'Cadangan database', status: jam === null || jam > 36 ? 'warn' : 'ok', aksi: '#cadangan', detail: jam === null ? 'Belum ada cadangan. Cadangan otomatis berjalan tiap pukul 02.00, atau buat sekarang.' : 'Terakhir ' + cadT.slice(0, 16).replace('T', ' ') + '.' },
        { id: 'trigger', judul: 'Trigger otomatis', status: 'ok', aksi: '', detail: 'Terpasang: prosesAntrianNotif, pemeliharaanHarian.' },
        { id: 'google', judul: 'Login Google untuk admin', status: 'warn', aksi: '', detail: 'GOOGLE_CLIENT_ID diisi setelah backend terpasang.' },
        { id: 'url', judul: 'URL situs publik', status: st.app_url ? 'ok' : 'warn', aksi: '#/pengaturan', detail: st.app_url || 'Belum diisi. Tautan cek status di email/WA belum lengkap.' },
        { id: 'ppdb', judul: 'Periode & formulir PPDB', status: 'ok', aksi: '#/periode', detail: DB.Periode_PPDB.length + ' periode tercatat, formulir sudah dirancang.' },
        { id: 'notif', judul: 'Notifikasi WA / email', status: b(st.notif_wa_aktif) || b(st.notif_email_aktif) ? 'ok' : 'warn', aksi: '#/notifikasi', detail: 'WhatsApp ' + (b(st.notif_wa_aktif) && P.FONNTE_TOKEN ? 'aktif' : 'nonaktif') + ' · Email ' + (b(st.notif_email_aktif) ? 'aktif' : 'nonaktif') + ' · sisa kuota email hari ini: 100' },
        { id: 'uji', judul: 'Uji beban sebelum pembukaan', status: uji ? (uji.berhasil >= uji.jumlah * 0.6 ? 'ok' : 'warn') : 'warn', aksi: '#uji', detail: uji ? 'Terakhir ' + uji.waktu.slice(0, 16).replace('T', ' ') + ': ' + uji.berhasil + '/' + uji.jumlah + ' berhasil, p95 ' + (uji.p95 / 1000).toFixed(1) + ' dtk.' : 'Belum pernah diuji.' }
      ];
      const f = (n, ak) => ({ akses: ak || 'PRIVATE', izin: 'NONE', pemilik: 'superadmin@demo.sch.id', url: '', editor: [], viewer: [] });
      return { items, pemilik: 'superadmin@demo.sch.id', kuota_email: 100, captcha: cap, berbagi: { database: f(), root: f(), berkas: f() }, cadangan: { terakhir: cadT, simpan: 14, daftar: (P.cadangan || []).slice(0, 30) }, privasi: { teks: st.kebijakan_privasi || '', diperbarui: st.privasi_diperbarui || '', masa_simpan_bulan: st.masa_simpan_bulan || '' }, uji };
    },
    'captcha.info': () => { const k = DB.props.turnstile_secret || '', sk = set().turnstile_site_key || ''; return { site_key: sk, secret_ada: !!k, secret_samar: samar(k), aktif: !!(k && sk) }; },
    'captcha.simpan': (d, s) => {
      const site = String(d.site_key || '').trim(), sec = String(d.secret || '').trim();
      if (site && site !== '__HAPUS__' && !/^[0-9A-Za-z_-]{10,100}$/.test(site)) err('VALIDASI', 'Format Site Key tidak valid.');
      if (sec && sec !== '__HAPUS__' && !/^[0-9A-Za-z_-]{10,150}$/.test(sec)) err('VALIDASI', 'Format Secret Key tidak valid.');
      if (site) set().turnstile_site_key = site === '__HAPUS__' ? '' : site;
      if (sec) DB.props.turnstile_secret = sec === '__HAPUS__' ? '' : sec;
      audit(s, 'UBAH_CAPTCHA', 'Keamanan', { site_key: site ? 'diubah' : 'tetap' }); simpan(); return H['captcha.info']();
    },
    'cadangan.buat': (d, s) => {
      const t = now(), nama = 'Cadangan DB ' + t.slice(0, 16).replace('T', ' ').replace(':', '.');
      DB.props.cadangan = [{ id: id('CAD'), nama, waktu: t, url: '#' }].concat(DB.props.cadangan || []).slice(0, 14);
      DB.props.cadangan_terakhir = t; audit(s, 'CADANGAN_DB', 'Database', { nama }); simpan();
      return { baru: DB.props.cadangan[0], terakhir: t, daftar: DB.props.cadangan };
    },
    'pendaftar.hapus': (d, s) => {
      const ids = [].concat(d.ids || d.id || []); if (!ids.length) err('VALIDASI', 'Pilih pendaftar yang akan dihapus.'); if (d.konfirmasi !== 'HAPUS') err('VALIDASI', 'Konfirmasi tidak valid.');
      const del = DB.Pendaftar.filter(r => ids.includes(r.id)); DB.Pendaftar = DB.Pendaftar.filter(r => !ids.includes(r.id)); DB.Notifikasi_Log = DB.Notifikasi_Log.filter(r => !ids.includes(r.pendaftar_id));
      const file = del.reduce((n, r) => n + JSON.parse(r.berkas_json || '[]').length, 0);
      audit(s, 'HAPUS_PENDAFTAR', 'Pendaftar', { jumlah: del.length, kode: del.map(r => r.token) }); simpan(); return { dihapus: del.length, file };
    },
    'uji.daftar': async () => {
      await new Promise(r => setTimeout(r, 350 + Math.random() * 900));
      const p = ppdb(), per = p.buka ? p.periode : DB.Periode_PPDB[0];
      if (Math.random() < 0.04) err('BATAS', 'Server sedang ramai. Coba lagi 1 menit lagi.');
      const tok = 'UJ' + String(new Date().getFullYear()).slice(2) + '-' + id('').slice(1, 5) + '-' + id('').slice(1, 5);
      DB.Pendaftar.push({ id: id('PDF'), token: tok, periode_id: per.id, email: '', no_wa: '', nama: 'UJI Beban ' + Math.floor(Math.random() * 9999), status: 'Baru', tanggal_daftar: now(), jawaban_json: '{}', berkas_json: '[]', catatan: 'UJI BEBAN', diperbarui_pada: now(), is_dummy: 'TRUE' });
      simpan(); return { token: tok };
    },
    'uji.catat': (d, s) => { const u = { waktu: now(), jumlah: +d.jumlah || 0, paralel: +d.paralel || 0, berhasil: +d.berhasil || 0, ramai: +d.ramai || 0, gagal_lain: +d.gagal_lain || 0, p50: +d.p50 || 0, p95: +d.p95 || 0, maks: +d.maks || 0, durasi: +d.durasi || 0 }; DB.props.uji = u; audit(s, 'UJI_BEBAN', 'Pendaftaran', u); simpan(); return u; },
    'uji.bersihkan': (d, s) => { const a = DB.Pendaftar.length; DB.Pendaftar = DB.Pendaftar.filter(r => !(r.catatan === 'UJI BEBAN' && b(r.is_dummy))); const n = a - DB.Pendaftar.length; audit(s, 'BERSIHKAN_UJI', 'Pendaftar', { jumlah: n }); simpan(); return { dihapus: n, file: 0 }; }
  };

  async function jalan(action, data, s) {
    const h = H[action]; if (!h) err('ERROR', 'Aksi tidak dikenal: ' + action);
    if (SUPER.test(action) || LOGIN.test(action)) { if (!s) err('SESI', 'Sesi berakhir. Silakan masuk kembali.'); if (SUPER.test(action) && s.role !== 'superadmin') err('AKSES', 'Modul ini khusus Superadmin.'); }
    return salin(await h(data, s));
  }
  window.NCDemo = {
    async handle(action, data, token) {
      try { return { success: true, data: await jalan(action, data, sesi(token)), ms: 0 }; } catch (e) { return { success: false, message: e.message, kode: e.kode || 'ERROR' }; }
    },
    reset() { NC.ls.del(KUNCI); DB = bangun(); }
  };
})();
