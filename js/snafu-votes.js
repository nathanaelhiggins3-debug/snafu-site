/* ============================================================
   SNAFU — like / dislike on stories (window.SNAFUVotes)

   Markup (pages only need this):
     <div class="snafu-vote" data-vote-ref="/news/editorial/thing/"></div>

   - Everybody sees both counts, signed in or not.
   - Voting needs an account. A tap while signed out opens the sign-up
     box, and the vote goes through by itself once they are in.
   - One vote per account per story. Tap again to take it back, tap the
     other arrow to switch.
   - Stories only. Products keep the star (js/snafu-stars.js).
   - If the server cannot answer, the arrows stay hidden, so nobody ever
     taps a dead button.

   Server: GET  /articles/votes?refs=a,b  → { counts: {ref:{up,down}}, mine: {ref:1|-1} }
           POST /articles/votes {ref, value: 1|-1|0} → { ref, up, down, mine }
   ============================================================ */
(function () {
  if (window.SNAFUVotes) return;
  var Auth = window.SNAFUAuth;
  if (!Auth) return;

  var CSS = [
    '.snafu-vote { display: none; align-items: center; gap: 4px; }',
    '.snafu-vote.is-ready { display: inline-flex; }',
    '.snafu-vote button { -webkit-appearance: none; appearance: none; display: inline-flex; align-items: center; gap: 9px;',
    '  min-width: 60px; min-height: 46px; padding: 0 10px; cursor: pointer; border: 0; border-radius: 0; background: none;',
    '  font-family: "Pixelify Sans", monospace; font-size: 19px; font-weight: 600; line-height: 1; color: inherit; }',
    '.snafu-vote span { font-family: "Press Start 2P", monospace; font-size: 13px; font-weight: 400; }',
    '.snafu-vote svg { width: 22px; height: 22px; display: block; shape-rendering: crispEdges; }',
    '.snafu-vote .down svg { transform: scaleY(-1); }',
    '.snafu-vote button:focus-visible { outline: 2px solid #e3aa4d; outline-offset: -2px; }',
    '.snafu-vote .up[aria-pressed="true"] { color: var(--vote-up, #e3aa4d); }',
    '.snafu-vote .down[aria-pressed="true"] { color: var(--vote-down, #e2705f); }',
    '.snafu-vote button[aria-disabled="true"] { opacity: .6; cursor: default; }'
  ].join('\n');
  var style = document.createElement('style');
  style.textContent = CSS;
  document.head.appendChild(style);

  var ARROW = '<svg viewBox="0 0 11 11" aria-hidden="true"><path fill="currentColor" d="M5 1h1v1h1v1h1v1h1v1h1v1H7v4H4V6H1V5h1V4h1V3h1V2h1z"/></svg>';
  var boxes = {};          // ref → [elements]
  var state = {};          // ref → {up, down, mine}
  var pending = null;      // {ref, value} held while they sign up
  var wasSignedIn;         // undefined until the session answers

  function n(v) { return Math.max(0, Number(v) || 0); }
  function short(v) { return v < 1000 ? String(v) : (Math.floor(v / 100) / 10) + 'K'; }

  function paint(ref) {
    var s = state[ref];
    if (!s) return;
    (boxes[ref] || []).forEach(function (el) {
      [['up', 1, 'Like'], ['down', -1, 'Dislike']].forEach(function (k) {
        var b = el.querySelector('.' + k[0]), on = s.mine === k[1];
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        b.setAttribute('aria-label', k[2] + ', ' + s[k[0]] + (s[k[0]] === 1 ? ' vote' : ' votes') + (on ? ', tap to take it back' : ''));
        b.querySelector('span').textContent = short(s[k[0]]);
      });
      el.classList.add('is-ready');
    });
  }

  function load(refs) {
    if (!refs.length) return Promise.resolve();
    return Auth.api('GET', '/articles/votes?refs=' + encodeURIComponent(refs.join(','))).then(function (res) {
      if (!res || !res.counts) return;
      refs.forEach(function (ref) {
        var c = res.counts[ref] || {};
        state[ref] = { up: n(c.up), down: n(c.down), mine: Number((res.mine || {})[ref]) || 0 };
        paint(ref);
      });
    }, function () { /* no answer: arrows stay hidden */ });
  }

  function send(ref, value) {
    var s = state[ref];
    if (!s || s.busy) return;
    var before = { up: s.up, down: s.down, mine: s.mine };
    var next = s.mine === value ? 0 : value;
    if (s.mine === 1) s.up -= 1;
    if (s.mine === -1) s.down -= 1;
    if (next === 1) s.up += 1;
    if (next === -1) s.down += 1;
    s.mine = next; s.busy = true;
    paint(ref);
    Auth.api('POST', '/articles/votes', { ref: ref, value: next }).then(function (res) {
      state[ref] = { up: n(res.up), down: n(res.down), mine: Number(res.mine) || 0 };
      paint(ref);
    }, function (err) {
      state[ref] = before;
      paint(ref);
      if (err && err.status === 401) ask(ref, value);   // session ran out
    });
  }

  function ask(ref, value) {
    pending = { ref: ref, value: value };
    if (window.SNAFU_openAuth) window.SNAFU_openAuth('signup', { context: 'Sign up to vote on this' });
  }

  function onTap(ref, value) {
    if (Auth.current === undefined) { pending = { ref: ref, value: value }; return; } // still checking who they are
    if (!Auth.current) return ask(ref, value);
    send(ref, value);
  }

  function scan() {
    var fresh = [];
    document.querySelectorAll('.snafu-vote[data-vote-ref]').forEach(function (el) {
      if (el.__snafuVote) return;
      el.__snafuVote = true;
      var ref = el.getAttribute('data-vote-ref');
      el.setAttribute('role', 'group');
      el.setAttribute('aria-label', 'Vote on this story');
      el.innerHTML = '<button class="up" type="button">' + ARROW + '<span>0</span></button>' +
                     '<button class="down" type="button">' + ARROW + '<span>0</span></button>';
      el.querySelector('.up').addEventListener('click', function () { onTap(ref, 1); });
      el.querySelector('.down').addEventListener('click', function () { onTap(ref, -1); });
      if (!boxes[ref]) { boxes[ref] = []; fresh.push(ref); }
      boxes[ref].push(el);
      paint(ref);
    });
    return load(fresh);
  }

  Auth.subscribe(function (user) {
    if (user === undefined) return;
    var signedIn = !!user, first = wasSignedIn === undefined, changed = !first && wasSignedIn !== signedIn;
    wasSignedIn = signedIn;
    if (first && pending && !signedIn) return ask(pending.ref, pending.value);
    if (!changed && !(first && pending)) return;
    var held = signedIn ? pending : null;
    if (!signedIn || held) pending = null;
    load(Object.keys(boxes)).then(function () {
      // finish the tap they made before signing in, unless that vote is already theirs
      if (held && state[held.ref] && state[held.ref].mine !== held.value) send(held.ref, held.value);
    });
  });

  window.SNAFUVotes = { scan: scan };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scan);
  else scan();
})();
