/*
 * Halaman publik di alamat biasa (/berita/judul-berita, /guru, /daftar).
 * Kerangkanya tetap index.html; di sini hanya disisipkan:
 *   1. judul, keterangan, dan gambar untuk Google dan pratinjau WhatsApp
 *   2. isi situs terakhir, supaya beranda langsung terisi tanpa menunggu server Google
 * Hasilnya disimpan di jaringan Vercel dan diperbarui di latar belakang.
 * Bila ada yang gagal, halaman biasa tetap dikirim dan browser mengambil isinya sendiri.
 */
'use strict';
const { bacaBerkas, alamatServer, ambilIsi } = require('./_isi.js');

const SIMPAN = 'public, max-age=0, s-maxage=60, stale-while-revalidate=604800, stale-if-error=604800';
const SEBENTAR = 'public, max-age=0, s-maxage=1, stale-while-revalidate=60';
const JUDUL = {
  berita: 'Berita', guru: 'Guru dan tenaga pendidik', struktur: 'Struktur organisasi', fasilitas: 'Fasilitas', kegiatan: 'Galeri kegiatan', prestasi: 'Prestasi siswa',
  testimoni: 'Kata orang tua dan alumni', ekskul: 'Ekstrakurikuler', daftar: 'Formulir pendaftaran PPDB', cek: 'Cek status PPDB', privasi: 'Kebijakan privasi'
};

const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const potong = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…'; };
/** JSON di dalam <script>: tanda < disandikan supaya isi tidak bisa menutup tag. */
const jsonAman = o => JSON.stringify(o).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');

