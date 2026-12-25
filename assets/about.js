/* The working parts of the About page (Work and the case studies use the selection and comments, Work also the stickers): frame selection, portrait variants and stickers, brand stickers,
   AI confidence cutoff, tools film strip, comments. The page fires about:ready once support.js has rendered it.
   Reduced motion removes the movement and keeps every feature. */
(function () {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const OUT = 'cubic-bezier(.23,1,.32,1)', INOUT = 'cubic-bezier(.77,0,.175,1)';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const make = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };
  const press = (list, on) => list.forEach((b) => b.setAttribute('aria-pressed', b === on));
  // Runs once, the first time half of el (or as much as fits) is on screen.
  const onSeen = (el, fn) => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); fn(); } }, { threshold: .5 });
    io.observe(el);
  };

  const CSS = `
    .fg-tool { width: 30px; height: 30px; padding: 0; border: 0; border-radius: 6px; background: none; color: #AEB4C0; display: flex; align-items: center; justify-content: center; transition: background-color 120ms ease; }
    .fg-tool[aria-pressed="true"] { background: #2A2E37; color: #fff; }
    .fg-tool[data-fg-tool="comment"][aria-pressed="true"] { background: #155DFC; }

    .fg-sel { position: absolute; inset: -2px; z-index: 6; border: 2px solid #155DFC; pointer-events: none; opacity: 0; transition: opacity 120ms ease; }
    .fg-sel.on { opacity: 1; }
    .fg-sel i { position: absolute; width: 9px; height: 9px; box-sizing: border-box; background: #fff; border: 1.5px solid #155DFC; }
    .fg-sel i:nth-child(1) { left: -5px; top: -5px; } .fg-sel i:nth-child(2) { right: -5px; top: -5px; }
    .fg-sel i:nth-child(3) { left: -5px; bottom: -5px; } .fg-sel i:nth-child(4) { right: -5px; bottom: -5px; }
    .fg-sel b { position: absolute; left: 50%; bottom: -26px; transform: translateX(-50%); padding: 3px 7px; border-radius: 4px; background: #155DFC; color: #fff; font: 600 11px/1.3 'JetBrains Mono', monospace; white-space: nowrap; }

    .fg-frame { position: relative; }
    .fg-photo { position: relative; aspect-ratio: 4 / 5; border-radius: 14px; overflow: hidden; box-shadow: 0 4px 24px rgba(16,24,40,.10); background: #F9CD4B; }
    .fg-photo img { display: block; width: 100%; height: 100%; object-fit: cover; object-position: 50% 88%; }
    .fg-toon { position: absolute; inset: 0; clip-path: inset(100% 0 0 0); visibility: hidden; transition: clip-path 420ms ${INOUT}, visibility 0s 420ms; }
    [data-variant="cartoon"] .fg-toon { clip-path: inset(0); visibility: visible; transition: clip-path 420ms ${INOUT}, visibility 0s; }
    .fg-prop { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-top: 14px; font-size: 13px; font-weight: 600; color: #5B6577; }
    .fg-seg { display: flex; gap: 2px; padding: 3px; border-radius: 9px; background: #EDEEF1; }
    .fg-seg button { min-height: 30px; padding: 0 12px; border: 0; border-radius: 7px; background: none; color: #4A5565; font: 700 12.5px/1 Manrope, sans-serif; transition: background-color 140ms ease, color 140ms ease, transform 140ms ${OUT}; }
    .fg-seg button[aria-pressed="true"] { background: #fff; color: #155DFC; box-shadow: 0 1px 3px rgba(16,24,40,.16); }
    .fg-seg button:active { transform: scale(.97); }
    .fg-tray { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-top: 16px; }
    .fg-slot { height: 72px; border: 1px dashed #D5D8DF; border-radius: 12px; display: flex; align-items: center; justify-content: center; }
    .fg-stk { position: relative; z-index: 7; width: 66px; height: 60px; padding: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; border: 4px solid #fff; border-radius: 13px; font: 700 11px/1.1 Manrope, sans-serif; color: #101828; box-shadow: 0 0 0 .5px rgba(16,24,40,.2), 0 4px 9px rgba(16,24,40,.2); rotate: var(--r); cursor: grab !important; touch-action: none; user-select: none; -webkit-user-select: none; transition: transform 320ms ${OUT}, scale 160ms ${OUT}, box-shadow 160ms ease; }
    .fg-stk.held { transition: scale 160ms ${OUT}, box-shadow 160ms ease; scale: 1.12; z-index: 9; cursor: grabbing !important; box-shadow: 0 0 0 .5px rgba(16,24,40,.2), 0 16px 22px rgba(16,24,40,.28); }
    .fg-stk b { font: 700 17px/1 Fraunces, serif; }
    .k1 { --r: -4deg; background: #FBEDEE; color: #7A0D16; } .k2 { --r: 5deg; width: 62px; height: 62px; border-radius: 50%; background: #FFC931; font: 700 12px/1 Fraunces, serif; }
    .k3 { --r: -3deg; background: #15171C; color: #5CF08A; font-family: 'JetBrains Mono', monospace; } .k3 b { margin-top: 5px; font: 700 10px/1 Manrope, sans-serif; color: #fff; } .k4 { --r: 4deg; background: #155DFC; color: #fff; font: 700 13px/1.05 Fraunces, serif; }
    .fg-hint { margin: 12px 0 0; font-size: 13px; line-height: 1.5; color: #5B6577; }
    .fg-peer { position: absolute; left: 0; top: 0; z-index: 8; pointer-events: none; opacity: 0; }
    .fg-peer span { display: block; margin-left: 12px; padding: 4px 8px; border-radius: 3px 10px 10px 10px; background: #155DFC; color: #fff; font: 600 11px/1.2 'JetBrains Mono', monospace; }

    .fg-role { display: grid; justify-items: end; gap: 16px; }
    .fg-brands { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
    .pf-brand { position: relative; width: var(--w); height: var(--h); }
    .pf-brand::before { content: ""; position: absolute; inset: 0; transform: rotate(var(--r)); background: #DDE1E8; -webkit-mask: var(--m) 0 0 / 100% 100% no-repeat; mask: var(--m) 0 0 / 100% 100% no-repeat; }
    .pf-brand-fact { position: absolute; left: 0; right: 0; top: 50%; transform: translateY(-50%) rotate(-3deg); max-width: 84px; margin: 0 auto; text-align: center; font: 700 14px/1.05 "Bradley Hand", "Segoe Print", cursive; color: #1F2937; }
    .pf-brand .pf-sticker { position: absolute; left: 0; top: 0; z-index: 7; border-radius: 24px; cursor: grab; touch-action: pan-y; user-select: none; -webkit-user-select: none; }

    .fg-bench-bar { display: flex; align-items: center; gap: 16px; padding: 12px 16px; border-top: 1px solid #E2E4E9; }
    .fg-bench-bar input { flex: 1; min-width: 60px; accent-color: #155DFC; } .fg-bench-bar output { min-width: 116px; text-align: right; font: 600 12.5px/1 'JetBrains Mono', monospace; color: #4A5565; }

    .fg-label { margin-bottom: 12px; font: 400 12px/1.5 'JetBrains Mono', monospace; letter-spacing: .02em; color: #155DFC; }
    .fg-kit-lead { max-width: 62ch; margin: 0 0 20px; font-size: 14.5px; line-height: 1.6; color: #364153; }
    .fg-flow { position: relative; border: 1px solid #E2E4E9; border-radius: 12px; } .fg-flow .fg-bench-bar { font-size: 13px; font-weight: 600; color: #4A5565; } .fg-flow output { min-width: 140px; }
    .fg-nodes { display: grid; grid-template-columns: repeat(4, 1fr); gap: 40px; padding: 36px 28px; border-radius: 11px 11px 0 0; background: #F4F5F7 radial-gradient(#D9DBE0 1px, transparent 1px) 0 0 / 16px 16px; }
    .fg-node { position: relative; padding: 14px 16px; border: 1.5px solid #D5D8DF; border-radius: 10px; background: #fff; transition: background-color 180ms ease, border-color 180ms ease; }
    .fg-node span { display: block; margin-bottom: 4px; font-size: 12px; font-weight: 600; color: #5B6577; } .fg-node b { font-size: 16px; font-weight: 800; color: #101828; }
    .fg-node + .fg-node::before { content: ""; position: absolute; right: 100%; top: 50%; width: 40px; height: 2px; margin-right: 1.5px; background: #155DFC; } .fg-node + .fg-node::after { content: ""; position: absolute; right: 100%; top: 50%; width: 7px; height: 7px; margin: -3.5px 4px 0 0; border: solid #155DFC; border-width: 2px 2px 0 0; transform: rotate(45deg); }
    .fg-jev { border-color: #155DFC; } .fg-jev b { font-family: 'JetBrains Mono', monospace; }
    .fg-out { background: #FFF6DF; border-color: #E0A800; } .fg-flow.sure .fg-out { background: #E5F7EF; border-color: #009966; }
    .fg-kit-row { display: grid; grid-template-columns: 180px 1fr; gap: 6px 20px; padding: 14px 0; border-top: 1px solid #E2E8F5; } .fg-kit-row b { display: block; font-size: 14px; font-weight: 800; color: #101828; } .fg-kit-row span { font-size: 13px; color: #5B6577; }
    .fg-kit-row p { max-width: 62ch; margin: 0; font-size: 14.5px; line-height: 1.6; color: #364153; } .fg-kit-row a { color: #155DFC; font-weight: 700; text-decoration: none; white-space: nowrap; }

    .fg-caps { font-size: 14.5px; line-height: 1.5; }
    .fg-cap { display: block; padding: 10px 0; border-bottom: 1px solid #F1F2F5; color: #364153; text-decoration: none; transition: color 140ms ease; } .fg-cap:last-child { border: 0; }
    .fg-cap span { display: block; margin-top: 2px; font: 500 12px/1.4 'JetBrains Mono', monospace; color: #5B6577; transition: color 140ms ease, transform 180ms ${OUT}; }

    .fg-film { position: relative; padding: 36px 0; border-radius: 12px; overflow: hidden; background: #15171C; }
    .fg-film::before, .fg-film::after { content: ""; position: absolute; left: 0; right: 0; top: 12px; height: 12px; background: repeating-linear-gradient(90deg, #C9CDD6 0 16px, transparent 16px 34px); } .fg-film::after { top: auto; bottom: 12px; }
    .fg-film-row { display: flex; gap: 12px; margin: -14px 0; padding: 14px 12px; list-style: none; overflow-x: auto; scrollbar-width: none; cursor: grab; } .fg-film-row::-webkit-scrollbar { display: none; }
    .fg-film-row.held { cursor: grabbing; user-select: none; -webkit-user-select: none; }
    .fg-film-row li { flex: none; width: 272px; transition: transform 300ms ${OUT}, opacity 200ms ease; } .fg-film-row img { -webkit-user-drag: none; }
    .fg-film-row b, .fg-film-row li > span { display: block; color: #fff; font-size: 17px; line-height: 1.35; } .fg-film-row b { margin-top: 10px; } .fg-film-row li > span { color: #B8BECB; font-size: 14px; }
    .fg-tpic { height: 168px; border-radius: 6px; overflow: hidden; display: grid; place-items: center; } .fg-tpic img { display: block; width: 100%; height: 100%; object-fit: cover; } .fg-tpic .fg-tlogo { width: 84px; height: 84px; border-radius: 19px; }
    .fg-tcard { padding: 12px 16px; border-radius: 10px; background: #fff; color: #101828; font: 700 14px/1.6 Manrope, sans-serif; box-shadow: 0 3px 12px rgba(16,24,40,.12); } .fg-tcard.dark { background: #15171C; color: #A8F0C6; font: 500 14px/1.6 'JetBrains Mono', monospace; }
    .fg-film-row .fg-tcard span { color: #5B6577; font-size: 13px; display: block; } .fg-film-row .fg-tcard :is(b, u) { display: inline-block; margin: 4px 2px 2px 0; padding: 3px 13px; border-radius: 6px; font-size: 14px; background: #155DFC; color: #fff; border: 1.5px solid #155DFC; text-decoration: none; } .fg-film-row .fg-tcard u { background: #fff; color: #101828; border-color: #98A2B3; }
    .fg-tcard strong { display: block; font-size: 23px; line-height: 1.35; } .fg-tcard i { display: inline-block; width: 9px; height: 9px; margin-right: 7px; border-radius: 50%; }
    .fg-film-foot { display: flex; align-items: center; justify-content: space-between; gap: 16px; min-height: 40px; margin-top: 8px; color: #5B6577; font-size: 13px; } .fg-film-foot button { min-height: 40px; min-width: 76px; padding: 0 14px; border: 1px solid #D7DAE1; border-radius: 8px; background: #fff; color: #364153; font: 700 13px/1 Manrope, sans-serif; }

    #canvas { position: relative; } html.fg-commenting #canvas, html.fg-commenting #canvas * { cursor: crosshair !important; }
    .fg-pin { position: absolute; z-index: 40; } .fg-pin.open { z-index: 41; }
    .fg-dot { position: absolute; left: 0; bottom: 0; width: 34px; height: 34px; padding: 0; border: 3px solid #fff; border-radius: 50% 50% 50% 4px; background: #009966; color: #fff; font: 700 11px/1 Manrope, sans-serif; box-shadow: 0 4px 12px rgba(16,24,40,.3); }
    .fg-pop { position: absolute; left: 42px; top: -34px; width: 260px; box-sizing: border-box; padding: 12px; border: 1px solid #E2E4E9; border-radius: 12px; background: #fff; box-shadow: 0 16px 40px rgba(16,24,40,.2); transform-origin: 0 20px; transition: opacity 160ms ease, transform 180ms ${OUT}; }
    .fg-pin.left .fg-pop { left: auto; right: 8px; transform-origin: 100% 20px; } .fg-pin:not(.open) .fg-pop { display: none; }
    @starting-style { .fg-pop { opacity: 0; transform: scale(.96); } }
    .fg-pop textarea { width: 100%; height: 68px; box-sizing: border-box; padding: 8px 10px; border: 1px solid #C9CDD6; border-radius: 8px; resize: vertical; font: 500 16px/1.4 Manrope, sans-serif; color: #101828; }
    .fg-pop p { margin: 6px 0 10px; font-size: 12.5px; line-height: 1.4; color: #5B6577; } .fg-pop div { display: flex; justify-content: space-between; align-items: center; }
    .fg-pop a { padding: 9px 14px; border-radius: 8px; background: #155DFC; color: #fff; font-size: 13px; font-weight: 800; text-decoration: none; } .fg-pop [data-del] { padding: 9px 4px; border: 0; background: none; color: #5B6577; font: 700 13px/1 Manrope, sans-serif; }

    :is(.fg-pop textarea, .fg-stk, .fg-seg button, .fg-dot, .pf-brand a, .fg-flow input, .fg-film-row, .fg-film-foot button):focus-visible { outline: 3px solid #155DFC; outline-offset: 3px; }
    @media (hover: hover) and (pointer: fine) {
      .fg-film-row:not(.held):hover li { opacity: .6; } .fg-film-row:not(.held) li:hover { opacity: 1; transform: translateY(-5px) rotate(-1.2deg) scale(1.04); } .fg-film-foot button:hover { color: #155DFC; border-color: #9DBDFF; }
      .fg-stk:not(.held):hover { scale: 1.06; } .fg-tool:hover { background: #2A2E37; } .fg-seg button:hover { color: #155DFC; }
      .fg-cap:hover, .fg-cap:hover span { color: #155DFC; } .fg-cap:hover span { transform: translateX(4px); }
    }
    @media (max-width: 879px) {
      .fg-photo { max-width: 340px; } .fg-tray, .fg-prop { max-width: 340px; }
      .fg-role { justify-items: start; } .fg-brands { gap: 14px; } .fg-seg button { min-height: 40px; }
      .fg-bench-bar { flex-wrap: wrap; } .fg-bench-bar output { min-width: 0; } .fg-bench-bar input { order: 3; flex-basis: 100%; height: 28px; margin: 0; }
      .fg-nodes { grid-template-columns: 1fr; gap: 26px; padding: 20px; } .fg-node { display: flex; justify-content: space-between; align-items: center; } .fg-node span { margin: 0; }
      .fg-node + .fg-node::before { right: auto; left: 50%; top: -27px; width: 2px; height: 26px; margin: 0; } .fg-node + .fg-node::after { right: auto; left: 50%; top: -9px; margin: 0 0 0 -3.5px; transform: rotate(135deg); }
      .fg-kit-row { grid-template-columns: 1fr; }
      .fg-film-row li { width: 232px; } .fg-tpic { height: 144px; }
      .fg-sel, .fg-tool { display: none; }
    }
    @media (prefers-reduced-motion: reduce) { [class^="fg-"], [class*=" fg-"] { transition: none !important; } }`;

  // ---- one selection box, moved to whichever frame is under the pointer ----
  let select;
  function selection() {
    const box = make('<div class="fg-sel" aria-hidden="true"><i></i><i></i><i></i><i></i><b></b></div>');
    let now = null;
    select = (el) => {
      if (el === now) return;
      now = el;
      if (!el) { box.classList.remove('on'); return; }
      el.appendChild(box);
      $('b', box).textContent = el.dataset.fgSel + '  ' + el.offsetWidth + ' × ' + el.offsetHeight;
      box.classList.add('on');
    };
    $('#canvas').addEventListener('pointerover', (e) => { if (e.pointerType === 'mouse') select(e.target.closest('[data-fg-sel]')); });
    $('#canvas').addEventListener('pointerleave', () => select(null));
    $$('[data-nav]').forEach((row) => {
      const card = $('#' + row.dataset.nav + ' [data-fg-sel]');
      row.setAttribute('role', 'button'); row.tabIndex = 0;
      row.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); row.click(); } });
      row.addEventListener('pointerenter', () => select(card));
      row.addEventListener('pointerleave', () => select(null));
    });
  }

  // Drag by pointer. move(dx, dy, e) runs once the pointer has travelled 5px, and end(moved, e) always runs.
  function drag(el, move, end) {
    el.addEventListener('pointerdown', (e) => {
      if (e.button || !e.isPrimary) return;
      let moved = false;
      const on = (m) => {
        if (m.pointerId !== e.pointerId) return;
        const dx = m.clientX - e.clientX, dy = m.clientY - e.clientY;
        if (!moved && Math.hypot(dx, dy) < 5) return;
        moved = true; move(dx, dy, m);
      };
      const off = (m) => {
        if (m.pointerId !== e.pointerId) return;
        removeEventListener('pointermove', on); removeEventListener('pointerup', off); removeEventListener('pointercancel', off);
        if (moved) { // the click that follows a drag is not a click; caught on window so the page loader never sees it
          const kill = (c) => { c.preventDefault(); c.stopImmediatePropagation(); };
          addEventListener('click', kill, true); setTimeout(() => removeEventListener('click', kill, true), 0);
        }
        end(moved, m);
      };
      addEventListener('pointermove', on); addEventListener('pointerup', off); addEventListener('pointercancel', off);
    });
  }

  function portrait() {
    const photo = $('#fg-photo'), avatar = $('pf-avatar', photo), tabs = $$('[data-fg-variant]'), stickers = $$('.fg-stk');
    const home = (s) => { s.style.transform = ''; s._at = null; };
    const show = (v) => {
      if (photo.dataset.variant === v) return;
      photo.dataset.variant = v; press(tabs, tabs.find((b) => b.dataset.fgVariant === v));
      stickers.forEach(home);
      const peer = $('.fg-peer'); if (peer) peer.remove();
    };
    tabs.forEach((b) => b.addEventListener('click', () => show(b.dataset.fgVariant)));
    stickers.forEach((s) => {
      drag(s, (dx, dy) => {
        const [x, y] = s._at || [0, 0];
        s.classList.add('held'); s.style.transform = `translate(${x + dx}px,${y + dy}px)`; s._to = [x + dx, y + dy];
      }, (moved, e) => {
        s.classList.remove('held');
        if (!moved) return;
        const r = photo.getBoundingClientRect();
        const hit = e.type === 'pointerup' && e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom;
        if (hit && photo.dataset.variant === 'photo') { s._at = s._to; return; } // sticks to the photo
        if (hit) avatar.wear(s.dataset.look);
        home(s);
      });
      s.addEventListener('click', () => { show('cartoon'); avatar.wear(s.dataset.look); });
    });
  }

  // On arrival, a named cursor selects the portrait and then points at the variant switch.
  function peer() {
    if (reduce.matches || innerWidth < 880) return;
    const card = $('#s0 [data-fg-sel]'), frame = $('.fg-frame'), tab = $('[data-fg-variant="cartoon"]');
    const el = card.appendChild(make('<div class="fg-peer" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 18 18"><path d="M3 3 L15.4 7.3 L9.9 9.9 L7.3 15.4 Z" fill="#155DFC" stroke="#fff" stroke-width="4" stroke-linejoin="round" paint-order="stroke"/></svg><span>abhikant</span></div>'));
    addEventListener('resize', () => el.remove(), { once: true }); // its path is measured once
    const c = card.getBoundingClientRect(), f = frame.getBoundingClientRect(), t = tab.getBoundingClientRect();
    const at = (x, y) => `translate(${x - c.left}px,${y - c.top}px)`;
    const start = at(f.left - 160, f.bottom + 60), corner = at(f.left + 8, f.top + 8), rest = at(t.right - 14, t.bottom - 8);
    el.animate([{ opacity: 0, transform: start }, { opacity: 1, offset: .25 }, { opacity: 1, transform: corner }], { duration: 1000, delay: 900, easing: INOUT, fill: 'both' }).finished.then(() => {
      if (!el.isConnected) return;
      select(frame);
      return el.animate([{ opacity: 1, transform: corner }, { opacity: 1, transform: rest }], { duration: 900, delay: 700, easing: INOUT, fill: 'both' }).finished;
    }).then(() => { if (!frame.matches(':hover')) select(null); }).catch(() => {});
  }

  // vinyl.js draws the peel; this slaps the stickers on when their role scrolls in, and moves the link.
  function brands() {
    $$('.pf-brand .pf-sticker').forEach((a) => {
      const row = a.closest('[data-reveal]'), nth = $$('.pf-sticker', row).indexOf(a);
      let x, y;
      a.addEventListener('pointerdown', () => { x = a.offsetLeft; y = a.offsetTop; row.style.zIndex = 5; }); // above the rows below while it travels
      a.addEventListener('dragstart', (e) => e.preventDefault());
      drag(a, (dx, dy) => { a.style.left = x + dx + 'px'; a.style.top = y + dy + 'px'; }, () => {});
      if (reduce.matches) return;
      a.style.opacity = 0;
      onSeen(row, () => {
        a.style.opacity = '';
        a.animate([{ opacity: 0, transform: 'translateY(-30px) rotate(6deg) scale(1.5)' }, { opacity: 1, transform: 'translateY(3px) scale(.95)', offset: .55 }, { opacity: 1, transform: 'none' }], { duration: 520, delay: 260 + nth * 110, easing: OUT, fill: 'backwards' });
      });
    });
  }

  // The same cutoff as JEV_MIN_PROB in the real inbox sorter.
  function cutoff() {
    const box = $('#fg-flow'), input = $('#fg-conf'), sure = $('#fg-sure'), verdict = $('#fg-verdict');
    const set = (v) => {
      const pass = v >= .75, text = pass ? 'Gets filed' : 'Waits for me';
      input.value = v; sure.textContent = v.toFixed(2); box.classList.toggle('sure', pass);
      if (verdict.textContent !== text) verdict.textContent = text;
      input.setAttribute('aria-valuetext', `${v.toFixed(2)}: ${text}`);
    };
    let timer = 0;
    input.addEventListener('input', () => { clearInterval(timer); set(+input.value); });
    set(.62);
    if (reduce.matches) return;
    onSeen(box, () => { // shows once that the slider changes the result
      if (input.matches(':focus')) return;
      let v = .62;
      timer = setInterval(() => { v += .01; set(+v.toFixed(2)); if (v >= .88) clearInterval(timer); }, 45);
    });
  }

  // The tools film strip: an ordinary sideways scroller that drifts by itself. Copies of the frames make it loop.
  function film() {
    const row = $('#fg-film'), btn = make('<button type="button" id="fg-film-btn">Pause</button>');
    if (!row) return;
    let from = null, over = false, seen = false, paused = false, rest = 0, x = 0, last = 0, raf = 0;
    row.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && !e.button) { e.preventDefault(); from = e.clientX + row.scrollLeft; row.setPointerCapture(e.pointerId); row.classList.add('held'); } });
    row.addEventListener('pointermove', (e) => { if (from !== null) row.scrollLeft = from - e.clientX; });
    ['pointerup', 'pointercancel'].forEach((t) => row.addEventListener(t, () => { from = null; row.classList.remove('held'); }));
    if (reduce.matches) { row.tabIndex = 0; return; }

    const frames = [...row.children];
    [0, 1].forEach(() => frames.forEach((f) => { const c = f.cloneNode(true); c.setAttribute('aria-hidden', 'true'); row.append(c); }));
    row.addEventListener('pointerenter', (e) => { over = e.pointerType === 'mouse'; });
    row.addEventListener('pointerleave', () => { over = false; });
    ['touchstart', 'touchmove', 'touchend', 'wheel'].forEach((t) => row.addEventListener(t, () => { rest = performance.now() + 2500; }, { passive: true })); // lets a swipe finish
    $('.fg-film-foot').append(btn);
    btn.addEventListener('click', () => { paused = !paused; btn.textContent = paused ? 'Play' : 'Pause'; });
    const step = (now) => {
      const dt = Math.min(50, now - last), loop = row.children[frames.length].offsetLeft - row.children[0].offsetLeft;
      last = now;
      if (Math.abs(row.scrollLeft - x) > 1) x = row.scrollLeft; // someone else moved it
      if (from === null && !over && !paused && now > rest) { x = (x + dt * .034) % loop; row.scrollLeft = x; }
      raf = seen ? requestAnimationFrame(step) : 0;
    };
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !raf) { last = performance.now(); raf = requestAnimationFrame(step); } }).observe(row);
  }

  function comments() {
    const canvas = $('#canvas'), tools = $$('[data-fg-tool]'), [move, comment] = tools;
    const to = 'mailto:' + ['abhikant5540', 'gmail.com'].join('@');
    const close = () => $$('.fg-pin.open').forEach((p) => { if ($('textarea', p).value.trim()) p.classList.remove('open'); else p.remove(); });
    const mode = (on) => {
      document.documentElement.classList.toggle('fg-commenting', on); press(tools, on ? comment : move);
      if (on) comment.setAttribute('data-toolmsg', 'Click anywhere on the page to leave a comment'); else comment.removeAttribute('data-toolmsg');
    };
    const place = (x, y, where) => { // x and y are viewport positions
      close(); mode(false);
      const c = canvas.getBoundingClientRect();
      const pin = make(`<div class="fg-pin open"><button type="button" class="fg-dot" aria-label="Your comment">You</button><div class="fg-pop" role="group" aria-label="Comment"><textarea aria-label="Your comment" placeholder="What do you think?"></textarea><p>Only you can see this until you email it.</p><div><button type="button" data-del>Delete</button><a>Email it to me</a></div></div></div>`);
      pin.style.left = x - c.left + 'px'; pin.style.top = y - c.top + 'px';
      if (x + 320 > innerWidth) pin.classList.add('left');
      const text = $('textarea', pin), send = $('a', pin);
      const link = () => { send.href = to + '?subject=' + encodeURIComponent('Comment on your ' + document.title.split(' ·')[0] + ' page') + '&body=' + encodeURIComponent(text.value + '\n\n(on the ' + where + ' section)'); };
      link(); text.addEventListener('input', link);
      $('[data-del]', pin).addEventListener('click', () => { pin.remove(); comment.focus(); });
      $('.fg-dot', pin).addEventListener('click', () => { const open = pin.classList.contains('open'); close(); if (!open) { pin.classList.add('open'); text.focus(); } });
      canvas.appendChild(pin); text.focus({ preventScroll: true });
      // a narrow screen has no room beside the pin
      const p = $('.fg-pop', pin), r = p.getBoundingClientRect(), push = r.left < 8 ? 8 - r.left : r.right > innerWidth - 8 ? innerWidth - 8 - r.right : 0;
      if (push) { p.style.marginLeft = pin.classList.contains('left') ? '' : push + 'px'; if (pin.classList.contains('left')) p.style.marginRight = -push + 'px'; p.style.top = '8px'; }
      const low = p.getBoundingClientRect().bottom - innerHeight + 8;
      if (low > 0) p.style.top = p.offsetTop - low + 'px';
    };
    const nearest = (y) => { const all = $$('section[data-frame], .wk:not([hidden])'), s = all.filter((el) => el.getBoundingClientRect().top <= y).pop() || all[0]; return $('[data-fg-sel]', s); };
    move.addEventListener('click', () => mode(false));
    comment.addEventListener('click', (e) => {
      if (document.documentElement.classList.contains('fg-commenting')) { mode(false); return; }
      if (e.detail === 0) { // from the keyboard: drop the pin on the section in view
        const card = nearest(innerHeight / 2), r = card.getBoundingClientRect();
        place(r.left + 24, Math.max(r.top + 60, 140), card.dataset.fgSel); return;
      }
      mode(true);
    });
    addEventListener('click', (e) => { // on window, ahead of the page's own link handlers
      if (!canvas.contains(e.target)) return;
      if (!document.documentElement.classList.contains('fg-commenting')) { if (!e.target.closest('.fg-pin')) close(); return; }
      e.preventDefault(); e.stopImmediatePropagation();
      place(e.clientX, e.clientY, nearest(e.clientY).dataset.fgSel);
    }, true);
    addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if ($('.fg-pin.open')) { close(); comment.focus({ preventScroll: true }); }
      mode(false);
    });
  }

  function init() {
    if (window.__aboutOn) return;
    window.__aboutOn = true;
    document.head.appendChild(make(`<style>${CSS}</style>`));
    [selection, brands, comments].forEach((f) => f());
    if (!$('#fg-photo')) return; // Work and the case studies stop here
    [portrait, cutoff, film].forEach((f) => f());
    document.fonts.ready.then(() => setTimeout(peer, 100));
  }
  if (window.__aboutReady) init(); else addEventListener('about:ready', init, { once: true });
})();
