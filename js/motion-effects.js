// Scroll and interaction animations, built on Motion (the plain-JavaScript
// version of Framer Motion). If the library fails to load, the page simply
// shows without animation.
(function () {
  if (!window.Motion) return;
  var animate = Motion.animate, inView = Motion.inView, scroll = Motion.scroll, stagger = Motion.stagger;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var wide = matchMedia('(min-width: 768px)').matches;
  var EASE = [0.22, 1, 0.36, 1];
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // Animate in, then remove inline styles so hover effects keep working.
  function enter(el, delay, from) {
    var keys = { opacity: [0, 1] };
    if (!reduce) {
      if (from === 'left') keys.x = [-40, 0];
      else if (from === 'scale') keys.scale = [0.94, 1];
      else keys.y = [44, 0];
    }
    animate(el, keys, { duration: reduce ? 0.3 : 0.9, delay: reduce ? 0 : delay || 0, ease: EASE }).then(function () {
      el.style.opacity = ''; el.style.transform = '';
    });
  }
  function reveal(el, delay, from) {
    el.style.opacity = '0';
    inView(el, function () { enter(el, delay, from); }, { margin: '0px 0px -8% 0px' });
  }

  /* ---------- page chrome ---------- */
  var bar = document.createElement('div');
  bar.id = 'scroll-progress';
  document.body.appendChild(bar);
  scroll(function (p) { bar.style.transform = 'scaleX(' + p + ')'; });

  var header = $('header'), lastY = scrollY;
  var links = $$('header nav a');
  var sections = links.map(function (a) { return $(a.getAttribute('href')); });
  function onScroll() {
    var y = scrollY;
    header.classList.toggle('is-scrolled', y > 40);
    if (Math.abs(y - lastY) > 6) { header.classList.toggle('is-hidden', y > lastY && y > 500); lastY = y; }
    var current = 0, top = -Infinity;
    sections.forEach(function (s, i) {
      var t = s.getBoundingClientRect().top;
      if (t <= innerHeight * 0.4 && t > top) { top = t; current = i; }
    });
    links.forEach(function (a, i) { a.classList.toggle('is-active', i === current); });
  }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- hero ---------- */
  var hero = $('#home');
  var h1 = $('h1', hero);
  var words = h1.textContent.trim().split(/\s+/);
  h1.setAttribute('aria-label', words.join(' '));
  h1.innerHTML = words.map(function (w) { return '<span class="word-mask" aria-hidden="true"><span>' + w + '</span></span>'; }).join(' ');
  var heroImg = $(':scope > video', hero);
  var heroItems = $$('.lg\\:col-span-8 > *:not(h1), .lg\\:col-span-4', hero);
  if (!reduce) {
    animate(heroImg, { opacity: [0, 1], transform: ['scale(1.18)', 'scale(1)'] }, { duration: 2.2, ease: EASE });
    animate($$('.word-mask > span', h1), { y: ['110%', '0%'] }, { duration: 1.1, delay: stagger(0.11, { startDelay: 0.25 }), ease: EASE });
  }
  heroItems.forEach(function (el, i) { el.style.opacity = '0'; enter(el, 0.15 + i * 0.22); });
  if (!reduce) {
    var heroContent = $(':scope > .relative', hero);
    scroll(function (p) {
      heroImg.style.translate = '0 ' + p * 22 + '%';
      heroContent.style.translate = '0 ' + p * -60 + 'px';
      heroContent.style.opacity = String(1 - p * 0.9);
    }, { target: hero, offset: ['start start', 'end start'] });
  }

  /* ---------- moving category strip ---------- */
  var items = ['Residential', 'Apartments', 'Modular Kitchens', 'Bedroom Suites', 'Workplaces', 'Hospitality', 'Luxury Villas', 'Turnkey Execution'];
  var strip = document.createElement('div');
  strip.className = 'marquee';
  strip.setAttribute('aria-hidden', 'true');
  var run = items.map(function (t) { return '<span>' + t + '</span>'; }).join('');
  strip.innerHTML = '<div class="marquee-track">' + run + run + '</div>';
  $('#trust').after(strip);

  /* ---------- process timeline ---------- */
  var steps = $$('main > section').filter(function (s) { return /Five-Step/.test(s.textContent); })[0];
  var grid = steps && $('.md\\:grid-cols-5', steps);
  if (grid) {
    var line = document.createElement('div');
    line.className = 'process-line';
    line.innerHTML = '<i></i>';
    grid.before(line);
    scroll(function (p) { line.firstChild.style.transform = 'scaleX(' + p + ')'; }, { target: grid, offset: ['start 0.9', 'end 0.55'] });
  }

  /* ---------- scroll reveals ---------- */
  $$('main section:not(#home) h2, main section:not(#home) [data-design-text-token="label-sm"]:not(h3):not(article *), #about [data-design-text-token="body-lg"], #contact [data-design-text-token="body-md"]')
    .forEach(function (el, i) { reveal(el, (i % 2) * 0.08); });

  // grids: children arrive one after another
  var groups = [
    $('#trust .grid-cols-2'), $('#projects-grid'), $('#projects-grid') && $('#projects-grid').nextElementSibling,
    $('#services .lg\\:grid-cols-4'), $('#services .lg\\:col-span-8'), grid,
    $('#consultation-form')
  ];
  groups.forEach(function (g) {
    if (!g) return;
    Array.prototype.forEach.call(g.children, function (c, i) { reveal(c, (i % 4) * 0.1); });
  });
  $$('#spaces article, #spaces .p-gutter-xl:not(article *), #gallery figure').forEach(function (el, i) { reveal(el, (i % 3) * 0.1, 'scale'); });
  $$('.lg\\:aspect-\\[16\\/9\\], .lg\\:col-span-8.group, .lg\\:col-span-4.justify-between > div').forEach(function (el, i) {
    if (!el.closest('#home')) reveal(el, i * 0.08, i ? 'left' : 'scale');
  });
  $$('#testimonial-quote').forEach(function (el) { reveal(el.closest('.grid'), 0, 'scale'); });
  // the footer sits at the very bottom, so it can't use the early-trigger margin
  $$('footer > div > *').forEach(function (el, i) {
    el.style.opacity = '0';
    inView(el, function () { enter(el, i * 0.1); });
  });

  // workplace band image wipes open
  var band = $('main > section.bg-dark-background .lg\\:col-span-7 > div');
  if (band && !reduce) {
    band.style.clipPath = 'inset(18% 14% 18% 14%)';
    inView(band, function () {
      animate(band, { clipPath: ['inset(18% 14% 18% 14%)', 'inset(0% 0% 0% 0%)'] }, { duration: 1.4, ease: EASE })
        .then(function () { band.style.clipPath = ''; });
    }, { amount: 0.25 });
  }

  // count-up numbers
  $$('#trust .tabular-nums').forEach(function (el) {
    var m = el.textContent.trim().match(/^(\d+)(.*)$/);
    if (!m || reduce) return;
    el.textContent = '0' + m[2];
    inView(el, function () {
      animate(0, Number(m[1]), { duration: 2, ease: EASE, onUpdate: function (v) { el.textContent = Math.round(v) + m[2]; } });
    });
  });

  /* ---------- parallax ---------- */
  if (!reduce) {
    // uses the separate translate/scale properties so hover zoom still works
    $$('#spaces article img, #projects .project-card img, #gallery figure img, main > section.bg-dark-background img').forEach(function (img) {
      scroll(function (p) {
        img.style.scale = '1.14';
        img.style.translate = '0 ' + (p - 0.5) * 9 + '%';
      }, { target: img.parentElement, offset: ['start end', 'end start'] });
    });
    // gallery columns drift at different speeds
    if (wide) $$('#gallery .md\\:col-span-4').forEach(function (col, i) {
      var d = [30, -50, 50][i];
      scroll(function (p) { col.style.translate = '0 ' + (0.5 - p) * d + 'px'; }, { target: $('#gallery'), offset: ['start end', 'end start'] });
    });
  }

  /* ---------- pointer effects ---------- */
  $$('.project-card, #services .lg\\:grid-cols-4 > div, #spaces article, #projects-grid + div > div').forEach(function (c) {
    c.classList.add('lift');
    c.addEventListener('pointermove', function (e) {
      var r = c.getBoundingClientRect();
      c.style.setProperty('--mx', e.clientX - r.left + 'px');
      c.style.setProperty('--my', e.clientY - r.top + 'px');
    });
  });
  if (fine && !reduce) $$('a[data-component-type="button"]').forEach(function (b) {
    b.addEventListener('pointermove', function (e) {
      var r = b.getBoundingClientRect();
      b.style.translate = (e.clientX - r.left - r.width / 2) * 0.18 + 'px ' + (e.clientY - r.top - r.height / 2) * 0.3 + 'px';
    });
    b.addEventListener('pointerleave', function () { b.style.translate = ''; });
  });

  /* ---------- clicks: tabs, filters, testimonials, popups, menu ---------- */
  var spring = { type: 'spring', bounce: 0, duration: 0.5 };
  function pop(el, delay, y) {
    animate(el, reduce ? { opacity: [0, 1] } : { opacity: [0, 1], y: [y == null ? 24 : y, 0] }, Object.assign({ delay: delay || 0 }, spring));
  }
  $$('.room-tab').forEach(function (t) {
    t.addEventListener('click', function () {
      $$(':scope > *', document.getElementById(t.getAttribute('aria-controls'))).forEach(function (c, i) { pop(c, i * 0.08); });
    });
  });
  $$('.project-filter').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('.project-card').filter(function (c) { return !c.hidden; }).forEach(function (c, i) { pop(c, i * 0.06); });
    });
  });
  $$('#testimonial-prev, #testimonial-next').forEach(function (b) {
    b.addEventListener('click', function () { pop($('#testimonial-quote'), 0, 14); });
  });
  function onOpen(el, fn) {
    if (!el) return;
    new MutationObserver(function () { if (!el.hidden) fn(el); }).observe(el, { attributes: true, attributeFilter: ['hidden'] });
  }
  function dialog(el) {
    animate(el, { opacity: [0, 1] }, { duration: 0.25 });
    if (!reduce) animate(el.firstElementChild, { scale: [0.94, 1], y: [24, 0] }, spring);
  }
  onOpen($('#project-modal'), dialog);
  onOpen($('#video-modal'), dialog);
  onOpen($('#mobile-drawer'), function (d) {
    animate($('#mobile-drawer-backdrop'), { opacity: [0, 1] }, { duration: 0.25 });
    if (reduce) return animate(d, { opacity: [0, 1] }, { duration: 0.2 });
    animate($('aside', d), { x: ['100%', '0%'] }, spring);
    animate($$('nav a', d), { opacity: [0, 1], x: [30, 0] }, { delay: stagger(0.045, { startDelay: 0.1 }), duration: 0.4, ease: EASE });
  });
})();
