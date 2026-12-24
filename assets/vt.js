// Loaded render-blocking (no defer) in every page <head>: the opt-in rule and
// the pagereveal listener must exist before the new page's first paint.
//
// Moving between pages: the toolbar, both side panels and the chat button stay
// put, the blue menu marker glides to the new row, and only the content changes.
// It comes from below when you go down the menu and from above when you go up.
// A clicked study card grows into the study's first frame, and Back shrinks it.
// Native, no dependency. Browsers without support just load the page.
(function () {
  if (document.getElementById('vt-css')) return;
  var s = document.createElement('style');
  s.id = 'vt-css';
  s.textContent = [
    '@view-transition{navigation:auto}',
    'body{margin:0;display:flow-root}', // set before support.js draws the page, so the page does not move; flow-root keeps #canvas's top margin inside
    'html.vt-font body{visibility:hidden}',
    '@media (prefers-reduced-motion:reduce){@view-transition{navigation:none}}',
    // Names exist only while changing pages (vt-nav), so the lightbox, the Work
    // filters and the short version can run their own transitions. Each name must
    // match one element at most, or the browser drops the whole transition.
    'html.vt-nav :has(> #panel-left) > :first-child{view-transition-name:toolbar}',
    'html.vt-nav #panel-left{view-transition-name:panel-left}',
    'html.vt-nav #panel-right{view-transition-name:panel-right}',
    'html.vt-nav #panel-left .ln-pill{view-transition-name:menu-pill}',
    'html.vt-nav #ab-chat-trigger{view-transition-name:chat-pill}',
    'html.vt-nav::view-transition{background:#EDEEF0}',
    'html.vt-nav::view-transition-group(*){animation-duration:.28s;animation-timing-function:cubic-bezier(0.23,1,0.32,1)}',
    'html.vt-nav::view-transition-old(*),html.vt-nav::view-transition-new(*){animation-duration:.2s}',
    // Solid bars: the old one stays underneath while the new one fades in over it, so they never dim.
    'html.vt-nav::view-transition-old(toolbar),html.vt-nav::view-transition-old(panel-left),html.vt-nav::view-transition-old(panel-right){animation:none;mix-blend-mode:normal}',
    'html.vt-nav::view-transition-new(toolbar),html.vt-nav::view-transition-new(panel-left),html.vt-nav::view-transition-new(panel-right){animation:vt-fade .2s ease-out both;mix-blend-mode:normal}',
    'html.vt-nav::view-transition-old(panel-right):only-child{animation:vt-out .12s ease-out both}',
    'html.vt-nav::view-transition-old(root){animation:vt-out .12s ease-out both}',
    'html.vt-nav::view-transition-new(root){animation:vt-in .28s cubic-bezier(0.23,1,0.32,1) both}',
    '@keyframes vt-out{to{opacity:0}}',
    '@keyframes vt-fade{from{opacity:0}}',
    '@keyframes vt-in{from{opacity:0;transform:translateY(var(--vt-from,0))}}',
    'html.vt-nav::view-transition-group(study-hero){animation-duration:.4s}',
    'html.vt-nav::view-transition-image-pair(study-hero){overflow:clip;border-radius:14px}',
    // The new page arrives finished: its own load-in effects would replay on every click.
    // Zero length, not "none": taking "none" away again would start them over.
    'html.vt-in [style*="pageIn"],html.vt-in .ln-row,html.vt-in .ln-pill:before,html.vt-in #ab-chat-trigger{animation-duration:0s!important;animation-delay:0s!important}',
    'html.vt-in [data-reveal]{opacity:1!important;transform:none!important;transition:none!important}',
    'html.vt-in #nav-loader{display:none}',
    // Reduced motion: scroll-in reveals (inline JS, copied per page) show at once,
    // and the inline page fade-in is dropped.
    '@media (prefers-reduced-motion:reduce){[data-reveal]{opacity:1!important;transform:none!important;transition:none!important}[style*="pageIn"]{animation:none!important}}',
    // Mobile top-bar declutter: the dark toolbar crams desktop-canvas chrome
    // that overflows ~400px screens and clips Connect/nav off the right edge.
    // Hide the decorative bits; keep logo (Home), breadcrumb, Connect, 2 avatars.
    '@media (max-width:880px){',
    '[data-toolmsg]{display:none!important}',                          // Move/Hand/T/Comment tools
    '.presence-av:nth-child(n+3){display:none!important}',             // keep first 2 avatars (you + Abhikant)
    '[data-connect]+div{display:none!important}',                      // zoom % indicator (both pages)
    '#toolbar-center{display:none!important}',                         // homepage "Drafts / … Portfolio" title
    '#toolbar-center+div>div:nth-child(2){display:none!important}',    // homepage "N here now"
    '}',
    // Small controls keep their look on phones but answer to a tap in a 44px area around them.
    // Add a selector here for any new control shorter or narrower than 44px. Links inside sentences are fine as they are.
    '@media (max-width:880px),(pointer:coarse){',
    ':is([data-tip="Home"],[data-toolfit],.logo,:has(> #panel-left) > :first-child a[href="/work"],a[href="/privacy"],.st-seg button,[data-stage],a[data-reveal][href="/dispute-workspace"],a[data-track$="prototype CTA · video"],a[data-motion-pill],#canvas a[style*="999px"]:is([href="/ecocash"],[href="/gea"],[href="/studytable"])){position:relative}',
    ':is([data-tip="Home"],[data-toolfit],.logo,:has(> #panel-left) > :first-child a[href="/work"],a[href="/privacy"],.st-seg button,[data-stage],a[data-reveal][href="/dispute-workspace"],a[data-track$="prototype CTA · video"],a[data-motion-pill],#canvas a[style*="999px"]:is([href="/ecocash"],[href="/gea"],[href="/studytable"]),[data-sound-toggle])::before{content:"";position:absolute;top:50%;left:50%;width:max(100%,44px);height:44px;transform:translate(-50%,-50%)}',
    '#canvas a[style*="999px"]::before{height:calc(100% + 8px)!important}', // rows of pills 8px apart: 44px would overlap
    '#fg-conf{height:44px}',
    '}',
    // Touch devices fire :hover on tap → hover tooltips stick and leak off the
    // edge ("Reset view" under the logo). Useless on touch; suppress them.
    '@media (hover:none){[data-tip]::after,.presence-av::after{display:none!important}}'
  ].join('');
  document.head.appendChild(s);

  // Fetch a page's HTML while the pointer rests on its link, so the click has less to wait for.
  // Fetch only, never run: running pages early would count visits that did not happen.
  var rules = document.createElement('script');
  rules.type = 'speculationrules';
  rules.textContent = JSON.stringify({ prefetch: [{ eagerness: 'moderate', where: { and: [
    { href_matches: '/*' }, { not: { href_matches: ['/r/*', '/api/*', '/assets/*'] } }
  ] } }] });
  document.head.appendChild(rules);

  var root = document.documentElement;
  // The site's fonts, asked for before the page is drawn. The page stays hidden until
  // they arrive (0.6s at most), because text that changes font moves everything below it.
  var fontsIn = false;
  function showText() { fontsIn = true; root.classList.remove('vt-font'); }
  root.classList.add('vt-font');
  setTimeout(showText, 600);
  var fonts = document.createElement('link');
  fonts.rel = 'stylesheet';
  fonts.href = 'https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700;9..144,900&family=JetBrains+Mono:wght@400;500;600;700&display=swap';
  fonts.onload = function () {
    Promise.all(['600 48px Fraunces', '400 16px Manrope', '400 12px "JetBrains Mono"'].map(function (f) { return document.fonts.load(f); })).then(showText, showText);
  };
  fonts.onerror = showText;
  document.head.appendChild(fonts);

  function path(url) { return new URL(url, location.href).pathname.replace(/index\.html$/, ''); }
  function onScreen(el) { var r = el.getBoundingClientRect(); return r.width && r.bottom > 0 && r.top < innerHeight; }
  // the visible card (a link around a -hero screenshot) that leads to a page
  function cardTo(to) {
    return [].map.call(document.querySelectorAll('a[href] img[src*="-hero."]'), function (img) { return onScreen(img) && img.closest('a[href]'); })
      .find(function (a) { return a && path(a.href) === to; });
  }
  function name(el) { el.style.viewTransitionName = 'study-hero'; el.setAttribute('data-vt-hero', ''); }

  window.addEventListener('pageswap', function (e) {
    if (!e.viewTransition || !e.activation || !e.activation.entry) return;
    var to = path(e.activation.entry.url), card = cardTo(to), first = document.getElementById('s0');
    if (!card && e.activation.navigationType === 'traverse' && document.querySelector('[data-st-live]') && first && onScreen(first)) card = first;
    if (card) name(card);
    var menu = [].map.call(document.querySelectorAll('#panel-left [data-leftnav] a'), function (a) { return path(a.href); });
    var up = menu.indexOf(to) < menu.indexOf(path(location.href));
    try { sessionStorage.setItem('vt', JSON.stringify({ to: to, from: path(location.href), hero: !!card, up: up })); } catch (err) {}
    root.classList.add('vt-nav');
  });

  window.addEventListener('pagereveal', function (e) {
    // a page restored by Back still carries the names it left with
    document.querySelectorAll('[data-vt-hero]').forEach(function (el) { el.style.viewTransitionName = ''; el.removeAttribute('data-vt-hero'); });
    root.classList.remove('vt-nav');
    var vt = e.viewTransition, trip = {};
    if (!vt) return;
    root.classList.remove('vt-font'); // here the old page stays up instead, see ready()
    try { trip = JSON.parse(sessionStorage.getItem('vt')) || {}; } catch (err) {}
    if (trip.to !== path(location.href)) trip = {};
    root.classList.add('vt-nav', 'vt-in');
    root.style.setProperty('--vt-from', trip.hero ? '0px' : trip.up ? '-24px' : '24px');
    var hero = trip.hero && (cardTo(trip.from) || document.getElementById('s0'));
    if (hero) name(hero);

    // The page is drawn by support.js, sometimes after this point. Keep the old
    // page on screen until the new one has content, instead of fading to blank.
    var ready = function () { return fontsIn && !document.querySelector('x-dc') && document.querySelector('#panel-left [data-leftnav] a'); }; // inside <x-dc> it is still a hidden template
    vt.ready.then(function () {
      if (ready()) return;
      var held = document.getAnimations().filter(function (a) { return a.effect && /^::view-transition/.test(a.effect.pseudoElement || ''); });
      held.forEach(function (a) { a.pause(); });
      var since = performance.now();
      (function wait() {
        if (ready() || performance.now() - since > 2500) held.forEach(function (a) { a.play(); });
        else setTimeout(wait, 16);
      })();
    }, function () {}); // skipped, e.g. a second click came first
    vt.finished.finally(function () {
      root.classList.remove('vt-nav');
      if (hero) { hero.style.viewTransitionName = ''; hero.removeAttribute('data-vt-hero'); }
      // reveals already on screen finish their own fade underneath first
      setTimeout(function () { root.classList.remove('vt-in'); }, 1000);
    });
  });
})();