function gambar(id, asal) {
  id = String(id || '');
  if (/^https:\/\/images\.unsplash\.com\//.test(id)) return id.split('?')[0] + '?auto=format&fit=crop&w=1200&h=630&q=75';
  if (/^https:\/\//.test(id)) return id;
  if (/^[A-Za-z0-9_-]{20,}$/.test(id)) return 'https://drive.google.com/thumbnail?id=' + id + '&sz=w1200';
  return asal + '/icons/icon-512.png';
}

function asalSitus(req) {
  const h = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim();
  return /^[a-z0-9.-]+(:\d+)?$/i.test(h) ? (/^(localhost|127\.)/.test(h) ? 'http://' : 'https://') + h : '';
}

/** Orang yang bukan guru biasa. Bagian yang belum dipilih di dashboard dibaca dari jabatannya. */
const pengurus = d => (d.guru || []).filter(g => g.bagian ? g.bagian !== 'Guru' : /\b(kepala|wakil|waka|wakasek|yayasan|komite|bendahara|tata usaha|bk|uks|pustakawan)\b/i.test(g.jabatan || '') && !/^\s*(guru tetap|wali kelas)/i.test(g.jabatan || ''));

function dataHalaman(h, slug, d, asal) {
  const s = d.settings, nama = s.nama_sekolah || 'Sekolah', k = d.kontak || {};
  const umum = potong(s.deskripsi || 'Profil sekolah dan pendaftaran peserta didik baru.', 160);
  const o = { status: 200, judul: nama + ' | ' + (s.tagline || 'Profil & PPDB'), ket: umum, gambar: gambar(((d.hero || [])[0] || {}).gambar_id, asal), url: asal + '/', jenis: 'website', index: true, ld: null, teks: '' };
  const sekolah = {
    '@type': 'School', name: nama, url: asal + '/', description: umum || undefined, telephone: k.telepon || undefined, email: k.email || undefined,
    address: k.alamat ? { '@type': 'PostalAddress', streetAddress: k.alamat, addressLocality: s.kota || undefined, addressCountry: 'ID' } : undefined,
    logo: s.logo_id ? gambar(s.logo_id, asal) : undefined, sameAs: Object.values(k.sosmed || {}).filter(x => /^https:\/\//.test(x))
  };
  if (h === 'berita' && slug) {
    const b = (d.berita || []).find(x => x.slug === slug);
    if (!b) return Object.assign(o, { status: 404, judul: 'Berita tidak ditemukan | ' + nama, index: false });
    const isi = potong(String(b.isi || b.ringkasan || '').replace(/[*#>_`]/g, ''), 6000);
    return Object.assign(o, {
      judul: b.judul + ' | ' + nama, ket: potong(b.ringkasan || isi, 160), url: asal + '/berita/' + encodeURIComponent(slug), jenis: 'article', index: !b.contoh,
      gambar: b.gambar_id ? gambar(b.gambar_id, asal) : o.gambar, teks: '<h1>' + esc(b.judul) + '</h1><p>' + esc(isi) + '</p>',
      ld: { '@context': 'https://schema.org', '@type': 'NewsArticle', headline: potong(b.judul, 110), datePublished: b.tanggal || undefined, image: b.gambar_id ? [gambar(b.gambar_id, asal)] : undefined, author: { '@type': 'Organization', name: b.penulis || nama }, publisher: sekolah }
    });
  }
  if (JUDUL[h]) {
    const p = (d.ppdb || {}).periode;
    if (h === 'daftar' && p) o.ket = potong('Isi formulir ' + p.nama + ', tahun ajaran ' + p.tahun_ajaran + ', di ' + nama + '. Unggah berkas langsung dari HP.', 160);
    if (h === 'struktur') {
      const L = pengurus(d);
      o.ket = potong('Pimpinan, wakil kepala, tata usaha, dan layanan siswa di ' + nama + ', beserta urusan yang ditangani.', 160);
      o.teks = '<h1>Struktur organisasi ' + esc(nama) + '</h1><ul>' + L.map(g => '<li>' + esc(g.nama) + ', ' + esc(g.jabatan) + (g.tugas ? '. ' + esc(g.tugas) : '') + '</li>').join('') + '</ul>';
    }
    return Object.assign(o, { judul: JUDUL[h] + ' | ' + nama, url: asal + '/' + h, index: h !== 'cek' });
  }
  o.ld = Object.assign({ '@context': 'https://schema.org' }, sekolah);
  o.teks = '<h1>' + esc(nama) + '</h1><p>' + esc(s.deskripsi) + '</p>' + (k.alamat ? '<p>' + esc(k.alamat) + '</p>' : '') + (k.telepon ? '<p>' + esc(k.telepon) + '</p>' : '');
  return o;
}

function susun(html, h, slug, isi, asal) {
  const o = dataHalaman(h, slug, isi.d, asal);
  const kepala = [
    '<meta name="nc-alamat" content="biasa">',
    '<link rel="canonical" href="' + esc(o.url) + '">',
    o.index ? '' : '<meta name="robots" content="noindex">',
    '<meta property="og:site_name" content="' + esc(isi.d.settings.nama_sekolah) + '">',
    '<meta property="og:locale" content="id_ID">',
    '<meta property="og:type" content="' + o.jenis + '">',
    '<meta property="og:title" content="' + esc(o.judul) + '">',
    '<meta property="og:description" content="' + esc(o.ket) + '">',
    '<meta property="og:url" content="' + esc(o.url) + '">',
    '<meta property="og:image" content="' + esc(o.gambar) + '">',
    '<meta name="twitter:card" content="summary_large_image">',
    o.ld ? '<script type="application/ld+json">' + jsonAman(o.ld) + '</script>' : '',
    '<script type="application/json" id="nc-awal">' + jsonAman({ t: isi.t, d: isi.d }) + '</script>'
  ].filter(Boolean).join('\n  ');
  const badan = alamatBiasa(html)
    .replace(/<title>[\s\S]*?<\/title>/, () => '<title>' + esc(o.judul) + '</title>')
    .replace(/<meta name="description"[^>]*>/, () => '<meta name="description" content="' + esc(o.ket) + '">')
    .replace('</head>', () => '  ' + kepala + '\n</head>')
    .replace('<main id="main" tabindex="-1">', m => m + (o.teks ? '\n    <noscript>' + o.teks + '</noscript>' : ''));
  return { status: o.status, badan };
}

/** Halaman bisa dibuka di /berita/judul, jadi alamat berkas dan menu dimulai dari akar situs. */
const alamatBiasa = html => html.replace(/((?:href|src|data-cadangan)=")\.\//g, '$1/').replace(/href="#\//g, 'href="/');

function petaSitus(isi, asal) {
  const d = isi.d, url = [['/', '']];
  ['guru', 'fasilitas', 'kegiatan', 'prestasi', 'testimoni', 'ekskul', 'berita'].forEach(h => { if ((d[h] || []).some(x => !x.contoh)) url.push(['/' + h, '']); });
  if (pengurus(d).filter(g => !g.contoh).length > 1) url.push(['/struktur', '']);
  url.push(['/daftar', ''], ['/privasi', '']);
  (d.berita || []).filter(b => b.slug && !b.contoh).forEach(b => url.push(['/berita/' + encodeURIComponent(b.slug), /^\d{4}-\d{2}-\d{2}/.test(b.tanggal || '') ? b.tanggal.slice(0, 10) : '']));
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + url.map(u => '  <url><loc>' + esc(asal + u[0]) + '</loc>' + (u[1] ? '<lastmod>' + u[1] + '</lastmod>' : '') + '</url>').join('\n') + '\n</urlset>\n';
}

module.exports = async function (req, res) {
  const asal = asalSitus(req), q = new URL(req.url, 'http://x').searchParams, ambil = n => String((req.query && req.query[n]) || q.get(n) || '');
  const kirim = (status, jenis, cache, badan) => { res.statusCode = status; res.setHeader('Content-Type', jenis + '; charset=utf-8'); res.setHeader('Cache-Control', cache); res.end(badan); };
  const jenis = ambil('jenis'), h = ambil('h').toLowerCase(), slug = ambil('slug');
  if (jenis === 'robots') return kirim(200, 'text/plain', 'public, max-age=0, s-maxage=86400', 'User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ' + asal + '/sitemap.xml\n');

  const html = bacaBerkas('index.html');
  if (!alamatServer()) { // mode demo: isi dibuat di browser, jadi pakai alamat bertanda #
    if (jenis === 'peta') return kirim(404, 'text/plain', SEBENTAR, 'Mode demo tidak punya peta situs.');
    if (h) { res.statusCode = 302; res.setHeader('Location', '/#/' + h + (slug ? '/' + encodeURIComponent(slug) : '')); return res.end(); }
    return kirim(200, 'text/html', SEBENTAR, html);
  }
  const isi = await ambilIsi(jenis === 'peta' ? 20000 : 4500);
  if (jenis === 'peta') return isi ? kirim(200, 'application/xml', 'public, max-age=0, s-maxage=3600, stale-while-revalidate=604800', petaSitus(isi, asal)) : kirim(503, 'text/plain', 'no-store', 'Coba lagi sebentar.');
  if (isi) {
    try { const x = susun(html, h, slug, isi, asal); return kirim(x.status, 'text/html', SIMPAN, x.badan); } catch (e) { console.error('Halaman gagal disusun: ' + e.stack); }
  }
  // Server Google belum menjawab: kirim kerangkanya dulu, browser mengambil isinya sendiri
  return kirim(200, 'text/html', SEBENTAR, alamatBiasa(html).replace('</head>', () => '  <meta name="nc-alamat" content="biasa">\n</head>'));
};
