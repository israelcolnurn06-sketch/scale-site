/* Premium mobile detailing demo. Dependency-free. */
(function () {
  var doc = document.documentElement;
  doc.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('[data-year]').forEach(function (n) { n.textContent = new Date().getFullYear(); });

  /* Nav state */
  var nav = document.querySelector('[data-nav]');
  var onScroll = function () { nav.classList.toggle('is-stuck', window.scrollY > 30); };
  onScroll(); window.addEventListener('scroll', onScroll, { passive: true });

  /* Mobile menu */
  var btn = document.querySelector('[data-menu]'), menu = document.getElementById('mobile-menu');
  if (btn && menu) {
    var close = function () { btn.setAttribute('aria-expanded', 'false'); menu.hidden = true; doc.classList.remove('menu-open'); };
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open)); menu.hidden = !open; doc.classList.toggle('menu-open', open);
    });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  }

  /* Reveal on scroll */
  var reveals = document.querySelectorAll('.reveal');
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } }); }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (r) { io.observe(r); });
  } else { reveals.forEach(function (r) { r.classList.add('is-in'); }); }

  /* Restrained parallax on large images */
  var par = document.querySelectorAll('[data-parallax]');
  if (par.length && !reduce && window.matchMedia('(min-width: 761px)').matches) {
    var tick = function () {
      par.forEach(function (el) {
        var r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > window.innerHeight) return;
        var p = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
        var img = el.querySelector('img'); if (img) img.style.transform = 'translateY(' + (p * -6).toFixed(2) + '%) scale(1.12)';
      });
    };
    tick(); window.addEventListener('scroll', tick, { passive: true }); window.addEventListener('resize', tick);
  }

  /* Package pick -> preselect in the form */
  document.querySelectorAll('[data-pick]').forEach(function (a) {
    a.addEventListener('click', function () {
      var sel = document.getElementById('b-service'); if (!sel) return;
      Array.prototype.forEach.call(sel.options, function (o) { if (o.text === a.getAttribute('data-pick')) sel.value = o.value || o.text; });
    });
  });

  /* Before / after compare: works with drag, touch and keyboard */
  var cmp = document.querySelector('[data-compare]');
  if (cmp) {
    var before = cmp.querySelector('[data-compare-before]'), range = cmp.querySelector('[data-compare-range]'), handle = cmp.querySelector('[data-compare-handle]');
    var set = function (v) { v = Math.max(0, Math.min(100, v)); before.style.width = v + '%'; handle.style.left = v + '%'; range.value = v; };
    range.addEventListener('input', function () { set(Number(range.value)); });
    var drag = false;
    var move = function (e) { if (!drag) return; var r = cmp.getBoundingClientRect(); var x = (e.touches ? e.touches[0].clientX : e.clientX) - r.left; set(x / r.width * 100); };
    cmp.addEventListener('pointerdown', function (e) { if (e.target === range) return; drag = true; move(e); });
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', function () { drag = false; });
    set(50);
  }

  /* Booking form: real validation, honest confirmation */
  var form = document.querySelector('[data-book-form]');
  if (form) {
    var done = form.querySelector('[data-book-done]');
    form.addEventListener('submit', function (e) {
      e.preventDefault(); var ok = true, first = null;
      form.querySelectorAll('[required]').forEach(function (f) {
        var bad = !f.value.trim(); f.closest('.field').classList.toggle('is-error', bad); f.setAttribute('aria-invalid', String(bad));
        if (bad) { ok = false; if (!first) first = f; }
      });
      if (!ok) { first.focus(); return; }
      /* No endpoint is connected in this demo. Production: POST the FormData to the booking inbox / CRM here. */
      done.hidden = false; form.classList.add('is-done'); done.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    });
    form.addEventListener('input', function (e) { var f = e.target.closest('.field'); if (f && e.target.value.trim()) { f.classList.remove('is-error'); e.target.setAttribute('aria-invalid', 'false'); } });
    var reset = form.querySelector('[data-book-reset]');
    if (reset) reset.addEventListener('click', function () { form.reset(); form.classList.remove('is-done'); done.hidden = true; form.querySelector('input').focus(); });
  }
})();
