/* dark / light theme: applied before first paint, remembered in localStorage */
(function () {
  var root = document.documentElement, KEY = 'ae-theme';
  function apply(t) {
    if (t === 'light') root.setAttribute('data-theme', 'light'); else root.removeAttribute('data-theme');
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', t === 'light' ? '#F5F7FB' : '#060A13');
    document.querySelectorAll('.theme').forEach(function (b) {
      b.setAttribute('aria-pressed', t === 'light' ? 'true' : 'false');
      b.setAttribute('aria-label', t === 'light' ? 'Switch to dark theme' : 'Switch to light theme');
    });
  }
  var saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  apply(saved || 'dark');
  document.addEventListener('DOMContentLoaded', function () {
    apply(root.getAttribute('data-theme') === 'light' ? 'light' : 'dark');
    document.querySelectorAll('.theme').forEach(function (b) {
      b.addEventListener('click', function () {
        var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
        apply(next);
        try { localStorage.setItem(KEY, next); } catch (e) {}
      });
    });
  });
})();
