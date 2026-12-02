(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var root = document.documentElement;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }

  /* hero entrance, once the script face is ready so the wordmark does not jump */
  var hero = $('.hero');
  function ready() { requestAnimationFrame(function () { requestAnimationFrame(function () { hero.classList.add('is-ready'); }); }); }
  if (document.fonts && document.fonts.load) {
    var done = false, go = function () { if (!done) { done = true; ready(); } };
    document.fonts.load('1em Allura').then(go, go);
    setTimeout(go, 1200);
  } else ready();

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
  var ios = $$('.io');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    ios.forEach(function (el) { io.observe(el); });
  } else {
    ios.forEach(function (el) { el.classList.add('in'); });
  }

  /* phone number fills the row exactly */
  var tel = $('#tel');
  function fitTel() {
    if (!tel) return;
    var span = tel.firstElementChild, size = 100;
    /* a few passes, because the face changes shape with size (optical sizing) */
    for (var i = 0; i < 4; i++) {
      tel.style.fontSize = size + 'px';
      var w = span.getBoundingClientRect().width;
      if (!w) return;
      size = size * tel.clientWidth / w * 0.995;
    }
    tel.style.fontSize = size.toFixed(2) + 'px';
  }
  fitTel();
  if (document.fonts && document.fonts.load) document.fonts.load('300 100px Fraunces').then(fitTel, fitTel);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitTel);
  window.addEventListener('load', fitTel);

  /* scroll driven pieces */
  var nav = $('#nav');
  var themed = $$('[data-bg]');
  var movers = reduce ? [] : $$('[data-speed]');
  var svcItems = $$('#svcList li'), svcImgs = $$('#svcFrame img'), svcNum = $('#svcNum'), svcActive = -1;
  var lastY = window.scrollY, ticking = false, vel = 0;

  function setService(i) {
    if (i === svcActive) return;
    svcActive = i;
    svcItems.forEach(function (li, k) { li.classList.toggle('on', k === i); });
    svcImgs.forEach(function (im, k) { im.classList.toggle('on', k <= i); });
    if (svcNum) svcNum.textContent = '0' + (i + 1);
  }

  function update() {
    ticking = false;
    var y = window.scrollY, vh = window.innerHeight;

    /* nav: hide going down, show going up, colour by the section under it */
    if (y > lastY && y > vh * 0.6) nav.classList.add('is-hidden');
    else if (y < lastY) nav.classList.remove('is-hidden');
    vel = y - lastY;
    lastY = y;
    nav.classList.toggle('is-past', y > hero.offsetHeight * 0.7);
    var dark = false;
    for (var i = 0; i < themed.length; i++) {
      var r = themed[i].getBoundingClientRect();
      if (r.top <= 44 && r.bottom > 44) { dark = themed[i].getAttribute('data-bg') === 'dark'; break; }
    }
    nav.classList.toggle('on-dark', dark);

    /* services: the framed photo follows the service nearest the middle */
    if (svcItems.length) {
      var best = 0, bestD = Infinity;
      for (var s = 0; s < svcItems.length; s++) {
        var sr = svcItems[s].getBoundingClientRect();
        var d = Math.abs(sr.top + sr.height / 2 - vh / 2);
        if (d < bestD) { bestD = d; best = s; }
      }
      setService(best);
    }

    /* parallax */
    for (var m = 0; m < movers.length; m++) {
      var el = movers[m], br = el.getBoundingClientRect();
      if (br.bottom < -300 || br.top > vh + 300) continue;
      var off = (br.top + br.height / 2 - vh / 2) * parseFloat(el.getAttribute('data-speed')) * (window.innerWidth < 900 ? 0.35 : 1);
      el.style.translate = '0 ' + (-off).toFixed(1) + 'px';
    }

    /* on touch screens the foil moves with the scroll instead of the cursor */
    if (!fine && !reduce) root.style.setProperty('--fx', (0.5 + 0.5 * Math.sin(y / 420)).toFixed(3));
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { fitTel(); onScroll(); });
  update();

  /* gold foil catches the light as the cursor moves */
  if (fine && !reduce) {
    var fx = 0.3, fxT = 0.3, fxLive = false;
    window.addEventListener('pointermove', function (e) {
      fxT = e.clientX / window.innerWidth;
      if (!fxLive) { fxLive = true; requestAnimationFrame(foil); }
    }, { passive: true });
    function foil() {
      fx += (fxT - fx) * 0.07;
      root.style.setProperty('--fx', fx.toFixed(4));
      if (Math.abs(fxT - fx) > 0.0015) requestAnimationFrame(foil); else fxLive = false;
    }
  }

  /* moving strip: steady drift, pushed along by the scroll */
  var strip = $('#strip');
  if (strip) {
    var half = 0, x = 0, dir = -1, last = 0, push = 0;
    strip.innerHTML += strip.innerHTML;
    var measure = function () { half = strip.scrollWidth / 2; };
    measure();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    window.addEventListener('resize', measure);
    if (!reduce) {
      (function run(t) {
        var dt = Math.min(50, t - last || 16); last = t;
        if (vel > 0) dir = -1; else if (vel < 0) dir = 1;
        push += (Math.min(60, Math.abs(vel)) - push) * 0.08;
        vel *= 0.9;
        x += dir * (0.05 + push * 0.035) * dt;
        if (half > 0) { if (x <= -half) x += half; if (x > 0) x -= half; }
        strip.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,0)';
        requestAnimationFrame(run);
      })(0);
    }
  }

  /* flyer: tilts toward the cursor, opens full size */
  var card = $('#flyerCard'), box = $('#flyerBox');
  if (card && fine && !reduce) {
    card.addEventListener('pointermove', function (e) {
      var r = card.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      card.classList.add('is-live');
      card.style.setProperty('--ry', ((px - 0.5) * 9).toFixed(2) + 'deg');
      card.style.setProperty('--rx', ((0.5 - py) * 7).toFixed(2) + 'deg');
      card.style.setProperty('--sx', (1 - px).toFixed(3));
    });
    card.addEventListener('pointerleave', function () {
      card.classList.remove('is-live');
      card.style.setProperty('--ry', '0deg');
      card.style.setProperty('--rx', '0deg');
    });
  }
  if (card && box && box.showModal) {
    card.addEventListener('click', function () { box.showModal(); if (lenis) lenis.stop(); });
    box.addEventListener('click', function (e) { if (e.target === box) box.close(); });
    box.addEventListener('close', function () { if (lenis) lenis.start(); });
  } else if (card) {
    card.addEventListener('click', function () { window.open('assets/img/flyer.jpg', '_blank'); });
  }
})();
