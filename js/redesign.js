// Card sliders with a "1 / n" pager. A slider with data-autoplay="ms" also
// advances by itself and gets dots and a pause button.
document.querySelectorAll('[data-slider]').forEach(function (s) {
  var track = s.querySelector('.rd-track'), now = s.querySelector('.rd-pager b');
  var total = s.querySelector('.rd-pager span span'), buttons = s.querySelectorAll('[data-step]');
  var delay = Number(s.dataset.autoplay), dots = s.querySelector('.rd-dots'), play = s.querySelector('.rd-play');
  var current = 0;
  function step() { return track.children[0].offsetWidth + parseFloat(getComputedStyle(track).columnGap); }
  function pages() { return Math.max(1, Math.ceil((track.scrollWidth - track.clientWidth - 2) / step()) + 1); }
  function go(i) {
    var n = pages();
    track.scrollTo({ left: step() * ((i + n) % n), behavior: 'smooth' });
  }
  function update() {
    var n = pages();
    current = Math.min(n - 1, Math.round(track.scrollLeft / step()));
    if (track.scrollLeft >= track.scrollWidth - track.clientWidth - 2) current = n - 1;
    now.textContent = current + 1; total.textContent = n;
    // sliders that play by themselves loop round, so their arrows never stop
    buttons[0].disabled = !delay && current <= 0;
    buttons[1].disabled = !delay && current >= n - 1;
    if (!dots) return;
    if (dots.children.length !== n) {
      dots.textContent = '';
      for (var i = 0; i < n; i++) {
        var d = document.createElement('button');
        d.type = 'button';
        d.setAttribute('aria-label', 'Show slide ' + (i + 1));
        d.addEventListener('click', go.bind(null, i));
        dots.appendChild(d);
      }
    }
    Array.prototype.forEach.call(dots.children, function (d, i) { d.setAttribute('aria-current', String(i === current)); });
    Array.prototype.forEach.call(track.children, function (c, i) { c.classList.toggle('is-current', i === current); });
  }
  buttons.forEach(function (b) {
    b.addEventListener('click', function () { go(current + Number(b.dataset.step)); });
  });
  track.addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();

  if (!delay) return;
  // Waits while the pointer or keyboard is on the slider, or it is off screen.
  var on = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hover = false, focus = false, visible = false, timer = 0;
  function schedule() {
    clearInterval(timer);
    if (on && !hover && !focus && visible) timer = setInterval(function () { go(current + 1); }, delay);
  }
  function label() {
    play.firstElementChild.textContent = on ? 'pause' : 'play_arrow';
    play.setAttribute('aria-label', on ? 'Pause slideshow' : 'Play slideshow');
  }
  play.addEventListener('click', function () { on = !on; label(); schedule(); });
  s.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { hover = true; schedule(); } });
  s.addEventListener('pointerleave', function () { hover = false; schedule(); });
  // only keyboard focus pauses; a mouse click should not stop the slideshow for good
  s.addEventListener('focusin', function (e) { focus = e.target !== play && e.target.matches(':focus-visible'); schedule(); });
  s.addEventListener('focusout', function () { focus = false; schedule(); });
  new IntersectionObserver(function (es) { visible = es[0].isIntersecting; schedule(); }, { threshold: 0.4 }).observe(s);
  label();
});

