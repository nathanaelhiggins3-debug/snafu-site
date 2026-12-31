/* Available soon: pieces shown on the shop before they have a price or a page.
   No prices here, on purpose. When a piece is ready to sell, give it a block in
   shop-data.js and delete its line here.

   n: name on the card, brand first. f: file name in /assets/shop/soon/.
   back: true once <f>-back.webp is in the folder (adds the BACK button). */
window.SNAFU_SOON = [
  { f: 'skeleton-print', n: 'Saint Laurent Skeleton Print Shirt' },
  { f: 'dip-bleached', n: 'Saint Laurent Dip Bleached Plaid Shirt' },
  { f: 'rrl-denim-western', n: 'RRL Embroidered Denim Western' },
  { f: 'chambray-and-plaid', n: 'Greg Lauren Chambray and Plaid Studio Shirt' },
  { f: 'bleach-splatter', n: 'Saint Laurent Bleach Splatter Shirt' },
  { f: 'patched-black-denim', n: 'Saint Laurent Patched Black Denim Shirt' },
  { f: 'gl-bleached-plaid', n: 'Greg Lauren Bleached Plaid Shirt' },
  { f: 'medallion', n: 'Saint Laurent Medallion Camp Collar Shirt', back: true },
  { f: 'olive-western', n: 'Saint Laurent Olive Western Flannel' },
  { f: 'amiri-plaid', n: 'Amiri Blue and Yellow Plaid Flannel' },
  { f: 'plum-windowpane', n: 'Saint Laurent Plum Windowpane Shirt' },
  { f: 'navy-band-collar', n: 'Greg Lauren Navy Band Collar Shirt' },
  { f: 'burgundy-flannel', n: 'Saint Laurent Burgundy Snap Flannel' },
  { f: 'navy-and-red-plaid', n: 'Greg Lauren Navy and Red Plaid Shirt' },
  { f: 'blue-plaid', n: 'Saint Laurent Blue Plaid Flannel' },
  { f: 'charcoal', n: 'Greg Lauren Charcoal Shirt' },
  { f: 'red-ombre-western', n: 'Saint Laurent Red Ombre Western Shirt' }
];

(function () {
  var grid = document.getElementById('soonGrid'), list = window.SNAFU_SOON;
  if (!grid || !list.length) return;
  function src(p, side) { return '/assets/shop/soon/' + p.f + '-' + side + '.webp'; }
  list.forEach(function (p) {
    var card = document.createElement('div');
    card.className = 'card card--soon';
    card.id = 'soon-' + p.f;
    card.innerHTML = '<div class="thumb is-cut"><img loading="lazy" decoding="async"></div>' +
      '<div class="info"><div class="name"></div><div class="price">AVAILABLE SOON</div></div>';
    var img = card.querySelector('img');
    img.alt = p.n; img.src = src(p, 'front');
    card.querySelector('.name').textContent = p.n;
    if (p.back) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'turn'; b.textContent = 'BACK';
      b.setAttribute('aria-label', 'See the back of the ' + p.n);
      b.addEventListener('click', function () {
        var back = b.textContent === 'BACK';
        img.src = src(p, back ? 'back' : 'front');
        img.alt = p.n + (back ? ', back' : '');
        b.textContent = back ? 'FRONT' : 'BACK';
        b.setAttribute('aria-label', 'See the ' + (back ? 'front' : 'back') + ' of the ' + p.n);
      });
      card.querySelector('.thumb').appendChild(b);
    }
    grid.appendChild(card);
  });
  document.getElementById('soon').hidden = false;
})();
