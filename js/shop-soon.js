/* Available soon: pieces shown on the shop before they have a price or a page.
   No prices here, on purpose. When a piece is ready to sell, give it a block in
   shop-data.js and delete its line here.

   f: file name in /assets/shop/soon/, and its link: /shop/#skeleton-print
   b: brand. n: the piece. t: the shelf it sits on (see SHELVES).
   v: its pictures in order, each saved as <f>-<view>.webp. The card uses <f>-s.webp.
   d: facts read off the label or the piece. Leave it out if there are none. */
window.SNAFU_SOON = [
  { t: 'shirts', f: 'skeleton-print', b: 'Saint Laurent', n: 'Skeleton Print Shirt', v: ['front', 'back'], d: 'Made in Italy.' },
  { t: 'shirts', f: 'chambray-and-plaid', b: 'Greg Lauren', n: 'Chambray and Plaid Studio Shirt', v: ['front'], d: 'Size 3. 100% cotton. Made in Los Angeles.' },
  { t: 'shirts', f: 'medallion', b: 'Saint Laurent', n: 'Medallion Camp Collar Shirt', v: ['front', 'back'] },
  { t: 'shirts', f: 'navy-band-collar', b: 'Greg Lauren', n: 'Navy Band Collar Shirt', v: ['front'] },
  { t: 'shirts', f: 'charcoal', b: 'Greg Lauren', n: 'Charcoal Shirt', v: ['front'], d: 'Size 3.' },

  { t: 'plaids', f: 'dip-bleached', b: 'Saint Laurent', n: 'Dip Bleached Plaid Shirt', v: ['front', 'back'] },
  { t: 'plaids', f: 'bleach-splatter', b: 'Saint Laurent', n: 'Bleach Splatter Shirt', v: ['front', 'back'], d: 'Size L. Made in Japan.' },
  { t: 'plaids', f: 'gl-bleached-plaid', b: 'Greg Lauren', n: 'Bleached Plaid Shirt', v: ['front'], d: 'Size 4.' },
  { t: 'plaids', f: 'amiri-plaid', b: 'Amiri', n: 'Blue and Yellow Plaid Flannel', v: ['front', 'back'], d: 'Size L.' },
  { t: 'plaids', f: 'olive-western', b: 'Saint Laurent', n: 'Olive Western Flannel', v: ['front', 'back'], d: 'Size L. Made in Japan.' },
  { t: 'plaids', f: 'plum-windowpane', b: 'Saint Laurent', n: 'Plum Windowpane Shirt', v: ['front', 'back'], d: 'Size L. Made in Italy.' },
  { t: 'plaids', f: 'burgundy-flannel', b: 'Saint Laurent', n: 'Burgundy Snap Flannel', v: ['front', 'back'] },
  { t: 'plaids', f: 'navy-and-red-plaid', b: 'Greg Lauren', n: 'Navy and Red Plaid Shirt', v: ['front'] },
  { t: 'plaids', f: 'blue-plaid', b: 'Saint Laurent', n: 'Blue Plaid Flannel', v: ['front', 'back'] },
  { t: 'plaids', f: 'red-ombre-western', b: 'Saint Laurent', n: 'Red Ombre Western Shirt', v: ['front', 'back'], d: 'Size L. Made in Japan.' },

  { t: 'denim', f: 'rrl-denim-western', b: 'RRL', n: 'Embroidered Denim Western', v: ['front'] },
  { t: 'denim', f: 'patched-black-denim', b: 'Saint Laurent', n: 'Patched Black Denim Shirt', v: ['front'], d: 'Size L. Made in Italy.' },
  { t: 'denim', f: 'turquoise-crops', b: 'Signature by Levi Strauss', n: 'Turquoise Cropped Jeans', v: ['front', 'back'] },

  { t: 'tees', f: 'keep-on-streakin', b: 'Russell Athletic', n: 'Keep on Streakin\u2019 Tee', v: ['front', 'back', 'print', 'label'], d: 'Tagged XL (46-48).' },
  { t: 'tees', f: 'war-is-over', b: 'Graphic tee', n: 'War Is Over! Tee', v: ['front', 'back', 'print'], d: 'Faded, with small holes. Look through the pictures.' },
  { t: 'tees', f: 'go-gos', b: 'Band tee', n: 'Go-Go\u2019s Beautify America Tee', v: ['front', 'back'], d: 'Tour print on the back. Small holes.' }
];

