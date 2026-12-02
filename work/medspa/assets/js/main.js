/* MedSpa. Page behaviour. No build step. */
(function () {
  'use strict';
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* Entrance */
  requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.add('ready'); }); });

  /* Smooth scrolling (pointer devices only) */
  var lenis = null;
  if (!reduce && fine && window.Lenis) {
    try {
      lenis = new window.Lenis({ duration: 1.15, easing: function (t) { return 1 - Math.pow(1 - t, 4); } });
      var raf = function (t) { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    } catch (e) { lenis = null; }
  }
  var getY = function () { return window.scrollY || window.pageYOffset; };

  /* Anchor links */
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (id === '#') { e.preventDefault(); return; }
      var target = $(id);
      if (!target) return;
      e.preventDefault();
      closeMenu();
      if (lenis) lenis.scrollTo(target, { duration: 1.6 });
      else target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    });
  });

  /* Menu overlay */
  var toggle = $('#navToggle'), menu = $('#menu');
  function closeMenu() {
    if (!root.classList.contains('menu-open')) return;
    root.classList.remove('menu-open');
    toggle.setAttribute('aria-expanded', 'false');
    menu.setAttribute('aria-hidden', 'true');
    $('.nav-toggle-label').textContent = 'Menu';
    if (lenis) lenis.start();
    document.body.style.overflow = '';
  }
  toggle.addEventListener('click', function () {
    if (root.classList.contains('menu-open')) return closeMenu();
    root.classList.add('menu-open');
    toggle.setAttribute('aria-expanded', 'true');
    menu.setAttribute('aria-hidden', 'false');
    $('.nav-toggle-label').textContent = 'Close';
    if (lenis) lenis.stop();
    document.body.style.overflow = 'hidden';
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });

  /* Reveal on scroll */
  var targets = $$('.reveal, .reveal-img, .feature-head h2, .visit-inner h2');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('in');
        io.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
    targets.forEach(function (el) {
      // small stagger for siblings that arrive together
      var sibs = el.parentElement ? $$(':scope > .reveal', el.parentElement) : [];
      var i = sibs.indexOf(el);
      if (i > 0) el.style.setProperty('--d', Math.min(i * 0.09, 0.36) + 's');
      io.observe(el);
    });
  } else {
    targets.forEach(function (el) { el.classList.add('in'); });
  }

  /* Word by word statement */
  var statement = $('[data-words]'), words = [];
  if (statement) {
    var text = statement.textContent.trim().split(/\s+/);
    statement.setAttribute('aria-label', text.join(' '));
    statement.innerHTML = text.map(function (w) { return '<span class="w" aria-hidden="true">' + w + '</span>'; }).join(' ');
    words = $$('.w', statement);
    if (reduce) words.forEach(function (w) { w.classList.add('on'); });
  }

  /* Treatments: hover swaps the framed photograph */
  var frameImgs = $$('#treatFrame img'), now = $('#treatNow');
  $$('#treatList a').forEach(function (a) {
    var show = function () {
      var i = +a.dataset.i;
      frameImgs.forEach(function (im, k) { im.classList.toggle('on', k === i); });
      if (now) now.textContent = '0' + (i + 1);
    };
    a.addEventListener('mouseenter', show);
    a.addEventListener('focus', show);
  });

  /* Pinned horizontal story */
  var story = $('#story'), track = $('#storyTrack'), bar = $('#storyBar'), travel = 0;
  var pinned = false;
  function sizeStory() {
    var want = fine && !reduce && window.innerWidth > 960;
    if (want !== pinned) { pinned = want; root.classList.toggle('hscroll', pinned); }
    if (!pinned) { story.style.height = ''; track.style.transform = ''; return; }
    travel = Math.max(0, track.scrollWidth - window.innerWidth);
    story.style.height = (window.innerHeight + travel) + 'px';
  }

  /* Navigation state */
  var nav = $('#nav'), lastY = 0;
  var darkZones = $$('[data-theme="dark"]');
  var hero = $('.hero'), heroImg = $('.hero-frame-img');
  var pars = $$('[data-parallax]'), floats = $$('[data-float]');

  function frame() {
    ticking = false;
    var y = getY(), vh = window.innerHeight;

    // nav: solid after the hero top, hide on the way down, return on the way up
    nav.classList.toggle('is-solid', y > 40);
    if (y > vh * 0.6 && y > lastY + 4) nav.classList.add('is-hidden');
    else if (y < lastY - 4 || y <= vh * 0.6) nav.classList.remove('is-hidden');
    lastY = y;
    var dark = false;
    for (var i = 0; i < darkZones.length; i++) {
      var r = darkZones[i].getBoundingClientRect();
      if (r.top <= 36 && r.bottom > 36) { dark = true; break; }
    }
    nav.classList.toggle('is-dark', dark);

    if (reduce) return;

    // hero photograph drifts inside its arch
    if (heroImg && y < hero.offsetHeight) heroImg.style.transform = 'translate3d(0,' + (y * 0.07).toFixed(1) + 'px,0)';

    // parallax inside frames
    for (var p = 0; p < pars.length; p++) {
      var pr = pars[p].parentElement.getBoundingClientRect();
      if (pr.bottom < -100 || pr.top > vh + 100) continue;
      var c = (pr.top + pr.height / 2 - vh / 2) / vh;
      pars[p].style.transform = 'translate3d(0,' + (c * +pars[p].dataset.parallax * pr.height * -1).toFixed(1) + 'px,0)';
    }
    for (var f = 0; f < floats.length; f++) {
      var fr = floats[f].getBoundingClientRect();
      if (fr.bottom < -200 || fr.top > vh + 200) continue;
      var fc = (fr.top + fr.height / 2 - vh / 2) / vh;
      floats[f].style.translate = '0 ' + (fc * +floats[f].dataset.float * 300).toFixed(1) + 'px';
    }

    // statement lights up as it crosses the viewport
    if (words.length) {
      var sr = statement.getBoundingClientRect();
      var prog = (vh * 0.86 - sr.top) / (sr.height + vh * 0.42);
      var upto = Math.round(Math.max(0, Math.min(1, prog)) * words.length);
      for (var w = 0; w < words.length; w++) words[w].classList.toggle('on', w < upto);
    }

    // pinned story
    if (pinned) {
      var st = story.getBoundingClientRect();
      var t = Math.max(0, Math.min(1, -st.top / (travel || 1)));
      track.style.transform = 'translate3d(' + (-t * travel).toFixed(1) + 'px,0,0)';
      if (bar) bar.style.transform = 'scaleX(' + t.toFixed(4) + ')';
    }
  }
  var ticking = false;
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { sizeStory(); onScroll(); });
  window.addEventListener('load', function () { sizeStory(); onScroll(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { sizeStory(); onScroll(); });
  sizeStory();
  frame();
})();
