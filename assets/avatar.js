// <pf-avatar>: the interactive self-portrait on the home and About pages. Add `mini` for the face only, `quiet` to hide its speech bubble, and `bust` to fill its parent without the decision game.
// A custom element, so support.js can rebuild the page around it and it sets itself up again.
(function () {
  if (customElements.get('pf-avatar')) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const INK = '#17191F', SKIN = '#E8B189', SHADE = '#D2946B', HAIR = '#2A2430';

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

  // Cut paper: each piece sits on stacked, slightly wider copies of itself that add up to a soft shadow.
  // An SVG blur would look the same but repaints on every head turn.
  const lift = (shape, line = 0) => [[8, .05], [5, .07], [2.4, .1], [.4, .12]].map(([w, o]) => `<g transform="translate(1.5 4)" fill="${line ? 'none' : '#3A2208'}" stroke="#3A2208" stroke-width="${line + w}" opacity="${o}">${shape}</g>`).join('');
  const cut = (d, fill) => `${lift(`<path d="${d}"/>`)}<path d="${d}" fill="${fill}"/>`;
  // Folded paper: flat planes over a cut piece, lit from the upper left. Takes colour, path, colour, path. The thin stroke hides the seams.
  const fold = (...p) => `<g stroke-width=".6">${p.map((c, i) => i % 2 ? '' : `<path d="${p[i + 1]}" fill="${c}" stroke="${c}"/>`).join('')}</g>`;
  const strip = (d, color, w) => `${lift(`<path d="${d}"/>`, w)}<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}"/>`;
  const dots = (list) => `${lift(list)}<g fill="#FFFDF5">${list}</g>`;
  const pearls = dots(Array.from({ length: 13 }, (_, i) => { const t = i / 12; return `<circle cx="${(226 + 52 * t).toFixed(1)}" cy="${(199 + 136.8 * t * (1 - t)).toFixed(1)}" r="4.8"/>`; }).join(''));
  const petals = [0, 72, 144, 216, 288].map((a) => `<circle cy="-9" r="9.5" transform="rotate(${a})"/>`).join('');
  const rose = `<g transform="translate(164 247) scale(1.15)">${lift(petals)}<g fill="#F2553F">${petals}</g><g fill="#FF7A62"><circle cy="-9" r="9"/><circle cy="-9" r="9" transform="rotate(288)"/></g><circle cy="-9" r="9" transform="rotate(144)" fill="#D9402D"/><path d="M-7 1a7 7 0 1 1 7 7M-3 1a3 3 0 1 1 3 3" fill="none" stroke="#A62A20" stroke-width="3"/></g>`;
  const BIRD = ['M-42-12-20 0-44 4-14 12Q8 22 24 10L33 6 25 1Q18-8 4-4Z', 'M-8 2Q-26-18-20-40-2-28 8 0ZM8 0Q8-24 26-38 28-12 16 4Z'];
  const swallow = `<g transform="translate(336 263) scale(.85)">${lift(BIRD.map((d) => `<path d="${d}"/>`).join(''))}<path d="${BIRD[0]}" fill="#3FB0DC"/>${fold('#2489B8', 'M-14 12Q8 22 24 10L33 6 2 4Z')}<path d="${BIRD[1]}" fill="#9BE2F5"/>${fold('#6CC6E2', 'M8 0Q-2-28-20-40L-8 2ZM8 0 26-38Q28-12 16 4Z')}<path d="M-10 13Q8 22 24 10L27 5Q10 12-10 13Z" fill="#FFB79A"/></g>`;

  // Paper flames behind him, in layers from back to front. Each tongue is [centre x, width, height, lean].
  // The 1-wide viewBox scales the wall by height only, so it keeps its shape and runs past the sides at any width.
  const flames = (list, base, light, dark) => {
    const at = ([x, w, h, k], pts) => 'M' + pts.map(([u, v]) => `${(x + u * w + k * (v * v * 2.6 - v * 1.6)).toFixed(1)} ${(310 - v * h).toFixed(1)}`).join('L') + 'Z';
    const all = (...pts) => list.map((f) => at(f, pts)).join('');
    return cut(all([-.62, 0], [-.5, .3], [-.3, .48], [-.36, .68], [-.1, .84], [.06, 1], [.08, .8], [.3, .6], [.2, .44], [.46, .28], [.62, 0]), base)
      + fold(light, all([-.62, 0], [-.5, .3], [-.3, .48], [-.08, .3], [-.2, 0]) + all([-.36, .68], [-.1, .84], [.06, 1], [-.02, .62]), dark, all([.08, .8], [.3, .6], [.2, .44], [-.02, .62]) + all([.2, .44], [.46, .28], [.62, 0], [.2, 0]));
  };
  const WALL = `<svg class="wall" viewBox="200 0 1 300" aria-hidden="true" stroke-linejoin="round"><path d="M-400-20H800V310H-400Z" fill="#F0714C"/>${
    fold('#F78A62', 'M-400-20H-220L-300 120-400 90ZM-60-20H90L20 130ZM190-20H330L250 90ZM470-20H640L520 140Z', '#E8623F', 'M-220-20H-60L20 130-140 170ZM90-20H190L250 90 120 150ZM330-20H470L520 140 380 120Z')}${
    flames([[-350, 110, 250, 20], [-240, 100, 290, -16], [-130, 110, 240, 18], [-20, 100, 285, 14], [84, 96, 262, -18], [172, 90, 318, -14], [330, 92, 312, 20], [424, 100, 268, -14], [530, 110, 290, 16], [640, 100, 245, -18], [750, 110, 280, 14]], '#F58434', '#FF9D52', '#E87127')}${
    flames([[-300, 100, 190, -18], [-186, 90, 225, 14], [-76, 100, 180, -14], [34, 86, 226, 16], [128, 84, 236, 12], [330, 76, 250, 16], [404, 84, 214, -16], [478, 90, 214, 16], [586, 100, 190, -14], [696, 90, 225, 14]], '#FAA838', '#FFC162', '#F0942A')}${
    flames([[-340, 90, 130, 14], [-240, 90, 150, -12], [-130, 90, 120, 12], [-26, 80, 158, -12], [80, 84, 150, 14], [420, 84, 156, -14], [524, 84, 140, 12], [640, 90, 150, -12], [750, 90, 120, 12]], '#F8CC55', '#FFE08A', '#EDB73E')}</svg>`;
  // Paper grain: one small noise tile, drawn once by the browser and laid over the whole stage.
  const GRAIN = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".95 .8" numOctaves="3" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .2 0 0 0 0 .1 0 0 0 0 .05 0 1.6 0 0 -.68"/></filter><rect width="180" height="180" filter="url(#n)"/></svg>')}")`;

  const ART = `<svg class="me" viewBox="52 -7 400 300" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
    <g class="body">
      ${cut('M110 307 126 255 174 229 228 207H278L334 231 380 257 394 307Z', '#155DFC')}${fold('#4A85FF', 'M126 255 174 229 150 270Z', '#2A6CFF', 'M174 229 228 207 222 247 186 262ZM150 270 186 262 178 307H140Z', '#0F4AD0', 'M174 229 186 262 150 270ZM186 262 214 307H178Z',
        '#1453E2', 'M186 262 222 247 252 287 214 307ZM318 262 352 272 362 307H326Z', '#1B60F5', 'M278 207 334 231 318 262 282 247Z', '#0E46C6', 'M334 231 380 257 352 272ZM282 247 318 262 290 307 252 287Z', '#0B3BAA', 'M380 257 394 307H362L352 272ZM318 262 326 307H290Z')}
      ${rose}
      ${fold(SHADE, 'M224 205 252 281 252 205Z', '#BC7D56', 'M252 205 252 281 280 205Z')}
      ${cut('M229 177V207L252 225 275 207V177Z', SHADE)}${fold('#DDA27A', 'M229 207 252 225 240 200Z', '#B87852', 'M229 177H275V200L252 212 229 192Z', '#A96B47', 'M275 177V207L252 225V212Z')}
      ${pearls}
      ${cut('M224 200 196 221 222 247 252 287Z', '#3F7DFF')}${fold('#77A5FF', 'M224 200 196 221 222 247Z')}${cut('M280 200 308 221 282 247 252 287Z', '#1C5FF2')}${fold('#3D7BFF', 'M280 200 308 221 282 247Z')}
      ${swallow}
      <g class="patch" transform="translate(0 8) rotate(-5 168 240)"></g>
    </g>
    <g class="head">
      <g class="prop loop back">${strip('M162 70C162 40 342 40 342 70', '#155DFC', 11)}</g>
      ${cut('M202 105 186 109 186 129 200 139ZM302 105 318 109 318 129 304 139Z', SHADE)}${fold('#EDBB92', 'M202 105 186 109 194 120Z', '#B87852', 'M302 105 318 109 318 129 304 139Z', '#CB8C63', 'M302 105 318 109 309 121Z')}
      ${cut('M198 77 224 57H282L306 77 305 137 298 169 276 193 252 201 228 193 206 169 199 137Z', SKIN)}${fold('#F8D2A9', 'M198 77 224 57 248 73 236 88 218 91 204 96ZM207 118 212 124 230 128 220 156 199 137Z', '#F2C297', 'M248 73 270 62 262 88 252 97 236 88ZM198 77 204 96 207 118 199 137ZM230 128 245 122 240 150 220 156Z', '#E3A97F', 'M218 91 236 88 245 104 245 122 230 128 212 124 207 118 204 96Z',
        '#FADBB6', 'M236 88 252 97 252 112 245 104Z', '#DDA077', 'M270 62 306 77 301 98 286 91 262 88ZM252 97 262 88 259 104 252 112Z', '#D2946B', 'M262 88 286 91 301 98 297 118 292 124 274 128 259 122 259 104Z', '#D89B72', 'M259 122 274 128 284 156 264 150Z', '#C4845B', 'M306 77 305 137 284 156 274 128 292 124 297 118 301 98Z')}
      ${cut('M197 107 203 141 213 162 230 150 252 146 274 150 291 162 301 141 307 107 306 151 298 177 274 199 252 206 230 199 206 177 198 151Z', HAIR)}${fold('#453C4E', 'M197 107 203 141 213 162 198 151ZM230 150 252 146 252 156 232 158Z', '#3A3242', 'M213 162 230 150 232 172 222 183Z', '#352E3D', 'M198 151 213 162 206 177ZM252 146 274 150 272 158 252 156Z', '#413849', 'M206 177 213 162 222 183 230 199Z', '#312A38', 'M222 183 232 172 252 188 230 199Z',
        '#252029', 'M252 188 272 172 274 199 252 206Z', '#1F1A24', 'M291 162 306 151 298 177 282 183ZM282 183 274 199 272 172Z', '#2F2836', 'M274 150 291 162 282 183 272 172Z', '#19151E', 'M307 107 306 151 291 162 301 141ZM298 177 274 199 282 183Z')}
      ${cut('M198 105 192 77 198 53 218 39 232 27 256 29 272 23 292 35 308 51 312 77 306 105 299 89 292 71 270 65 248 73 224 65 210 73 204 89Z', HAIR)}${fold('#3C3444', 'M198 105 192 77 198 53 210 73 204 89ZM232 27 256 29 248 73 240 48Z', '#50465A', 'M198 53 218 39 224 65 210 73Z', '#453C4E', 'M218 39 232 27 240 48 224 65Z', '#332C3B', 'M272 23 292 35 292 71 270 65Z', '#241F2A', 'M292 35 308 51 299 89 292 71Z', '#1A161F', 'M308 51 312 77 306 105 299 89Z')}
      ${cut('M212 55 230 41 250 45 230 55ZM256 45 276 37 294 51 274 53Z', '#4A4150')}${fold('#6B5F76', 'M212 55 230 41 232 50ZM256 45 276 37 272 47Z')}
      <g class="face">
        <g class="eyes"><path d="M216 117 224 107H238L244 117 237 125H223ZM260 117 266 107H280L288 117 281 125H267Z" fill="#fff"/>
          <g class="pupils"><circle cx="230" cy="116" r="6.5" fill="${HAIR}"/><circle cx="274" cy="116" r="6.5" fill="${HAIR}"/><circle cx="232.4" cy="113.6" r="2" fill="#fff"/><circle cx="276.4" cy="113.6" r="2" fill="#fff"/></g></g>
        <path class="shut" d="M217 116 230 121 243 116M261 116 274 121 287 116" fill="none" stroke="${HAIR}" stroke-width="4"/>
        <g class="brows" fill="${HAIR}"><path class="bl" d="M212 101 218 91 244 91 243 98Z"/><path class="br" d="M292 101 286 91 260 91 261 98Z"/></g>
        ${cut('M252 109 240 137 254 142 264 136Z', SHADE)}${fold('#FBDDB9', 'M252 109 240 137 251 136Z', '#C07F57', 'M252 109 251 136 254 142 264 136Z', '#A96B47', 'M240 137 251 136 254 142Z')}
        <path class="mouth smile" d="M232 157H272L264 173H240Z" fill="#fff"/>
        <g class="mouth grin"><path d="M228 154H276L266 182H238Z" fill="#B23A3A"/><path d="M230 155H274L270 165H234Z" fill="#fff"/></g>
        <path class="mouth oh" d="M246 158H258L263 167 258 178H246L241 167Z" fill="#B23A3A"/>
        <path class="mouth hmm" d="M238 165 266 161V167L238 171Z" fill="${SKIN}"/>
      </g>
      <g class="prop cap">${cut('M200 60V36H304V60L252 70Z', '#22252E')}${cut('M252 2 342 30 252 56 162 30Z', '#363C4A')}${fold('#4A5163', 'M252 2 162 30 252 30Z', '#2B303C', 'M342 30 252 56 252 30Z')}${strip('M252 30 328 36V64', '#F4C33F', 4)}${cut('M321 62H335L339 84H317Z', '#F4C33F')}</g>
      <g class="prop lens">${strip('M302 142 340 186', '#B45A24', 11)}${lift('circle', 'cx="277" cy="116" r="33"')}<circle cx="277" cy="116" r="33" fill="#155DFC"/><circle cx="277" cy="116" r="26" fill="#E8F3FF"/><circle cx="277" cy="116" r="15" fill="${HAIR}"/><circle cx="283" cy="109" r="5" fill="#fff"/></g>
      <g class="prop loop">${strip('M162 70C162 100 342 100 342 70', '#155DFC', 11)}${cut('M328 82 343 56 358 84Z', '#155DFC')}</g>
      <g class="prop tangle">${strip('M206 40C170 8 230-8 252 18 280 48 316 20 288 6 256-8 214 50 246 50 290 52 330 40 300 24 262 6 190 14 214 34 232 50 276 46 270 22', '#0F4AD0', 6)}</g>
      <g class="prop shades">${cut('M203 101H301L295 128 282 137H266L255 114H249L238 137H222L209 128Z', '#12151C')}<path d="M218 111h14M218 120h9M268 111h9M268 120h16" stroke="#5CF08A" stroke-width="4"/></g>
      <g class="prop headset">${strip('M188 116C180 14 324 14 316 116', '#fff', 9)}${strip('M186 142 194 176 222 184', '#363C4A', 4)}${cut('M176 104 198 100V146L176 142Z', '#155DFC')}${cut('M328 104 306 100V146L328 142Z', '#155DFC')}${cut('M216 179 228 178 230 189 218 190Z', '#155DFC')}</g>
      <g class="prop blocks">${cut('M210 24 294 20 296 42 212 47Z', '#fff')}${fold('#DDE2EC', 'M294 20 296 42 212 47Z')}${cut('M217 1 295 6 293 27 215 22Z', '#F4C33F')}${fold('#DFA92C', 'M295 6 293 27 215 22Z')}${cut('M223-11 283-15 285 4 225 8Z', '#FF7A5C')}${fold('#E65F42', 'M283-15 285 4 225 8Z')}</g>
    </g>
    <g class="hand thumb">${cut('M360 294V230H402V294Z', '#2F70FF')}${cut('M352 196 366 186 372 162 382 158 391 166 387 186H404L411 193 408 200 413 207 409 214 412 222 405 228 404 238H366L352 226Z', SKIN)}${fold('#F8D2A9', 'M352 196 366 186 372 162 380 190 364 214Z', '#DDA077', 'M364 214 380 190 387 186 388 214 404 238H366L352 226Z')}<path d="M390 200h15M392 214h14M392 227h10" stroke="${SHADE}" stroke-width="3"/></g>
    <g class="hand palm">${cut('M362 294V230H402V294Z', '#2F70FF')}${cut('M352 206 343 189 349 183 358 187 364 197V158L371 153 378 158V150L385 145 392 150V156L399 151 406 157V170L412 166 418 171V214L408 234 388 241 366 236Z', SKIN)}${fold('#F8D2A9', 'M364 197V158L371 153 378 158V200Z', '#DDA077', 'M364 197 392 204 418 196V214L408 234 388 241 366 236Z')}<path d="M378 162v28M392 160v30M406 173v18" stroke="${SHADE}" stroke-width="3"/></g>
    <g class="zzz" fill="${INK}" font-family="Fraunces, serif" font-weight="700"><text x="318" y="70" font-size="24">z</text><text x="338" y="46" font-size="32">z</text></g>
  </g></svg>`;

  const CSS = `
    :host { display: block; position: relative; font-family: Manrope, sans-serif; color: #101828; }
    * { box-sizing: border-box; }
    .card { border: 1px solid #D5D8DF; border-radius: 18px; background: #fff; box-shadow: 0 18px 44px rgba(16,24,40,.16); }
    .stage { position: relative; height: 256px; border-radius: 17px 17px 0 0; background: #F0714C; }
    .wall { position: absolute; inset: 0; width: 100%; height: 100%; border-radius: inherit; }
    .grain { position: absolute; inset: 0; border-radius: inherit; background: ${GRAIN}; opacity: .32; pointer-events: none; }
    :host([mini]) .grain { display: none; }
    .me { will-change: transform; display: block; position: absolute; left: 50%; bottom: 0; width: 342px; height: 256px; margin-left: -171px; overflow: visible; clip-path: inset(-40px -80px 0 -80px); pointer-events: none; }
    .poke { position: absolute; left: 50%; top: 14px; width: 132px; height: 194px; margin-left: -66px; padding: 0; border: 0; border-radius: 60px; background: none; cursor: var(--cur-link, pointer); }
    button, a { font: inherit; -webkit-tap-highlight-color: transparent; }
    button:focus-visible, a:focus-visible { outline: 3px solid #155DFC; outline-offset: 3px; }
    .head, .face, .pupils, .body { will-change: transform; }
    .head { transform-origin: 252px 200px; }
    .squish { transform-origin: 50% 100%; }
    .eyes { transform-origin: 252px 116px; transition: transform 70ms ease-out; }
    .blink .eyes { transform: scaleY(.08); }
    .shut, .zzz, .mouth, .prop { visibility: hidden; }
    .mood-smile .smile, .mood-grin .grin, .mood-oh .oh, .mood-hmm .hmm, .mood-sleep .hmm, .mood-sleep .shut, .mood-sleep .zzz, .mood-dizzy .oh { visibility: visible; }
    .mood-sleep .eyes { visibility: hidden; }
    .brows path { transition: transform 180ms cubic-bezier(.23,1,.32,1); transform-box: fill-box; transform-origin: center; }
    .mood-oh .brows path, .mood-grin .brows path { transform: translateY(-7px); }
    .mood-hmm .bl { transform: translateY(4px) rotate(9deg); } .mood-hmm .br { transform: translateY(-7px); }
    ${Object.keys(LOOKS).map((k) => `.look-${k} .prop.${k}`).join(',')} { visibility: visible; animation: plop 380ms cubic-bezier(.34,1.56,.64,1); }
    .patch image { animation: plop 380ms cubic-bezier(.34,1.56,.64,1); }
    @keyframes plop { from { transform: translateY(-46px) rotate(-7deg); } }
    .hand { transition: transform 320ms cubic-bezier(.34,1.4,.64,1); }
    .thumb, .palm { transform: translateY(150px); }
    .do-thumb .thumb, .do-palm .palm { transform: none; }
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
    :host([mini]) .me { width: 224px; height: 168px; margin-left: -112px; bottom: -12px; clip-path: none; }
    :host([mini]) .poke { inset: 0; width: 100%; height: 100%; margin: 0; border-radius: 50%; }
    :host([mini]) :is(.swap, .desk) { display: none; }
    :host([mini]) .say { left: 88%; right: auto; top: -4px; width: max-content; max-width: 98px; min-width: min-content; font-size: 14px; }
    :host([quiet]) .say { display: none; }
    :host([bust]), :host([bust]) :is(.card, .stage) { height: 100%; }
    :host([bust]) :is(.card, .stage) { border: 0; border-radius: 0; box-shadow: none; }
    :host([bust]) .me { width: 500px; height: 375px; margin-left: -250px; }
    :host([bust]) .poke { top: auto; bottom: 0; width: 190px; height: 300px; margin-left: -95px; }
    :host([bust]) .desk { display: none; }
    ${window.pfHello ? pfHello.css + `
    .stage.duck .me > g { transform: translateY(300px); }
    .stage.pop .me > g { animation: pop 620ms cubic-bezier(.34,1.45,.64,1); }
    @keyframes pop { from { transform: translateY(300px); } }
    .stage.wave .palm { transform: none; animation: wave 1.5s 200ms ease-in-out; transform-box: view-box; transform-origin: 382px 285px; }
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
      root.innerHTML = `<style>${CSS}</style><div class="card"><div class="stage mood-smile">${WALL}${ART}<div class="grain"></div>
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
