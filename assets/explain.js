/* Small explanations inside the case studies: a live color token and a token finder (DS), a wireframe wipe (Banfield),
   a check that travels to a store ranking (Food Safety), a route that jumps between tools, then runs step by step (DWS), two bars (CPQ),
   one grid for four kinds of row and two paths in step (360 Control), an audit log with two readers and
   the words behind each label (AI Intake), and a legacy screen wipe (DWS).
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
    :is(.ex, .ex-log) button { font-family: inherit; }
    :is(.ex, .ex-log) button:active { transform: scale(.97); }
    :is(.ex, .ex-log) button:focus-visible { outline: 3px solid #155DFC; outline-offset: 2px; }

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
    .ex-wipe-dws { max-width: none; aspect-ratio: 1778 / 1428; } .ex-wipe-dws > img { left: 0; width: 100%; }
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

    /* DWS: four tools with a route that jumps, then one line of work. route() draws into .ex-route from the cards' real positions. */
    .ex-way { --route: #155DFC; position: relative; padding: 0 40px; } .ex-apart .ex-way { --route: #B42318; }
    .ex-route { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; }
    .ex-route path { fill: none; stroke: var(--route); stroke-width: 2.5; stroke-dasharray: 1; } .ex-route .ex-tip { stroke: none; fill: var(--route); }
    .ex-tools b { display: grid; place-items: center; width: 28px; height: 28px; margin-bottom: 8px; border-radius: 50%; background: #155DFC; color: #fff; font-size: 14px; line-height: 1; transition: background-color 200ms ease, color 200ms ease; }
    .ex-apart .ex-tools b { background: #B42318; } .ex-tools li.ex-dim b { background: #E4E7EC; color: #4A5565; }
    .ex-seg { display: inline-flex; gap: 2px; margin-bottom: 20px; padding: 3px; border-radius: 10px; background: #EDEEF1; }
    .ex-seg button { min-height: 44px; padding: 0 14px; border: 0; border-radius: 8px; background: none; color: #4A5565; font-size: 13.5px; font-weight: 700; transition: background-color 140ms ease, color 140ms ease, transform 140ms ${OUT}; }
    .ex-seg button[aria-pressed="true"] { background: #fff; color: #155DFC; box-shadow: 0 1px 3px rgba(16,24,40,.16); }
    .ex-tools { --gap: 14px; display: grid; gap: var(--gap); margin: 0; padding: 8px 0; list-style: none; }
    .ex-tools li { --i: 0; min-height: 64px; padding: 14px 16px; border: 1px solid #155DFC; background: #EFF6FF; font-size: 14.5px; font-weight: 700; line-height: 1.4; color: #101828; transform: translateY(calc(var(--gap) * (1.5 - var(--i)))); transition: transform 600ms ${INOUT}, background-color 600ms ease, border-color 600ms ease, border-radius 600ms ease; transition-delay: calc(var(--i) * 60ms); }
    .ex-tools li:nth-child(2) { --i: 1; } .ex-tools li:nth-child(3) { --i: 2; } .ex-tools li:nth-child(4) { --i: 3; }
    .ex-tools li:first-child { border-radius: 8px 8px 0 0; } .ex-tools li:last-child { border-radius: 0 0 8px 8px; }
    @container (min-width: 600px) {
      .ex-way { padding: 48px 0 40px; } .ex-tools { grid-template-columns: repeat(4, minmax(0, 1fr)); padding: 16px 0; }
      .ex-tools li { min-height: 112px; transform: translateX(calc(var(--gap) * (1.5 - var(--i)))); }
      .ex-tools li:first-child { border-radius: 8px 0 0 8px; } .ex-tools li:last-child { border-radius: 0 8px 8px 0; }
      .ex-apart .ex-tools li:nth-child(1) { transform: translateY(-8px) rotate(-2deg); } .ex-apart .ex-tools li:nth-child(2) { transform: translateY(10px) rotate(1.5deg); }
      .ex-apart .ex-tools li:nth-child(3) { transform: translateY(-5px) rotate(1deg); } .ex-apart .ex-tools li:nth-child(4) { transform: translateY(9px) rotate(-1.5deg); }
    }
    .ex-apart .ex-tools li { border-color: #E3B7B2; border-radius: 8px; background: #FEF6F5; transform: none; }
    .ex-says { display: grid; } .ex-says > * { grid-area: 1 / 1; } /* both notes hold their space, so switching never moves the page */
    .ex .ex-when-apart, .ex-apart .ex-when-joined { visibility: hidden; } .ex-apart .ex-when-apart { visibility: visible; }
    @container (max-width: 420px) { .ex-duo { display: grid; grid-template-columns: 1fr 1fr; } .ex-duo button { padding: 0 4px; font-size: 13px; } }

    /* CPQ: two bars on one scale */
    .ex-bars { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 12px 16px; align-items: center; margin: 0; font-size: 14.5px; color: #364153; }
    .ex-bars dd { display: flex; align-items: center; gap: 12px; margin: 0; padding-right: 68px; }
    .ex-bars i { flex: none; width: 100%; height: 32px; border-radius: 4px; background: #98A2B3; transform-origin: left; transition: transform 700ms ${OUT}; }
    .ex-bars b { flex: none; color: #101828; white-space: nowrap; transition: opacity 300ms ease 500ms; }
    .ex-bars .ex-after i { width: 55.56%; background: #00704B; transition-delay: 250ms; } .ex-bars .ex-after b { color: #00704B; transition-delay: 750ms; }
    .ex-wait .ex-bars i { transform: scaleX(0); } .ex-wait .ex-bars b { opacity: 0; }

    /* 360 Control: one grid, four kinds of row. Search and filter stay on when the tab changes. */
    .ex-seg { flex-wrap: wrap; }
    .ex-frame { min-height: 306px; /* holds its height, so filtering never moves the page */ border: 1px solid #E2E4E9; border-radius: 8px; overflow: hidden; color: #101828; }
    .ex-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; padding: 12px 14px; border-bottom: 1px solid #E2E4E9; background: #FAFBFC; }
    .ex-bar input { flex: 1 1 140px; min-width: 0; max-width: 240px; height: 44px; padding: 0 12px; border: 1px solid #8A93A3; border-radius: 8px; background: #fff; color: #101828; font: 500 16px/1 Manrope, sans-serif; }
    .ex-bar input:focus-visible { outline: 3px solid #155DFC; outline-offset: 1px; }
    .ex-filter { min-height: 44px; padding: 0 14px; border: 1px solid #D5D9E0; border-radius: 8px; background: #fff; color: #364153; font-size: 13.5px; font-weight: 700; transition: transform 140ms ${OUT}, border-color 140ms ease, background-color 140ms ease, color 140ms ease; }
    .ex-filter[aria-pressed="true"] { border-color: #155DFC; background: #EFF6FF; color: #155DFC; }
    .ex-count { margin-left: auto; font: 12px/1.4 ${MONO}; color: #5B6577; white-space: nowrap; }
    .ex-grid table { display: none; width: 100%; table-layout: fixed; border-collapse: collapse; font-size: 14px; text-align: left; }
    .ex-grid caption { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
    .ex-grid:not([data-tab]) [data-ex-view="users"], .ex-grid[data-tab="users"] [data-ex-view="users"], .ex-grid[data-tab="cards"] [data-ex-view="cards"], .ex-grid[data-tab="transactions"] [data-ex-view="transactions"], .ex-grid[data-tab="logs"] [data-ex-view="logs"] { display: table; }
    .ex-grid th { padding: 10px 14px; border-bottom: 1px solid #E2E4E9; font: 600 12px/1.4 ${MONO}; color: #5B6577; }
    .ex-grid td { height: 48px; padding: 0 14px; border-bottom: 1px solid #F1F2F5; overflow-wrap: anywhere; line-height: 1.3; }
    .ex-grid td:first-child { font-weight: 700; } .ex-grid tr.ex-hide { display: none; }
        .ex-st { display: inline-block; padding: 3px 9px; border-radius: 999px; background: #F1F2F5; color: #4A5565; font-size: 12px; font-weight: 700; line-height: 1.4; }
    .ex-st-ok { background: #E6F6F0; color: #00704B; } .ex-st-warn { background: #FFFAEB; color: #93370D; }
    .ex-none { display: none; margin: 0; padding: 28px 14px; font-size: 14px; color: #4A5565; } .ex-empty .ex-none { display: block; }
    @container (max-width: 520px) { .ex-grid :is(th, td):nth-child(3) { display: none; } .ex-grid table { font-size: 13px; } .ex-grid :is(th, td) { padding-inline: 6px; } .ex-grid :is(th, td):first-child { padding-left: 12px; } .ex-grid td { height: 52px; } .ex-frame { min-height: 390px; } .ex-grid .ex-seg { display: grid; grid-template-columns: 1fr 1fr; } }

    /* AI Intake: one log, two readers */
    .ex-log td, .ex-log th { transition: opacity 240ms ease, background-color 240ms ease; }
    .ex-log .ex-note span { display: none; } .ex-log:not([data-read]) .ex-when-idle, .ex-log[data-read="across"] .ex-when-across, .ex-log[data-read="down"] .ex-when-down { display: inline; }
    .ex-log[data-read="down"] :is(td, th):not(:nth-child(3), :nth-child(4)) { opacity: .4; }
    .ex-log[data-read="down"] :is(td, th):is(:nth-child(3), :nth-child(4)) { background: #F5F8FF; }
    .ex-log[data-read="down"] tr:last-child td:is(:nth-child(3), :nth-child(4)) { background: #FEE4E2; }
    .ex-log[data-read="across"] tbody td:first-child { box-shadow: inset 3px 0 0 #155DFC; }
    .ex-reason { padding: 2px 6px; margin-left: -2px; border-radius: 4px; transition: background-color 240ms ease; }
    .ex-log[data-read="across"] .ex-reason { background: #DBE8FF; color: #1E3A8A !important; }

    @media (max-width: 520px) { .ex-log .ex-seg { display: grid; grid-template-columns: 1fr 1fr; } .ex-log .ex-seg button { padding: 0 4px; font-size: 13px; } }

    /* DS: parts and tokens point at each other. Values match the token export on the page. */
    .ex-spec-in { display: grid; grid-template-columns: minmax(0, 1fr); gap: 20px; }
    @container (min-width: 600px) { .ex-spec-in { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); align-items: center; } }
    .ex-panel { display: grid; gap: 16px; justify-items: start; padding: 16px; border: 1px solid #D5D9E0; border-radius: 10px; background: #fff; transition: box-shadow 160ms ease; }
    .ex-panel.ex-on { box-shadow: inset 0 0 0 16px #DBE8FF; }
    .ex-panel button { position: relative; padding: 0; border: 0; background: none; color: #101828; font-size: 14px; line-height: 20px; text-align: left; cursor: pointer; outline: 2px solid transparent; outline-offset: 4px; transition: outline-color 160ms ease, transform 140ms ${OUT}; }
    .ex-panel button::after { content: ""; position: absolute; inset: -8px 0; } /* a taller tap area for the small text */
    .ex-panel button.ex-on { outline-color: #155DFC; }
    .ex-panel .ex-ai { justify-self: stretch; padding: 12px 16px; border-radius: 4px; background: #EFF6FF; }
    .ex-panel .ex-lab { font-size: 12px; font-weight: 600; } .ex-panel .ex-err { color: #D92D20; }
    .ex-panel .ex-go { padding: 12px 20px; border-radius: 4px; background: #155DFC; color: #fff; font-weight: 700; }
    .ex-toks { display: grid; gap: 2px; }
    .ex-toks button { display: flex; align-items: center; gap: 10px; min-height: 44px; padding: 0 12px; border: 0; border-radius: 8px; background: none; color: #364153; font: 500 13px/1.3 ${MONO}; text-align: left; transition: background-color 160ms ease, color 160ms ease, transform 140ms ${OUT}; }
    .ex-toks button.ex-on { background: #EFF6FF; color: #1249CC; } .ex-toks span { margin-left: auto; color: #5B6577; white-space: nowrap; }
    .ex-toks i { flex: none; width: 14px; height: 14px; box-sizing: border-box; border: 1px solid rgba(16,24,40,.18); border-radius: 4px; } .ex-toks .ex-num { border-style: dashed; border-color: #8A93A3; }
    @container (max-width: 420px) { .ex-toks button { gap: 8px; padding: 0 6px; font-size: 12px; } }

    /* AI Intake: the customer's words behind each label. High is on in the markup, so the page works without this file. */
    .ex-said { margin: 0 0 24px; font-size: 21px; font-weight: 700; line-height: 1.75; color: #101828; }
    .ex-said span { --hl: transparent; padding: 2px 3px; margin: 0 -3px; border-radius: 4px; background: linear-gradient(var(--hl), var(--hl)) no-repeat 0 0 / 0 100%; transition: background-size 280ms ${OUT}; }
    .ex-words[data-on="high"] [data-in~="high"] { --hl: #C3F0DA; background-size: 100% 100%; } .ex-words[data-on="medium"] [data-in~="medium"] { --hl: #FBE48A; background-size: 100% 100%; } .ex-words[data-on="low"] [data-in~="low"] { --hl: #FBCFCF; background-size: 100% 100%; }
    .ex-words [data-in] ~ [data-in] { transition-delay: 60ms; } .ex-words.ex-wait [data-in] { background-size: 0 100%; }
    .ex-lab3 { display: grid; grid-template-columns: 110px 1fr 1fr; gap: 12px 28px; align-items: start; padding: 22px 0; border-top: 1px solid #D5D8DF; transition: box-shadow 200ms ease; }
    .ex-lab3 button { position: relative; padding: 3px 9px; border: 0; border-radius: 4px; font-family: inherit; font-size: 13px; font-weight: 800; line-height: 1.5; cursor: pointer; transition: transform 140ms ${OUT}, box-shadow 160ms ease; }
    .ex-lab3 button::after { content: ""; position: absolute; inset: -11px -12px; } /* 44px tap area */
    .ex-lab3 button[aria-pressed="true"] { box-shadow: 0 0 0 2px #fff, 0 0 0 4px currentColor; } .ex-lab3 button:active { transform: scale(.97); } .ex-lab3 button:focus-visible { outline: 3px solid #155DFC; outline-offset: 5px; }

    /* 360 Control: the old and new path, one step at a time. Rows line up through subgrid. */
    .ex-steps { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-bottom: 16px; }
    .ex-steps button { min-height: 44px; padding: 0 16px; border: 0; border-radius: 8px; background: #155DFC; color: #fff; font: 700 14px/1 Manrope, sans-serif; cursor: pointer; transition: transform 140ms ${OUT}, background-color 140ms ease; }
    .ex-steps button:active { transform: scale(.97); } .ex-steps button:focus-visible { outline: 3px solid #101828; outline-offset: 2px; } .ex-steps span { font: 12px/1.4 ${MONO}; color: #5B6577; }
    .ex-path { margin: 28px 0; } .ex-two { display: grid; gap: 20px; }
    .ex-two > div { border: 1px solid #ECEDF1; border-radius: 10px; padding: 24px 28px; }
    .ex-two ol { margin: 0; padding: 0 0 0 30px; font-size: 14.5px; line-height: 1.65; color: #4A5565; }
    .ex-two li { position: relative; padding: 4px 0; transition: opacity 240ms ease, color 240ms ease; }
    .ex-two li::before { content: ""; position: absolute; left: -30px; top: 0; bottom: 0; width: 3px; background: var(--c); transform: scaleY(0); transform-origin: top; transition: transform 320ms ${OUT}; }
    .ex-path[data-step] li { opacity: .55; } .ex-path[data-step] li.ex-past { opacity: .75; } .ex-path[data-step] li.ex-now { opacity: 1; color: #101828; }
    .ex-two li:is(.ex-past, .ex-now)::before { transform: none; }
    @media (min-width: 880px) {
      .ex-two { grid-template-columns: 1fr 1fr; grid-template-rows: repeat(6, auto); gap: 0 20px; }
      .ex-two > div, .ex-two ol { display: grid; grid-row: span 6; grid-template-rows: subgrid; } .ex-two ol { grid-row: span 5; }
    }
    @media (max-width: 879px) { .ex-two { gap: 12px; } .ex-two > div { padding: 18px; } .ex-path[data-step] ol { display: grid; } .ex-path[data-step] li { grid-area: 1 / 1; visibility: hidden; opacity: 0; transition: none; } .ex-path[data-step] li.ex-now { visibility: visible; opacity: 1; } } /* phones: only the current pair, so both fit */
    @media (max-width: 879px) { .ex-lab3 { grid-template-columns: minmax(0, 1fr); gap: 10px; } .ex-said { font-size: 18px; } }
    @media (hover: hover) and (pointer: fine) { .ex-steps button:hover { background: #1249CC; } }
    @media (prefers-reduced-motion: reduce) { .ex-words *, .ex-path * { transition: none !important; } :is(.ex-lab3, .ex-steps) button:active { transform: none; } }

    .ex-wait *, .ex-wait *::after { transition: none !important; }
    @media (max-width: 879px) { .ex { padding: 20px 18px; } }
    @media (hover: hover) and (pointer: fine) { .ex-sw button:hover { border-color: #101828; } .ex-seg button:not([aria-pressed="true"]):hover { color: #155DFC; } .ex-filter:hover { border-color: #155DFC; } }
    @media (prefers-reduced-motion: reduce) { .ex, .ex *, .ex-log * { transition: none !important; } :is(.ex, .ex-log) button:active { transform: none; } }`;
  document.head.appendChild(style);

  function setTools(box, apart) {
    box.classList.toggle('ex-apart', apart);
    box.querySelectorAll('[data-ex-tools]').forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.exTools === 'apart') === apart)));
    route(box, true);
  }

  // Before: 1 to 3, back to 2, then 4. After: 1, 2, 3, 4. Wide: the route runs above the cards (back jumps below). Phone: left (back jumps right).
  function route(box, animate) {
    const svg = box.querySelector('.ex-route'), cards = [...box.querySelectorAll('.ex-tools li')], apart = box.classList.contains('ex-apart');
    const tall = cards[1].offsetTop > cards[0].offsetTop + 9, gap = 14;
    (box.exTimers || []).forEach(clearTimeout); box.exTimers = [];
    const at = (i, side) => {
      const c = cards[i], x = c.offsetLeft, y = c.offsetTop, slide = apart ? 0 : gap * (1.5 - i), tilt = apart && !tall ? [-8, 10, -5, 9][i] : 0;
      if (tall) return [side < 0 ? x - 7 : x + c.offsetWidth + 7, y + slide + c.offsetHeight / 2];
      return [x + slide + c.offsetWidth / 2, side < 0 ? y + tilt - 9 : y + tilt + c.offsetHeight + 9];
    };
    const legs = apart ? [[0, 2, -1, 60], [2, 1, 1, 44], [1, 3, -1, 60]] : [[0, 1, -1, 0], [1, 2, -1, 0], [2, 3, -1, 0]];
    svg.innerHTML = legs.map(([from, to, side, h]) => {
      let a = at(from, side), b = at(to, side);
      if (!apart) { const k = tall ? 1 : 0; a[k ^ 1] -= 12; b[k ^ 1] -= 12; a[k] += 10; b[k] -= 10; } // a straight run beside the cards, with a break at each step
      if (tall) h *= .6;
      const c = ([x, y]) => (tall ? [x + side * h, y] : [x, y + side * h]), t = apart ? (tall ? (side < 0 ? 0 : 180) : side < 0 ? 90 : 270) : (tall ? 90 : 0);
      return `<path pathLength="1" d="M${a} C${c(a)} ${c(b)} ${b}"/><path class="ex-tip" d="M5 0l-11-6v12z" transform="translate(${b}) rotate(${t})"/>`;
    }).join('');
    if (!animate || reduce) { cards.forEach((c) => c.classList.remove('ex-dim')); return; }
    cards.forEach((c, i) => c.classList.toggle('ex-dim', i > 0));
    const lines = svg.querySelectorAll('path:not(.ex-tip)'), tips = svg.querySelectorAll('.ex-tip');
    legs.forEach(([, to], i) => {
      const delay = 650 + i * 520;
      lines[i].animate({ strokeDashoffset: [1, 0] }, { delay, duration: 420, easing: INOUT, fill: 'backwards' });
      lines[i].animate({ opacity: [0, 1] }, { delay, duration: 60, fill: 'backwards' });
      tips[i].animate({ opacity: [0, 1] }, { delay: delay + 340, duration: 100, fill: 'backwards' });
      box.exTimers.push(setTimeout(() => cards[to].classList.remove('ex-dim'), delay + 380));
    });
  }

  // ---- 360 Control: one grid ----
  const enter = (rows) => { if (!reduce) rows.forEach((r, i) => r.animate({ opacity: [0, 1], transform: ['translateY(6px)', 'none'] }, { duration: 200, delay: i * 30, easing: OUT, fill: 'backwards' })); };
  function grid(box, moved) {
    const table = box.querySelector(`[data-ex-view="${box.dataset.tab || 'users'}"]`), rows = [...table.tBodies[0].rows];
    const words = box.querySelector('input').value.trim().toLowerCase(), review = box.querySelector('[data-ex-review]').getAttribute('aria-pressed') === 'true';
    const fresh = rows.filter((r) => {
      const text = r.textContent.toLowerCase(), was = r.classList.contains('ex-hide'), hide = !text.includes(words) || (review && !text.includes('needs review'));
      r.classList.toggle('ex-hide', hide);
      return !hide && (was || moved);
    });
    const left = rows.filter((r) => !r.classList.contains('ex-hide')).length;
    box.querySelector('.ex-count').textContent = `${left} of ${rows.length}`;
    box.classList.toggle('ex-empty', !left);
    enter(fresh);
  }

  // ---- AI Intake: one log, two readers ----
  function read(b) {
    const box = b.closest('.ex-log'), how = box.dataset.read === b.dataset.exRead ? '' : b.dataset.exRead; // a second press puts the table back
    if (how) box.dataset.read = how; else delete box.dataset.read;
    box.querySelectorAll('[data-ex-read]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.exRead === how)));
    const table = box.querySelector('table'), rows = [...table.tBodies[0].rows];
    rows.forEach((r) => r.getAnimations().forEach((a) => a.cancel()));
    table.parentElement.scrollTo({ left: how === 'down' ? table.rows[0].cells[2].offsetLeft - 16 : 0, behavior: reduce ? 'auto' : 'smooth' }); // phones: bring the two columns in
    if (how === 'across' && !reduce) rows.forEach((r, i) => r.animate({ opacity: [.3, 1] }, { duration: 240, delay: 120 + i * 320, easing: 'ease', fill: 'backwards' }));
  }

  // ---- DS: parts and tokens ----
  const list = (a) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);
  function point(el) {
    const box = el.closest('.ex-spec'), token = el.dataset.exToken, uses = token ? [token] : el.dataset.exUses.split(' ');
    const parts = [...box.querySelectorAll('[data-ex-uses]')].filter((p) => (token ? p.dataset.exUses.split(' ').includes(token) : p === el));
    box.querySelectorAll('[data-ex-uses]').forEach((p) => p.classList.toggle('ex-on', parts.includes(p)));
    box.querySelectorAll('[data-ex-token]').forEach((t) => t.classList.toggle('ex-on', uses.includes(t.dataset.exToken)));
    const names = parts.map((p, i) => (i ? p.dataset.exName[0].toLowerCase() + p.dataset.exName.slice(1) : p.dataset.exName));
    const text = `${list(names)} ${parts.length > 1 ? 'use' : 'uses'} ${list(uses)}.`, say = box.querySelector('[data-ex-say]');
    if (say.textContent !== text) say.textContent = text;
  }
  const PART = '.ex-spec [data-ex-uses], .ex-spec [data-ex-token]';
  document.addEventListener('pointerover', (e) => { const el = e.pointerType === 'mouse' && e.target.closest(PART); if (el) point(el); });
  document.addEventListener('focusin', (e) => { const el = e.target.closest(PART); if (el) point(el); });

  // ---- AI Intake: words behind a label ----
  function say(row) {
    const box = row.closest('.ex-words'), on = row.dataset.exLabel;
    if (box.dataset.on === on) return;
    box.dataset.on = on;
    box.querySelectorAll('[data-ex-label]').forEach((r) => r.querySelector('button').setAttribute('aria-pressed', String(r === row)));
  }
  const LABEL = '.ex-words [data-ex-label]';
  document.addEventListener('pointerover', (e) => { const r = e.pointerType === 'mouse' && e.target.closest(LABEL); if (r) say(r); });
  document.addEventListener('focusin', (e) => { const r = e.target.closest(LABEL); if (r) say(r); });

  // ---- 360 Control: old and new path together ----
  function step(b) {
    const box = b.closest('.ex-path'), lists = [...box.querySelectorAll('ol')], total = lists[0].children.length;
    const n = (+box.dataset.step || 0) + 1, done = n > total;
    if (done) delete box.dataset.step; else box.dataset.step = n;
    lists.forEach((l) => [...l.children].forEach((li, i) => { li.classList.toggle('ex-now', !done && i === n - 1); li.classList.toggle('ex-past', !done && i < n - 1); }));
    b.textContent = done ? 'Follow one limit change' : n === total ? 'Show all steps' : 'Next step';
    box.querySelector('.ex-steps span').textContent = done ? 'five steps each' : `step ${n} of ${total}`;
    box.querySelector('[aria-live]').textContent = done ? '' : `Old path: ${lists[0].children[n - 1].textContent} New path: ${lists[1].children[n - 1].textContent}`;
  }

  document.addEventListener('click', (e) => {
    const s = e.target.closest && e.target.closest('[data-ex-step], .ex-words [data-ex-label] button');
    if (s) { if (s.hasAttribute('data-ex-step')) step(s); else say(s.closest(LABEL)); return; }
    const b = e.target.closest && e.target.closest('[data-ex-color], [data-ex-tools], [data-ex-tab], [data-ex-review], [data-ex-read], [data-ex-uses], [data-ex-token]');
    if (!b) return;
    const box = b.closest('.ex');
    if (b.dataset.exRead) { read(b); return; }
    if (b.dataset.exUses || b.dataset.exToken) { point(b); return; }
    if (b.dataset.exReview) { b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); grid(box); return; }
    if (b.dataset.exTab) {
      const moved = (box.dataset.tab || 'users') !== b.dataset.exTab;
      box.dataset.tab = b.dataset.exTab;
      box.querySelectorAll('[data-ex-tab]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      grid(box, moved); return;
    }
    if (b.dataset.exTools) { box.dataset.exTouched = '1'; setTools(box, b.dataset.exTools === 'apart'); return; }
    box.style.setProperty('--tok', b.dataset.exColor);
    box.querySelector('[data-ex-value]').textContent = b.dataset.exColor;
    box.querySelectorAll('[data-ex-color]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  });
  document.addEventListener('input', (e) => {
    const g = e.target.closest && e.target.closest('.ex-grid');
    if (g) { grid(g); return; }
    const box = e.target.closest && e.target.closest('.ex-wipe');
    if (!box) return;
    box.getAnimations().forEach((a) => a.cancel()); // the visitor takes over from the nudge
    box.style.setProperty('--pos', e.target.value + '%');
  });

  const play = {
    wait: (el) => { el.classList.add('ex-play'); el.classList.remove('ex-wait'); },
    tools: (el) => setTimeout(() => { if (!el.dataset.exTouched) setTools(el, false); }, 4200, setTools(el, true)), // the jumps play first, then the straight run
    wipe: (el) => { if (!el.style.getPropertyValue('--pos')) el.animate({ '--pos': ['50%', '62%', '50%'] }, { duration: 600, easing: 'ease-in-out' }); },
  };
  function init() {
    document.querySelectorAll('.ex-way').forEach((w) => { let width; new ResizeObserver(() => { if (w.offsetWidth && w.offsetWidth !== width) { width = w.offsetWidth; route(w.closest('.ex')); } }).observe(w); });
    if (reduce || !window.IntersectionObserver) return;
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      play[e.target.dataset.ex](e.target);
    }), { threshold: 0.55 });
    document.querySelectorAll('[data-ex]').forEach((el) => {
      if (el.dataset.ex === 'wait') el.classList.add('ex-wait');
      io.observe(el);
    });
  }
  if (window.__aboutReady) init(); else addEventListener('about:ready', init, { once: true });
})();
