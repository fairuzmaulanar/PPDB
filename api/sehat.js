/*
 * Untuk layanan pemantau (misalnya UptimeRobot). Pantau alamat /api/sehat:
 * 200 = situs dan server Google menjawab, 503 = server Google tidak menjawab.
 */
'use strict';
const { alamatServer } = require('./_isi.js');

module.exports = async function (req, res) {
  const t0 = Date.now(), url = alamatServer();
  let ok = false, pesan = 'GAS_URL belum diisi';
  if (url) {
    try {
      const j = await (await fetch(url + '?action=public.form', { redirect: 'follow', signal: AbortSignal.timeout(20000) })).json();
      ok = !!(j && j.success); pesan = ok ? 'Server menjawab' : 'Server menolak: ' + String((j && j.message) || '').slice(0, 120);
    } catch (e) { pesan = e.name === 'TimeoutError' ? 'Server tidak menjawab dalam 20 detik' : 'Server tidak bisa dihubungi'; }
  }
  res.statusCode = ok ? 200 : 503;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=30');
  res.end(JSON.stringify({ sehat: ok, pesan, ms: Date.now() - t0 }));
};
