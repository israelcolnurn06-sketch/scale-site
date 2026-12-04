/* Nightshift Detail Supply homepage
   1. Product catalog (SAMPLE data, replace with the real catalog)
   2. Product renders (SVG drawn in the browser, replace with product photos)
   3. Cart
   4. Stage gallery, nav, reveals, parallax, newsletter */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- 1. Catalog: sample names, sizes and prices ---------- */
  var CATALOG = {
    foam:     { n: '01', name: 'Snow Foam',             label: ['Snow', 'Foam'],          size: '1 L',     price: 24, shape: 'jug',    finish: 'black' },
    ceramic:  { n: '02', name: 'Ceramic Spray Sealant', label: ['Ceramic', 'Spray'],      size: '500 ml',  price: 38, shape: 'spray',  finish: 'metal' },
    wheel:    { n: '03', name: 'Iron + Wheel Cleaner',  label: ['Iron + Wheel', 'Cleaner'], size: '500 ml', price: 26, shape: 'spray', finish: 'black' },
    interior: { n: '04', name: 'Interior Detailer',     label: ['Interior', 'Detailer'],  size: '500 ml',  price: 22, shape: 'spray',  finish: 'grey' },
    polish:   { n: '05', name: 'Finishing Polish',      label: ['Finishing', 'Polish'],   size: '250 ml',  price: 32, shape: 'bottle', finish: 'black' },
    towel:    { n: '06', name: 'Drying Towel',          label: ['Drying', 'Towel'],       size: '2 pack',  price: 28, shape: 'towel',  finish: 'black' },
    tire:     { n: '07', name: 'Tire Gel',              label: ['Tire', 'Gel'],           size: '250 ml',  price: 20, shape: 'tin',    finish: 'black' }
  };

  /* ---------- 2. Product renders ---------- */
  var FILL = { black: 'url(#gBody)', grey: 'url(#gGrey)', metal: 'url(#gMetal)' };

  function label(p, x, y, dark, compact) {
    var ink = dark ? '#08090B' : '#F4F4F1';
    var soft = dark ? '#2A2D33' : '#BFC3C8';
    var out = '';
    out += '<text class="t-brand" x="' + x + '" y="' + y + '" fill="' + soft + '">NIGHTSHIFT</text>';
    out += '<text class="t-num" x="' + (x - 2) + '" y="' + (y + (compact ? 54 : 68)) + '" fill="' + ink + '">' + p.n + '</text>';
    var ny = y + (compact ? 76 : 94);
    p.label.forEach(function (ln, i) {
      out += '<text class="t-name" x="' + x + '" y="' + (ny + i * 17) + '" fill="' + ink + '">' + ln.toUpperCase() + '</text>';
    });
    var by = ny + p.label.length * 17 + (compact ? 2 : 12);
    out += '<rect x="' + x + '" y="' + by + '" width="26" height="4" fill="' + (dark ? '#08090B' : '#C7FF35') + '"/>';
    out += '<text class="t-size" x="' + x + '" y="' + (by + 22) + '" fill="' + soft + '">' + p.size.toUpperCase() + ' / SUPPLY</text>';
    return out;
  }

  function shapeSpray(p) {
    var body = 'M130 226 Q130 200 158 192 L242 192 Q270 200 270 226 L270 452 Q270 468 254 468 L146 468 Q130 468 130 452 Z';
    var dark = p.finish === 'metal';
    return '' +
      // sprayer head
      '<path d="M178 150 L178 126 L158 126 L158 103 Q158 95 166 95 L256 95 Q278 95 278 115 L278 121 Q262 127 242 127 L234 150 Z" fill="url(#gCap)"/>' +
      '<rect x="148" y="102" width="12" height="14" rx="1.5" fill="#050607"/>' +
      '<path d="M184 127 L202 127 Q199 152 187 182 L177 178 Q186 152 184 127 Z" fill="' + (p.finish === 'black' ? '#C7FF35' : '#0b0c0e') + '"/>' +
      '<rect x="170" y="148" width="60" height="26" rx="3" fill="url(#gCap)"/>' +
      '<g fill="#000" opacity=".35"><rect x="178" y="148" width="2" height="26"/><rect x="188" y="148" width="2" height="26"/><rect x="198" y="148" width="2" height="26"/><rect x="208" y="148" width="2" height="26"/><rect x="218" y="148" width="2" height="26"/></g>' +
      '<rect x="178" y="172" width="44" height="22" fill="' + FILL[p.finish] + '"/>' +
      // body
      '<path d="' + body + '" fill="' + FILL[p.finish] + '"/>' +
      '<path d="' + body + '" fill="url(#gFade)"/>' +
      '<rect x="130" y="238" width="140" height="1" fill="#000" opacity=".3"/>' +
      label(p, 148, 266, dark);
  }

  function shapeBottle(p) {
    var body = 'M146 250 Q146 222 172 210 L228 210 Q254 222 254 250 L254 452 Q254 468 238 468 L162 468 Q146 468 146 452 Z';
    return '' +
      '<rect x="172" y="152" width="56" height="50" rx="4" fill="url(#gMetal)"/>' +
      '<rect x="172" y="160" width="56" height="1.5" fill="#000" opacity=".25"/>' +
      '<rect x="180" y="200" width="40" height="12" fill="url(#gCap)"/>' +
      '<path d="' + body + '" fill="' + FILL[p.finish] + '"/>' +
      '<path d="' + body + '" fill="url(#gFade)"/>' +
      label(p, 160, 282, false, true);
  }

  function shapeJug(p) {
    var body = 'M108 236 Q108 204 146 194 L254 194 Q292 204 292 236 L292 450 Q292 468 274 468 L126 468 Q108 468 108 450 Z';
    return '' +
      '<rect x="140" y="150" width="62" height="40" rx="4" fill="url(#gMetal)"/>' +
      '<g fill="#000" opacity=".22"><rect x="150" y="150" width="2" height="40"/><rect x="162" y="150" width="2" height="40"/><rect x="174" y="150" width="2" height="40"/><rect x="186" y="150" width="2" height="40"/></g>' +
      '<rect x="148" y="188" width="46" height="10" fill="url(#gCap)"/>' +
      '<path d="' + body + '" fill="' + FILL[p.finish] + '"/>' +
      '<path d="' + body + '" fill="url(#gFade)"/>' +
      // handle cut-out
      '<rect x="240" y="222" width="30" height="86" rx="14" fill="#0e0f12" stroke="#000" stroke-opacity=".6" stroke-width="2"/>' +
      '<rect x="243" y="226" width="3" height="78" rx="1.5" fill="#fff" opacity=".07"/>' +
      label(p, 128, 270, false);
  }

  function shapeTin(p) {
    return '' +
      '<rect x="104" y="318" width="192" height="38" rx="6" fill="url(#gMetal)"/>' +
      '<rect x="104" y="348" width="192" height="2" fill="#000" opacity=".3"/>' +
      '<rect x="110" y="354" width="180" height="114" rx="9" fill="url(#gBody)"/>' +
      '<rect x="110" y="354" width="180" height="114" rx="9" fill="url(#gFade)"/>' +
      '<text class="t-brand" x="128" y="380" fill="#BFC3C8">NIGHTSHIFT</text>' +
      '<text class="t-num" x="126" y="438" fill="#F4F4F1" style="font-size:52px">' + p.n + '</text>' +
      '<text class="t-name" x="192" y="414" fill="#F4F4F1">' + p.label[0].toUpperCase() + '</text>' +
      '<text class="t-name" x="192" y="432" fill="#F4F4F1">' + p.label[1].toUpperCase() + '</text>' +
      '<rect x="128" y="450" width="26" height="4" fill="#C7FF35"/>' +
      '<text class="t-size" x="192" y="455" fill="#BFC3C8">' + p.size.toUpperCase() + '</text>';
  }

  function shapeTowel(p) {
    function fold(y, tone) {
      return '<rect x="84" y="' + y + '" width="232" height="50" rx="20" fill="url(#pFibre)"/>' +
             '<rect x="84" y="' + y + '" width="232" height="50" rx="20" fill="' + tone + '"/>' +
             '<rect x="84" y="' + y + '" width="232" height="50" rx="20" fill="url(#gFade)"/>' +
             '<path d="M100 ' + (y + 25) + ' H300" stroke="#000" stroke-opacity=".35" stroke-width="1.5"/>';
    }
    return '' +
      fold(418, 'rgba(8,9,11,.35)') +
      fold(370, 'rgba(8,9,11,.18)') +
      fold(322, 'rgba(191,195,200,.10)') +
      '<rect x="84" y="322" width="232" height="50" rx="20" fill="none" stroke="#C7FF35" stroke-width="1.5" stroke-dasharray="5 4" opacity=".85"/>' +
      // woven tag
      '<rect x="232" y="352" width="58" height="62" fill="#08090B"/>' +
      '<text class="t-brand" x="239" y="368" fill="#BFC3C8" style="font-size:5px;letter-spacing:.8px">NIGHTSHIFT</text>' +
      '<text class="t-num" x="238" y="402" fill="#F4F4F1" style="font-size:34px">' + p.n + '</text>' +
      '<rect x="270" y="394" width="12" height="3" fill="#C7FF35"/>';
  }

  var SHAPES = { spray: shapeSpray, bottle: shapeBottle, jug: shapeJug, tin: shapeTin, towel: shapeTowel };
  // Each frame keeps the floor line at 83% of its height so the backdrop horizon lines up.
  var FRAMES = { spray: '40 80 320 470', bottle: '50 138 300 400', jug: '40 138 320 400', tin: '30 220 340 301', towel: '64 282 272 226' };
  var uid = 0;

  function render(key) {
    var p = CATALOG[key];
    if (!p) return '';
    var id = 'art' + (++uid);
    return '<svg viewBox="' + FRAMES[p.shape] + '" preserveAspectRatio="xMidYMax meet" role="img" aria-label="' + p.name + ', sample product render">' +
      '<ellipse cx="200" cy="472" rx="122" ry="9" fill="#000" opacity=".75" filter="url(#fSoft)"/>' +
      '<g transform="translate(0 940) scale(1 -1)" opacity=".2" mask="url(#mRef)"><use href="#' + id + '"/></g>' +
      '<g id="' + id + '">' + SHAPES[p.shape](p) + '</g>' +
      '</svg>';
  }

  $$('[data-art]').forEach(function (el) { el.innerHTML = render(el.getAttribute('data-art')); });

  /* ---------- 3. Cart ---------- */
  var cart = {};
  var cartEl = $('#cart');
  var scrim = $('.scrim');
  var bodyEl = $('[data-cart-body]');
  var totalEl = $('[data-cart-total]');
  var noteEl = $('[data-cart-note]');
  var checkoutBtn = $('[data-checkout]');
  var countEls = [$('[data-cart-count]'), $('[data-cart-count-2]')];
  var lastFocus = null;
  var NOTE = 'Shipping and taxes calculated at checkout.';

  function count() { return Object.keys(cart).reduce(function (a, k) { return a + cart[k]; }, 0); }
  function total() { return Object.keys(cart).reduce(function (a, k) { return a + cart[k] * CATALOG[k].price; }, 0); }

  function draw() {
    var keys = Object.keys(cart);
    var c = count();
    countEls.forEach(function (el) { if (el) el.textContent = c; });
    countEls[0].classList.toggle('has-items', c > 0);
    totalEl.textContent = '$' + total();
    checkoutBtn.disabled = c === 0;
    noteEl.textContent = NOTE;
    noteEl.classList.remove('is-info');
    if (!keys.length) {
      bodyEl.innerHTML = '<div class="cart__empty"><h3>Your cart<br>is empty.</h3><p>Add a product to get started.</p>' +
        '<a class="link" href="#collection" data-cart-close><span>Shop the collection</span><i aria-hidden="true"></i></a></div>';
      return;
    }
    bodyEl.innerHTML = keys.map(function (k) {
      var p = CATALOG[k];
      return '<div class="row">' +
        '<div class="row__art"><div class="art">' + render(k) + '</div></div>' +
        '<div><h3>' + p.name + '</h3><span class="mono">' + p.n + ' / ' + p.size + '</span>' +
        '<div class="qty"><button type="button" data-dec="' + k + '" aria-label="Remove one ' + p.name + '">&minus;</button>' +
        '<span aria-label="Quantity">' + cart[k] + '</span>' +
        '<button type="button" data-inc="' + k + '" aria-label="Add one ' + p.name + '">+</button></div></div>' +
        '<b class="row__price">$' + (p.price * cart[k]) + '</b></div>';
    }).join('');
  }

  function openCart() {
    lastFocus = document.activeElement;
    cartEl.hidden = false; scrim.hidden = false;
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      cartEl.classList.add('is-open'); scrim.classList.add('is-open');
    }); });
    document.documentElement.style.overflow = 'hidden';
    $('.cart__x').focus({ preventScroll: true });
  }
  function closeCart() {
    cartEl.classList.remove('is-open'); scrim.classList.remove('is-open');
    document.documentElement.style.overflow = '';
    setTimeout(function () { cartEl.hidden = true; scrim.hidden = true; }, reduce ? 0 : 600);
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-add],[data-inc],[data-dec],[data-cart-open],[data-cart-close],[data-checkout],[data-soon]');
    if (!t) return;
    if (t.hasAttribute('data-add')) {
      var k = t.getAttribute('data-add');
      cart[k] = (cart[k] || 0) + 1; draw();
      var lbl = t.querySelector('span'); var old = lbl.textContent;
      t.classList.add('is-added'); lbl.textContent = 'Added';
      countEls[0].classList.add('bump');
      setTimeout(function () { countEls[0].classList.remove('bump'); }, 320);
      setTimeout(function () { t.classList.remove('is-added'); lbl.textContent = old; }, 1300);
      setTimeout(openCart, reduce ? 0 : 380);
    } else if (t.hasAttribute('data-inc')) {
      cart[t.getAttribute('data-inc')]++; draw();
    } else if (t.hasAttribute('data-dec')) {
      var d = t.getAttribute('data-dec');
      if (--cart[d] <= 0) delete cart[d]; draw();
    } else if (t.hasAttribute('data-cart-open')) {
      openCart();
    } else if (t.hasAttribute('data-cart-close')) {
      closeCart();
    } else if (t.hasAttribute('data-checkout')) {
      // PRODUCTION: send the cart to the store platform's checkout here.
      noteEl.textContent = 'Preview build. Checkout connects once the store platform is set up. Nothing was charged.';
      noteEl.classList.add('is-info');
    } else if (t.hasAttribute('data-soon')) {
      e.preventDefault(); // pages and social profiles not supplied yet
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (cartEl.classList.contains('is-open')) closeCart();
      if (menu && !menu.hidden) toggleMenu(false);
    }
    if (e.key === 'Tab' && cartEl.classList.contains('is-open')) {
      var f = $$('button:not([disabled]), a[href]', cartEl);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
  draw();

  /* ---------- 4a. Mobile menu ---------- */
  var menu = $('#mobile-menu');
  var menuBtn = $('[data-menu-toggle]');
  function toggleMenu(open) {
    menu.hidden = !open;
    menuBtn.setAttribute('aria-expanded', String(open));
    document.documentElement.style.overflow = open ? 'hidden' : '';
    nav.classList.toggle('is-solid', open || window.scrollY > 40);
  }
  menuBtn.addEventListener('click', function () { toggleMenu(menu.hidden); });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { toggleMenu(false); }); });

  /* ---------- 4b. Nav state ---------- */
  var nav = $('#nav');
  var lastY = 0;
  function onNav() {
    var y = window.scrollY;
    nav.classList.toggle('is-solid', y > 40 || !menu.hidden);
    nav.classList.toggle('is-hidden', y > 700 && y > lastY && menu.hidden);
    lastY = y;
  }

  /* ---------- 4c. Stage gallery ---------- */
  var stages = $$('.stage');
  var desktopStages = window.matchMedia('(min-width: 901px)');
  function activate(s) {
    if (!desktopStages.matches) return;
    stages.forEach(function (x) { x.classList.toggle('is-active', x === s); });
  }
  stages.forEach(function (s) {
    s.addEventListener('mouseenter', function () { activate(s); });
    s.addEventListener('focus', function () { activate(s); });
    s.addEventListener('click', function () { activate(s); });
  });

  /* ---------- 4d. Reveals ---------- */
  var heads = $$('.hero__title, .statement__title, .standard .h-xxl, .closing__title');
  heads.forEach(function (h) { $$('.line', h).forEach(function (l, i) { l.style.setProperty('--i', i); }); });
  $$('.collection__grid [data-reveal], .sellers__grid [data-reveal], .rules [data-reveal]').forEach(function (el, i) {
    el.style.setProperty('--d', ((i % 4) * 0.09) + 's');
  });
  var targets = $$('[data-reveal], [data-reveal-img]').concat(heads);
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    targets.forEach(function (t) { io.observe(t); });
    // hero shows straight away
    requestAnimationFrame(function () { $('.hero__title').classList.add('is-in'); });
  } else {
    targets.forEach(function (t) { t.classList.add('is-in'); });
  }

  /* ---------- 4e. Parallax (transform only, desktop pointers) ---------- */
  var layers = $$('[data-parallax]').map(function (el) { return { el: el, k: parseFloat(el.getAttribute('data-parallax')) }; });
  var fine = window.matchMedia('(hover: hover) and (min-width: 761px)');
  var ticking = false;
  function frame() {
    ticking = false;
    onNav();
    if (reduce || !fine.matches) return;
    var vh = window.innerHeight;
    layers.forEach(function (l) {
      var r = l.el.parentElement.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      var mid = r.top + r.height / 2 - vh / 2;
      l.el.style.transform = 'translate3d(0,' + (-mid * l.k).toFixed(1) + 'px,0)';
    });
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  window.addEventListener('resize', frame);
  frame();

  /* ---------- 4f. Newsletter ---------- */
  var news = $('[data-news]');
  if (news) {
    var msg = $('[data-news-msg]', news);
    news.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = news.email.value.trim();
      var ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
      msg.classList.toggle('is-error', !ok);
      if (!ok) { msg.textContent = 'Enter a valid email address.'; news.email.focus(); return; }
      // PRODUCTION: post the address to the email platform here.
      msg.textContent = 'Preview build. Sign-ups connect at launch.';
      news.reset();
    });
  }

  /* ---------- 4g. Preview notice ---------- */
  var pv = $('[data-preview]');
  if (pv) $('[data-preview-close]', pv).addEventListener('click', function () { pv.hidden = true; });
})();
