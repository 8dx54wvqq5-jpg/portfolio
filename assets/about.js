/* The working parts of the About page (Work and the case studies use the selection and comments, Work also the stickers): frame selection, portrait variants and stickers, brand stickers,
   AI control desk and balance, tools viewer, comments. The page fires about:ready once support.js has rendered it.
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

    .fg-desk-pic { position: relative; aspect-ratio: 2/1; overflow: hidden; border-radius: 10px; background: #D6D1C8 0 0 / 500% 500% no-repeat; } .fg-desk-pic i { position: absolute; top: 22%; height: 58%; cursor: pointer; }
    .fg-desk-keys { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-top: 16px; } .fg-desk-keys button { padding: 12px 14px; border: 0; border-radius: 10px; background: none; font-family: inherit; font-size: 13.5px; font-weight: 500; line-height: 1.5; text-align: left; color: #5B6577; cursor: pointer; transition: background-color 150ms ease; }
    .fg-desk-keys b { display: block; font-size: 16px; font-weight: 700; color: #101828; } .fg-desk-keys button[aria-pressed="true"] { background: #EEF1F6; color: #4A5565; } .fg-desk-more { display: none; }
    .fg-desk-say { max-width: 58ch; min-height: 81px; margin: 20px 14px 0; font-size: 18px; line-height: 1.5; color: #101828; }
    .fg-sorter { margin-top: 56px; padding-top: 48px; border-top: 1px solid #E2E4E9; } .fg-sorter h3 { margin: 0 0 10px; font-family: 'Fraunces', serif; font-size: 25px; font-weight: 600; line-height: 1.2; letter-spacing: -.01em; color: #101828; } .fg-sorter-lead { max-width: 62ch; margin: 0 0 32px; font-size: 15px; line-height: 1.7; color: #4A5565; }
    .fg-beam-pic { position: relative; aspect-ratio: 20/9; overflow: hidden; border-radius: 10px; background: #C9CFDB 0 0 / 500% 500% no-repeat; font-size: 16px; line-height: 1.5; font-weight: 600; color: #364153; cursor: ew-resize; touch-action: pan-y; user-select: none; -webkit-user-select: none; }
    .fg-beam-sure { position: absolute; left: 28px; top: 22px; } .fg-beam-sure b { display: block; font-family: 'Fraunces', serif; font-size: 52px; font-weight: 600; line-height: 1; letter-spacing: -.02em; font-variant-numeric: tabular-nums; color: #101828; }
    .fg-beam-end { position: absolute; left: 28px; bottom: 22px; font-weight: 700; color: #4A5565; transition: color 200ms ease; } .fg-beam-end + .fg-beam-end { left: auto; right: 28px; text-align: right; } .fg-beam-end.on { color: #101828; } .fg-beam-end small { display: block; font-size: 13px; font-weight: 500; }
    .fg-beam-bar { position: relative; display: block; margin-top: 16px; } .fg-beam-bar input { display: block; width: 100%; height: 32px; margin: 0; accent-color: #155DFC; } .fg-beam-bar i { position: absolute; left: 50%; top: 0; width: 2px; height: 32px; margin-left: -1px; background: #101828; opacity: .45; pointer-events: none; }
    .fg-wrong-h { margin: 48px 0 12px; font-size: 18px; font-weight: 800; color: #101828; } .fg-wrong { display: grid; grid-template-columns: 1fr 1fr; gap: 16px 48px; } .fg-wrong p { margin: 0; font-size: 15px; line-height: 1.6; color: #364153; } .fg-wrong b { color: #101828; } .fg-wrong a { color: #155DFC; font-weight: 700; text-decoration: none; white-space: nowrap; }


    .fg-caps { font-size: 14.5px; line-height: 1.5; }
    .fg-cap { display: block; padding: 10px 0; border-bottom: 1px solid #F1F2F5; color: #364153; text-decoration: none; transition: color 140ms ease; } .fg-cap:last-child { border: 0; }
    .fg-cap span { display: block; margin-top: 2px; font: 500 12px/1.4 'JetBrains Mono', monospace; color: #5B6577; transition: color 140ms ease, transform 180ms ${OUT}; }

    .fg-tv { padding: 10px; border-radius: 22px; background: #DDDAD3; transition: background-color 450ms ease; }
    .fg-tv-row { container-type: inline-size; display: flex; gap: 6px; height: 400px; }
    .fg-tv-b { appearance: none; position: relative; flex: 1 1 0; min-width: 0; margin: 0; padding: 0; border: 0; border-radius: 13px; overflow: hidden; background: none; color: #101828; font: inherit; text-align: left; cursor: pointer; transition: flex-grow 520ms cubic-bezier(.22,1,.36,1), height 480ms cubic-bezier(.22,1,.36,1); }
    .fg-tv-b.on { flex-grow: 13; cursor: ew-resize; touch-action: pan-y; } .fg-tv-b:not(.on):active { filter: brightness(.94); } .fg-tv-b:focus-visible { outline: 3px solid #155DFC; outline-offset: -3px; }
    .fg-tv-pic { position: absolute; top: 0; bottom: 0; left: 50%; aspect-ratio: 4 / 3; transform: translateX(-50%); } .fg-tv-pic i { position: absolute; inset: 0; background-size: 100% 1900%; background-repeat: no-repeat; }
    .fg-tv-b::after { content: ""; position: absolute; inset: auto 0 0; height: 150px; background: linear-gradient(0deg, rgba(255,255,255,.88) 55%, rgba(255,255,255,0)); transition: opacity 200ms; } .fg-tv-b.on::after { opacity: 0; }
    .fg-tv-b > b { position: absolute; z-index: 1; left: 50%; bottom: 14px; writing-mode: vertical-rl; transform: translateX(-50%) rotate(180deg); font-size: 14px; line-height: 1.3; white-space: nowrap; transition: opacity 160ms; } .fg-tv-b.on > b { opacity: 0; } .fg-tv-more { display: none; }
    .fg-tv-txt { display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: center; gap: 4px 32px; min-height: 76px; padding: 12px 14px 6px; color: #101828; } .fg-tv-txt b { font: 600 40px/1.05 Fraunces, serif; letter-spacing: -.022em; }
    .fg-tv-txt span { font-size: 16px; font-weight: 500; line-height: 1.45; } .fg-tv-txt strong { display: block; font-size: 14px; font-weight: 700; } .fg-tv-note { margin: 10px 0 0; color: #5B6577; font-size: 13px; }

    #canvas { position: relative; } html.fg-commenting #canvas, html.fg-commenting #canvas * { cursor: crosshair !important; }
    .fg-pin { position: absolute; z-index: 40; } .fg-pin.open { z-index: 41; }
    .fg-dot { position: absolute; left: 0; bottom: 0; width: 34px; height: 34px; padding: 0; border: 3px solid #fff; border-radius: 50% 50% 50% 4px; background: #009966; color: #fff; font: 700 11px/1 Manrope, sans-serif; box-shadow: 0 4px 12px rgba(16,24,40,.3); }
    .fg-pop { position: absolute; left: 42px; top: -34px; width: 260px; box-sizing: border-box; padding: 12px; border: 1px solid #E2E4E9; border-radius: 12px; background: #fff; box-shadow: 0 16px 40px rgba(16,24,40,.2); transform-origin: 0 20px; transition: opacity 160ms ease, transform 180ms ${OUT}; }
    .fg-pin.left .fg-pop { left: auto; right: 8px; transform-origin: 100% 20px; } .fg-pin:not(.open) .fg-pop { display: none; }
    @starting-style { .fg-pop { opacity: 0; transform: scale(.96); } }
    .fg-pop textarea { width: 100%; height: 68px; box-sizing: border-box; padding: 8px 10px; border: 1px solid #C9CDD6; border-radius: 8px; resize: vertical; font: 500 16px/1.4 Manrope, sans-serif; color: #101828; }
    .fg-pop p { margin: 6px 0 10px; font-size: 12.5px; line-height: 1.4; color: #5B6577; } .fg-pop div { display: flex; justify-content: space-between; align-items: center; }
    .fg-pop a { padding: 9px 14px; border-radius: 8px; background: #155DFC; color: #fff; font-size: 13px; font-weight: 800; text-decoration: none; } .fg-pop [data-del] { padding: 9px 4px; border: 0; background: none; color: #5B6577; font: 700 13px/1 Manrope, sans-serif; }

    :is(.fg-pop textarea, .fg-stk, .fg-seg button, .fg-dot, .pf-brand a, .fg-desk-keys button, .fg-beam-bar input):focus-visible { outline: 3px solid #155DFC; outline-offset: 3px; }
    @media (hover: hover) and (pointer: fine) {
      .fg-stk:not(.held):hover { scale: 1.06; } .fg-tool:hover { background: #2A2E37; } .fg-seg button:hover { color: #155DFC; }
      .fg-cap:hover, .fg-cap:hover span { color: #155DFC; } .fg-cap:hover span { transform: translateX(4px); }
    }
    @media (max-width: 879px) {
      .fg-photo { max-width: 340px; } .fg-tray, .fg-prop { max-width: 340px; }
      .fg-role { justify-items: start; } .fg-brands { gap: 14px; } .fg-seg button { min-height: 40px; }
      .fg-sorter { margin-top: 40px; padding-top: 36px; } .fg-sorter h3 { font-size: 22px; } .fg-beam-pic { font-size: 13px; } .fg-beam-sure { left: 14px; top: 8px; } .fg-beam-sure b { display: inline; margin-left: 4px; font-size: 21px; } .fg-beam-end { left: 14px; bottom: 7px; } .fg-beam-end + .fg-beam-end { right: 14px; } .fg-beam-end small { display: none; }
      .fg-desk-keys { grid-template-columns: 1fr 1fr; } .fg-desk-keys button { padding: 10px; } .fg-desk-say { min-height: 156px; margin-inline: 10px; font-size: 17px; } .fg-wrong { grid-template-columns: 1fr; }
      .fg-tv-row { flex-direction: column; height: auto; gap: 5px; } .fg-tv-b { flex: none; height: 44px; } .fg-tv-b.on { height: min(75cqw, 400px); }
      .fg-tv-pic { top: 50%; bottom: auto; left: 0; right: 0; transform: translateY(-50%); } .fg-tv-b::after { inset: 0 auto 0 0; width: 160px; height: auto; background: linear-gradient(90deg, rgba(255,255,255,.9) 52%, rgba(255,255,255,0)); }
      .fg-tv-b > b { left: 14px; bottom: auto; top: 50%; writing-mode: horizontal-tb; transform: translateY(-50%); } .fg-tv-txt { grid-template-columns: 1fr; min-height: 0; padding: 12px 8px 14px; } .fg-tv-txt b { font-size: 32px; }
      .fg-sel, .fg-tool { display: none; }
    }
    @media (prefers-reduced-motion: reduce) { [class^="fg-"], [class*=" fg-"], .fg-tv-b::after, .fg-tv-b > b { transition: none !important; } }`;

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

  // The control desk: one sheet, five frames across. Frame 0 is at rest, then six frames for each control's move.
  function desk() {
    const root = $('#fg-desk');
    if (!root) return;
    const pic = $('.fg-desk-pic', root), keys = $$('.fg-desk-keys button', root), say = $('.fg-desk-say', root), STEPS = 6;
    let want = -1, shown = 0, at = 0, v = 0, raf = 0, last = 0, ready = false;
    const draw = () => { const f = Math.round(Math.max(0, Math.min(1, at)) * STEPS), i = f && shown * STEPS + f; pic.style.backgroundPosition = `${i % 5 * 25}% ${Math.floor(i / 5) * 25}%`; };
    const step = (now) => { // the old control goes back before the new one moves
      const dt = Math.min(.032, (now - last) / 1000), goal = shown === want ? 1 : 0; last = now;
      for (let k = 0; k < 2; k++) { v += (225 * (goal - at) - 30 * v) * dt / 2; at += v * dt / 2; }
      const there = Math.abs(goal - at) < .02;
      if (there && !goal) { shown = want; at = v = 0; }
      draw(); raf = there && goal ? 0 : requestAnimationFrame(step);
    };
    const run = () => { if (!ready) return; if (reduce.matches) { shown = want; at = 1; draw(); } else if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } };
    const pick = (k) => { if (k === want) return; want = k; keys.forEach((b, i) => b.setAttribute('aria-pressed', i === k)); say.textContent = $('.fg-desk-more', keys[k]).textContent; run(); };
    [[8, 20], [30, 18], [51, 18], [72, 20]].forEach(([left, width], k) => { const spot = make(`<i style="left:${left}%;width:${width}%"></i>`); spot.addEventListener('click', () => pick(k)); pic.append(spot); });
    keys.forEach((b, k) => b.addEventListener('click', () => pick(k)));
    pick(0);
    sheet(pic, '/assets/ai-desk.webp', () => { ready = true; run(); });
  }

  // The balance under it: 25 frames from left end down to right end down. 75 is JEV_MIN_PROB in the real inbox sorter.
  function beam() {
    const root = $('#fg-beam');
    if (!root) return;
    const pic = $('.fg-beam-pic', root), input = $('input', root), num = $('b', root), ends = $$('.fg-beam-end', root);
    let at = 0, goal = 0, v = 0, raf = 0, last = 0, timer = 0, drag = null;
    const draw = () => { const i = Math.round(Math.max(0, Math.min(1, at)) * 24); pic.style.backgroundPosition = `${i % 5 * 25}% ${Math.floor(i / 5) * 25}%`; };
    const step = (now) => {
      const dt = Math.min(.032, (now - last) / 1000); last = now;
      for (let k = 0; k < 2; k++) { v += (81 * (goal - at) - 18 * v) * dt / 2; at += v * dt / 2; }
      draw(); raf = Math.abs(goal - at) < .002 && Math.abs(v) < .01 ? 0 : requestAnimationFrame(step);
    };
    const set = (n, jump) => {
      input.value = n; n = +input.value; const yes = n >= 75;
      num.textContent = n + '%'; ends[0].classList.toggle('on', !yes); ends[1].classList.toggle('on', yes);
      input.setAttribute('aria-valuetext', `${n}%: ${yes ? 'gets filed' : 'waits for me'}`);
      goal = yes ? .72 + (n - 75) / 25 * .28 : (n - 50) / 24 * .28; // leans a little on each side, tips over at the line
      if (jump || reduce.matches) { at = goal; v = 0; draw(); } else if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); }
    };
    const stop = () => clearInterval(timer);
    input.addEventListener('input', () => { stop(); set(+input.value); });
    pic.addEventListener('pointerdown', (e) => { if (e.button) return; stop(); drag = { x: e.clientX, n: +input.value }; pic.setPointerCapture(e.pointerId); });
    pic.addEventListener('pointermove', (e) => { if (drag) set(Math.round(drag.n + (e.clientX - drag.x) / pic.offsetWidth * 60)); });
    ['pointerup', 'pointercancel'].forEach((t) => pic.addEventListener(t, () => { drag = null; }));
    set(62, true);
    sheet(pic, '/assets/ai-beam.webp', () => { // shows once that the slider changes the result
      if (reduce.matches || drag || +input.value !== 62 || input.matches(':focus')) return;
      let n = 62; timer = setInterval(() => { set(++n); if (n >= 88) stop(); }, 45);
    });
  }

  // Loads a sheet of frames shortly before it is needed, then calls fn once it is on screen.
  function sheet(pic, src, fn) {
    const near = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      near.disconnect(); const img = new Image();
      img.onload = () => { pic.style.backgroundImage = `url(${src})`; onSeen(pic, fn); };
      img.src = src;
    }, { rootMargin: '900px' });
    near.observe(pic);
  }

  // The tools viewer: slices, one of them open. Each picture stacks nineteen views of its object, and two layers blend the views on either side of the angle.
  function tools() {
    const root = $('#fg-tools');
    if (!root) return;
    const LAST = 18, MID = 9, row = root.firstElementChild, txt = make('<div class="fg-tv-txt"></div>'), phone = matchMedia('(max-width: 879px)'), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const cells = [...row.children].map((el) => { const pic = make('<span class="fg-tv-pic"><i></i><i></i></span>'); el.prepend(pic); return { el, i: pic.children, at: MID, v: 0, goal: MID, was: -1 }; });
    const draw = (c) => {
      const s = Math.round(clamp(c.at, 0, LAST) * 30) / 30, k = Math.min(LAST - 1, Math.floor(s)), f = clamp((s - k - .3) / .4, 0, 1);
      if (s === c.was) return;
      c.was = s; c.i[0].style.backgroundPositionY = k / LAST * 100 + '%'; c.i[1].style.backgroundPositionY = (k + 1) / LAST * 100 + '%'; c.i[1].style.opacity = f * f * (3 - 2 * f);
    };
    let cur = -1, drag = null, moved = false, wait = 0, raf = 0, last = 0;
    const step = (now) => { // a spring without overshoot, from wherever the object is
      const dt = clamp((now - last) / 1000, 0, .032); let busy = false; last = now;
      cells.forEach((c) => {
        if (Math.abs(c.goal - c.at) < .01 && Math.abs(c.v) < .01) return;
        for (let k = 0; k < 2; k++) { c.v += (100 * (c.goal - c.at) - 20 * c.v) * dt / 2; c.at += c.v * dt / 2; }
        busy = true; draw(c);
      });
      raf = busy ? requestAnimationFrame(step) : 0;
    };
    const run = () => { if (reduce.matches) cells.forEach((c) => { c.at = c.goal; c.v = 0; draw(c); }); else if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } };
    const seat = () => { if (phone.matches) cells[cur].el.after(txt); else root.append(txt); };
    const open = (k) => {
      if (k < 0 || k === cur) return;
      const c = cells[k], old = cells[cur], from = k > cur ? -7 : 7;
      if (old) { old.el.classList.remove('on'); old.el.setAttribute('aria-expanded', 'false'); old.goal = MID; c.at = MID + from; c.v = 0; }
      cur = k; c.goal = MID; c.el.classList.add('on'); c.el.setAttribute('aria-expanded', 'true'); root.style.backgroundColor = c.el.dataset.bg;
      txt.innerHTML = `<b>${$('b', c.el).textContent}</b><span>${$('.fg-tv-more', c.el).innerHTML}</span>`; seat(); draw(c); run();
    };
    const at = (e) => cells.findIndex((c) => c.el === e.target.closest('button'));
    row.addEventListener('pointerover', (e) => { clearTimeout(wait); const k = at(e); if (e.pointerType === 'mouse' && !drag && k >= 0) wait = setTimeout(() => open(k), 110); });
    row.addEventListener('pointerleave', () => clearTimeout(wait));
    row.addEventListener('click', (e) => { if (!moved) open(at(e)); moved = false; });
    row.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) open(at(e)); });
    row.addEventListener('pointerdown', (e) => { moved = false; if (at(e) === cur && !e.button) drag = { x: e.clientX, at: cells[cur].at, w: cells[cur].el.offsetWidth }; });
    row.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const c = cells[cur], x = e.clientX - drag.x;
      if (!moved && Math.abs(x) > 4) { moved = true; c.el.setPointerCapture(e.pointerId); }
      if (moved) { c.at = c.goal = clamp(drag.at + x / drag.w * 26, 0, LAST); c.v = 0; draw(c); }
    });
    ['pointerup', 'pointercancel'].forEach((t) => addEventListener(t, () => { drag = null; }));
    row.addEventListener('keydown', (e) => { const by = { ArrowRight: 3, ArrowLeft: -3 }[e.key]; if (!by || at(e) !== cur) return; e.preventDefault(); cells[cur].goal = clamp(cells[cur].goal + by, 0, LAST); run(); });
    phone.addEventListener('change', seat);
    cells.forEach(draw); open(1);
    const near = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; near.disconnect(); cells.forEach((c) => [...c.i].forEach((i) => { i.style.backgroundImage = `url(/assets/turn-${c.el.dataset.tool}.webp)`; })); }, { rootMargin: '900px' });
    near.observe(root);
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
    [portrait, desk, beam, tools].forEach((f) => f());
    document.fonts.ready.then(() => setTimeout(peer, 100));
  }
  if (window.__aboutReady) init(); else addEventListener('about:ready', init, { once: true });
})();
