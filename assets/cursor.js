/* Site cursor, shared by every page. Two parts:
   1. The arrow is a native CSS cursor, so it never lags behind the hand. Ink by default,
      blue over anything clickable, slightly smaller while pressed.
   2. The tag is a small presence label (same shape as the named cursors on the home canvas)
      that springs along behind the arrow and says what a click will do.
   Shadow DOM can use the arrows through --cur-arrow / --cur-link. */
(function () {
  if (window.__pfCursor) return;
  window.__pfCursor = true;

  // Tip at 4,4. The page loads this shape as an image, so the colours are baked in.
  function arrow(fill, scale) {
    var d = "M4 4 L20 9.6 L12.9 12.9 L9.6 20 Z";
    var svg = "<svg xmlns='http://www.w3.org/2000/svg' width='28' height='28'><g transform='translate(4 4) scale(" + scale + ") translate(-4 -4)' stroke-linejoin='round'>" +
      "<path d='" + d + "' transform='translate(.6 1.6)' fill='#101828' stroke='#101828' stroke-width='5' opacity='.16'/>" +
      "<path d='" + d + "' fill='#fff' stroke='#fff' stroke-width='5'/>" +
      "<path d='" + d + "' fill='" + fill + "' stroke='" + fill + "' stroke-width='2'/></g></svg>";
    return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '") 3 3';
  }

  var LINK = 'a[href],button,summary,label[for],[role="button"],[data-nav],[onclick],[data-toolmsg],[data-toolfit],[data-open],[data-ap-btn],[data-copy-email],[style*="cursor: pointer"],[style*="cursor:pointer"]';
  var css =
    // people who ask for more contrast keep their own system cursor
    '@media not (prefers-contrast: more){' +
    ':root{--cur-arrow:' + arrow('#15171C', 1) + ',auto;--cur-link:' + arrow('#155DFC', 1) + ',pointer;--cur-press:' + arrow('#155DFC', 0.86) + ',pointer}' +
    // cursor is inherited, so one rule covers the page and text fields keep their I-beam
    'html{cursor:var(--cur-arrow)}' +
    // :where() has no weight, so a page can still ask for its own cursor
    ':where(' + LINK + '){cursor:var(--cur-link) !important}' +
    ':where(' + LINK + '):where(:active){cursor:var(--cur-press) !important}' +
    'button:disabled{cursor:var(--cur-arrow) !important}button[style*="not-allowed"]{cursor:not-allowed !important}}' +
    '#cur-tag{position:fixed;top:0;left:0;z-index:10000;pointer-events:none;will-change:transform}' +
    '#cur-tag>span{display:flex;align-items:center;gap:5px;height:24px;box-sizing:border-box;padding:0 9px;border-radius:4px 12px 12px 12px;background:#155DFC;color:#fff;font:700 11px/1 "JetBrains Mono",monospace;letter-spacing:.02em;white-space:nowrap;box-shadow:0 1px 2px rgba(16,24,40,.2),0 6px 16px rgba(21,93,252,.28);transform-origin:0 0;opacity:0;transform:scale(.9);transition:opacity 90ms ease-out,transform 90ms ease-out}' +
    '#cur-tag.flip>span{border-radius:12px 4px 12px 12px;transform-origin:100% 0}' +
    '#cur-tag.on>span{opacity:1;transform:none;transition:opacity 140ms ease-out,transform 180ms cubic-bezier(.23,1,.32,1)}' +
    '#cur-tag.on.down>span{transform:scale(.93)}' +
    '#cur-tag.icon>span{padding:0 6px}' +
    '#cur-tag svg{width:12px;height:12px;flex:none;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}' +
    '@media (prefers-reduced-motion:reduce){#cur-tag>span,#cur-tag.on>span,#cur-tag.on.down>span{transform:none;transition:opacity 90ms linear}}';
  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  if (!matchMedia('(hover:hover) and (pointer:fine)').matches) return;

  function icon(d) { return '<svg viewBox="0 0 12 12"><path d="' + d + '"/></svg>'; }
  var OUT = icon('M3 9 9 3M4 3h5v5'), DOWN = icon('M6 2v7M3 6.2 6 9.2 9 6.2'), PLUS = icon('M6 2.5v7M2.5 6h7');
  // First match wins. [selector, label, icon]
  var TAGS = [
    ['.is-far [data-frame]', 'Zoom in', PLUS],
    ['#pf-writing-folder a', '', OUT],
    ['#pf-writing-folder', 'Open', ''],
    ['.pf-brand .pf-sticker', 'Peel', ''],
    ['.fg-stk', 'Drag', ''],
    ['.fg-lanes', 'Scrub', ''],
    ['.pf-sticker', 'Drag', ''],
    ['a[data-frame][href],[data-open]', 'Open', OUT],
    ['[data-copy-email].copied', '', icon('M2.5 6.4 5 8.8 9.5 3.6')],
    ['[data-copy-email]', '', icon('M4.5 4.5h5v5h-5zM7.5 2.5h-5v5')],
    ['a[href*="resumego"],a[download],[data-download]', '', DOWN],
    ['[data-ap-btn].playing', 'Pause', ''],
    ['[data-ap-btn]', 'Play', ''],
    ['a[target="_blank"]', '', OUT]
  ];

  var reduce = matchMedia('(prefers-reduced-motion:reduce)');
  var tag, body, shown = null, width = 0;
  var mx = 0, my = 0, x = 0, y = 0, vx = 0, vy = 0, raf = 0, last = 0;

  function find(el) {
    if (!el || !el.closest) return null;
    for (var i = 0; i < TAGS.length; i++) if (el.closest(TAGS[i][0])) return TAGS[i];
    return null;
  }

  function show(t) {
    if (t === shown) return;
    var fresh = !shown;
    shown = t;
    if (!t) { tag.classList.remove('on', 'down'); return; }
    body.innerHTML = t[1] + t[2];
    tag.classList.toggle('icon', !t[1]);
    width = body.offsetWidth;
    if (fresh) { var g = goal(); x = g[0] - 6; y = g[1] - 6; vx = vy = 0; } // slides out from under the arrow
    tag.classList.add('on');
    run();
  }

  function goal() {
    var flip = mx + 18 + width > innerWidth - 8;
    tag.classList.toggle('flip', flip);
    return [flip ? mx - width - 6 : mx + 18, Math.min(my + 19, innerHeight - 30)];
  }

  function run() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } }
  function step(now) {
    var g = goal(), dt = Math.min(0.05, Math.max(0, now - last) / 1000);
    last = now;
    if (reduce.matches) { x = g[0]; y = g[1]; vx = vy = 0; }
    // small fixed steps, so 60Hz and 120Hz screens feel the same
    else for (var h = 1 / 240; dt > 0; dt -= h) {
      var s = Math.min(h, dt);
      vx += ((g[0] - x) * 1600 - vx * 64) * s; x += vx * s;
      vy += ((g[1] - y) * 1600 - vy * 64) * s; y += vy * s;
    }
    var moving = Math.abs(vx) + Math.abs(vy) > 4 || Math.abs(g[0] - x) + Math.abs(g[1] - y) > 0.2;
    if (!moving) { x = g[0]; y = g[1]; vx = vy = 0; }
    tag.style.transform = 'translate(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px) rotate(' + Math.max(-7, Math.min(7, vx * 0.005)).toFixed(2) + 'deg)';
    raf = moving && shown ? requestAnimationFrame(step) : 0;
  }

  function track(e) {
    if (e.pointerType !== 'mouse') { if (tag) show(null); return; }
    if (!tag) {
      tag = document.createElement('div');
      tag.id = 'cur-tag';
      tag.setAttribute('aria-hidden', 'true');
      body = tag.appendChild(document.createElement('span'));
      document.body.appendChild(tag);
    }
    mx = e.clientX; my = e.clientY;
    show(e.type === 'pointermove' && e.buttons ? null : find(e.target)); // a drag has its own cursor
    if (shown) run();
  }
  // pointerover also fires when the page scrolls under a still mouse
  document.addEventListener('pointermove', track, { passive: true });
  document.addEventListener('pointerover', track, { passive: true });
  document.addEventListener('pointerdown', function () { if (shown) tag.classList.add('down'); }, true);
  document.addEventListener('pointerup', function () { if (tag) tag.classList.remove('down'); }, true);
  // a click can change the state under a still mouse: copied, playing
  document.addEventListener('click', function () {
    if (tag) setTimeout(function () { show(find(document.elementFromPoint(mx, my))); }, 60);
  });
  document.addEventListener('pointerout', function (e) { if (!e.relatedTarget && tag) show(null); });
  addEventListener('pagehide', function () { if (tag) show(null); });
})();
