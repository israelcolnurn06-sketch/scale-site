/* Verdane Detailing Studio: sample service homepage
   1. Header and phone menu
   2. Signature services switcher
   3. Detailing Experience (pinned, scroll driven)
   4. Booking: service links prefill the form, form checks its fields
   5. Standard text scrub and reveals */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  /* ---------- 1. Header and phone menu ---------- */
  var top = $('#top'), menu = $('#menu'), burger = $('[data-menu]'), mbook = $('.mbook'), book = $('#book');
  function setMenu(open) {
    menu.hidden = !open;
    burger.setAttribute('aria-expanded', String(open));
    top.classList.toggle('is-open', open);
    document.documentElement.style.overflow = open ? 'hidden' : '';
  }
  burger.addEventListener('click', function () { setMenu(menu.hidden); });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) setMenu(false); });

  var lastY = 0;
  function onHeader(y) {
    top.classList.toggle('is-scrolled', y > 24);
    top.classList.toggle('is-hidden', menu.hidden && y > 520 && y > lastY);
    lastY = y;
    // the phone booking bar steps aside once the booking section is on screen
    if (mbook) mbook.classList.toggle('is-off', book.getBoundingClientRect().top < window.innerHeight * 0.75);
  }

  /* ---------- 2. Signature services switcher ---------- */
  var picks = $$('[data-pick]');
  function pick(key) {
    picks.forEach(function (b) {
      var on = b.getAttribute('data-pick') === key;
      b.classList.toggle('is-on', on); b.setAttribute('aria-selected', String(on));
    });
    ['show', 'num', 'panel'].forEach(function (k) {
      $$('[data-' + k + ']').forEach(function (el) { el.classList.toggle('is-on', el.getAttribute('data-' + k) === key); });
    });
  }
  picks.forEach(function (b, i) {
    b.addEventListener('click', function () { pick(b.getAttribute('data-pick')); });
    b.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      e.preventDefault();
      var n = picks[(i + (e.key === 'ArrowDown' ? 1 : picks.length - 1)) % picks.length];
      n.focus(); pick(n.getAttribute('data-pick'));
    });
  });

  /* ---------- 3. Detailing Experience ---------- */
  var exp = $('.exp');
  var frames = $$('.exp__img'), panes = $$('.exp__pane'), ticks = $$('.exp__tick'), expN = $('[data-exp-n]');
  var N = frames.length, expIdx = -1;
  function ease(t) { return t * t * (3 - 2 * t); }
  function onExp() {
    var r = exp.getBoundingClientRect();
    var span = r.height - window.innerHeight;
    if (r.bottom < -50 || r.top > window.innerHeight + 50) return;
    var f = clamp(-r.top / span, 0, 1) * N;
    for (var i = 1; i < N; i++) {
      var rv = clamp((f - (i - 0.42)) / 0.42, 0, 1);   // each photo wipes in over the end of the stage before it
      rv = reduce ? (rv > 0.5 ? 1 : 0) : ease(rv);
      frames[i].style.clipPath = 'inset(' + ((1 - rv) * 100).toFixed(2) + '% 0 0 0)';
    }
    ticks.forEach(function (t, j) { t.firstElementChild.style.transform = 'scaleX(' + clamp(f - j + 0.2, 0, 1).toFixed(3) + ')'; });
    var idx = clamp(Math.floor(f + 0.2), 0, N - 1);
    if (idx !== expIdx) {
      expIdx = idx;
      panes.forEach(function (p, j) { p.classList.toggle('is-on', j === idx); });
      ticks.forEach(function (t, j) { t.classList.toggle('is-on', j === idx); });
      expN.textContent = '0' + (idx + 1);
    }
  }
  ticks.forEach(function (t, j) {
    t.addEventListener('click', function () {
      var span = exp.offsetHeight - window.innerHeight;
      var y = exp.getBoundingClientRect().top + window.scrollY + span * ((j + 0.1) / N);
      window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
    });
  });

  /* ---------- 4. Booking ---------- */
  var form = $('[data-form]'), svc = $('#f-svc'), msg = $('[data-form-msg]');
  // "Book this service" buttons and menu rows choose that service in the form
  $$('[data-book]').forEach(function (a) {
    a.addEventListener('click', function () {
      var want = a.getAttribute('data-book');
      Array.prototype.forEach.call(svc.options, function (o) { if (o.text === want) svc.value = o.value || o.text; });
    });
  });
  $$('[data-soon]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); }); });

  function setError(input, text) {
    var field = input.closest('.field'), old = $('.err', field);
    if (old) old.remove();
    field.classList.toggle('is-bad', !!text);
    input.setAttribute('aria-invalid', text ? 'true' : 'false');
    if (text) { var p = document.createElement('p'); p.className = 'err'; p.textContent = text; field.appendChild(p); }
  }
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var checks = [
        [form.name, form.name.value.trim().length > 1, 'Please add your name.'],
        [form.phone, form.phone.value.replace(/\D/g, '').length >= 7, 'Please add a phone number we can reach you on.'],
        [form.vehicle, form.vehicle.value.trim().length > 2, 'Please tell us the year, make and model.'],
        [form.service, !!form.service.value, 'Please choose a service.']
      ];
      var firstBad = null;
      checks.forEach(function (c) { setError(c[0], c[1] ? '' : c[2]); if (!c[1] && !firstBad) firstBad = c[0]; });
      if (firstBad) { msg.textContent = ''; firstBad.focus(); return; }
      // PRODUCTION: send new FormData(form) to the booking inbox or CRM here.
      msg.textContent = 'Sample page. This form is not connected yet, so nothing was sent.';
      form.reset();
    });
    $$('input, select', form).forEach(function (el) { el.addEventListener('input', function () { setError(el, ''); }); });
  }

  /* ---------- 5a. Standard: words light up as the paragraph scrolls through ---------- */
  var man = $('[data-scrub]'), words = [];
  if (man) {
    var out = document.createDocumentFragment();
    Array.prototype.slice.call(man.childNodes).forEach(function (node) {
      if (node.nodeType === 3) {
        node.textContent.split(/(\s+)/).forEach(function (piece) {
          if (!piece) return;
          if (/^\s+$/.test(piece)) { out.appendChild(document.createTextNode(' ')); return; }
          var s = document.createElement('span'); s.className = 'w'; s.textContent = piece; out.appendChild(s); words.push(s);
        });
      } else {
        var last = words[words.length - 1];
        if (last) last.appendChild(node); else out.appendChild(node);
      }
    });
    man.textContent = ''; man.appendChild(out);
  }
  function onScrub() {
    if (!man) return;
    var r = man.getBoundingClientRect(), vh = window.innerHeight;
    if (r.bottom < -50 || r.top > vh + 50) return;
    var p = clamp((vh * 0.86 - r.top) / (r.height + vh * 0.3), 0, 1);
    var lit = reduce ? words.length : Math.round(p * words.length * 1.05);
    words.forEach(function (w, i) { w.classList.toggle('on', i < lit); });
  }

  /* ---------- 5b. Reveals ---------- */
  var heads = $$('.hero__h, .fin__h');
  heads.forEach(function (h) { $$('.ln', h).forEach(function (l, i) { l.style.setProperty('--i', i); }); });
  $$('.notes [data-rv], .carte__list [data-rv]').forEach(function (el, i) { el.style.setProperty('--d', ((i % 5) * 0.08) + 's'); });
  var targets = $$('[data-rv], [data-in]').concat(heads);
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
    targets.forEach(function (t) { io.observe(t); });
    // the hero is on screen at load, so show it straight away
    requestAnimationFrame(function () { $$('.hero__h, .hero [data-rv], .hero [data-in]').forEach(function (el) { el.classList.add('is-in'); }); });
  } else {
    targets.forEach(function (t) { t.classList.add('is-in'); });
  }

  /* ---------- one scroll loop ---------- */
  var ticking = false;
  function frame() { ticking = false; onHeader(window.scrollY); onExp(); onScrub(); }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  window.addEventListener('resize', frame);
  frame();
})();
