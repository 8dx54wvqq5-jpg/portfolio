/* Reading tools for the case studies: a short version of the story, a bar with previous / chapters / next,
   links from the cover summary into the chapters, and one "Your call" question per study.
   The words live in each page (.st-take, .st-call, .st-go); this file only runs them.
   Pages fire about:ready once support.js has rendered them. ?view=short opens the short version. */
(function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement, OUT = 'cubic-bezier(.23,1,.32,1)';
  const make = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };
  const track = (name) => window.clarity && window.clarity('event', name);

  // Everything after a chapter's heading, except the short text and the way out of the page.
  const REST = 'section[data-frame]:not([data-st-open]) :is(h2, :has(h2)) ~ *:not(.st-take, a, [data-footer])';
  const CSS = `
    section[data-frame] { scroll-margin-top: 64px; }
    section[data-frame] > [data-fg-sel] { position: relative; overflow: visible !important; }
    button[data-nav] { width: 100%; border: 0; background: none; font-family: inherit; text-align: left; }

    .st-seg { display: inline-flex; gap: 2px; padding: 3px; border-radius: 10px; background: #EDEEF1; }
    .st-seg button { min-height: 36px; padding: 0 14px; border: 0; border-radius: 8px; background: none; color: #4A5565; font: 700 13.5px/1 Manrope, sans-serif; white-space: nowrap; transition: background-color 140ms ease, color 140ms ease, transform 140ms ${OUT}; }
    .st-seg button[aria-pressed="true"] { background: #fff; color: #155DFC; box-shadow: 0 1px 3px rgba(16,24,40,.16); }
    .st-seg span { margin-left: 4px; font-weight: 500; color: #5B6577; }
    #canvas .st-seg { margin-top: 22px; }

    .st-go { white-space: nowrap; font-weight: 700; color: #155DFC; text-decoration: none; }

    .st-take { display: none; }
    .st-short .st-take { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 16px 32px; align-items: start; }
    .st-take p { margin: 0; max-width: 56ch; font-size: 18px; line-height: 1.6; color: #364153; }
    .st-take img { width: 220px; height: 138px; box-sizing: border-box; border: 1px solid #E2E4E9; border-radius: 8px; object-fit: cover; object-position: top left; grid-row: span 2; }
    .st-more { justify-self: start; min-height: 40px; padding: 0 16px; border: 1px solid #C9D6F0; border-radius: 8px; background: #fff; color: #155DFC; font: 700 14px/1 Manrope, sans-serif; transition: transform 140ms ${OUT}, background-color 140ms ease; }
    .st-short [data-st-open] .st-take { margin-bottom: 32px; padding-bottom: 28px; border-bottom: 1px solid #ECEDF1; }
    .st-short ${REST} { display: none !important; }
    .st-short section[data-frame] { margin-top: 40px !important; } .st-short section[data-frame]:not([data-st-open]) :has(> .st-take) { padding-block: 36px !important; }

    .st-call { max-width: 660px; margin: 4px 0 36px; padding: 22px 24px 24px; border: 1.5px solid #155DFC; border-radius: 12px; background: #F5F8FF; }
    .st-call > b { display: block; margin-bottom: 8px; font: 600 12px/1.4 'JetBrains Mono', monospace; color: #155DFC; }
    .st-call > p { margin: 0 0 16px; font-size: 18px; font-weight: 700; line-height: 1.45; color: #101828; text-wrap: pretty; }
    .st-opts { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    .st-opts button { min-height: 52px; padding: 10px 16px; border: 1px solid #C9D6F0; border-radius: 10px; background: #fff; color: #101828; font: 600 14.5px/1.4 Manrope, sans-serif; text-align: left; transition: transform 140ms ${OUT}, border-color 140ms ease, background-color 140ms ease; }
    .st-opts button[aria-pressed="true"] { border-color: #155DFC; background: #155DFC; color: #fff; }
    .st-ans { font-size: 15px; line-height: 1.7; color: #364153; } .st-ans > * { display: none; }
    [data-picked] .st-ans { margin-top: 16px; } [data-picked] .st-ans .st-why, [data-picked="same"] .st-same, [data-picked="diff"] .st-diff { display: inline; }
    .st-ans strong { color: #101828; }

    #st-bar { position: fixed; left: 0; right: 0; bottom: calc(16px + env(safe-area-inset-bottom)); z-index: 95; width: max-content; max-width: calc(100vw - 32px); margin: 0 auto; display: flex; align-items: center; gap: 2px; padding: 5px; box-sizing: border-box; border-radius: 13px; background: #15171C; color: #E7E9EE; font-family: Manrope, sans-serif; box-shadow: 0 10px 30px rgba(16,24,40,.28); transition: transform 220ms ${OUT}, opacity 160ms ease, visibility 0s; }
    #st-bar.away { transform: translateY(72px); opacity: 0; visibility: hidden; transition: transform 180ms ${OUT}, opacity 140ms ease, visibility 0s 180ms; }
    #st-bar > button { height: 40px; min-width: 40px; padding: 0; border: 0; border-radius: 9px; background: none; color: inherit; font: 600 13px/1 Manrope, sans-serif; display: flex; align-items: center; justify-content: center; transition: background-color 120ms ease, transform 140ms ${OUT}; }
    #st-bar > button:disabled { color: #6A7282; } #st-bar svg { flex: none; }
    #st-bar > .st-now { width: 250px; padding: 0 12px; gap: 10px; justify-content: flex-start; } .st-now[aria-expanded="true"] { background: #2A2E37 !important; }
    .st-now i { font: 500 12px/1 'JetBrains Mono', monospace; color: #AEB4C0; } .st-now b { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; line-height: 1.4; text-align: left; font-weight: 700; }
    #st-bar > .st-seg { margin-left: 4px; background: #2A2E37; } #st-bar > .st-seg button { min-height: 34px; padding: 0 12px; font-size: 13px; color: #C9CDD6; }
    #st-bar > .st-seg button[aria-pressed="true"] { background: #155DFC; color: #fff; box-shadow: none; }
    #st-list { position: absolute; left: 0; bottom: calc(100% + 8px); width: 320px; max-width: calc(100vw - 32px); max-height: min(440px, calc(100dvh - 150px)); overflow-y: auto; overscroll-behavior: contain; box-sizing: border-box; padding: 8px; border: 1px solid #E2E4E9; border-radius: 13px; background: #fff; color: #101828; box-shadow: 0 16px 40px rgba(16,24,40,.22); transform-origin: 30% 100%; transition: opacity 140ms ease, transform 180ms ${OUT}; }
    #st-list[hidden] { display: none; } @starting-style { #st-list { opacity: 0; transform: scale(.97); } }
    #st-list a { display: flex; gap: 12px; align-items: baseline; padding: 11px 12px; border-radius: 9px; color: #364153; text-decoration: none; font-size: 14px; font-weight: 600; line-height: 1.4; }
    #st-list a i { font: 500 12px/1.4 'JetBrains Mono', monospace; color: #5B6577; } #st-list a[aria-current] { background: #EFF6FF; color: #155DFC; }
    #st-list .st-seg { display: none; margin-bottom: 6px; } #st-list .st-seg button { flex: 1; min-height: 40px; }

    /* right panel: the main point of the chapter in view. The short version already shows it on the page. */
    [data-st-live] { box-sizing: border-box; margin-top: 16px; padding: 14px; border-radius: 10px; background: #EFF6FF; } .st-short [data-st-live], [data-st-live]:empty { display: none; }
    [data-st-live] i { display: block; margin-bottom: 8px; font: 600 12px/1.4 'JetBrains Mono', monospace; color: #155DFC; } [data-st-live] b { font-size: 13.5px; line-height: 1.4; } [data-st-live] p { margin: 4px 0 0; font-size: 13px; line-height: 1.55; color: #364153; }

    :is(.st-seg, .st-call, #st-bar) button:active, .st-more:active { transform: scale(.97); }
    :is(.st-seg button, .st-more, .st-opts button, .st-go, #st-bar button, #st-list a, [data-ap-btn]):focus-visible { outline: 3px solid #155DFC; outline-offset: 2px; } #st-bar > button:focus-visible, #st-bar > .st-seg button:focus-visible { outline-color: #93C5FD; }
    @media (hover: hover) and (pointer: fine) {
      .st-seg button:not([aria-pressed="true"]):hover { color: #155DFC; } #st-bar > .st-seg button:hover { color: #fff; } #st-bar > button:not(:disabled):hover { background: #2A2E37; }
      .st-more:hover { background: #EFF6FF; } .st-opts button:not([aria-pressed="true"]):hover { border-color: #155DFC; } .st-go:hover { text-decoration: underline; } #st-list a:hover { background: #F4F5F7; }
    }
    @media (min-width: 1181px) { #st-bar { left: 248px; right: 260px; } } /* centred on the canvas, between the panels */
    @media (max-width: 879px) {
      .st-short .st-take { grid-template-columns: minmax(0, 1fr); } .st-take img { grid-row: auto; width: 100%; height: 170px; } .st-take p { font-size: 17px; }
      .st-call { padding: 18px; } .st-opts { grid-template-columns: 1fr; }
      #st-bar { max-width: calc(100vw - 150px); } #st-bar > .st-now { flex: 1; width: auto; min-width: 0; padding: 0 6px; } #st-bar > .st-seg { display: none; } #st-list .st-seg { display: flex; }
      #st-list { position: fixed; left: 16px; right: 16px; width: auto; bottom: calc(76px + env(safe-area-inset-bottom)); }
    }
    @media (max-width: 420px) { #canvas .st-seg { display: flex; } #canvas .st-seg button { flex: 1; padding: 0 6px; font-size: 13px; } }
    @media (prefers-reduced-motion: reduce) { [class^="st-"], [class^="st-"] *, #st-bar, #st-bar *, #st-list { transition: none !important; } }
    @media print { #st-bar { display: none; } }`;

  function init() {
    if (window.__storyOn) return;
    const all = () => $$('section[data-frame]');
    if (all().length < 3) return;
    window.__storyOn = true;
    document.head.appendChild(make(`<style>${CSS}</style>`));

    const row = (id) => $('[data-nav="' + id + '"]');
    // "02 · Evidence" in the Layers panel is the one name a chapter has everywhere
    const parts = all().map((s) => { const t = row(s.id).textContent.replace(/^[^\p{L}\d]*/u, '').trim(), [n, ...name] = t.split('·'); return { id: s.id, n: n.trim(), name: name.join('·').trim() }; });

    // ---- reading time, at 230 words a minute ----
    const words = (el) => (el.textContent.match(/\S+/g) || []).length;
    const mins = (n) => Math.max(1, Math.round(n / 230)) + ' min';
    const takes = $$('.st-take p').reduce((n, p) => n + words(p), 0), cover = words(all()[0]);
    // the clickable prototype is played, not read
    const full = all().filter((s) => s.id !== 's4-5').reduce((n, s) => n + words(s), 0) - takes;
    $$('[data-st-time="short"]').forEach((el) => { el.textContent = mins(cover + takes); });
    $$('[data-st-time="full"]').forEach((el) => { el.textContent = mins(full); });

    // ---- the bar ----
    const chev = (d) => `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
    const seg = `<div class="st-seg" role="group" aria-label="Length"><button type="button" data-st-mode="short">Short</button><button type="button" data-st-mode="full">Full</button></div>`;
    const bar = make(`<nav id="st-bar" class="away" aria-label="Chapters"><button type="button" data-st-step="-1" aria-label="Previous chapter">${chev('M10 3 5 8l5 5')}</button><button type="button" class="st-now" aria-expanded="false" aria-controls="st-list"><i></i><b></b>${chev('M4 10l4-4 4 4')}</button><button type="button" data-st-step="1" aria-label="Next chapter">${chev('M6 3l5 5-5 5')}</button>${seg}<div id="st-list" hidden>${seg}${parts.map((p) => `<a href="#${p.id}"><i>${p.n}</i><span></span></a>`).join('')}</div></nav>`);
    const list = $('#st-list', bar), now = $('.st-now', bar);
    $$('a span', list).forEach((el, i) => { el.textContent = parts[i].name; });
    document.body.appendChild(bar);
    const show = (on) => { list.hidden = !on; now.setAttribute('aria-expanded', on); };

    // ---- right panel: now reading ----
    const live = $('[data-st-live]');
    live.innerHTML = '<i></i><b></b><p></p>';
    const read = (i) => {
      const take = $('.st-take p', all()[i]);
      $('i', live).textContent = 'Now reading ' + (i + 1) + '/' + parts.length; $('b', live).textContent = parts[i].name;
      $('p', live).textContent = take ? take.textContent : 'Scroll, and the main point of each chapter shows here.';
    };
    // as tall as the longest one, so the facts below never jump
    const size = () => { live.style.minHeight = ''; live.style.minHeight = Math.max(...parts.map((p, i) => { read(i); return live.offsetHeight; })) + 'px'; read(Math.max(at, 0)); };

    let at = -1;
    const place = () => {
      const secs = all();
      let i = 0;
      secs.forEach((s, k) => { if (s.getBoundingClientRect().top < 220) i = k; });
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) i = secs.length - 1;
      bar.classList.toggle('away', scrollY < 320 && list.hidden && !bar.contains(document.activeElement));
      if (i === at) return;
      at = i;
      $('i', now).textContent = i + 1 + '/' + parts.length; $('b', now).textContent = parts[i].name;
      now.setAttribute('aria-label', 'Chapter ' + (i + 1) + ' of ' + parts.length + ', ' + parts[i].name + '. Show all chapters');
      $('[data-st-step="-1"]', bar).disabled = i === 0; $('[data-st-step="1"]', bar).disabled = i === parts.length - 1;
      $$('a', list).forEach((a, k) => a.toggleAttribute('aria-current', k === i));
      parts.forEach((p, k) => row(p.id).toggleAttribute('aria-current', k === i));
      read(i); live.animate({ opacity: [0, 1] }, { duration: 200, easing: 'ease-out' });
    };

    const open = (sec, on) => {
      sec.toggleAttribute('data-st-open', on);
      const b = $('.st-more', sec);
      if (b) { b.setAttribute('aria-expanded', on); b.textContent = on ? 'Close this part' : b.dataset.label; }
      dispatchEvent(new Event('resize')); // the screens inside measure themselves
    };
    const go = (id, focus) => {
      const sec = document.getElementById(id);
      if (!sec) return;
      sec.scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth', block: 'start' });
      if (focus) { sec.tabIndex = -1; sec.style.outline = 'none'; sec.focus({ preventScroll: true }); }
    };
    const mode = (m, stay) => {
      const sec = all()[Math.max(at, 0)], top = sec.getBoundingClientRect().top;
      root.classList.toggle('st-short', m === 'short');
      $$('[data-st-mode]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.stMode === m));
      all().forEach((s) => { if (s.hasAttribute('data-st-open')) open(s, false); });
      // keep the chapter you were in where it was
      if (stay) scrollTo({ top: scrollY + sec.getBoundingClientRect().top - (at > 0 ? 64 : top), behavior: 'instant' });
      try { sessionStorage.setItem('st-mode', m); } catch (e) {}
      dispatchEvent(new Event('resize'));
      place(); size();
    };

    // cross-fade when the page gets shorter or longer, so text does not jump
    const swap = (fn) => { if (!document.startViewTransition || reduce.matches) fn(); else document.startViewTransition(fn).ready.catch(() => {}); };

    document.addEventListener('click', (e) => {
      if (root.classList.contains('fg-commenting')) return;
      const t = e.target, hit = (s) => t.closest(s);
      let el;
      if ((el = hit('[data-st-mode]'))) { swap(() => { mode(el.dataset.stMode, true); show(false); }); track('Story · ' + el.dataset.stMode); }
      else if ((el = hit('[data-st-step]'))) { show(false); go(parts[Math.min(parts.length - 1, Math.max(0, at + +el.dataset.stStep))].id); }
      else if (hit('.st-now')) show(list.hidden);
      else if ((el = hit('.st-more, .st-take img'))) { const sec = el.closest('section'); swap(() => { open(sec, !sec.hasAttribute('data-st-open')); if (!sec.hasAttribute('data-st-open')) go(sec.id); }); }
      else if ((el = hit('.st-opts button'))) {
        const call = el.closest('.st-call'), mine = el.hasAttribute('data-mine');
        $$('.st-opts button', call).forEach((b) => b.setAttribute('aria-pressed', b === el));
        call.dataset.picked = mine ? 'same' : 'diff'; track('Your call · ' + call.dataset.picked);
      } else if ((el = hit('a[href^="#"]')) && !e.metaKey && !e.ctrlKey) {
        const sec = document.getElementById(el.hash.slice(1));
        if (sec && sec.matches('section[data-frame]')) {
          e.preventDefault(); show(false);
          if (root.classList.contains('st-short') && !list.contains(el)) open(sec, true); // a link promises the detail
          history.replaceState(history.state, '', el.hash); go(sec.id, true);
        }
      } else if (!list.hidden && !bar.contains(t)) show(false);
    });
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && !list.hidden) { show(false); now.focus(); } });
    bar.addEventListener('focusout', (e) => { if (e.relatedTarget && !bar.contains(e.relatedTarget)) show(false); });

    // the round play buttons are plain divs
    $$('[data-ap-btn]').forEach((b) => {
      b.setAttribute('role', 'button'); b.tabIndex = 0; b.setAttribute('aria-label', 'Play or pause the audio overview');
      b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); b.click(); } });
    });

    let due = false;
    addEventListener('scroll', () => { if (!due) { due = true; requestAnimationFrame(() => { due = false; place(); }); } }, { passive: true });
    addEventListener('resize', place);
    matchMedia('(min-width: 1181px)').addEventListener('change', size); document.fonts.ready.then(size);

    let start = new URLSearchParams(location.search).get('view');
    try { start = start || sessionStorage.getItem('st-mode'); } catch (e) {}
    mode(start === 'short' ? 'short' : 'full');
    const linked = location.hash && $('section[data-frame]' + location.hash.replace(/[^#\w-]/g, ''));
    if (linked && start === 'short') { open(linked, true); linked.scrollIntoView(); }
  }
  if (window.__aboutReady) init(); else addEventListener('about:ready', init, { once: true });
})();
