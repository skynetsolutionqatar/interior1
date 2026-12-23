// Colour theme picker. The choice is remembered in the browser; ?theme=ocean in the address also works.
(function () {
  var themes = [
    ['warm-earth', 'Warm Earth', '#B5583A', '#9CAF88'], ['luxury', 'Luxury', '#6E1E33', '#E6CFA3'],
    ['corporate', 'Modern Corporate', '#1B2A4E', '#F28C38'], ['nature', 'Nature', '#2F5D3A', '#E5A0A8'],
    ['minimal', 'Minimal', '#111111', '#F3EEE4'], ['ocean', 'Ocean', '#0F6E72', '#FF8A75'],
    ['creative', 'Creative', '#5B2D8E', '#F5CB3D'], ['soft-luxury', 'Soft Luxury', '#6F4E3E', '#DDAAA6'],
    ['fresh', 'Fresh', '#8FD9BC', '#2E3438'], ['elegant', 'Elegant', '#6B6B2F', '#F2E8C9'],
    ['original', 'Original Bronze', '#705836', '#E1C298']
  ];
  var root = document.documentElement;
  var box = document.createElement('div');
  box.id = 'theme-picker';
  box.innerHTML =
    '<div id="theme-list" role="group" aria-label="Colour themes" hidden>' +
      themes.map(function (t) {
        return '<button type="button" data-set="' + t[0] + '"><i style="background:linear-gradient(135deg,' + t[2] + ' 50%,' + t[3] + ' 50%)"></i>' + t[1] + '</button>';
      }).join('') +
    '</div>' +
    '<button type="button" id="theme-open" aria-label="Choose colour theme" aria-expanded="false" aria-controls="theme-list">' +
      '<span class="material-symbols-outlined" aria-hidden="true">palette</span></button>';
  document.body.appendChild(box);

  var list = box.querySelector('#theme-list'), open = box.querySelector('#theme-open');
  function mark() {
    list.querySelectorAll('button').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.set === (root.dataset.theme || 'luxury')));
    });
  }
  function show(on) { list.hidden = !on; open.setAttribute('aria-expanded', String(on)); }
  open.addEventListener('click', function () { show(list.hidden); });
  list.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    root.dataset.theme = b.dataset.set;
    try { localStorage.setItem('theme', b.dataset.set); } catch (err) {}
    mark();
  });
  document.addEventListener('click', function (e) { if (!box.contains(e.target)) show(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !list.hidden) { show(false); open.focus(); }
  });
  mark();
})();
