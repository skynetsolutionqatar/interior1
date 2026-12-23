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
