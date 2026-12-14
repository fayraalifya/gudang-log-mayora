/* ==========================================================================
   LAYOUT RESPONSIVE — GDPM•LOG (perilaku)
   Berdiri sendiri, tidak mengubah script.js. Tugasnya:
   1. Tombol "Ciutkan menu" di rail samping (laptop), pilihan diingat.
   2. Indikator geser di belakang menu yang aktif (laptop & HP).
   3. Menu bawah di HP menyingkir saat scroll ke bawah, muncul lagi saat naik.
   Kalau file ini gagal dimuat, menu tetap berfungsi seperti biasa.
========================================================================== */
(function () {
  'use strict';

  var root = document.documentElement;
  var KEY = 'gudang-rail-collapsed';
  var desktop = window.matchMedia('(min-width: 1024px)');

  try {
    if (localStorage.getItem(KEY) === '1') root.classList.add('rail-collapsed');
  } catch (e) {}

  /* ---------- Siapkan tombol menu: pisahkan ikon & teks, beri tooltip ---------- */
  function prepareButtons(nav) {
    nav.querySelectorAll('.op-nav-btn').forEach(function (btn) {
      if (btn.querySelector('.nav-lbl')) return;
      var text = (btn.textContent || '').trim();
      var m = text.match(/^(\p{Extended_Pictographic}\uFE0F?)\s*(.*)$/u);
      if (!m) { btn.setAttribute('data-tip', text); return; }
      btn.innerHTML = '<span class="nav-ico">' + m[1] + '</span><span class="nav-lbl">' + m[2] + '</span>';
      btn.setAttribute('data-tip', m[2]);
    });
    nav.querySelectorAll('.admin-nav-btn').forEach(function (btn) {
      var lbl = btn.querySelector('.admin-nav-label');
      if (lbl) btn.setAttribute('data-tip', lbl.textContent.trim());
    });
  }

  /* ---------- Tombol ciutkan/tampilkan menu ---------- */
  function addToggle(nav) {
    if (nav.querySelector('.rail-toggle')) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'rail-toggle';
    b.setAttribute('data-tip', 'Tampilkan menu');
    b.innerHTML =
      '<span class="rt-bars" aria-hidden="true"><i></i><i></i><i></i></span>' +
      '<span class="rt-label">Ciutkan menu</span>';
    function sync() {
      var c = root.classList.contains('rail-collapsed');
      b.setAttribute('aria-expanded', c ? 'false' : 'true');
      b.setAttribute('aria-label', c ? 'Tampilkan menu' : 'Ciutkan menu');
    }
    b.addEventListener('click', function () {
      // Selama menu berubah ukuran, indikator ikut tanpa transisi supaya tidak "tertinggal"
      document.querySelectorAll('#op-nav, #admin-nav').forEach(function (n) {
        n.classList.add('is-resizing');
        setTimeout(function () { n.classList.remove('is-resizing'); updateAll(); }, 420);
      });
      var collapsed = root.classList.toggle('rail-collapsed');
      try { localStorage.setItem(KEY, collapsed ? '1' : '0'); } catch (e) {}
      sync();
    });
    sync();
    nav.insertBefore(b, nav.firstChild);
  }

  /* ---------- Indikator geser di belakang menu aktif ---------- */
  var indicators = [];

  function addIndicator(nav) {
    if (nav.querySelector('.nav-indicator')) return;
    var ind = document.createElement('span');
    ind.className = 'nav-indicator';
    ind.setAttribute('aria-hidden', 'true');
    nav.appendChild(ind);
    nav.classList.add('has-indicator');

    function update() {
      var active = nav.querySelector('.op-nav-btn.is-active, .admin-nav-btn.is-active');
      if (!active || !nav.offsetParent && getComputedStyle(nav).position !== 'fixed') {
        ind.style.opacity = '0';
        return;
      }
      ind.style.width = active.offsetWidth + 'px';
      ind.style.height = active.offsetHeight + 'px';
      ind.style.setProperty('--ix', active.offsetLeft + 'px');
      ind.style.setProperty('--iy', active.offsetTop + 'px');
      ind.style.opacity = '1';
    }

    new MutationObserver(update).observe(nav, {
      attributes: true, subtree: true, attributeFilter: ['class', 'hidden']
    });
    if (window.ResizeObserver) new ResizeObserver(update).observe(nav);
    indicators.push(update);
    update();
  }

  function updateAll() { indicators.forEach(function (f) { f(); }); }

  /* ---------- Menu bawah di HP: sembunyi saat scroll ke bawah ---------- */
  var lastY = window.pageYOffset;
  window.addEventListener('scroll', function () {
    if (desktop.matches) { root.classList.remove('nav-hidden'); return; }
    var y = window.pageYOffset, d = y - lastY;
    if (Math.abs(d) < 8) return;
    root.classList.toggle('nav-hidden', d > 0 && y > 140);
    lastY = y;
  }, { passive: true });

  /* ---------- Mulai ---------- */
  function init() {
    ['op-nav', 'admin-nav'].forEach(function (id) {
      var nav = document.getElementById(id);
      if (!nav) return;
      prepareButtons(nav);
      addToggle(nav);
      addIndicator(nav);
    });
    window.addEventListener('resize', updateAll);
    if (desktop.addEventListener) desktop.addEventListener('change', function () {
      root.classList.remove('nav-hidden'); updateAll();
    });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(updateAll);
    // Layar aplikasi baru tampil setelah login: hitung ulang saat itu
    var app = document.getElementById('app-screen');
    if (app) new MutationObserver(updateAll).observe(app, { attributes: true, attributeFilter: ['hidden'] });
    document.body.addEventListener('click', function () { setTimeout(updateAll, 0); }, true);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
