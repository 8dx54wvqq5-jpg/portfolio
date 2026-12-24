(function () {
  if (!window.STUDIES) return;

  var pageLinks = [
    { key: 'home', label: 'Home', href: '/', files: ['index.html', ''] },
    { key: 'work', label: 'Work', href: '/work', files: ['Work.dc.html', 'work'] },
    { key: 'about', label: 'About', href: '/about', files: ['About.dc.html', 'about'] }
  ];

  var caseLinks = window.STUDIES;

  var file = decodeURIComponent((window.location.pathname.split('/').pop() || 'index.html'));

  function isActive(item) {
    return item.files.indexOf(file) !== -1;
  }

  // One set for the whole site: 16px grid, 1.5 line. Any empty [data-ico] gets filled by renderAll.
  var ICONS = {
    home: '<path d="M2.5 7 8 2.5 13.5 7v6.5h-11z"/><path d="M6.5 13.5V10h3v3.5"/>',
    work: '<rect x="2" y="5" width="12" height="8.5" rx="1.5"/><path d="M5.5 5V3.5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1V5"/>',
    about: '<circle cx="8" cy="5.25" r="2.75"/><path d="M2.75 13.5c.5-2.6 2.6-4 5.25-4s4.75 1.4 5.25 4"/>',
    product: '<rect x="2" y="3" width="12" height="10" rx="1.5"/><path d="M2 6.25h12"/>',
    ai: '<path d="M8 2c.6 3.6 2.4 5.4 6 6-3.6.6-5.4 2.4-6 6-.6-3.6-2.4-5.4-6-6 3.6-.6 5.4-2.4 6-6z"/>',
    system: '<path d="m8 1.75 2 2-2 2-2-2zM8 10.25l2 2-2 2-2-2zM3.75 6l2 2-2 2-2-2zM12.25 6l2 2-2 2-2-2z"/>',
    tablet: '<rect x="3.5" y="2" width="9" height="12" rx="1.5"/><path d="M7 11.5h2"/>',
    academic: '<path d="M1.5 6.5 8 3.5l6.5 3L8 9.5z"/><path d="M4.5 8v3c1.8 1.6 5.2 1.6 7 0V8"/>',
    frame: '<path d="M5 2v12M11 2v12M2 5h12M2 11h12"/>',
    fit: '<path d="M10 2.5h3.5V6M6 13.5H2.5V10M13.5 2.5l-4 4M2.5 13.5l4-4"/>',
    pan: '<path d="M8 2v12M2 8h12M6.25 3.75 8 2l1.75 1.75M6.25 12.25 8 14l1.75-1.75M3.75 6.25 2 8l1.75 1.75M12.25 6.25 14 8l-1.75 1.75"/>',
    comment: '<path d="M2 14V8a6 6 0 1 1 6 6Z"/>'
  };

  function svg(key) {
    return '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[key] + '</svg>';
  }

  function icon(key) {
    return '<span data-ico="' + key + '">' + svg(key) + '</span>';
  }

  // the selected row's marker is its own element so it can glide between rows (assets/vt.js);
  // see-through, because it passes over the other labels
  var PILL = '<i class="ln-pill"></i>';

  function pageRow(link, i) {
    // on a case study the study itself is the selected row, not Work
    var active = isActive(link);
    var cls = 'ln-row' + (active ? ' ln-active' : ' ln-hover');
    return '<a href="' + link.href + '"' + (active ? ' aria-current="page"' : '') + ' class="' + cls + '" style="animation-delay:' + (i * 30) + 'ms; display: flex; align-items: center; gap: 8px; margin: 2px 8px; border-radius: 10px; padding: 8px 12px 8px 14px; text-decoration: none; font-family: Manrope, sans-serif; letter-spacing: -0.01em; color: ' + (active ? '#155DFC' : '#101828') + '; font-size: 13px; font-weight: ' + (active ? '700;' : '600;') + '">' + (active ? PILL : '') + icon(link.key) + link.label + '</a>';
  }

  function caseRow(link, i) {
    var active = isActive(link);
    var delay = 'animation-delay:' + (i * 30) + 'ms;';
    var cls = 'ln-row' + (active ? ' ln-active' : ' ln-hover');
    return '<a href="' + link.route + '"' + (active ? ' aria-current="page"' : '') + ' class="' + cls + '" style="' + delay + ' display: flex; align-items: center; gap: 8px; margin: 1px 8px; border-radius: 10px; padding: 6px 12px 6px 14px; text-decoration: none; font-family: Manrope, sans-serif; letter-spacing: -0.01em; color: ' + (active ? '#155DFC' : '#344054') + '; font-size: 12.5px; font-weight: ' + (active ? '700;' : '500;') + '">' + (active ? PILL : '') + icon(link.icon) + link.label + '</a>';
  }

  function label(text, color) {
    return "<div style=\"font-family: 'JetBrains Mono', monospace; font-size: 12px; letter-spacing: 0.08em; color: " + color + '; padding: 4px 16px 8px;">' + text + '</div>';
  }

  function divider() {
    return '<div style="height: 1px; background: #ECEDF1; margin: 14px 16px;"></div>';
  }

  function drawerHeader() {
    return '<div style="display:flex;align-items:center;gap:10px;padding:0 20px 16px;">' +
      '<div style="width:34px;height:34px;border-radius:50%;background:#155DFC;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:14px;flex-shrink:0;">A</div>' +
      '<div style="min-width:0;">' +
      '<div style="font-family:Fraunces,serif;font-weight:600;font-size:14.5px;letter-spacing:-0.01em;color:#101828;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">Abhikant Nirbhavane</div>' +
      '<div style="font-family:Manrope,sans-serif;font-size:11px;color:#9AA0AC;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">Design Engineer</div>' +
      '</div></div>' +
      '<div style="height:1px;background:#ECEDF1;margin:0 16px 14px;"></div>';
  }

  if (!document.getElementById('ln-hover-css')) {
    var s = document.createElement('style');
    s.id = 'ln-hover-css';
    // [data-nav] covers the per-page SECTIONS/LAYERS rows — their markup carried a
    // made-up style-hover attribute that browsers ignore, so hover never worked
    // there. !important because the scroll-spy writes inline background on rows.
    s.textContent = '[data-ico]{display:inline-flex;flex:none;}#panel-left [data-ico],#ln-drawer [data-ico]{color:#6A7282;}#panel-left [aria-current] > [data-ico],#ln-drawer [aria-current] > [data-ico]{color:inherit;}' +
      '#panel-left [data-nav],#panel-left [data-layer]{margin:1px 8px;border-radius:10px;}#panel-left button[data-nav]{width:calc(100% - 16px);padding-left:38px !important;}' +
      '.ln-hover{transition:background-color 150ms ease;}.ln-hover:hover{background:#F4F5F7 !important;}[data-nav]:hover{background:#F4F5F7 !important;}' +
      '#panel-left :is(button[data-nav],a):active{transform:scale(0.98);}' +
      '#ln-burger{position:fixed;left:16px;bottom:calc(16px + env(safe-area-inset-bottom));width:44px;height:44px;padding:0;border:1px solid #E2E4E9;border-radius:10px;background:#fff;box-shadow:0 4px 14px rgba(17,24,39,.12);display:flex;align-items:center;justify-content:center;z-index:302;color:#364153;cursor:pointer;transition:transform 220ms cubic-bezier(0.23,1,0.32,1),opacity 160ms ease-out;}' +
      '#ln-burger:active{transform:scale(0.94);}#ln-burger.ln-away{transform:translateY(80px);opacity:0;pointer-events:none;}' +
      '#ln-burger span,#ln-burger span:before,#ln-burger span:after{display:block;width:18px;height:2px;background:#364153;border-radius:2px;transition:transform 200ms ease,opacity 150ms ease,background 150ms ease;}' +
      '#ln-burger span{position:relative;}' +
      '#ln-burger span:before,#ln-burger span:after{content:"";position:absolute;left:0;}' +
      '#ln-burger span:before{top:-6px;}#ln-burger span:after{top:6px;}' +
      '#ln-burger.ln-open span{background:transparent;}' +
      '#ln-burger.ln-open span:before{transform:translateY(6px) rotate(45deg);}' +
      '#ln-burger.ln-open span:after{transform:translateY(-6px) rotate(-45deg);}' +
      '#ln-backdrop{position:fixed;inset:0;background:rgba(0,0,0,.5);opacity:0;visibility:hidden;pointer-events:none;z-index:300;cursor:pointer;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);transition:opacity 150ms cubic-bezier(0.23,1,0.32,1),visibility 0s linear 150ms;}' +
      '#ln-drawer{position:fixed;inset:0 auto 0 0;width:280px;max-width:calc(100vw - 48px);height:100vh;height:100dvh;box-sizing:border-box;overflow-y:auto;padding:calc(20px + env(safe-area-inset-top)) 0 calc(20px + env(safe-area-inset-bottom));background:#fff;border-right:1px solid rgba(17,24,39,.06);border-radius:0 20px 20px 0;box-shadow:0 8px 30px rgba(17,24,39,.14),0 2px 8px rgba(17,24,39,.06);transform:translateX(-100%);visibility:hidden;pointer-events:none;z-index:301;transition:transform 150ms cubic-bezier(0.23,1,0.32,1),visibility 0s linear 150ms;}' +
      '#ln-drawer a{position:relative;min-height:44px;box-sizing:border-box;padding-top:12px !important;padding-bottom:12px !important;padding-right:14px !important;font-size:14px !important;line-height:20px;display:flex;align-items:center;transition:transform 100ms ease,background 150ms ease;}' +
      '#ln-drawer a:active{transform:scale(0.97);}' +
      '.ln-row{animation:ln-row-in 280ms cubic-bezier(0.22,1,0.36,1) both;}' +
      '.ln-active{position:relative;isolation:isolate;}.ln-pill{position:absolute;inset:0;z-index:-1;border-radius:10px;background:rgba(21,93,252,.07);}' +
      '.ln-pill:before{content:"";position:absolute;left:0;top:50%;width:3px;height:60%;background:#155DFC;border-radius:0 3px 3px 0;transform:translateY(-50%) scaleY(0);animation:ln-bar-in 260ms cubic-bezier(0.22,1,0.36,1) forwards;animation-delay:150ms;}' +
      '#ln-backdrop.ln-open{opacity:1;visibility:visible;pointer-events:auto;transition:opacity 220ms ease-out;}' +
      '#ln-drawer.ln-open{transform:translateX(0);visibility:visible;pointer-events:auto;transition:transform 300ms cubic-bezier(0.22,1,0.36,1);}' +
      '@keyframes ln-row-in{from{opacity:0;transform:translateY(8px);}to{opacity:1;transform:translateY(0);}}' +
      '@keyframes ln-bar-in{to{transform:translateY(-50%) scaleY(1);}}' +
      '@media (min-width:881px){#ln-burger{display:none;}#ln-backdrop,#ln-drawer{display:none;}}' +
      '@media (prefers-reduced-motion:reduce){#ln-backdrop,#ln-drawer,#ln-backdrop.ln-open,#ln-drawer.ln-open,#ln-burger span,#ln-burger span:before,#ln-burger span:after{transition:none;}.ln-row,.ln-pill:before{animation:none !important;}.ln-pill:before{transform:translateY(-50%) !important;}}';
    document.head.appendChild(s);
  }

  var drawerOpen = false;
  var previousOverflow = '';

  function drawerHtml() {
    var color = '#6A7282';
    return drawerHeader() + label('PAGES', color) + pageLinks.map(pageRow).join('') + divider() +
      label('CASE STUDIES', color) + caseLinks.map(function (l, i) { return caseRow(l, i + pageLinks.length); }).join('');
  }

  function setDrawerOpen(open) {
    var burger = document.getElementById('ln-burger');
    var backdrop = document.getElementById('ln-backdrop');
    var drawer = document.getElementById('ln-drawer');
    if (!burger || !backdrop || !drawer) return;
    // Lock overflowY only: the homepage re-enables mobile scroll via an inline
    // overflowY:auto (its stylesheet body is overflow:hidden for the canvas),
    // and writing the overflow shorthand would wipe that and kill scroll.
    if (open && !drawerOpen) {
      previousOverflow = document.body.style.overflowY;
      document.body.style.overflowY = 'hidden';
    } else if (!open && drawerOpen) {
      document.body.style.overflowY = previousOverflow;
    }
    drawerOpen = open;
    if (open) drawer.innerHTML = drawerHtml();
    burger.setAttribute('aria-expanded', String(open));
    burger.classList.toggle('ln-open', open);
    backdrop.setAttribute('aria-hidden', String(!open));
    backdrop.classList.toggle('ln-open', open);
    drawer.classList.toggle('ln-open', open);
    drawer.setAttribute('aria-hidden', String(!open));
  }

  function ensureMobileNav() {
    var backdrop = document.getElementById('ln-backdrop');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.id = 'ln-backdrop';
      backdrop.setAttribute('aria-hidden', 'true');
      backdrop.addEventListener('click', function () { setDrawerOpen(false); });
      document.body.appendChild(backdrop);
    }

    var drawer = document.getElementById('ln-drawer');
    if (!drawer) {
      drawer = document.createElement('nav');
      drawer.id = 'ln-drawer';
      drawer.setAttribute('aria-label', 'Site navigation');
      drawer.setAttribute('aria-hidden', String(!drawerOpen));
      drawer.addEventListener('click', function (event) {
        if (event.target.closest('a')) setDrawerOpen(false);
      });
      document.body.appendChild(drawer);
    }

    var burger = document.getElementById('ln-burger');
    if (!burger) {
      burger = document.createElement('button');
      burger.id = 'ln-burger';
      burger.type = 'button';
      burger.setAttribute('aria-label', 'Open navigation');
      burger.setAttribute('aria-controls', 'ln-drawer');
      burger.setAttribute('aria-expanded', String(drawerOpen));
      burger.innerHTML = '<span aria-hidden="true"></span>';
      burger.addEventListener('click', function () { setDrawerOpen(!drawerOpen); });
      document.body.appendChild(burger);
      var lastY = window.scrollY;
      window.addEventListener('scroll', function () { var y = window.scrollY; burger.classList.toggle('ln-away', y > lastY + 4 && y > 120 && !drawerOpen); if (y < lastY - 4) burger.classList.remove('ln-away'); lastY = y; }, { passive: true });
    }

    if (drawerOpen && drawer.children.length === 0) drawer.innerHTML = drawerHtml();
    burger.setAttribute('aria-expanded', String(drawerOpen));
    burger.classList.toggle('ln-open', drawerOpen);
    backdrop.setAttribute('aria-hidden', String(!drawerOpen));
    drawer.setAttribute('aria-hidden', String(!drawerOpen));
    backdrop.classList.toggle('ln-open', drawerOpen);
    drawer.classList.toggle('ln-open', drawerOpen);
  }

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && drawerOpen) setDrawerOpen(false);
  });
  window.addEventListener('resize', function () {
    if (window.innerWidth > 880 && drawerOpen) setDrawerOpen(false);
  });
  // iOS bfcache: swipe-back restores the page frozen mid-state; force the
  // drawer closed and unlock scroll on both leave and restore.
  window.addEventListener('pagehide', function () {
    if (drawerOpen) setDrawerOpen(false);
  });
  window.addEventListener('pageshow', function (event) {
    if (event.persisted) {
      setDrawerOpen(false);
      if (document.body.style.overflowY === 'hidden') document.body.style.overflowY = '';
    }
  });

  function render(mount) {
    var mode = mount.getAttribute('data-leftnav');
    var color = '#6A7282';
    var rows = caseLinks.map(function (l, i) { return caseRow(l, i + pageLinks.length); });
    // the page's own section rows sit between these two mounts, under the open study
    var split = caseLinks.findIndex(isActive) + 1 || rows.length;
    var html = mode === 'rest' ? rows.slice(split).join('') : label('PAGES', color) + pageLinks.map(pageRow).join('');
    if (mode === 'case') html += divider() + label('CASE STUDIES', color) + rows.slice(0, split).join('');
    mount.innerHTML = html;
  }

  function renderAll() {
    // only fill empty mounts so re-renders don't loop (innerHTML write = mutation)
    document.querySelectorAll('[data-leftnav]').forEach(function (m) {
      if (m.children.length === 0) render(m);
    });
    document.querySelectorAll('[data-ico]:empty').forEach(function (el) { el.innerHTML = svg(el.getAttribute('data-ico')); });
  }

  // x-dc (support.js) rebuilds the DOM after this script runs and wipes the
  // injected nav — re-render on every mutation, same pattern as connect.js
  renderAll();
  ensureMobileNav();
  new MutationObserver(function () {
    renderAll();
    ensureMobileNav();
  }).observe(document.documentElement, { childList: true, subtree: true });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', renderAll);
})();
