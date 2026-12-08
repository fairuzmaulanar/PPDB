/* Pasang tema sebelum render agar tidak berkedip (file terpisah supaya lolos Content-Security-Policy). */
(function () {
  try {
    var admin = document.currentScript && document.currentScript.hasAttribute('data-admin');
    var t = JSON.parse(localStorage.getItem(admin ? 'nc_tema_admin' : 'nc_tema'));
    if (!t && admin) t = 'dark';
    if (!t) {
      var c = JSON.parse(localStorage.getItem('nc:v1:pub:boot') || 'null');
      var m = c && c.d && c.d.settings && c.d.settings.mode_default;
      t = m === 'gelap' ? 'dark' : m === 'sistem' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : 'light'; // bawaan: terang
    }
    document.documentElement.setAttribute('data-theme', t);
  } catch (e) { /* abaikan */ }
})();
