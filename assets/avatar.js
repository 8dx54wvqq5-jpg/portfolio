// <pf-avatar>: the interactive self-portrait on the home and About pages. Add `mini` for the face only, `quiet` to hide its speech bubble, and `bust` to fill its parent without the decision game.
// A custom element, so support.js can rebuild the page around it and it sets itself up again.
(function () {
  if (customElements.get('pf-avatar')) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const INK = '#17191F', SKIN = '#EBBE98', SHADE = '#D39F77';

  // Sample design decisions, written for this page. Not from a real project.
  const CASES = [
    { quote: 'Users want more filters.', meta: 'Research', why: 'One person out of eight asked for them.', ai: 'Add filters', level: 'Medium', right: 'overrule',
      yes: 'Same here. One request is not a pattern yet.', no: 'I would go back to the notes. Only one person asked.' },
    { quote: 'Here are three layouts.', meta: 'Prototype', why: 'They use our components and cover the empty state.', ai: 'Test all three', level: 'High', right: 'agree',
      yes: 'Yes. Let people try them, then pick.', no: 'I would test these. They follow the system.' },
    { quote: 'This screen looks done.', meta: 'Design review', why: 'Nobody has designed the error state yet.', ai: 'Hand it off', level: 'Low', right: 'overrule',
      yes: 'Good catch. The error state needs design too.', no: 'Not yet. What happens when it fails?' },
  ];
  const LOOKS = {
    cap: 'Grad cap on. MS in HCI.', lens: 'Found an edge case.', loop: 'Human, still in the loop.', tangle: 'This is what the brief looked like.',
    shades: 'I design in code too.', headset: 'Show me how you decided that.', blocks: 'Systems first. Hat second.',
  };
  const POKES = ['Hey!', 'That tickles.', 'I bruise easily.', 'OK, back to work.'];

  const flames = 'M156 296V276Q164 268 160 254 174 262 172 276 180 266 176 248 194 260 190 280 198 272 196 260 210 270 208 296ZM348 296V276Q340 268 344 254 330 262 332 276 324 266 328 248 310 260 314 280 306 272 308 260 294 270 296 296Z';
  const pearls = [[219, 208], [223, 218], [230, 227], [239, 234], [249, 237], [259, 236], [269, 231], [277, 223], [283, 213]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.6" fill="#FFFDF4" stroke-width="2"/>`).join('');

  const ART = `<svg viewBox="70 0 364 270" aria-hidden="true"><g stroke="${INK}" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round">
    <g class="body">
      <clipPath id="shirt"><path d="M92 292C92 240 138 220 210 208H294C366 220 412 240 412 292Z"/></clipPath><path d="M92 292C92 240 138 220 210 208H294C366 220 412 240 412 292Z" fill="#DD8094" stroke="none"/>
      <g stroke="none" fill="#FFF6F3" clip-path="url(#shirt)"><path d="M80 232 210 219V241L80 252ZM424 232 294 219V241L424 252Z"/><path d="${flames}"/></g>
      <g stroke="none" fill="#C4607A" font-family="Manrope, sans-serif" font-weight="800" font-size="18"><text transform="translate(126 245) rotate(-5)">WORLD</text><text transform="translate(315 239) rotate(5)">SPORTS</text></g>
      <path d="M92 292C92 240 138 220 210 208H294C366 220 412 240 412 292Z" fill="none"/>
      <path d="M212 206 252 284 292 206Z" fill="${SKIN}"/>
      <path d="M226 176V214Q252 236 278 214V176Z" fill="${SHADE}"/>
      <path d="M233 247Q252 256 271 247L252 284Z" fill="#fff" stroke-width="3"/>
      ${pearls}
      <path d="M212 203 190 222 222 252 250 284ZM292 203 314 222 282 252 254 284Z" fill="#E893A5"/>
      <g class="patch" transform="rotate(-5 168 240)"></g>
    </g>
    <g class="head">
      <linearGradient id="fade" gradientUnits="userSpaceOnUse" x1="0" y1="78" x2="0" y2="116"><stop stop-color="#241D1D"/><stop offset=".45" stop-color="#241D1D" stop-opacity=".7"/><stop offset="1" stop-color="#241D1D" stop-opacity=".06"/></linearGradient>
      <linearGradient id="beard" gradientUnits="userSpaceOnUse" x1="0" y1="112" x2="0" y2="146"><stop stop-color="#241D1D" stop-opacity=".25"/><stop offset="1" stop-color="#241D1D"/></linearGradient>
      <g class="prop loop back"><ellipse cx="252" cy="70" rx="90" ry="22" fill="none" stroke="#155DFC" stroke-width="10"/></g>
      <ellipse cx="193" cy="124" rx="13" ry="18" fill="${SKIN}"/><ellipse cx="311" cy="124" rx="13" ry="18" fill="${SKIN}"/>
      <path d="M190 122q5 1 6 9M314 122q-5 1-6 9" fill="none" stroke-width="3"/>
      <path d="M197 96C194 152 202 198 252 203 302 198 310 152 307 96 306 44 198 44 197 96Z" fill="${SKIN}"/>
      <path d="M197 110C195 156 203 201 252 206 301 201 309 156 307 110 306 138 304 160 291 171 283 154 266 149 252 153 238 149 221 154 213 171 200 160 198 138 197 110Z" fill="url(#beard)"/>
      <path d="M197 118C194 104 193 90 194 80 191 71 196 64 200 59 201 50 209 44 216 43 221 35 233 33 241 35 250 28 265 30 271 35 281 33 290 39 292 45 301 48 306 57 305 64 311 71 311 82 310 90 310 102 309 110 307 118L297 114C298 102 297 92 293 84 288 70 272 61 251 61 232 61 217 70 211 84 207 94 207 104 207 114Z" fill="url(#fade)" stroke="none"/>
      <path d="M197 118C194 104 193 90 194 80 191 71 196 64 200 59 201 50 209 44 216 43 221 35 233 33 241 35 250 28 265 30 271 35 281 33 290 39 292 45 301 48 306 57 305 64 311 71 311 82 310 90 310 102 309 110 307 118" fill="none"/>
      <path d="M206 72Q210 58 224 52M221 59Q229 47 246 45M242 53Q253 43 269 45M264 54Q276 50 285 56M285 63Q294 66 299 76" fill="none" stroke="#5A4A47" stroke-width="3.5"/>
      <g class="face">
        <g class="eyes"><ellipse cx="229" cy="116" rx="14" ry="13" fill="#fff" stroke-width="3.5"/><ellipse cx="275" cy="116" rx="14" ry="13" fill="#fff" stroke-width="3.5"/>
          <g class="pupils" stroke="none"><circle cx="229" cy="116" r="8" fill="#3B2417"/><circle cx="275" cy="116" r="8" fill="#3B2417"/><circle cx="232" cy="113" r="2.8" fill="#fff"/><circle cx="278" cy="113" r="2.8" fill="#fff"/></g><path class="lids" d="M215 109Q229 95 243 109ZM261 109Q275 95 289 109Z" fill="${SKIN}" stroke-width="3.5"/></g>
        <path class="shut" d="M216 117q13 10 26 0M262 117q13 10 26 0" fill="none"/>
        <g class="specs" stroke-width="3.5"><path d="M212 102H242Q249 102 248 111L246 122Q244 131 235 131H222Q212 131 210 121L207 109Q206 102 212 102ZM292 102H262Q255 102 256 111L258 122Q260 131 269 131H282Q292 131 294 121L297 109Q298 102 292 102Z" fill="#8E2450" fill-opacity=".42"/><path d="M248 109Q252 105 256 109M207 107 196 110M297 107 308 110" fill="none"/><path d="M215 109 224 107M264 109 273 107" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="3"/></g>
        <g class="brows" fill="none" stroke="#241D1D" stroke-width="8"><path class="bl" d="M213 96Q227 87 242 94"/><path class="br" d="M262 94Q277 87 291 96"/></g>
        <path d="M252 118C249 130 242 137 246 141 250 145 256 145 259 141" fill="none" stroke="#A9714C" stroke-width="4"/>
        <g class="mouth smile"><path d="M225 161Q252 170 279 161 275 187 252 187 229 187 225 161Z" fill="#fff" stroke-width="3.5"/><path d="M231 174Q252 180 273 174" fill="none" stroke="#C9BDB4" stroke-width="2"/></g>
        <g class="mouth grin"><path d="M222 160Q252 169 282 160 279 195 252 195 225 195 222 160Z" fill="#8C2F39" stroke-width="3.5"/><path d="M225 163Q252 171 279 163L276 175Q252 181 228 175Z" fill="#fff" stroke="none"/></g>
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
    .poke { position: absolute; left: 50%; top: 14px; width: 132px; height: 194px; margin-left: -66px; padding: 0; border: 0; border-radius: 60px; background: none; cursor: var(--cur-link, pointer); }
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
    .look-shades .specs, .look-lens .specs { visibility: hidden; }
    .brows path { transition: transform 180ms cubic-bezier(.23,1,.32,1); transform-box: fill-box; transform-origin: center; }
    .mood-oh .brows path, .mood-grin .brows path { transform: translateY(-7px); }
    .mood-hmm .bl { transform: translateY(4px) rotate(9deg); } .mood-hmm .br { transform: translateY(-7px); }
    ${Object.keys(LOOKS).map((k) => `.look-${k} .prop.${k}`).join(',')} { visibility: visible; animation: plop 380ms cubic-bezier(.34,1.56,.64,1); }
    .patch image { animation: plop 380ms cubic-bezier(.34,1.56,.64,1); }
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
    .swap { position: absolute; left: 12px; top: 14px; min-height: 44px; white-space: nowrap; padding: 6px 11px; border: 3px solid ${INK}; border-radius: 14px; background: #fff; color: #101828; font-size: 15px; font-weight: 800; line-height: 1.2; cursor: var(--cur-link, pointer); transform: rotate(-3deg); transition: transform 140ms ease-out; }
    .swap:active, .go:active { transform: scale(.96); }
    .desk { padding: 14px 18px 0; }
    .top { display: flex; justify-content: space-between; gap: 10px; font: 600 13px/1.4 'JetBrains Mono', monospace; color: #5B6577; }
    .quote { margin: 5px 0 1px; font: 700 24px/1.2 Fraunces, serif; letter-spacing: -.01em; }
    .why { margin: 0; font-size: 16px; line-height: 1.4; color: #4A5565; min-height: 23px; }
    .ai { display: flex; align-items: center; gap: 8px; margin: 9px 0 10px; font-size: 16px; font-weight: 700; min-height: 26px; }
    .lv { padding: 2px 9px; border-radius: 99px; font: 700 13px/1.5 'JetBrains Mono', monospace; background: #DDF5E6; color: #0B5C32; }
    .lv.Medium { background: #FFF0C2; color: #6B4700; } .lv.Low { background: #FFE0DD; color: #8F1D14; }
    .btns { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    .go { min-height: 48px; border: 2px solid #155DFC; border-radius: 12px; background: #155DFC; color: #fff; font-size: 17px; font-weight: 800; cursor: var(--cur-link, pointer); transition: transform 140ms ease-out; }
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
    :host([quiet]) .say { display: none; }
    :host([bust]), :host([bust]) :is(.card, .stage) { height: 100%; }
    :host([bust]) :is(.card, .stage) { border: 0; border-radius: 0; box-shadow: none; }
    :host([bust]) svg { width: 480px; height: 356px; margin-left: -240px; }
    :host([bust]) .poke { top: auto; bottom: 0; width: 190px; height: 300px; margin-left: -95px; }
    :host([bust]) .desk { display: none; }
    ${window.pfHello ? pfHello.css + `
    .stage.duck svg > g { transform: translateY(300px); }
    .stage.pop svg > g { animation: pop 620ms cubic-bezier(.34,1.45,.64,1); }
    @keyframes pop { from { transform: translateY(300px); } }
    .stage.wave .palm { transform: none; animation: wave 1.5s 200ms ease-in-out; transform-box: view-box; transform-origin: 382px 285px; }
    .stage.wave .rest.right { transform: translateY(40px); }
    @keyframes wave { 0%, 100% { rotate: 0deg; } 12%, 44%, 76% { rotate: 13deg; } 28%, 60% { rotate: -9deg; } }
    :host([mini]) .stage.wave .palm { translate: -34px -6px; }
    .duck .swap, .hush .swap { visibility: hidden; }
    .say.spring { animation: spring 380ms cubic-bezier(.34,1.56,.64,1); transform-origin: 0 100%; }
    @keyframes spring { from { transform: scale(.6); opacity: 0; } }
    .say i { font-style: normal; animation: type 1ms both; animation-delay: calc(var(--n) * 34ms + 160ms); }
    @keyframes type { from { opacity: 0; } }
    .again { width: calc(100% + 36px); border-width: 1px 0 0; background: none; text-align: left; cursor: var(--cur-link, pointer); }
    .frame { position: absolute; border: 2px solid #155DFC; pointer-events: none; animation: frame 220ms cubic-bezier(.23,1,.32,1); }
    .frame::before, .frame::after { content: ''; position: absolute; left: -5px; right: -5px; height: 8px; background: linear-gradient(#fff, #fff) 0 0 / 8px 8px no-repeat, linear-gradient(#fff, #fff) 100% 0 / 8px 8px no-repeat; }
    .frame::before { top: -5px; } .frame::after { bottom: -5px; }
    @keyframes frame { from { opacity: 0; transform: scale(.96); } }
    .guide { position: absolute; left: 0; top: 0; z-index: 3; display: flex; pointer-events: none; }
    .guide svg { position: static; width: 22px; height: 22px; margin: 0; clip-path: none; }
    .guide span { margin: 16px 0 0 -3px; padding: 3px 9px; border-radius: 4px 10px 10px; background: #155DFC; color: #fff; font-size: 13px; font-weight: 700; }` : ''}
    @media (hover: hover) { .go:hover { background: #0F4AD0; } .go.alt:hover { background: #EEF3FF; } .swap:hover { transform: rotate(0); } .link:hover b { text-decoration: underline; } }
    @media (prefers-reduced-motion: reduce) { *, .hand { animation: none !important; transition: none !important; } }`;

  class Avatar extends HTMLElement {
    connectedCallback() {
      if (!this.shadowRoot) this.build();
      this.off = new AbortController();
      const signal = this.off.signal;
      addEventListener('pointermove', (e) => this.watch(e.clientX, e.clientY), { signal, passive: true });
      addEventListener('pointerdown', (e) => this.watch(e.clientX, e.clientY), { signal, passive: true, capture: true });
      this.seen = new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; if (this.visible && this.armed) this.greet(); });
      this.seen.observe(this);
      this.blinkLater(); this.rest();
      // Home holds a desktop and a phone avatar, so only the one on screen greets.
      this.armed = this.hi && pfHello.play;
      if (this.armed) { this.el.stage.classList.add('duck'); this.el.desk.classList.add('wait'); this.el.say.style.visibility = 'hidden'; }
    }
    disconnectedCallback() {
      this.off.abort(); this.seen.disconnect();
      [this.tBlink, this.tMood, this.tSleep, this.tNext, ...(this.tHi || [])].forEach(clearTimeout);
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
      this.hi = window.pfHello && !this.hasAttribute('quiet') && !this.hasAttribute('bust');
      if (this.hi) this.speak(pfHello.lines.join(' '));
      if (!mini) this.hi ? this.dealPicks() : this.deal();
    }
    // A personal link swaps the decision game for three projects; the game is one click away.
    dealPicks() {
      const d = this.el.desk;
      d.innerHTML = pfHello.rows() + '<button class="link again" type="button"><span>Want to see how I think?</span><b>Play the decision game →</b></button>';
      pfHello.track(d);
      d.querySelector('.again').onclick = () => { this.frame?.remove(); this.deal(); this.focusDesk(); this.speak('What do you think?'); };
    }
    // About five seconds: pop up, wave, say hello, deal the projects, point at the first one.
    // Any click, key, scroll or touch jumps to the end.
    greet() {
      const mini = this.hasAttribute('mini'), { stage, say, desk } = this.el, c = stage.classList;
      const card = this.shadowRoot.querySelector('.card'), [hi, start] = pfHello.lines;
      const type = (t) => {
        say.classList.remove('spring'); void say.offsetWidth; say.classList.add('spring');
        say.innerHTML = `<span aria-hidden="true">${[...t].map((ch, n) => `<i style="--n:${n}">${ch}</i>`).join('')}</span>`;
      };
      const deal = (motion) => {
        desk.classList.remove('wait'); desk.classList.toggle('deal', motion);
        if (mini) document.dispatchEvent(new CustomEvent('pf-hello-deal', { detail: motion }));
      };
      const outline = () => {
        const a = desk.querySelector('.pk');
        if (mini || !a || this.frame) return;
        this.frame = document.createElement('div'); this.frame.className = 'frame';
        this.frame.style.cssText = `left:${a.offsetLeft}px;top:${a.offsetTop}px;width:${a.offsetWidth}px;height:${a.offsetHeight}px`;
        card.append(this.frame);
      };
      const ended = new AbortController();
      const finish = () => {
        if (ended.signal.aborted) return;
        ended.abort(); this.tHi.forEach(clearTimeout); this.greeting = false;
        c.remove('duck', 'pop', 'wave', 'hush'); say.classList.remove('spring');
        this.guide?.remove(); deal(false); outline(); this.mood('smile');
        say.style.visibility = ''; this.speak(pfHello.lines.join(' ')); pfHello.play = false; pfHello.save();
      };
      const at = (ms, fn) => this.tHi.push(setTimeout(fn, ms + lead));
      const lead = mini ? 1100 : 3000; // let the page fade in, and the desktop canvas settle, first
      this.tHi = []; this.armed = false; this.greeting = true;
      if (!pfHello.play) return finish();
      at(0, () => { c.remove('duck'); c.add('pop', 'hush'); this.mood('oh'); });
      at(600, () => { c.remove('pop'); c.add('wave'); this.mood('grin'); say.style.visibility = ''; type(hi); });
      at(2300, () => { c.remove('wave'); type(start); this.to = [0, 1]; this.run(); });
      at(2700, () => deal(true));
      if (!mini) at(3500, () => this.point(outline));
      at(mini ? 3700 : 6000, finish);
      ['pointerdown', 'wheel', 'keydown', 'touchmove'].forEach((e) => addEventListener(e, finish, { signal: ended.signal, passive: true, capture: true }));
    }
    point(then) {
      const a = this.shadowRoot.querySelector('.pk'), g = this.guide = document.createElement('div');
      const x = a.offsetLeft + a.offsetWidth * .72, y = a.offsetTop + a.offsetHeight * .55;
      g.className = 'guide'; g.setAttribute('aria-hidden', 'true');
      g.innerHTML = '<svg viewBox="0 0 24 24"><path d="M4 4 20 9.6 12.9 12.9 9.6 20Z" fill="#155DFC" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg><span>Abhikant</span>';
      this.shadowRoot.querySelector('.card').append(g);
      g.animate([{ transform: `translate(${x + 150}px,${y + 190}px)`, opacity: 0 }, { opacity: 1, offset: .25 }, { transform: `translate(${x}px,${y}px)`, opacity: 1 }],
        { duration: 800, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'both' }).finished.then(then, () => {});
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
    // A company sticker goes on the shirt like a sponsor patch, and the bubble says the note from under it.
    patch(brand) {
      this.rest();
      const img = document.createElementNS('http://www.w3.org/2000/svg', 'image');
      Object.entries({ href: brand.querySelector('img').src, x: 129, y: 211, width: 78, height: 58 }).forEach(([k, v]) => img.setAttribute(k, v));
      this.shadowRoot.querySelector('.patch').replaceChildren(img);
      this.mood('grin', 1600); this.bump(); this.speak(brand.querySelector('.pf-brand-fact').textContent);
    }
    // Called by the canvas when a sticker is let go. True means it landed on me.
    catch(sticker, x, y) {
      const r = this.getBoundingClientRect(), look = sticker.dataset.look, brand = sticker.closest('.pf-brand');
      if (!(brand || LOOKS[look]) || x < r.left || x > r.right || y < r.top || y > r.bottom) return false;
      if (brand) this.patch(brand); else this.wear(look);
      return true;
    }
    deal() {
      const d = this.el.desk, c = CASES[this.i];
      const link = '<a class="link" href="/work"><span>I prototype in code with Claude, and I make the final call.</span><b>See my work →</b></a>';
      d.innerHTML = c ? `<div class="top"><span>Sample decision ${this.i + 1} of ${CASES.length}</span><span>${c.meta}</span></div><p class="quote">“${c.quote}”</p><p class="why">${c.why}</p>
          <div class="ai">AI suggests: ${c.ai} <span class="lv ${c.level}">${c.level} confidence</span></div><div class="btns"><button class="go" type="button">Agree</button><button class="go alt" type="button">Overrule</button></div>${link}`
        : `<div class="top"><span>All ${CASES.length} decisions made</span></div><p class="quote">AI suggests. A person decides.</p><p class="why">That is how I design with AI. It drafts, and I check the work.</p><div class="ai">You made the final call every time.</div><div class="btns one"><button class="go alt" type="button">Play again</button></div>${link}`;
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
      done.className = 'btns one'; done.innerHTML = `<button class="go" type="button">${this.i + 1 < CASES.length ? 'Next decision' : 'See the point'}</button>`;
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
      if (reduce.matches || !this.visible || this.greeting) return;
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
