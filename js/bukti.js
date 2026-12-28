/* ==========================================================================
   Bukti pendaftaran: PDF satu halaman A4 yang dibuat langsung di browser.
   Tanpa pustaka PDF: halaman ini hanya butuh teks, garis, dan QR (js/qr.js).
   NCBukti(data, opsi) → base64
   ========================================================================== */
(function () {
  'use strict';
  const L = 595.28, T = 841.89, TEPI = 56;
  // Lebar huruf Helvetica (per 1000), kode 32 sampai 126. Dipakai untuk memotong baris.
  const LBR = [278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584];
  const lebar = (s, uk, tebal) => [...s].reduce((a, c) => a + (LBR[c.charCodeAt(0) - 32] || 556), 0) * uk / 1000 * (tebal ? 1.07 : 1);
  /** PDF memakai huruf bawaan (Latin). Tanda baca khusus diganti padanannya, huruf lain yang tidak dikenal menjadi "?". */
  const latin = s => String(s == null ? '' : s).normalize('NFC').replace(/[\u2018\u2019\u02BC]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/[\u2013\u2014]/g, '-').replace(/\u2026/g, '...').replace(/\u00B7/g, '-').replace(/\s+/g, ' ').replace(/[^\x20-\x7E\u00A1-\u00FF]/g, '?').trim();
  const teksPdf = s => '(' + s.replace(/[\\()]/g, '\\$&') + ')';

  function pecah(s, uk, maks, tebal) {
    const out = []; let b = '';
    latin(s).split(' ').forEach(k => {
      while (lebar(k, uk, tebal) > maks) { let n = k.length; while (n > 1 && lebar(k.slice(0, n), uk, tebal) > maks) n--; if (b) { out.push(b); b = ''; } out.push(k.slice(0, n)); k = k.slice(n); }
      const c = b ? b + ' ' + k : k;
      if (lebar(c, uk, tebal) > maks) { out.push(b); b = k; } else b = c;
    });
    if (b) out.push(b);
    return out.length ? out : ['-'];
  }

  window.NCBukti = function (d, o) {
    const isi = [];
    const warna = (r, g, b) => isi.push([r, g, b].map(x => (x / 255).toFixed(3)).join(' ') + ' rg');
    const kotak = (x, y, w, h) => isi.push([x, T - y - h, w, h].map(n => n.toFixed(2)).join(' ') + ' re f');
    const tulis = (s, x, y, uk, tebal) => isi.push('BT /' + (tebal ? 'F2' : 'F1') + ' ' + uk + ' Tf ' + x.toFixed(2) + ' ' + (T - y).toFixed(2) + ' Td ' + teksPdf(s) + ' Tj ET');
    const baris = (s, x, y, uk, maks, tebal, jarak) => { pecah(s, uk, maks, tebal).forEach(b => { tulis(b, x, y, uk, tebal); y += jarak || uk * 1.35; }); return y; };

    // kepala: nama sekolah
    let y = TEPI + 6;
    warna(30, 58, 95); y = baris(o.sekolah, TEPI, y + 8, 17, L - 2 * TEPI, true, 21);
    warna(85, 98, 118); const kontak = [o.alamat, o.telepon].filter(Boolean).join(', '); if (kontak) y = baris(kontak, TEPI, y - 3, 9.5, L - 2 * TEPI);
    warna(30, 58, 95); kotak(TEPI, y + 2, L - 2 * TEPI, 1.5); y += 36;
    warna(20, 24, 36); tulis('Bukti pendaftaran PPDB', TEPI, y, 20, true); y += 20;
    warna(85, 98, 118); y = baris([d.periode, d.tahun_ajaran && 'Tahun ajaran ' + d.tahun_ajaran].filter(Boolean).join(', '), TEPI, y, 11, L - 2 * TEPI) + 14;
    if (o.demo) { warna(180, 83, 9); y = baris('CONTOH DARI SITUS DEMO. BUKAN BUKTI PENDAFTARAN.', TEPI, y - 6, 11, L - 2 * TEPI, true) + 8; }

    // kiri: token dan data, kanan: QR
    const qr = window.qrcode(0, 'M'); qr.addData(o.tautan); qr.make();
    const n = qr.getModuleCount(), sisi = 150, m = sisi / n, qx = L - TEPI - sisi, qy = y - 8;
    warna(0, 0, 0);
    for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) { if (!qr.isDark(r, k)) continue; let j = k; while (j < n && qr.isDark(r, j)) j++; kotak(qx + k * m, qy + r * m, (j - k) * m, m + 0.05); k = j; }
    warna(85, 98, 118); baris('Pindai untuk membuka status pendaftaran.', qx, qy + sisi + 16, 9, sisi);
    const maks = qx - TEPI - 24;
    warna(85, 98, 118); tulis('Token', TEPI, y, 10); y += 20;
    warna(20, 24, 36); tulis(latin(d.token), TEPI, y, 20, true); y += 28;
    const tes = d.tes ? o.tglJam(d.tes.waktu) : '';
    [['Nama calon siswa', d.nama], ['Jenjang', d.jenjang], ['Jalur', d.jalur], ['Tanggal mendaftar', o.tglJam(String(d.tanggal || '').slice(0, 16))], ['Berkas yang diunggah', (d.berkas || []).join(', ')], ['Jadwal tes', tes], ['Tempat tes', d.tes && d.tes.lokasi]].filter(b => b[1]).forEach(b => {
      const w = y < qy + sisi + 40 ? maks : L - 2 * TEPI;
      warna(85, 98, 118); tulis(b[0], TEPI, y, 10); y += 14;
      warna(20, 24, 36); y = baris(b[1], TEPI, y, 12, w, false, 16) + 8;
    });

    y = Math.max(y, qy + sisi + 48) + 6;
    warna(203, 213, 225); kotak(TEPI, y, L - 2 * TEPI, 0.8); y += 22;
    warna(20, 24, 36); y = baris('Bawa bukti ini saat datang ke sekolah. Status terbaru selalu ada di situs, bukan di kertas ini.', TEPI, y, 10.5, L - 2 * TEPI);
    y = baris('Jangan bagikan token. Siapa pun yang memegangnya bisa membuka status pendaftaran.', TEPI, y + 2, 10.5, L - 2 * TEPI);
    warna(85, 98, 118); const p = new Date(), dua = x => String(x).padStart(2, '0');
    baris('Dibuat ' + o.tglJam(p.getFullYear() + '-' + dua(p.getMonth() + 1) + '-' + dua(p.getDate()) + 'T' + dua(p.getHours()) + ':' + dua(p.getMinutes())) + ' dari ' + String(o.situs).replace(/^https?:\/\//, '').replace(/\/$/, ''), TEPI, T - TEPI, 9, L - 2 * TEPI);

    const alir = isi.join('\n');
    const obj = ['<< /Type /Catalog /Pages 2 0 R /Lang (id-ID) >>', '<< /Type /Pages /Kids [3 0 R] /Count 1 >>', '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + L + ' ' + T + '] /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> /Contents 4 0 R >>',
      '<< /Length ' + alir.length + ' >>\nstream\n' + alir + '\nendstream', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>', '<< /Title ' + teksPdf('Bukti pendaftaran PPDB ' + latin(d.token)) + ' >>'];
    let pdf = '%PDF-1.4\n'; const pos = [];
    obj.forEach((x, i) => { pos.push(pdf.length); pdf += (i + 1) + ' 0 obj\n' + x + '\nendobj\n'; });
    const xref = pdf.length;
    pdf += 'xref\n0 ' + (obj.length + 1) + '\n0000000000 65535 f \n' + pos.map(x => String(x).padStart(10, '0') + ' 00000 n \n').join('') + 'trailer\n<< /Size ' + (obj.length + 1) + ' /Root 1 0 R /Info 7 0 R >>\nstartxref\n' + xref + '\n%%EOF';
    return btoa(pdf); // semua karakter sudah Latin-1, jadi panjang teks = panjang byte
  };
})();
