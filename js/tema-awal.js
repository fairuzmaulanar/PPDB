/* Dijalankan sebelum halaman digambar (file terpisah supaya lolos Content-Security-Policy):
   1. pasang tema supaya tidak berkedip; 2. muat lebih dulu foto utama yang diingat dari kunjungan sebelumnya. */
(function () {
  try {
    var admin = document.currentScript && document.currentScript.hasAttribute('data-admin');
    var c = admin ? null : JSON.parse(localStorage.getItem('nc:v1:pub:boot') || 'null');
    var t = JSON.parse(localStorage.getItem(admin ? 'nc_tema_admin' : 'nc_tema'));
    if (!t && admin) t = 'dark';
    if (!t) {
      var m = c && c.d && c.d.settings && c.d.settings.mode_default;
      t = m === 'gelap' ? 'dark' : m === 'sistem' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : 'light'; // bawaan: terang
    }
    document.documentElement.setAttribute('data-theme', t);
    var foto = admin ? '' : JSON.parse(localStorage.getItem('nc_hero') || '""');
    if (/^https:\/\//.test(foto)) {
      var l = document.createElement('link');
      l.rel = 'preload'; l.as = 'image'; l.href = foto; l.setAttribute('fetchpriority', 'high');
      document.head.appendChild(l);
    }
  } catch (e) { /* abaikan */ }
})();
