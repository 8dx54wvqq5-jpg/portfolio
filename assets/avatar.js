// <pf-avatar>: the interactive self-portrait on the home page. Add `mini` for the face only.
// A custom element, so support.js can rebuild the page around it and it sets itself up again.
(function () {
  if (customElements.get('pf-avatar')) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const INK = '#17191F', SKIN = '#D29A6E', SHADE = '#B97F55';

  // Sample cases, written for this page. No real customer or bank data.
  const CASES = [
    { quote: 'I never bought this.', meta: '$44.25, Corner Cafe', why: 'The card was used in two cities within an hour.', ai: 'Fraud', level: 'High', right: 'agree',
      yes: 'Agreed. The evidence backs it up.', no: 'Two cities in one hour? I would trust the AI on this one.' },
    { quote: 'It never arrived.', meta: '$99.00, Window Shop', why: 'The cardholder placed this order themselves.', ai: 'Fraud', level: 'Medium', right: 'overrule',
      yes: 'Good catch. They ordered it, so it is a delivery problem.', no: 'Look again. They placed the order, so it is not fraud.' },
    { quote: 'I cancelled this.', meta: '$12.99, Stream Plus', why: 'The cardholder has a cancellation email.', ai: 'Close the case', level: 'Low', right: 'overrule',
      yes: 'Yes. Low confidence means a person should look.', no: 'Careful. They have proof, and the AI was not sure.' },
  ];
  const LOOKS = {
    cap: 'Grad cap on. MS in HCI.', lens: 'Found an edge case.', loop: 'Human, still in the loop.', tangle: 'This is what the brief looked like.',
    shades: 'I design in code too.', headset: 'Show me how you decided that.', blocks: 'Systems first. Hat second.', pencil: 'I write as well.',
  };
  const POKES = ['Hey!', 'That tickles.', 'I bruise easily.', 'OK, back to work.'];

  const rose = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-24 6C-38 2-40-12-34-18-22-18-16-8-16 0ZM22 8C38 8 42-6 36-14 24-16 16-6 14 2Z" fill="#1F9E93"/><path d="M0-22C13-26 25-14 22-2 28 10 16 23 3 20-10 26-24 14-21 1-26-12-13-25 0-22Z" fill="#E5283C"/><path d="M-10-2C-10-13 10-14 11-2 12 9-5 11-5 2-5-4 4-5 5 0M-16 6C-10 17 8 18 16 7" fill="none" stroke-width="3.5"/></g>`;
  const pearls = [[219, 208], [223, 218], [230, 227], [239, 234], [249, 237], [259, 236], [269, 231], [277, 223], [283, 213]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.6" fill="#FFFDF4" stroke-width="2"/>`).join('');

  const ART = `<svg viewBox="70 0 364 270" aria-hidden="true"><g stroke="${INK}" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round">
    <g class="body">
      <path d="M92 292C92 240 138 220 210 208H294C366 220 412 240 412 292Z" fill="#2447E6"/>
      ${rose(136, 250, 1)}${rose(374, 252, 1)}${rose(178, 274, .8)}${rose(330, 276, .8)}
      <path d="M212 206 252 284 292 206Z" fill="${SKIN}"/>
      <path d="M226 176V214Q252 236 278 214V176Z" fill="${SHADE}"/>
      ${pearls}
      <path d="M212 203 190 222 222 252 250 284ZM292 203 314 222 282 252 254 284Z" fill="#3358F5"/>
    </g>
    <g class="head">
      <g class="prop loop back"><ellipse cx="252" cy="70" rx="90" ry="22" fill="none" stroke="#155DFC" stroke-width="10"/></g>
      <ellipse cx="193" cy="124" rx="13" ry="18" fill="${SKIN}"/><ellipse cx="311" cy="124" rx="13" ry="18" fill="${SKIN}"/>
      <path d="M190 122q5 1 6 9M314 122q-5 1-6 9" fill="none" stroke-width="3"/>
      <path d="M197 96C194 154 206 196 252 202 298 196 310 154 307 96 306 52 198 52 197 96Z" fill="${SKIN}"/>
      <path d="M197 108C196 158 208 199 252 204 296 199 308 158 307 108 304 136 298 150 284 154 272 146 262 148 252 151 242 148 232 146 220 154 206 150 200 136 197 108Z" fill="#241D1D"/>
      <path d="M195 112C186 72 194 46 214 40 216 24 238 18 250 24 264 12 288 18 294 32 314 38 318 74 309 112L302 86C300 74 292 70 280 72 262 78 238 66 218 74 206 78 203 92 201 106Z" fill="#241D1D"/>
      <path d="M220 48Q232 36 246 42M256 36Q274 30 284 44" fill="none" stroke="#5A4A47" stroke-width="4"/>
      <g class="face">
        <g class="eyes"><ellipse cx="229" cy="116" rx="14" ry="13" fill="#fff" stroke-width="3.5"/><ellipse cx="275" cy="116" rx="14" ry="13" fill="#fff" stroke-width="3.5"/>
          <g class="pupils" stroke="none"><circle cx="229" cy="116" r="8" fill="#3B2417"/><circle cx="275" cy="116" r="8" fill="#3B2417"/><circle cx="232" cy="113" r="2.8" fill="#fff"/><circle cx="278" cy="113" r="2.8" fill="#fff"/></g><path class="lids" d="M215 109Q229 95 243 109ZM261 109Q275 95 289 109Z" fill="${SKIN}" stroke-width="3.5"/></g>
        <path class="shut" d="M216 117q13 10 26 0M262 117q13 10 26 0" fill="none"/>
        <g class="brows" fill="none" stroke="#241D1D" stroke-width="8"><path class="bl" d="M213 96Q227 87 242 94"/><path class="br" d="M262 94Q277 87 291 96"/></g>
        <path d="M252 118C249 130 242 137 246 141 250 145 256 145 259 141" fill="none" stroke="#8E5A38" stroke-width="4"/>
        <path class="mouth smile" d="M228 162Q252 187 276 162Q252 169 228 162Z" fill="#fff" stroke-width="3.5"/>
        <path class="mouth grin" d="M227 163Q252 168 277 163 274 191 252 191 230 191 227 163Z" fill="#fff" stroke-width="3.5"/>
        <ellipse class="mouth oh" cx="252" cy="176" rx="9" ry="11" fill="#8C2F39" stroke-width="3.5"/>
        <path class="mouth hmm" d="M236 177Q250 169 268 172" fill="none" stroke="#E9B493" stroke-width="5"/>
      </g>
      <g class="prop cap"><path d="M206 56V32H298V56Q252 72 206 56Z" fill="#22252E"/><path d="M252 2 338 30 252 56 166 30Z" fill="#2F3440"/><path d="M252 30 326 36V66" fill="none" stroke="#F4C33F" stroke-width="5"/><path d="M319 64H333L336 84H316Z" fill="#F4C33F"/></g>
      <g class="prop lens"><path d="M302 142 340 186" stroke-width="15"/><path d="M302 142 340 186" stroke="#B45A24" stroke-width="7"/><circle cx="277" cy="116" r="33" fill="#E8F3FF"/><circle cx="277" cy="116" r="17" fill="#3B2417" stroke="none"/><circle cx="283" cy="109" r="6" fill="#fff" stroke="none"/></g>
      <g class="prop loop"><path d="M162 70C162 100 342 100 342 70" fill="none" stroke-width="19"/><path d="M162 70C162 100 342 100 342 70" fill="none" stroke="#155DFC" stroke-width="10"/><path d="M328 82 343 58 357 84Z" fill="#155DFC"/></g>
      <g class="prop tangle"><path d="M206 40C170 8 230-8 252 18 280 48 316 20 288 6 256-8 214 50 246 50 290 52 330 40 300 24 262 6 190 14 214 34 232 50 276 46 270 22" fill="none" stroke="#E5283C" stroke-width="6"/></g>
      <g class="prop shades"><path d="M205 100H299L294 126Q290 136 276 136 260 136 256 114H248Q244 136 228 136 214 136 210 126Z" fill="#12151C"/><path d="M218 110h14M218 119h9M268 110h9M268 119h16" stroke="#5CF08A" stroke-width="4"/></g>
      <g class="prop headset"><path d="M188 116C180 20 324 20 316 116" fill="none" stroke-width="13"/><path d="M188 116C180 20 324 20 316 116" fill="none" stroke="#fff" stroke-width="5"/><rect x="174" y="102" width="26" height="44" rx="11" fill="#FF7A1A"/><rect x="304" y="102" width="26" height="44" rx="11" fill="#FF7A1A"/><path d="M186 146Q190 182 222 184" fill="none"/><circle cx="224" cy="184" r="6" fill="#FF7A1A"/></g>
      <g class="prop blocks"><rect x="212" y="22" width="84" height="22" rx="5" fill="#fff" transform="rotate(-3 252 33)"/><rect x="216" y="4" width="78" height="22" rx="5" fill="#F4C33F" transform="rotate(4 252 15)"/><rect x="224" y="-13" width="60" height="20" rx="5" fill="#155DFC" transform="rotate(-4 252 -3)"/></g>
      <g class="prop pencil"><path d="M300 108 352 66 360 76 308 118Z" fill="#F4C33F"/><path d="M300 108 292 124 308 118Z" fill="#F5D9B8"/><path d="M352 66 360 60 367 70 360 76Z" fill="#F08A9A"/></g>
    </g>
    <g class="hand rest left" fill="${SKIN}"><path d="M96 280V262a9 9 0 0 1 18 0 9 9 0 0 1 18 0 9 9 0 0 1 18 0V280Z"/><path d="M114 262v12M132 262v12" fill="none" stroke-width="3.5"/></g>
    <g class="hand rest right" fill="${SKIN}"><path d="M354 280V262a9 9 0 0 1 18 0 9 9 0 0 1 18 0 9 9 0 0 1 18 0V280Z"/><path d="M372 262v12M390 262v12" fill="none" stroke-width="3.5"/></g>
    <g class="hand thumb" fill="${SKIN}"><path d="M362 290V232H400V290Z"/><path d="M352 198Q352 186 366 186L374 160Q388 156 390 172L387 186H404Q414 190 408 200 416 206 409 214 415 222 405 228 404 238 392 238H368Q352 236 352 222Z"/><path d="M390 200h16M392 214h15M392 227h11" fill="none" stroke-width="3.5"/></g>
    <g class="hand palm" fill="${SKIN}"><path d="M364 290V232H400V290Z"/><path d="M352 206 344 190Q348 180 358 188L364 198V160a7 7 0 0 1 14 0V152a7 7 0 0 1 14 0V158a7 7 0 0 1 14 0V172a6 6 0 0 1 12 0V214Q414 240 388 240 364 240 352 206Z"/><path d="M378 160v30M392 158v32M406 172v20" fill="none" stroke-width="3.5"/></g>
    <g class="zzz" stroke="none" fill="${INK}" font-family="Fraunces, serif" font-weight="700"><text x="318" y="70" font-size="24">z</text><text x="338" y="46" font-size="32">z</text></g>
  </g></svg>`;

  const CSS = `
    :host { display: block; position: relative; font-family: Manrope, sans-serif; color: #101828; }
    * { box-sizing: border-box; }
    .card { border: 1px solid #D5D8DF; border-radius: 18px; background: #fff; box-shadow: 0 18px 44px rgba(16,24,40,.16); }
    .stage { position: relative; height: 256px; border-radius: 17px 17px 0 0; background: #F9CD4B radial-gradient(rgba(23,25,31,.13) 1.6px, transparent 1.7px) 0 0 / 18px 18px; border-bottom: 4px solid ${INK}; }
    svg { display: block; position: absolute; left: 50%; bottom: 0; width: 345px; height: 256px; margin-left: -172px; overflow: visible; clip-path: inset(-40px -80px 0 -80px); pointer-events: none; }
    .poke { position: absolute; left: 50%; top: 14px; width: 132px; height: 194px; margin-left: -66px; padding: 0; border: 0; border-radius: 60px; background: none; cursor: pointer; }
    button, a { font: inherit; -webkit-tap-highlight-color: transparent; }
    button:focus-visible, a:focus-visible { outline: 3px solid #155DFC; outline-offset: 3px; }
    .head, .face, .pupils, .body { will-change: transform; }
    .head { transform-origin: 252px 200px; }
    .squish { transform-box: view-box; transform-origin: 252px 270px; }
    .eyes { transform-origin: 252px 116px; transition: transform 70ms ease-out; }
    .blink .eyes { transform: scaleY(.08); }
    .shut, .zzz, .mouth, .prop { visibility: hidden; }
    .mood-smile .smile, .mood-grin .grin, .mood-oh .oh, .mood-hmm .hmm, .mood-sleep .hmm, .mood-sleep .shut, .mood-sleep .zzz, .mood-dizzy .oh { visibility: visible; }
    .mood-sleep :is(.eyes, .lids), .mood-oh .lids { visibility: hidden; }
    .brows path { transition: transform 180ms cubic-bezier(.23,1,.32,1); transform-box: fill-box; transform-origin: center; }
    .mood-oh .brows path, .mood-grin .brows path { transform: translateY(-7px); }
    .mood-hmm .bl { transform: translateY(4px) rotate(9deg); } .mood-hmm .br { transform: translateY(-7px); }
    ${Object.keys(LOOKS).map((k) => `.look-${k} .prop.${k}`).join(',')} { visibility: visible; animation: plop 380ms cubic-bezier(.34,1.56,.64,1); }
    @keyframes plop { from { transform: translateY(-46px) rotate(-7deg); } }
    .hand { transition: transform 320ms cubic-bezier(.34,1.4,.64,1); }
    .thumb, .palm { transform: translateY(150px); }
    .do-thumb .thumb, .do-palm .palm { transform: none; }
    .do-thumb .rest.right, .do-palm .rest.right { transform: translateY(40px); }
    .bump { animation: bump 420ms cubic-bezier(.23,1,.32,1); }
    @keyframes bump { 30% { transform: scale(1.05,.93); } 65% { transform: scale(.98,1.03); } }
    .mood-sleep .zzz { animation: zzz 2.4s ease-in-out infinite; }
    @keyframes zzz { 50% { transform: translate(5px,-7px); } }
    .say { position: absolute; right: 12px; top: 14px; max-width: 136px; margin: 0; padding: 9px 12px; border: 3px solid ${INK}; border-radius: 16px 16px 16px 3px; background: #fff; font-size: 15px; font-weight: 700; line-height: 1.28; }
    .swap { position: absolute; left: 12px; top: 14px; min-height: 44px; white-space: nowrap; padding: 6px 11px; border: 3px solid ${INK}; border-radius: 14px; background: #fff; color: #101828; font-size: 15px; font-weight: 800; line-height: 1.2; cursor: pointer; transform: rotate(-3deg); transition: transform 140ms ease-out; }
    .swap:active, .go:active { transform: scale(.96); }
    .desk { padding: 14px 18px 0; }
    .top { display: flex; justify-content: space-between; gap: 10px; font: 600 13px/1.4 'JetBrains Mono', monospace; color: #5B6577; }
    .quote { margin: 5px 0 1px; font: 700 24px/1.2 Fraunces, serif; letter-spacing: -.01em; }
    .why { margin: 0; font-size: 16px; line-height: 1.4; color: #4A5565; min-height: 23px; }
    .ai { display: flex; align-items: center; gap: 8px; margin: 9px 0 10px; font-size: 16px; font-weight: 700; min-height: 26px; }
    .lv { padding: 2px 9px; border-radius: 99px; font: 700 13px/1.5 'JetBrains Mono', monospace; background: #DDF5E6; color: #0B5C32; }
    .lv.Medium { background: #FFF0C2; color: #6B4700; } .lv.Low { background: #FFE0DD; color: #8F1D14; }
    .btns { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    .go { min-height: 48px; border: 2px solid #155DFC; border-radius: 12px; background: #155DFC; color: #fff; font-size: 17px; font-weight: 800; cursor: pointer; transition: transform 140ms ease-out; }
    .go.alt { background: #fff; color: #155DFC; }
    .btns.one { grid-template-columns: 1fr; }
    .link { display: flex; justify-content: space-between; align-items: center; gap: 12px; min-height: 48px; margin: 12px -18px 0; padding: 8px 18px; border-top: 1px solid #ECEDF1; border-radius: 0 0 17px 17px; color: #4A5565; text-decoration: none; font-size: 15px; line-height: 1.3; }
    .link b { flex: none; color: #155DFC; }
    :host([mini]) { width: 164px; margin: 0 auto; }
    :host([mini]) .card { border: 0; border-radius: 50%; box-shadow: 0 14px 34px rgba(16,24,40,.18); }
    :host([mini]) .stage { height: 164px; border: 4px solid ${INK}; border-radius: 50%; overflow: hidden; }
    :host([mini]) svg { width: 206px; height: 153px; margin-left: -103px; clip-path: none; }
    :host([mini]) .poke { inset: 0; width: 100%; height: 100%; margin: 0; border-radius: 50%; }
    :host([mini]) :is(.swap, .desk) { display: none; }
    :host([mini]) .say { left: 88%; right: auto; top: -4px; width: max-content; max-width: 98px; font-size: 14px; }
    @media (hover: hover) { .go:hover { background: #0F4AD0; } .go.alt:hover { background: #EEF3FF; } .swap:hover { transform: rotate(0); } .link:hover b { text-decoration: underline; } }
    @media (prefers-reduced-motion: reduce) { *, .hand { animation: none !important; transition: none !important; } }`;

  class Avatar extends HTMLElement {
    connectedCallback() {
      if (!this.shadowRoot) this.build();
      this.off = new AbortController();
      const signal = this.off.signal;
      addEventListener('pointermove', (e) => this.watch(e.clientX, e.clientY), { signal, passive: true });
      addEventListener('pointerdown', (e) => this.watch(e.clientX, e.clientY), { signal, passive: true, capture: true });
      this.seen = new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; });
      this.seen.observe(this);
      this.blinkLater(); this.rest();
    }
    disconnectedCallback() {
      this.off.abort(); this.seen.disconnect();
      [this.tBlink, this.tMood, this.tSleep, this.tNext].forEach(clearTimeout);
      cancelAnimationFrame(this.raf); this.raf = 0;
    }
    build() {
      const root = this.attachShadow({ mode: 'open' }), mini = this.hasAttribute('mini');
      const say = '<p class="say" role="status"></p>';
      root.innerHTML = `<style>${CSS}</style><div class="card"><div class="stage mood-smile">${ART}
        <button class="poke" type="button" aria-label="Poke the cartoon of Abhikant"></button>
        <button class="swap" type="button">Dress me up</button>${mini ? '' : say}</div><div class="desk"></div></div>${mini ? say : ''}`;
      const $ = (s) => root.querySelector(s);
      this.el = { stage: $('.stage'), svg: $('svg'), head: $('.head'), face: $('.face'), pupils: $('.pupils'), body: $('.body'), say: $('.say'), desk: $('.desk'), poke: $('.poke') };
      this.el.svg.classList.add('squish');
      this.at = [0, 0]; this.to = [0, 0]; this.pokes = 0; this.i = 0; this.looks = Object.keys(LOOKS);
      $('.poke').onclick = () => this.poke();
      $('.swap').onclick = () => { this.n = ((this.n ?? -1) + 1) % this.looks.length; this.wear(this.looks[this.n]); };
      this.speak(mini ? 'Tap me' : 'Hi! Drag a sticker onto me.');
      if (!mini) this.deal();
    }
    speak(t) { this.el.say.textContent = t; }
    mood(m, ms) {
      clearTimeout(this.tMood);
      this.el.stage.className = this.el.stage.className.replace(/mood-\w+/, 'mood-' + m);
      if (ms) this.tMood = setTimeout(() => { this.mood('smile'); this.el.stage.classList.remove('do-thumb', 'do-palm'); }, ms);
    }
    bump() { const c = this.el.svg.classList; c.remove('bump'); void this.el.svg.getBoundingClientRect(); c.add('bump'); }
    poke() { this.rest(); this.mood('oh', 1100); this.bump(); this.speak(POKES[this.pokes++ % POKES.length]); }
    wear(look) {
      this.rest();
      const c = this.el.stage.classList;
      this.looks.forEach((k) => c.toggle('look-' + k, k === look));
      this.mood('grin', 1600); this.bump(); this.speak(LOOKS[look]);
    }
    // Called by the canvas when a sticker is let go. True means it landed on me.
    catch(look, x, y) {
      const r = this.el.stage.getBoundingClientRect();
      if (!LOOKS[look] || x < r.left || x > r.right || y < r.top || y > r.bottom) return false;
      this.wear(look); return true;
    }
    deal() {
      const d = this.el.desk, c = CASES[this.i];
      const link = '<a class="link" href="/dispute-workspace"><span>Disputes Workspace: four legacy tools, one workspace, 33% fewer task steps.</span><b>Case study →</b></a>';
      d.innerHTML = c ? `<div class="top"><span>Sample case ${this.i + 1} of ${CASES.length}</span><span>${c.meta}</span></div><p class="quote">“${c.quote}”</p><p class="why">${c.why}</p>
          <div class="ai">AI suggests: ${c.ai} <span class="lv ${c.level}">${c.level}</span></div><div class="btns"><button class="go" type="button">Agree</button><button class="go alt" type="button">Overrule</button></div>${link}`
        : `<div class="top"><span>All ${CASES.length} cases closed</span></div><p class="quote">AI suggests. A person decides.</p><p class="why">That is how I designed the AI intake pilot at Fiserv.</p><div class="ai">You made the final call every time.</div><div class="btns one"><button class="go alt" type="button">Play again</button></div>${link}`;
      const [a, b] = d.querySelectorAll('.go');
      if (c) { a.onclick = () => this.decide('agree'); b.onclick = () => this.decide('overrule'); }
      else a.onclick = () => { this.i = 0; this.deal(); this.focusDesk(); this.speak('Round two.'); };
    }
    focusDesk() { this.el.desk.querySelector('.go').focus({ preventScroll: true }); }
    decide(pick) {
      const c = CASES[this.i], ok = pick === c.right;
      this.rest(); this.bump(); this.speak(ok ? c.yes : c.no);
      this.el.stage.classList.remove('do-thumb', 'do-palm');
      this.el.stage.classList.add(ok ? 'do-thumb' : 'do-palm');
      this.mood(ok ? 'grin' : 'hmm', 2600);
      const done = this.el.desk.querySelector('.btns');
      done.className = 'btns one'; done.innerHTML = `<button class="go" type="button">${this.i + 1 < CASES.length ? 'Next case' : 'See the point'}</button>`;
      done.firstChild.onclick = () => { this.i++; this.deal(); this.focusDesk(); if (this.i >= CASES.length) { this.mood('grin', 1800); this.speak('Thanks for the help!'); } else this.speak('What do you think?'); };
      this.focusDesk();
    }
    rest() {
      clearTimeout(this.tSleep);
      if (this.el.stage.classList.contains('mood-sleep')) { this.mood('oh', 700); this.speak('I was not asleep.'); }
      if (!reduce.matches) this.tSleep = setTimeout(() => { this.mood('sleep'); this.to = [0, .5]; this.run(); }, 30000);
    }
    blinkLater() {
      if (reduce.matches) return;
      this.tBlink = setTimeout(() => {
        const c = this.el.stage.classList;
        if (this.visible) { c.add('blink'); setTimeout(() => c.remove('blink'), 110); }
        this.blinkLater();
      }, 2200 + Math.random() * 3600);
    }
    watch(x, y) {
      if (reduce.matches || !this.visible) return;
      this.rest();
      const r = this.el.poke.getBoundingClientRect(), dx = x - (r.left + r.width / 2), dy = y - (r.top + r.height * .55);
      const d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 260);
      this.to = [dx / d * k, dy / d * k]; this.run();
    }
    run() { if (!this.raf) this.raf = requestAnimationFrame(() => this.step()); }
    step() {
      const a = this.at, t = this.to, e = this.el;
      a[0] += (t[0] - a[0]) * .14; a[1] += (t[1] - a[1]) * .14;
      const [x, y] = a;
      e.pupils.style.transform = `translate(${x * 5}px,${y * 4.5}px)`;
      e.face.style.transform = `translate(${x * 7}px,${y * 5}px)`;
      e.head.style.transform = `translate(${x * 5}px,${y * 3}px) rotate(${x * 4}deg)`;
      e.body.style.transform = `translate(${x * -2}px,0)`;
      this.raf = Math.abs(t[0] - x) + Math.abs(t[1] - y) > .004 ? requestAnimationFrame(() => this.step()) : 0;
    }
  }
  customElements.define('pf-avatar', Avatar);
})();