(function () {
  var SHELVES = [['shirts', 'Shirts'], ['plaids', 'Plaids'], ['denim', 'Denim'], ['tees', 'Tees']];
  var DIR = '/assets/shop/soon/', list = window.SNAFU_SOON, order = [], at = -1, tapped = false, leaving = false;
  function $(id) { return document.getElementById(id); }
  var grid = $('soonGrid'), box = $('look'), pics = $('lookPics'), views = $('lookViews');
  if (!grid || !list.length) return;

  SHELVES.forEach(function (s) {
    var mine = list.filter(function (p) { return p.t === s[0]; });
    if (!mine.length) return;
    var h = document.createElement('h3'), n = document.createElement('span');
    h.className = 'shelf'; h.textContent = s[1] + ' '; n.textContent = mine.length; h.appendChild(n); grid.appendChild(h);
    mine.forEach(function (p) {
      order.push(p);
      var a = document.createElement('a');
      a.className = 'card card--soon'; a.href = '#' + p.f;
      a.innerHTML = '<div class="thumb is-cut"><img loading="lazy" decoding="async"></div><div class="info"><div class="brand"></div><div class="name"></div></div>';
      var img = a.querySelector('img'); img.alt = ''; img.src = DIR + p.f + '-s.webp';
      a.querySelector('.brand').textContent = p.b; a.querySelector('.name').textContent = p.n;
      grid.appendChild(a);
    });
  });
  $('soon').hidden = false;
  if (!box || !box.showModal) return;

  function find() {
    var f = decodeURIComponent(location.hash.slice(1));
    for (var i = 0; i < order.length; i++) if (order[i].f === f) return i;
    return -1;
  }
  function mark() {
    var k = Math.round(pics.scrollLeft / (pics.clientWidth || 1));
    [].forEach.call(views.children, function (b, i) { b.setAttribute('aria-pressed', i === k ? 'true' : 'false'); });
  }
  function show(i) {
    var p = order[at = i];
    $('lookBrand').textContent = p.b; $('lookName').textContent = p.n;
    $('lookFacts').textContent = p.d || ''; $('lookFacts').hidden = !p.d;
    pics.innerHTML = ''; views.innerHTML = ''; views.hidden = p.v.length < 2;
    p.v.forEach(function (v, k) {
      var img = new Image(); img.decoding = 'async'; if (k) img.loading = 'lazy';
      img.alt = p.b + ' ' + p.n + ', ' + v; img.src = DIR + p.f + '-' + v + '.webp'; pics.appendChild(img);
      var b = document.createElement('button'); b.type = 'button'; b.textContent = v.toUpperCase();
      b.addEventListener('click', function () { pics.scrollTo({ left: k * pics.clientWidth, behavior: 'smooth' }); });
      views.appendChild(b);
    });
    if (!box.open) { box.showModal(); document.documentElement.classList.add('look-open'); }
    pics.scrollLeft = 0; box.scrollTop = 0; mark();
  }
  function sync() { var i = find(); if (i > -1) show(i); else if (box.open) box.close(); }
  function here(hash) { history.replaceState(null, '', location.pathname + location.search + hash); }
  function step(d) { var i = (at + d + order.length) % order.length; here('#' + order[i].f); show(i); }

  pics.addEventListener('scroll', mark, { passive: true });
  grid.addEventListener('click', function (e) { if (e.target.closest('.card--soon')) tapped = true; });
  box.addEventListener('click', function (e) { if (e.target === box) box.close(); });
  $('lookX').addEventListener('click', function () { box.close(); });
  $('lookPrev').addEventListener('click', function () { step(-1); });
  $('lookNext').addEventListener('click', function () { step(1); });
  $('lookMail').addEventListener('click', function (e) {
    e.preventDefault(); leaving = true; box.close();
  });
  /* Closing puts the address back: the phone's Back button and CLOSE do the same thing. */
  box.addEventListener('close', function () {
    document.documentElement.classList.remove('look-open');
    if (leaving) {
      here('#first-look');
      var m = document.querySelector('#first-look input[type=email]');
      if (m) { m.scrollIntoView({ block: 'center' }); m.focus({ preventScroll: true }); }
    } else if (find() > -1) { if (tapped) history.back(); else here('#soon'); }
    tapped = leaving = false;
  });
  window.addEventListener('hashchange', sync);
  sync();
})();
