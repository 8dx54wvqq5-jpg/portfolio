// <pf-avatar>: the interactive self-portrait on the home and About pages. Add `mini` for the face only, `quiet` to hide its speech bubble, and `bust` to fill its parent without the decision game.
// A custom element, so support.js can rebuild the page around it and it sets itself up again.
(function () {
  if (customElements.get('pf-avatar')) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const INK = '#17191F', SKIN = '#EBBE98', SHADE = '#CF9870', HAIR = '#2A2430';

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

  // Cut paper: every piece is drawn over two offset copies of itself. An SVG blur looks close to this but repaints on every head turn.
  const lift = (tag, attrs, line = '') => [[1, 2, .14], [2, 4.5, .15]].map(([x, y, o]) => `<${tag} ${attrs} transform="translate(${x} ${y})" fill="${line ? 'none' : '#3A2208'}" stroke="#3A2208" stroke-width="${line || 1.5}" opacity="${o}"/>`).join('');
  const cut = (d, fill) => `${lift('path', `d="${d}"`)}<path d="${d}" fill="${fill}"/>`;
  const strip = (d, color, w) => `${lift('path', `d="${d}"`, w)}<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}"/>`;
  const pearls = [[222, 206], [225, 216], [231, 225], [240, 232], [252, 235], [264, 232], [273, 225], [279, 216], [282, 206]].map(([x, y]) => `${lift('circle', `cx="${x}" cy="${y}" r="5"`)}<circle cx="${x}" cy="${y}" r="5.2" fill="#FFFDF5"/>`).join('');
  const rose = `<g transform="translate(160 247) scale(1.15)">${cut('M0-19 9-15 18-8 19 4 12 14 2 19-10 16-18 7-19-5-11-15Z', '#F2553F')}${cut('M1-11 10-6 11 4 4 11-6 9-11 1-8-8Z', '#D93F2F')}<path d="M-5 1a5 5 0 1 1 5 5" fill="none" stroke="#8E1F18" stroke-width="3"/></g>`;
  const swallow = `<g transform="translate(334 243) scale(.8)">${cut('M-42-12-20 0-44 4-14 12 8 20 24 10 33 6 25 1 16-6 4-4Z', '#123A9E')}${cut('M-8 2-22-18-20-40-3-24 8 0Z', '#8EDAF0')}${cut('M8 0 11-22 26-38 26-14 16 4Z', '#8EDAF0')}<path d="M-10 13 8 20 24 10 27 5 10 11Z" fill="#FFB79A"/></g>`;

  // The paper wall behind him fills the stage at any width.
  const WALL = `<svg class="wall" viewBox="0 0 400 270" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${cut('M-200-20H600V44L540 62 470 46 400 66 338 50 270 68 200 48 130 68 62 50 0 66-70 46-140 62-200 44Z', '#E9BF45')}${cut('M68 168 96 74 176 24 268 32 332 96 338 190 290 290H110Z', '#FFF3D6')}</svg>`;

  const ART = `<svg class="me" viewBox="70 0 364 270" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
    <g class="body">
      ${cut('M104 296 122 250 172 226 228 206H276L332 226 382 250 400 296Z', '#155DFC')}
      ${rose}${swallow}
      <path d="M222 206 252 286 282 206Z" fill="${SHADE}"/>
      ${cut('M229 172V208L252 226 275 208V172Z', SHADE)}
      ${pearls}
      ${cut('M224 200 196 221 222 248 252 288Z', '#2F70FF')}${cut('M280 200 308 221 282 248 252 288Z', '#2F70FF')}
      <g class="patch" transform="rotate(-5 168 240)"></g>
    </g>
    <g class="head">
      <g class="prop loop back">${strip('M162 70C162 40 342 40 342 70', '#155DFC', 11)}</g>
      ${cut('M202 104 186 108 184 126 190 142 203 144Z', SHADE)}${cut('M302 104 318 108 320 126 314 142 301 144Z', SHADE)}
      ${cut('M198 58 220 46H284L306 58 308 118 304 158 290 184 268 202 252 205 236 202 214 184 200 158 196 118Z', SKIN)}
      <path d="M196 122 196 60H214L208 84 204 122ZM308 122 308 60H290L296 84 300 122Z" fill="#A98068"/>
      <path d="M196 98 196 56H217L210 78 206 98ZM308 98 308 56H287L294 78 298 98Z" fill="#6B5150"/>
      ${cut('M196 118 200 159 214 185 236 202 252 205 268 202 290 185 304 159 308 118 304 121 300 153 288 175 276 188 262 194 257 187H247L242 194 228 188 216 175 204 153 200 121Z', HAIR)}
      ${cut('M196 80 197 60 207 46 224 38 246 36 262 31 284 36 299 46 307 60 308 80 299 76 294 64 270 59 240 60 214 65 206 77Z', HAIR)}
      <path d="M212 53 230 43 247 42 229 52ZM246 51 266 38 283 42 263 51ZM280 52 291 47 299 58Z" fill="#4C4353"/>
      <g class="face">
        <g class="eyes"><path d="M215 117 222 109H236L243 117 237 124H221ZM261 117 268 109H282L289 117 283 124H267Z" fill="#fff"/>
          <g class="pupils"><circle cx="229" cy="116" r="6.4" fill="${HAIR}"/><circle cx="275" cy="116" r="6.4" fill="${HAIR}"/><circle cx="231.4" cy="113.6" r="2" fill="#fff"/><circle cx="277.4" cy="113.6" r="2" fill="#fff"/></g><path class="lids" d="M212 118 221 106H237L246 118 236 111H222ZM258 118 267 106H283L292 118 282 111H268Z" fill="${HAIR}"/></g>
        <path class="shut" d="M216 116 229 121 242 116M262 116 275 121 288 116" fill="none" stroke="${HAIR}" stroke-width="4"/>
        <g class="brows" fill="${HAIR}"><path class="bl" d="M210 101 218 92 243 94 242 100 220 99Z"/><path class="br" d="M294 101 286 92 261 94 262 100 284 99Z"/></g>
        ${cut('M252 110 241 137 254 142 264 136Z', SHADE)}
        <path d="M252 150 241 149 229 156 223 169 223 188 228 191 228 171 235 160 252 155 269 160 276 171 276 191 281 188 281 169 275 156 263 149Z" fill="${HAIR}"/>
        <path class="mouth smile" d="M233 163 252 166 271 163 264 177H240Z" fill="#fff"/>
        <g class="mouth grin"><path d="M231 161H273L265 184H239Z" fill="#A83238"/><path d="M231 161H273L270 170H234Z" fill="#fff"/></g>
        <path class="mouth oh" d="M246 163H258L263 171 258 181H246L241 171Z" fill="#A83238"/>
        <path class="mouth hmm" d="M239 173 266 167 267 172 240 178Z" fill="#A85B4C"/>
      </g>
      <g class="prop cap">${cut('M200 60V36H304V60L252 70Z', '#22252E')}${cut('M252 2 342 30 252 56 162 30Z', '#363C4A')}${strip('M252 30 328 36V64', '#F4C33F', 4)}${cut('M321 62H335L339 84H317Z', '#F4C33F')}</g>
      <g class="prop lens">${strip('M302 142 340 186', '#B45A24', 11)}${lift('circle', 'cx="277" cy="116" r="33"')}<circle cx="277" cy="116" r="33" fill="#155DFC"/><circle cx="277" cy="116" r="26" fill="#E8F3FF"/><circle cx="277" cy="116" r="15" fill="${HAIR}"/><circle cx="283" cy="109" r="5" fill="#fff"/></g>
      <g class="prop loop">${strip('M162 70C162 100 342 100 342 70', '#155DFC', 11)}${cut('M328 82 343 56 358 84Z', '#155DFC')}</g>
      <g class="prop tangle">${strip('M206 40C170 8 230-8 252 18 280 48 316 20 288 6 256-8 214 50 246 50 290 52 330 40 300 24 262 6 190 14 214 34 232 50 276 46 270 22', '#E5283C', 6)}</g>
      <g class="prop shades">${cut('M203 101H301L295 128 282 137H266L255 114H249L238 137H222L209 128Z', '#12151C')}<path d="M218 111h14M218 120h9M268 111h9M268 120h16" stroke="#5CF08A" stroke-width="4"/></g>
      <g class="prop headset">${strip('M188 116C180 14 324 14 316 116', '#fff', 9)}${strip('M186 142 194 176 222 184', '#363C4A', 4)}${cut('M176 104 198 100V146L176 142Z', '#FF7A1A')}${cut('M328 104 306 100V146L328 142Z', '#FF7A1A')}${cut('M216 179 228 178 230 189 218 190Z', '#FF7A1A')}</g>
      <g class="prop blocks">${cut('M210 24 294 20 296 42 212 47Z', '#fff')}${cut('M217 1 295 6 293 27 215 22Z', '#F4C33F')}${cut('M223-11 283-15 285 4 225 8Z', '#FF7A5C')}</g>
    </g>
    <g class="hand rest left">${cut('M96 284V262L101 254H109L114 260 119 254H127L132 260 137 254H145L150 262V284Z', SKIN)}<path d="M114 262v11M132 262v11" stroke="${SHADE}" stroke-width="3"/></g>
    <g class="hand rest right">${cut('M354 284V262L359 254H367L372 260 377 254H385L390 260 395 254H403L408 262V284Z', SKIN)}<path d="M372 262v11M390 262v11" stroke="${SHADE}" stroke-width="3"/></g>
    <g class="hand thumb">${cut('M360 294V230H402V294Z', '#2F70FF')}${cut('M352 196 366 186 372 162 382 158 391 166 387 186H404L411 193 408 200 413 207 409 214 412 222 405 228 404 238H366L352 226Z', SKIN)}<path d="M390 200h15M392 214h14M392 227h10" stroke="${SHADE}" stroke-width="3"/></g>
    <g class="hand palm">${cut('M362 294V230H402V294Z', '#2F70FF')}${cut('M352 206 343 189 349 183 358 187 364 197V158L371 153 378 158V150L385 145 392 150V156L399 151 406 157V170L412 166 418 171V214L408 234 388 241 366 236Z', SKIN)}<path d="M378 162v28M392 160v30M406 173v18" stroke="${SHADE}" stroke-width="3"/></g>
    <g class="zzz" fill="${INK}" font-family="Fraunces, serif" font-weight="700"><text x="318" y="70" font-size="24">z</text><text x="338" y="46" font-size="32">z</text></g>
  </g></svg>`;

  const CSS = `
    :host { display: block; position: relative; font-family: Manrope, sans-serif; color: #101828; }
    * { box-sizing: border-box; }
    .card { border: 1px solid #D5D8DF; border-radius: 18px; background: #fff; box-shadow: 0 18px 44px rgba(16,24,40,.16); }
    .stage { position: relative; height: 256px; border-radius: 17px 17px 0 0; background: #F3D26B; }
    .wall { position: absolute; inset: 0; width: 100%; height: 100%; border-radius: inherit; }
    .me { display: block; position: absolute; left: 50%; bottom: 0; width: 345px; height: 256px; margin-left: -172px; overflow: visible; clip-path: inset(-40px -80px 0 -80px); pointer-events: none; }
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
    .say { position: absolute; right: 12px; top: 14px; max-width: 136px; margin: 0; padding: 10px 13px; border-radius: 10px 10px 10px 2px; background: #fff; box-shadow: 1px 2px 0 rgba(58,34,8,.14), 2px 5px 6px rgba(58,34,8,.22); font-size: 15px; font-weight: 700; line-height: 1.28; }
    .swap { position: absolute; left: 12px; top: 14px; min-height: 44px; white-space: nowrap; padding: 8px 13px; border: 0; border-radius: 6px; background: #fff; box-shadow: 1px 2px 0 rgba(58,34,8,.14), 2px 5px 6px rgba(58,34,8,.22); color: #101828; font-size: 15px; font-weight: 800; line-height: 1.2; cursor: var(--cur-link, pointer); transform: rotate(-3deg); transition: transform 140ms ease-out; }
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
    :host([mini]) .stage { height: 164px; border: 4px solid #fff; border-radius: 50%; overflow: hidden; }
    :host([mini]) .me { width: 206px; height: 153px; margin-left: -103px; clip-path: none; }
    :host([mini]) .poke { inset: 0; width: 100%; height: 100%; margin: 0; border-radius: 50%; }
    :host([mini]) :is(.swap, .desk) { display: none; }
    :host([mini]) .say { left: 88%; right: auto; top: -4px; width: max-content; max-width: 98px; font-size: 14px; }
    :host([quiet]) .say { display: none; }
    :host([bust]), :host([bust]) :is(.card, .stage) { height: 100%; }
    :host([bust]) :is(.card, .stage) { border: 0; border-radius: 0; box-shadow: none; }
    :host([bust]) .me { width: 480px; height: 356px; margin-left: -240px; }
    :host([bust]) .poke { top: auto; bottom: 0; width: 190px; height: 300px; margin-left: -95px; }
    :host([bust]) .desk { display: none; }
    ${window.pfHello ? pfHello.css + `
    .stage.duck .me > g { transform: translateY(300px); }
    .stage.pop .me > g { animation: pop 620ms cubic-bezier(.34,1.45,.64,1); }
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
    .guide svg { width: 22px; height: 22px; }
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
      root.innerHTML = `<style>${CSS}</style><div class="card"><div class="stage mood-smile">${WALL}${ART}
        <button class="poke" type="button" aria-label="Poke the cartoon of Abhikant"></button>
        <button class="swap" type="button">Dress me up</button>${mini ? '' : say}</div><div class="desk"></div></div>${mini ? say : ''}`;
      const $ = (s) => root.querySelector(s);
      this.el = { stage: $('.stage'), svg: $('.me'), head: $('.head'), face: $('.face'), pupils: $('.pupils'), body: $('.body'), say: $('.say'), desk: $('.desk'), poke: $('.poke') };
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