// Mouse follower: a dot on the pointer and a soft cloud that trails behind it and
// grows over anything clickable. Mouse only, and off for reduced motion.
(function () {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var clickable = 'a[href], button:not(:disabled), summary, select, label, [data-film], [role="button"], [role="tab"]';
  function make(cls) {
    var el = document.createElement('div');
    el.className = cls;
    el.setAttribute('aria-hidden', 'true');
    el.appendChild(document.createElement('i'));
    document.body.appendChild(el);
    return el;
  }
  var ring = make('rd-cursor-ring'), dot = make('rd-cursor-dot');
  var x = 0, y = 0, rx = 0, ry = 0, last = 0, raf = 0, shown = false;
  function place(el, px, py) { el.style.transform = 'translate3d(' + px + 'px,' + py + 'px,0)'; }
  function state(name, on) { ring.classList.toggle(name, on); dot.classList.toggle(name, on); }
  function frame(now) {
    // same trailing speed on 60Hz and 120Hz screens
    var k = 1 - Math.exp(-(now - last) / 80);
    last = now;
    rx += (x - rx) * k; ry += (y - ry) * k;
    place(ring, rx, ry);
    raf = Math.abs(x - rx) + Math.abs(y - ry) > 0.1 ? requestAnimationFrame(frame) : 0;
  }
  document.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return;
    x = e.clientX; y = e.clientY;
    if (!shown) { shown = true; rx = x; ry = y; place(ring, x, y); state('on', true); }
    place(dot, x, y);
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
  }, { passive: true });
  document.addEventListener('pointerover', function (e) { state('over', !!e.target.closest(clickable)); });
  document.addEventListener('pointerdown', function () { state('down', true); });
  document.addEventListener('pointerup', function () { state('down', false); });
  document.documentElement.addEventListener('pointerleave', function () { shown = false; state('on', false); });
})();

// Advanced buttons: rebuild each one as a rolling label plus an arrow tile.
// The element itself is kept, so its link and click handlers still work.
document.querySelectorAll('.rd-btn, .rd-ask, #consultation-form button[type="submit"], .rd-link').forEach(function (b) {
  var copy = b.cloneNode(true);
  copy.querySelectorAll('.material-symbols-outlined').forEach(function (n) { n.remove(); });
  var text = copy.textContent.trim();
  var small = b.classList.contains('rd-link');
  var label = document.createElement('span'), inner = document.createElement('span'), icon = document.createElement('span');
  label.className = 'bx-label';
  inner.textContent = text;
  label.appendChild(inner);
  icon.className = small ? 'bx-sm-icon' : 'bx-icon';
  icon.setAttribute('aria-hidden', 'true');
  icon.innerHTML = '<i>arrow_outward</i><i>arrow_outward</i>';
  b.textContent = '';
  b.append(label, icon);
  b.classList.add(small ? 'bx-sm' : 'bx');
});

// Scroll story: the statement lights up word by word, then "Design, Build,
// Deliver" swap in place while the screen stays pinned.
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var statement = document.querySelector('.rd-statement p'), journey = document.querySelector('.rd-journey');
  if (!statement || !journey) return;
  var text = statement.textContent.trim();
  statement.setAttribute('aria-label', text);
  statement.textContent = '';
  var words = text.split(/\s+/).map(function (w) {
    var span = document.createElement('span');
    span.textContent = w;
    span.setAttribute('aria-hidden', 'true');
    statement.append(span, ' ');
    return span;
  });
  var steps = journey.querySelectorAll('.rd-step'), bar = journey.querySelector('.rd-progress i');
  journey.classList.add('is-live');
  function clamp(v) { return Math.min(1, Math.max(0, v)); }
  var queued = false;
  function draw() {
    queued = false;
    var box = statement.getBoundingClientRect();
    var read = clamp((innerHeight * 0.85 - box.top) / (box.height + innerHeight * 0.35));
    words.forEach(function (w, i) { w.style.opacity = 0.16 + 0.84 * clamp(read * words.length - i); });
    var j = journey.getBoundingClientRect();
    var p = clamp(-j.top / (j.height - innerHeight));
    bar.style.transform = 'scaleX(' + p + ')';
    steps.forEach(function (s, i) {
      var d = p * (steps.length - 1) - i;               // 0 when this step is centred
      var o = clamp((0.62 - Math.abs(d)) / 0.34);
      s.style.opacity = o;
      s.style.filter = o < 1 ? 'blur(' + (1 - o) * 16 + 'px)' : '';
      s.style.transform = 'translateY(' + -d * 90 + 'px) scale(' + (1 - Math.min(Math.abs(d), 1) * 0.08) + ')';
      s.style.visibility = o ? 'visible' : 'hidden';
    });
  }
  function queue() { if (!queued) { queued = true; requestAnimationFrame(draw); } }
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  draw();
})();
