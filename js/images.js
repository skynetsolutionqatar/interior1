// Each image is read from images/<name>.jpg first. If that file is missing,
// the original online link is used instead.
(function () {
  var base = 'https://lh3.googleusercontent.com/aida/';
  window.SITE_IMAGES = {};
  document.addEventListener('error', function (e) {
    var img = e.target;
    if (img.tagName !== 'IMG') return;
    var remote = window.SITE_IMAGES[img.getAttribute('src')];
    if (remote) img.src = remote;
  }, true);
  window.SITE_IMAGES_BASE = base;
})();
