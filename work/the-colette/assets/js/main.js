(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* split hero letters and statement words */
  $$('[data-letters]').forEach(function (el) {
    var t = el.textContent; el.textContent = '';
    t.split('').forEach(function (c, i) {
      var s = document.createElement('span');
      s.className = 'ch'; s.textContent = c;
      s.style.transitionDelay = (0.08 + i * 0.055) + 's';
      el.appendChild(s);
    });
  });
  var words = [];
  $$('[data-words]').forEach(function (el) {
    var t = el.textContent.trim().split(/\s+/); el.textContent = '';
    t.forEach(function (w, i) {
      var s = document.createElement('span');
      s.className = 'wd'; s.textContent = w;
      el.appendChild(s);
      if (i < t.length - 1) el.appendChild(document.createTextNode(' '));
      words.push(s);
    });
  });
  var sayText = $('.say-text');

  /* hero entrance */
  var hero = $('.hero');
  requestAnimationFrame(function () { requestAnimationFrame(function () { hero.classList.add('is-ready'); }); });

  /* smooth scroll */
  var lenis = null;
  if (!reduce && fine && window.Lenis) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0);
  }
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (id.length < 2) return;
      var target = $(id);
      if (!target) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(target, { duration: 1.6 });
      else target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    });
  });

  /* reveal on scroll */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
    $$('.io').forEach(function (el, i) {
      if (el.parentNode.classList.contains('steps')) el.style.transitionDelay = (i % 3) * 0.12 + 's';
      io.observe(el);
    });
  } else {
    $$('.io').forEach(function (el) { el.classList.add('in'); });
  }

  /* scroll driven pieces */
  var nav = $('#nav'), thread = $('#thread');
  var themed = $$('[data-nav]');
  var movers = reduce ? [] : $$('[data-speed]');
  var wide = $('#wide'), wideIn = $('#wideIn');
  var lastY = 0, ticking = false;

  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }

  function update() {
    ticking = false;
    var y = window.scrollY, vh = window.innerHeight;
    var max = document.documentElement.scrollHeight - vh;

    thread.style.transform = 'scaleY(' + (max > 0 ? y / max : 0) + ')';

    /* nav: hide going down, show going up, colour by section */
    if (y > lastY && y > vh * 0.6) nav.classList.add('is-hidden');
    else if (y < lastY) nav.classList.remove('is-hidden');
    lastY = y;
    var dark = false;
    for (var i = 0; i < themed.length; i++) {
      var r = themed[i].getBoundingClientRect();
      if (r.top <= 40 && r.bottom > 40) { dark = themed[i].getAttribute('data-nav') === 'dark'; break; }
    }
    nav.classList.toggle('is-dark', dark);

    /* statement words light up as the paragraph crosses the screen */
    if (sayText && !reduce) {
      var sr = sayText.getBoundingClientRect();
      var p = clamp((vh * 0.85 - sr.top) / (sr.height + vh * 0.35), 0, 1);
      var n = Math.round(p * words.length);
      for (var w = 0; w < words.length; w++) words[w].classList.toggle('on', w < n);
    }

    /* parallax */
    for (var m = 0; m < movers.length; m++) {
      var el = movers[m], br = el.getBoundingClientRect();
      if (br.bottom < -200 || br.top > vh + 200) continue;
      var off = (br.top + br.height / 2 - vh / 2) * parseFloat(el.getAttribute('data-speed'));
      el.style.translate = '0 ' + (-off).toFixed(1) + 'px';
    }

    /* wide image opens from a window to full bleed */
    if (wide && !reduce) {
      var wr = wide.getBoundingClientRect();
      var k = clamp((vh - wr.top) / vh, 0, 1);
      k = 1 - Math.pow(1 - k, 2);
      wideIn.style.clipPath = 'inset(' + (12 * (1 - k)) + '% ' + (20 * (1 - k)) + '% ' + (12 * (1 - k)) + '% ' + (20 * (1 - k)) + '%)';
    }
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  if (reduce && sayText) words.forEach(function (w) { w.classList.add('on'); });
  update();

  /* services: photo follows the cursor */
  var peek = $('#peek'), list = $('#menuList');
  if (peek && list && fine && !reduce) {
    var img = $('img', peek), tx = 0, ty = 0, cx = 0, cy = 0, live = false;
    $$('li', list).forEach(function (li) {
      new Image().src = li.getAttribute('data-img');
      li.addEventListener('mouseenter', function () { img.src = li.getAttribute('data-img'); });
    });
    list.addEventListener('mouseenter', function (e) {
      cx = tx = e.clientX; cy = ty = e.clientY;
      peek.classList.add('on');
      if (!live) { live = true; requestAnimationFrame(follow); }
    });
    list.addEventListener('mouseleave', function () { peek.classList.remove('on'); live = false; });
    list.addEventListener('mousemove', function (e) { tx = e.clientX; ty = e.clientY; });
    function follow() {
      cx += (tx - cx) * 0.12; cy += (ty - cy) * 0.12;
      var rot = clamp((tx - cx) * 0.06, -8, 8);
      peek.style.transform = 'translate(' + (cx + 28) + 'px,' + (cy - peek.offsetHeight / 2) + 'px) rotate(' + rot.toFixed(2) + 'deg)';
      if (live) requestAnimationFrame(follow);
    }
  }
})();
