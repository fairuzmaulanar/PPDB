/*
 * Pengambil isi situs untuk fungsi Vercel. Alamat server dibaca dari js/config.js,
 * jadi tidak ada setelan tambahan di Vercel dan tidak ada rahasia di sini.
 */
'use strict';
const fs = require('fs');
const path = require('path');

function bacaBerkas(nama) {
  for (const akar of [process.cwd(), path.join(__dirname, '..')]) {
    try { return fs.readFileSync(path.join(akar, nama), 'utf8'); } catch (e) { /* coba akar berikutnya */ }
  }
  return '';
}

function alamatServer() {
  const m = bacaBerkas('js/config.js').match(/GAS_URL\s*=\s*['"](https:\/\/script\.google\.com\/[^'"\s]+)['"]/);
  return m ? m[1] : '';
}

/** Salinan terakhir yang berhasil, dipakai bila server Google sedang tidak menjawab. */
let terakhir = null;

/** → { t, d } atau null. batasMs menjaga pengunjung pertama tidak menunggu terlalu lama. */
async function ambilIsi(batasMs) {
  const url = alamatServer();
  if (!url) return null;
  try {
    const r = await fetch(url + '?action=public.boot', { redirect: 'follow', signal: AbortSignal.timeout(batasMs) });
    const j = await r.json();
    if (!j || !j.success || !j.data || !j.data.settings) throw new Error((j && j.message) || 'isi tidak lengkap');
    terakhir = { t: Date.now(), d: j.data };
    return terakhir;
  } catch (e) {
    console.error('Isi situs belum bisa diambil: ' + e.message);
    return terakhir;
  }
}

module.exports = { bacaBerkas, alamatServer, ambilIsi };
