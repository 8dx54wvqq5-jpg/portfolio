/* Five small explanations inside the case studies: a live color token (DS), a wireframe wipe (Banfield),
   a check that travels to a store ranking (Food Safety), four tools joining up (DWS) and two bars (CPQ).
   The markup lives in each page. Without this file, or if x-dc rebuilds the nodes, a page shows the finished state. */
(function () {
  if (window.__explainInit) return;
  window.__explainInit = true;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const OUT = 'cubic-bezier(.23,1,.32,1)', INOUT = 'cubic-bezier(.77,0,.175,1)', MONO = "'JetBrains Mono', monospace";

  const style = document.createElement('style');
  style.textContent = `
    @property --pos { syntax: '<percentage>'; inherits: true; initial-value: 50%; }
    .ex { box-sizing: border-box; container-type: inline-size; margin: 0 0 32px; padding: 24px 28px; border: 1px solid #ECEDF1; border-radius: 10px; background: #fff; }
    .ex *, .ex *::after, .ex-wipe *::after { box-sizing: border-box; }
    .ex-label { margin: 0 0 14px; font: 500 12px/1.4 ${MONO}; color: #5B6577; }
    .ex-note { margin: 16px 0 0; font-size: 14px; line-height: 1.6; color: #4A5565; }
    .ex button { font-family: inherit; }
    .ex button:active { transform: scale(.97); }
    .ex button:focus-visible { outline: 3px solid #155DFC; outline-offset: 2px; }

    /* DS: one token, five places */
    .ex-tok { --tok: #155DFC; }
    .ex-sw { display: flex; flex-wrap: wrap; gap: 8px; }
    .ex-sw button { display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding: 0 14px; border: 1px solid #D5D9E0; border-radius: 8px; background: #fff; color: #101828; font-size: 14px; font-weight: 600; transition: transform 140ms ${OUT}, border-color 140ms ease; }
    .ex-sw button[aria-pressed="true"] { border-color: #101828; box-shadow: inset 0 0 0 1px #101828; }
    .ex-sw i { width: 18px; height: 18px; border-radius: 5px; }
    .ex-code { display: block; margin: 16px 0; padding: 12px 16px; border-radius: 8px; background: #0F172A; color: #D7E3FF; font: 13px/1.6 ${MONO}; overflow-wrap: anywhere; }
    .ex-ui { display: grid; gap: 14px; padding: 20px; border-radius: 8px; background: #F4F5F7; font-size: 14px; color: #101828; }
    .ex-ui > div { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
    .ex-ui > div > * { transition: background-color 200ms ease, color 200ms ease, border-color 200ms ease; }
    .ex-btn { padding: 11px 18px; border-radius: 4px; background: var(--tok); color: #fff; font-weight: 700; }
    .ex-out { padding: 10px 17px; border: 1px solid var(--tok); border-radius: 4px; background: #fff; color: var(--tok); font-weight: 700; transition-delay: 40ms !important; }
    .ex-tag { padding: 5px 11px; border-radius: 999px; background: color-mix(in srgb, var(--tok) 9%, #fff); color: var(--tok); font-weight: 700; transition-delay: 80ms !important; }
    .ex-ok { padding: 5px 11px; border-radius: 999px; background: #E6F6F0; color: #00704B; font-weight: 700; }
    .ex-alert { flex: 1 1 100%; padding: 12px 16px; border-left: 4px solid var(--tok); background: #fff; transition-delay: 120ms !important; }
    .ex-row { flex: 1 1 100%; padding: 12px 16px; border: 1px solid var(--tok); border-radius: 4px; background: color-mix(in srgb, var(--tok) 9%, #fff); transition-delay: 160ms !important; }

    /* Banfield: wireframe wipe. The range input drives --pos, so arrow keys work.
       No value attribute in the markup: x-dc renders with React, and value= would snap back. */
    .ex-wipe { position: relative; max-width: 680px; aspect-ratio: 1920 / 2118; border: 1px solid #E2E4E9; border-radius: 8px; overflow: hidden; background: #fff; }
    .ex-wipe img { position: absolute; top: 0; left: 0; width: 100%; height: auto; }
    .ex-wipe > img { left: -2.68%; width: 102.68%; max-width: none; } /* the final screenshot has a 47px black strip on its left */
    .ex-wipe-a { position: absolute; inset: 0; clip-path: inset(0 calc(100% - var(--pos)) 0 0); }
    .ex-wipe-line { position: absolute; top: 0; bottom: 0; left: var(--pos); width: 2px; margin-left: -1px; background: #155DFC; pointer-events: none; }
    .ex-wipe-line::after { content: "\\2194"; position: absolute; top: 50%; left: 50%; width: 44px; height: 44px; margin: -22px 0 0 -22px; border-radius: 999px; background: #155DFC; color: #fff; font-size: 18px; line-height: 44px; text-align: center; box-shadow: 0 4px 12px rgba(21,93,252,.35); }
    .ex-wipe-tag { position: absolute; bottom: 12px; padding: 5px 10px; border-radius: 999px; background: rgba(16,24,40,.82); color: #fff; font: 12px/1.4 ${MONO}; pointer-events: none; }
    .ex-wipe input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: ew-resize; touch-action: pan-y; }
    .ex-wipe:has(input:focus-visible) .ex-wipe-line::after { outline: 3px solid #101828; outline-offset: 2px; }

    /* Food Safety: one check, four stops */
    .ex-stage { position: relative; }
    .ex-flow { display: grid; gap: 12px; margin: 0; padding: 0; list-style: none; }
    .ex-flow li { padding: 14px 16px; border: 1px solid #C9D6F0; border-radius: 8px; background: #F5F8FF; transition: opacity 300ms ${OUT}, transform 300ms ${OUT}; }
    .ex-flow small { display: block; font-size: 13px; line-height: 1.45; color: #4A5565; }
    .ex-flow b { display: block; margin: 4px 0; font-size: 21px; line-height: 1.2; color: #155DFC; }
    .ex-track { display: none; }
    @container (min-width: 600px) {
      .ex-flow { grid-template-columns: repeat(4, minmax(0, 1fr)); padding-top: 26px; }
      .ex-track { display: block; position: absolute; top: 5px; left: 16px; width: calc((100% + 12px) * .75); height: 4px; border-radius: 4px; background: #E2E4E9; }
      .ex-track i, .ex-track u { position: absolute; inset: 0; transition: transform 2.1s ${INOUT}; }
      .ex-track i { border-radius: 4px; background: #155DFC; transform-origin: left; }
      .ex-track u::after { content: ""; position: absolute; right: -8px; top: -6px; width: 16px; height: 16px; border: 3px solid #fff; border-radius: 50%; background: #155DFC; box-shadow: 0 1px 4px rgba(16,24,40,.35); }
      .ex-wait .ex-track i { transform: scaleX(0); } .ex-wait .ex-track u { transform: translateX(-100%); }
    }
    .ex-wait .ex-flow li { opacity: .25; transform: translateY(6px); }
    .ex-play .ex-flow li:nth-of-type(2) { transition-delay: 850ms; } .ex-play .ex-flow li:nth-of-type(3) { transition-delay: 1250ms; } .ex-play .ex-flow li:nth-of-type(4) { transition-delay: 2s; }

    /* DWS: four tools, then one line of work */
    .ex-seg { display: inline-flex; gap: 2px; margin-bottom: 20px; padding: 3px; border-radius: 10px; background: #EDEEF1; }
    .ex-seg button { min-height: 44px; padding: 0 14px; border: 0; border-radius: 8px; background: none; color: #4A5565; font-size: 13.5px; font-weight: 700; transition: background-color 140ms ease, color 140ms ease, transform 140ms ${OUT}; }
    .ex-seg button[aria-pressed="true"] { background: #fff; color: #155DFC; box-shadow: 0 1px 3px rgba(16,24,40,.16); }
    .ex-tools { --gap: 14px; display: grid; gap: var(--gap); margin: 0; padding: 8px 0; list-style: none; }
    .ex-tools li { --i: 0; min-height: 64px; padding: 14px 16px; border: 1px solid #155DFC; background: #EFF6FF; font-size: 14.5px; font-weight: 700; line-height: 1.4; color: #101828; transform: translateY(calc(var(--gap) * (1.5 - var(--i)))); transition: transform 600ms ${INOUT}, background-color 600ms ease, border-color 600ms ease, border-radius 600ms ease; transition-delay: calc(var(--i) * 60ms); }
    .ex-tools li:nth-child(2) { --i: 1; } .ex-tools li:nth-child(3) { --i: 2; } .ex-tools li:nth-child(4) { --i: 3; }
    .ex-tools li:first-child { border-radius: 8px 8px 0 0; } .ex-tools li:last-child { border-radius: 0 0 8px 8px; }
    @container (min-width: 600px) {
      .ex-tools { grid-template-columns: repeat(4, minmax(0, 1fr)); padding: 16px 0; }
      .ex-tools li { min-height: 84px; transform: translateX(calc(var(--gap) * (1.5 - var(--i)))); }
      .ex-tools li:first-child { border-radius: 8px 0 0 8px; } .ex-tools li:last-child { border-radius: 0 8px 8px 0; }
      .ex-apart .ex-tools li:nth-child(1) { transform: translateY(-8px) rotate(-2deg); } .ex-apart .ex-tools li:nth-child(2) { transform: translateY(10px) rotate(1.5deg); }
      .ex-apart .ex-tools li:nth-child(3) { transform: translateY(-5px) rotate(1deg); } .ex-apart .ex-tools li:nth-child(4) { transform: translateY(9px) rotate(-1.5deg); }
    }
    .ex-apart .ex-tools li { border-color: #E3B7B2; border-radius: 8px; background: #FEF6F5; transform: none; }
    .ex .ex-when-apart, .ex-apart .ex-when-joined { display: none; } .ex-apart .ex-when-apart { display: block; }

    /* CPQ: two bars on one scale */
    .ex-bars { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 12px 16px; align-items: center; margin: 0; font-size: 14.5px; color: #364153; }
    .ex-bars dd { display: flex; align-items: center; gap: 12px; margin: 0; padding-right: 68px; }
    .ex-bars i { flex: none; width: 100%; height: 32px; border-radius: 4px; background: #98A2B3; transform-origin: left; transition: transform 700ms ${OUT}; }
    .ex-bars b { flex: none; color: #101828; white-space: nowrap; transition: opacity 300ms ease 500ms; }
    .ex-bars .ex-after i { width: 55.56%; background: #00704B; transition-delay: 250ms; } .ex-bars .ex-after b { color: #00704B; transition-delay: 750ms; }
    .ex-wait .ex-bars i { transform: scaleX(0); } .ex-wait .ex-bars b { opacity: 0; }

    .ex-wait *, .ex-wait *::after { transition: none !important; }
    @media (max-width: 879px) { .ex { padding: 20px 18px; } }
    @media (hover: hover) and (pointer: fine) { .ex-sw button:hover { border-color: #101828; } .ex-seg button:not([aria-pressed="true"]):hover { color: #155DFC; } }
    @media (prefers-reduced-motion: reduce) { .ex, .ex * { transition: none !important; } .ex button:active { transform: none; } }`;
  document.head.appendChild(style);

  function setTools(box, apart) {
    box.classList.toggle('ex-apart', apart);
    box.querySelectorAll('[data-ex-tools]').forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.exTools === 'apart') === apart)));
  }

  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('[data-ex-color], [data-ex-tools]');
    if (!b) return;
    const box = b.closest('.ex');
    if (b.dataset.exTools) { box.dataset.exTouched = '1'; setTools(box, b.dataset.exTools === 'apart'); return; }
    box.style.setProperty('--tok', b.dataset.exColor);
    box.querySelector('[data-ex-value]').textContent = b.dataset.exColor;
    box.querySelectorAll('[data-ex-color]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  });
  document.addEventListener('input', (e) => {
    const box = e.target.closest && e.target.closest('.ex-wipe');
    if (!box) return;
    box.getAnimations().forEach((a) => a.cancel()); // the visitor takes over from the nudge
    box.style.setProperty('--pos', e.target.value + '%');
  });

  const play = {
    wait: (el) => { el.classList.add('ex-play'); el.classList.remove('ex-wait'); },
    tools: (el) => setTimeout(() => { if (!el.dataset.exTouched) setTools(el, false); }, 1400), // time to read the four tools first
    wipe: (el) => { if (!el.style.getPropertyValue('--pos')) el.animate({ '--pos': ['50%', '62%', '50%'] }, { duration: 600, easing: 'ease-in-out' }); },
  };
  function init() {
    if (reduce || !window.IntersectionObserver) return;
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      play[e.target.dataset.ex](e.target);
    }), { threshold: 0.55 });
    document.querySelectorAll('[data-ex]').forEach((el) => {
      if (el.dataset.ex === 'wait') el.classList.add('ex-wait');
      if (el.dataset.ex === 'tools') setTools(el, true);
      io.observe(el);
    });
  }
  if (window.__aboutReady) init(); else addEventListener('about:ready', init, { once: true });
})();
