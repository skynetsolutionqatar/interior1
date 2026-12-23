// Video showcase player. Plays videos/<name>.mp4 when that file exists,
// otherwise an animated walkthrough made from the site's images.
(function () {
  var films = {
    'villa': ['Villa Malabar — Dusk Architectural Walkthrough', ['villa-tour', 'hero-living-room', 'penthouse', 'bedroom']],
    'transformations': ['Complete Home Transformations', ['kerala-home', 'apartment', 'hero-living-room', 'dining-study']],
    'office': ['Office Interior Walkthroughs', ['corporate-office', 'dining-study', 'cafe']],
    'tours': ['Luxury Villa & Apartment Tours', ['penthouse', 'villa-tour', 'apartment', 'japandi']],
    'kitchen': ['Kitchen & Before/After Reels', ['kitchen', 'apartment', 'cafe']]
  };
  var SECONDS = 5;

  var box = document.createElement('div');
  box.id = 'video-modal';
  box.hidden = true;
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.innerHTML =
    '<div class="vm-panel">' +
      '<div class="vm-top"><h3 id="vm-title"></h3><button type="button" id="vm-close" aria-label="Close video">✕</button></div>' +
      '<div class="vm-stage"><video id="vm-video" controls playsinline hidden></video><div id="vm-slides"></div></div>' +
      '<div id="vm-controls"><button type="button" id="vm-prev" aria-label="Previous scene">‹</button>' +
      '<button type="button" id="vm-play">Pause</button><button type="button" id="vm-next" aria-label="Next scene">›</button>' +
      '<div class="vm-bar"><i id="vm-progress"></i></div></div>' +
    '</div>';
  document.body.appendChild(box);

  var $ = function (id) { return document.getElementById(id); };
  var video = $('vm-video'), slides = $('vm-slides'), progress = $('vm-progress');
  var frames = [], index = 0, elapsed = 0, playing = false, last = 0, raf = 0, opener = null;

  function show(i) {
    index = (i + frames.length) % frames.length;
    elapsed = 0;
    frames.forEach(function (f, n) { f.classList.toggle('on', n === index); });
  }
  function tick(now) {
    if (playing) {
      elapsed += (now - last) / 1000;
      if (elapsed >= SECONDS) show(index + 1);
      progress.style.width = ((index + elapsed / SECONDS) / frames.length * 100) + '%';
    }
    last = now;
    raf = requestAnimationFrame(tick);
  }
  function setPlaying(p) {
    playing = p;
    $('vm-play').textContent = p ? 'Pause' : 'Play';
    slides.classList.toggle('paused', !p);
  }
  function slideshow(names) {
    video.hidden = true;
    slides.hidden = false;
    $('vm-controls').hidden = false;
    slides.innerHTML = '';
    frames = names.map(function (name) {
      var img = document.createElement('img');
      img.alt = '';
      img.src = 'images/' + name + '.jpg';
      slides.appendChild(img);
      return img;
    });
    show(0);
    setPlaying(true);
    last = performance.now();
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(tick);
  }
  function open(key, from) {
    var film = films[key];
    opener = from;
    $('vm-title').textContent = film[0];
    box.hidden = false;
    document.body.style.overflow = 'hidden';
    slides.hidden = true;
    $('vm-controls').hidden = true;
    video.hidden = false;
    video.onerror = function () { if (!box.hidden) slideshow(film[1]); };
    video.src = 'videos/' + key + '.mp4';
    video.play().catch(function () {});
    $('vm-close').focus();
  }
  function close() {
    box.hidden = true;
    document.body.style.overflow = '';
    cancelAnimationFrame(raf);
    video.onerror = null;
    video.pause();
    video.removeAttribute('src');
    video.load();
    if (opener) opener.focus();
  }

  document.querySelectorAll('[data-film]').forEach(function (el) {
    el.addEventListener('click', function () { open(el.dataset.film, el); });
    if (el.tagName !== 'BUTTON') el.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(el.dataset.film, el); }
    });
  });
  $('vm-close').addEventListener('click', close);
  box.addEventListener('click', function (e) { if (e.target === box) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !box.hidden) close(); });
  $('vm-play').addEventListener('click', function () { setPlaying(!playing); });
  $('vm-prev').addEventListener('click', function () { show(index - 1); });
  $('vm-next').addEventListener('click', function () { show(index + 1); });
})();
