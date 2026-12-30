/* <guardian-print></guardian-print>: a print simulation of the Night guardian case, drawn live from the model files.
   Loads guardian-print.bin from the same folder as this script. No libraries. Every frame depends only on the time t.
   Without WebGL 2, or if the data does not load, it shows guardian-print.webp instead. */
(function () {
  const HERE = new URL('.', document.currentScript.src).href, TAU = Math.PI * 2, calm = matchMedia('(prefers-reduced-motion: reduce)');
  const END = 14, STEPS = [[0, 'Print the parts'], [7.6, 'Lay them out'], [9.3, 'Put it together']];
  const INDIGO = [.036, .052, .205], COPPER = [.50, .145, .038];

  const HEAD = `#version 300 es
    precision highp float; precision highp sampler2DShadow;`;
  const VS = HEAD + `
    layout(location=0) in vec3 p; layout(location=1) in vec3 n;
    uniform mat3 R; uniform vec3 off, cen, eye; uniform vec2 lens; uniform mat3 L; out vec3 m, w, nn, sh;
    void main() {
      m = p; nn = n; w = p + off; vec3 v = R * (w - cen); sh = L * (w - cen) * .5 + .5;
      float d = eye.z - v.z; gl_Position = vec4(v.xy * lens, 1.02 * d - 204., d);
    }`;
  const FS = HEAD + `
    in vec3 m, w, nn, sh; uniform mat3 R; uniform vec3 off, cen, eye, color, hot; uniform vec4 cut; uniform vec2 mid;
    uniform float alpha, lit, gloss; uniform int kind; uniform sampler2DShadow shade; out vec4 o;
    float line(float x, float every, float wide) { float a = fwidth(x) + 1e-4, d = abs(fract(x / every + .5) - .5) * every; return (1. - smoothstep(wide, wide + a, d)) * min(1., every / a * .25); }
    void main() {
      vec3 n = normalize(nn), at = w, c = color, s = sh; float spec = gloss;
      vec3 look = transpose(R) * eye + cen; // the camera, in model space
      if (kind == 0) {
        if (m.z > cut.x) discard;
        if (cut.y < 6.4) { float a = atan(m.y - mid.y, m.x - mid.x); if (mod(a + 6.2832, 6.2832) > cut.y) discard; }
        if (!gl_FrontFacing) { // looking into the part: show the layer being laid instead
          vec3 e = look - off; at = mix(e, m, (cut.x - e.z) / (m.z - e.z)) + off; n = vec3(0, 0, 1);
          float dir = mod(floor(cut.x / 1.68), 2.) * 2. - 1.;
          c *= 1.12 - .34 * line((at.x + at.y * dir) * .7071, 1.7, .22); s = vec3(sh.xy, 0.); 
        } else {
          float k = 6.2832 / .56, fade = 1. - smoothstep(.9, 2.6, fwidth(m.z) * k);
          n = normalize(n + vec3(0, 0, .22 * sin(m.z * k) * fade * (1. - n.z * n.z))); // layer lines
        }
      }
      vec3 v = normalize(look - at), l = normalize(transpose(R) * vec3(-.5, .75, .75)), rim = normalize(transpose(R) * vec3(.9, .15, .25)), h = normalize(l + v);
      if (kind == 1) { // print bed
        if (n.z > .5) { float g = max(line(m.x, 10., .08), line(m.y, 10., .08)), b = max(line(m.x, 50., .16), line(m.y, 50., .16)); c = mix(c, vec3(.30, .36, .46), max(g * .22, b * .5)); }
      }
      float sun = 0.; // soft shadow
      if (kind == 0 && !gl_FrontFacing) sun = 1.;
      else for (int i = 0; i < 16; i++) { float a = float(i) * 2.4, r = sqrt(float(i) + .5) * .00125; sun += texture(shade, vec3(s.xy + r * vec2(cos(a), sin(a)), s.z - .0022 - .004 * (1. - max(dot(n, l), 0.)))) / 16.; }
      float up = dot(n, normalize(transpose(R) * vec3(0, 1, .35)));
      vec3 sky = mix(vec3(.16, .14, .16), vec3(.52, .58, .70), up * .5 + .5);
      vec3 light = sky * .80 + vec3(1.62, 1.56, 1.46) * max(dot(n, l), 0.) * sun + vec3(.35, .42, .6) * pow(max(dot(n, rim), 0.), 1.5);
      vec3 col = c * light + (spec * (pow(max(dot(n, h), 0.), 38.) * sun * .5) + .10 * spec * pow(1. - max(dot(n, v), 0.), 4.)) * vec3(1);
      if (kind == 0) { float d = distance(at, hot); col = mix(col, vec3(1.0, .42, .10), .75 * exp(-d * d / 26.) * cut.z); }
      if (kind == 2 && m.z > 15. && length(m.xy) < 21.9) { // the round screen
        vec2 q = vec2(abs(m.x) - 8.6, m.y - 1.5); q = mat2(.94, -.34, .34, .94) * q;
        float open = 3.4 * lit + .01, e = length(vec2(q.x / 6., q.y / open)) - 1., d = max(e, q.y / open - .45);
        float aa = fwidth(d); vec3 glow = vec3(.55, .80, 1.);
        col = vec3(.006, .009, .014) + col * .05 + glow * lit * (1.25 * (1. - smoothstep(-aa, aa, d)) + .16 * exp(-max(d, 0.) * 1.7));
      }
      col = col * (1. + col * .10) / (1. + col * .42); // soft roll-off
      o = vec4(pow(clamp(col, 0., 1.), vec3(1. / 2.2)) * alpha, alpha);
    }`;
  const SVS = HEAD + `layout(location=0) in vec3 p; uniform vec3 off, cen; uniform mat3 L; out float z; void main() { z = p.z; gl_Position = vec4(L * (p + off - cen), 1.); }`;
  const SFS = HEAD + `in float z; uniform float top; void main() { if (z > top) discard; }`;

  const clamp = (x) => Math.min(1, Math.max(0, x)), mix = (a, b, k) => a + (b - a) * k, mix3 = (a, b, k) => a.map((x, i) => mix(x, b[i], k));
  const ease = (t, a, b) => { const x = clamp((t - a) / (b - a)); return x * x * x * (x * (6 * x - 15) + 10); };
  const land = (t, a, b) => 1 - Math.pow(1 - clamp((t - a) / (b - a)), 3.2); // quick start, gentle stop

  function lathe(prof, N = 72, turn = 0) { // [radius, z] pairs around the z axis
    const P = [], n = [];
    for (let i = 0; i < N; i++) for (let k = 1; k < prof.length; k++) {
      const [r0, z0] = prof[k - 1], [r1, z1] = prof[k], len = Math.hypot(r1 - r0, z1 - z0) || 1, nr = (z1 - z0) / len, nz = (r0 - r1) / len;
      const v = (r, z, j) => { const a = (j / N) * TAU + turn, b = N < 9 ? ((i + .5) / N) * TAU + turn : a; P.push(r * Math.cos(a), r * Math.sin(a), z); n.push(nr * Math.cos(b), nr * Math.sin(b), nz); };
      v(r0, z0, i); v(r0, z0, i + 1); v(r1, z1, i); v(r0, z0, i + 1); v(r1, z1, i + 1); v(r1, z1, i);
    }
    return [new Float32Array(P), new Float32Array(n)];
  }
  function slab(hx, hy, r, z0, z1) { // rounded plate
    const ring = [], P = [], n = [];
    for (let c = 0; c < 4; c++) for (let i = 0; i <= 10; i++) { const a = (c + i / 10) * TAU / 4; ring.push([(c % 3 ? -1 : 1) * (hx - r) + r * Math.cos(a), (c < 2 ? 1 : -1) * (hy - r) + r * Math.sin(a), Math.cos(a), Math.sin(a)]); }
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % ring.length];
      P.push(0, 0, z1, a[0], a[1], z1, b[0], b[1], z1); n.push(0, 0, 1, 0, 0, 1, 0, 0, 1);
      P.push(a[0], a[1], z0, b[0], b[1], z0, a[0], a[1], z1, b[0], b[1], z0, b[0], b[1], z1, a[0], a[1], z1);
      [a, b, a, b, b, a].forEach((q) => n.push(q[2], q[3], 0));
    });
    return [new Float32Array(P), new Float32Array(n)];
  }

  /* ---- where everything is at time t (mm, seconds) ---- */
  const JOBS = [ // from, first loop done, done, height, middle of the loop, place on the bed
    { a: .7, b: 1.9, c: 4.7, h: 35.7, mid: [0, 12], bed: [-48, -10], laid: [-50, -10] },
    { a: 5.25, b: 5.95, c: 6.7, h: 32, mid: [0, -34], bed: [46, 58], laid: [47, 72] },
    { a: 6.98, b: 7.2, c: 7.5, h: 3, z: 20.45, mid: [0, 8.5], bed: [46, -42], laid: [47, -6] },
  ];
  function pose(t, outline) {
    const S = {}, build = ease(t, 9.3, 10.5);
    S.stand = ease(t, 9.5, 11.4);
    S.spin = mix(mix(-.44, .34, ease(t, 0, 7.6)), 0, ease(t, 7.4, 10.8));
    S.tilt = mix(mix(1.02, .74, ease(t, 6.6, 8.8)), .13, S.stand);
    S.bed = 1 - ease(t, 9.4, 10.5); S.drop = -34 * (1 - S.bed);
    S.view = [mix(138, 66, S.stand), mix(88, 74, S.stand) + 16 * Math.sin(Math.PI * S.stand)]; // half width and height that must stay in frame
    S.cen = [0, mix(-2, 7, S.stand), mix(8, 15, S.stand)];
    S.parts = JOBS.map((j, i) => {
      const lay = ease(t, 7.6 + i * .12, 8.7 + i * .12), hop = Math.sin(Math.PI * lay), p = [...mix3(j.bed, j.laid, lay), -(j.z || 0) + 12 * hop];
      const q = i === 0 ? mix3(p, [0, 0, 0], build)
        : i === 1 ? mix3(mix3(p, [0, -20, 0], ease(t, 9.4, 10.6)), [0, 0, 0], land(t, 10.6, 11.3))
          : mix3(mix3(p, [0, 0, 62], ease(t, 9.5, 11)), [0, 0, 0], land(t, 11.1, 11.8));
      if (i === 2 && t > 9.5 && t < 11) q[2] += 26 * Math.sin(Math.PI * ease(t, 9.5, 11));
      if (i === 1 && t > 9.4 && t < 10.6) q[2] += 58 * Math.sin(Math.PI * ease(t, 9.4, 10.6)); // passes in front of the hood
      const loop = clamp((t - j.a) / (j.b - j.a)), up = clamp((t - j.b) / (j.c - j.b)), rise = i ? up * up * (3 - 2 * up) : up * up * (2.2 - 1.2 * up);
      return { off: q, top: t >= j.c ? 999 : t < j.a ? -1 : (j.z || 0) + mix(.62, j.h, rise), sweep: t < j.b ? loop * TAU : 9, h: t >= j.c ? j.h : mix(.62, j.h, rise) };
    });
    const come = land(t, 8.2, 9.1), seat = land(t, 11.7, 12.5);
    S.screen = t < 8.2 ? null : mix3(mix3([47, -150, 40], [47, -47, 0], come), [0, 0, -95], ease(t, 9.4, 10.7));
    if (S.screen) S.screen = mix3(S.screen, [0, 0, 0], seat);
    S.screenOn = come * (t > 9.4 && t < 11.7 ? Math.max(1 - ease(t, 9.4, 9.9), 0) : 1);
    S.lit = land(t, 12.6, 13.2);
    // the nozzle: goes round the part's own outline, then hops to the next one
    const on = (i, time) => {
      const j = JOBS[i], turns = (time - j.a) / (j.b - j.a), later = Math.max(0, time - j.b), a = (Math.min(turns, 1) + later / [1.05, .8, .3][i]) * TAU, h = S.parts[i].h;
      if (i === 2) { const k = 2.6 * Math.sin(a * .5), b = TAU / 4 + k * .43; return [j.bed[0] + 23.6 * Math.cos(b) * .9, j.bed[1] + 7 + 22 * Math.sin(b), h]; }
      return [j.bed[0] + j.mid[0] + outline(i, h, a) * Math.cos(a), j.bed[1] + j.mid[1] + outline(i, h, a) * Math.sin(a), h];
    };
    const away = [-20, 40, 150]; let tip = away, k = -1;
    JOBS.forEach((j, i) => { if (t >= j.a && t < j.c) k = i; });
    if (k >= 0) tip = on(k, t);
    else if (t < JOBS[0].a) tip = mix3(away, on(0, JOBS[0].a), ease(t, 0, .7));
    else if (t >= JOBS[2].c) tip = mix3(on(2, JOBS[2].c - 1e-3), [60, 40, 190], ease(t, 7.5, 8.3));
    else { const i = t < 6 ? 0 : 1, x = ease(t, JOBS[i].c, JOBS[i + 1].a); tip = mix3(on(i, JOBS[i].c - 1e-3), on(i + 1, JOBS[i + 1].a), x); tip[2] += 16 * Math.sin(Math.PI * x); }
    S.tip = tip; S.hot = k; S.nozzle = t < 8.25;
    return S;
  }

  const CSS = `:host { display: block; overflow: hidden; border-radius: 14px; background: radial-gradient(circle at 50% 38%, #FFFFFF, #E9EBF0 78%); color: #101828; font-size: 13px; font-weight: 600; line-height: 1.3; }
    canvas, img { display: block; width: 100%; aspect-ratio: 4 / 3; } img { object-fit: contain; }
    canvas { cursor: grab; touch-action: pan-y; opacity: 0; transition: opacity 300ms ease; } .live canvas { opacity: 1; } canvas.held { cursor: grabbing; }
    .bar { visibility: hidden; display: grid; padding: 0 16px 14px 8px; grid-template-columns: 44px 1fr; align-items: center; column-gap: 6px; } .live .bar { visibility: visible; }
    .say { grid-column: 2; display: flex; justify-content: space-between; gap: 12px; } .say span:last-child { font-weight: 500; color: #4A5565; }
    button { grid-row: 1 / 3; width: 44px; height: 44px; padding: 0; border: 0; border-radius: 50%; background: none; color: inherit; cursor: pointer; } button svg { display: block; margin: auto; width: 18px; height: 18px; fill: currentColor; }
    input { grid-column: 2; -webkit-appearance: none; appearance: none; width: 100%; height: 24px; margin: 0; background: none; cursor: pointer; }
    input::-webkit-slider-runnable-track { height: 4px; border-radius: 2px; background: linear-gradient(90deg, #101828 var(--at), #C6CAD3 var(--at)); } input::-moz-range-track { height: 4px; border-radius: 2px; background: linear-gradient(90deg, #101828 var(--at), #C6CAD3 var(--at)); }
    input::-webkit-slider-thumb { -webkit-appearance: none; width: 14px; height: 14px; margin-top: -5px; border-radius: 50%; background: #101828; } input::-moz-range-thumb { width: 14px; height: 14px; border: 0; border-radius: 50%; background: #101828; }
    :is(button, input, canvas):focus-visible { outline: 3px solid #155DFC; outline-offset: -3px; border-radius: 10px; }
    @media (prefers-reduced-motion: reduce) { canvas { transition: none; } }`;
  const ICON = { play: 'M4 2.5v13l11-6.5z', pause: 'M4 3h3.5v12H4zM10.5 3H14v12h-3.5z', again: 'M9 3a6 6 0 1 0 6 6h-2a4 4 0 1 1-4-4v2.6L13.2 4 9 .4z' };

  customElements.define('guardian-print', class extends HTMLElement {
    connectedCallback() {
      if (this.shadowRoot) return;
      const root = this.attachShadow({ mode: 'open' });
      root.innerHTML = `<style>${CSS}</style><div class="box"><canvas tabindex="0" role="img" aria-label="Simulation of the Night guardian case. A nozzle prints its hood, scarf and crescent layer by layer, then the parts come together around a small round screen. Drag, or use the left and right arrow keys, to turn it."></canvas>
        <div class="bar"><button type="button"><svg viewBox="0 0 18 18" aria-hidden="true"><path/></svg></button><div class="say"><span></span><span>Print simulation</span></div><input type="range" min="0" max="${END}" step="0.01" value="0" aria-label="Position in the animation"></div></div>`;
      const $ = (q) => root.querySelector(q), box = $('.box'), canvas = $('canvas'), btn = $('button'), bar = $('input'), say = $('.say span');
      const gl = canvas.getContext('webgl2', { antialias: true, alpha: true });
      let t = 0, playing = false, ready = false, raf = 0, last = 0, onScreen = false, begun = false, held = null, turn = { x: 0, v: 0, t: 0 }, scene;
      const photo = () => { ready = playing = false; box.className = 'box'; box.innerHTML = `<img src="${HERE}guardian-print.webp" alt="The Night guardian case: an indigo hood, a copper scarf and crescent, and a round screen for a face.">`; };
      if (!gl) { photo(); return; }
      canvas.addEventListener('webglcontextlost', photo);

      const label = () => {
        const i = STEPS.findLastIndex((s) => t >= s[0]), text = `${i + 1} of 3 · ${STEPS[i][1]}`, icon = playing ? 'pause' : t >= END ? 'again' : 'play';
        if (say.textContent !== text) say.textContent = text;
        if (btn.dataset.icon !== icon) { btn.dataset.icon = icon; btn.setAttribute('aria-label', { play: 'Play', pause: 'Pause', again: 'Play again' }[icon]); $('path').setAttribute('d', ICON[icon]); }
        bar.value = t; bar.style.setProperty('--at', t / END * 100 + '%'); bar.setAttribute('aria-valuetext', text);
      };
      const wake = () => { if (ready && onScreen && !raf) { last = 0; raf = requestAnimationFrame(tick); } };
      const tick = (now) => {
        raf = 0; const dt = Math.min((now - (last || now - 16)) / 1000, .05); last = now;
        if (playing) { t = Math.min(END, t + dt); if (t >= END) playing = false; }
        let moving = false;
        if (!held) { if (calm.matches) { turn.x = turn.t; turn.v = 0; } else { const w = TAU / .9; for (let i = 0; i < 4; i++) { turn.v += (w * w * (turn.t - turn.x) - 2 * w * turn.v) * dt / 4; turn.x += turn.v * dt / 4; } moving = Math.abs(turn.t - turn.x) > .0008 || Math.abs(turn.v) > .004; } }
        scene(t, turn.x); label();
        if ((playing || moving) && onScreen) raf = requestAnimationFrame(tick);
      };
      this.seek = (x) => { playing = false; begun = true; t = Math.min(END, Math.max(0, x)); if (ready) { scene(t, turn.x); label(); } };
      btn.addEventListener('click', () => { begun = true; if (!playing && t >= END) { t = 0; turn.t = 0; } playing = !playing; label(); wake(); });
      bar.addEventListener('input', () => { begun = true; playing = false; t = +bar.value; label(); wake(); });
      bar.addEventListener('keydown', (e) => { const d = { ArrowLeft: -.5, ArrowDown: -.5, ArrowRight: .5, ArrowUp: .5 }[e.key]; if (d) { e.preventDefault(); bar.value = t + d; bar.dispatchEvent(new Event('input')); } }); // the .01 step is for smooth dragging, too small for keys
      canvas.addEventListener('pointerdown', (e) => { if (e.button) return; canvas.setPointerCapture(e.pointerId); held = { x: e.clientX, from: turn.x, trail: [] }; canvas.classList.add('held'); });
      canvas.addEventListener('pointermove', (e) => { if (!held) return; turn.x = turn.t = held.from + (e.clientX - held.x) * .009; held.trail.push([e.timeStamp, turn.x]); if (held.trail.length > 6) held.trail.shift(); wake(); });
      const drop = () => { if (!held) return; const a = held.trail[0], b = held.trail.at(-1), ms = a ? b[0] - a[0] : 0; held = null; canvas.classList.remove('held'); turn.v = ms > 0 && performance.now() - b[0] < 80 ? (b[1] - a[1]) / ms * 1000 : 0; turn.t = turn.x + turn.v * .16; wake(); };
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((n) => canvas.addEventListener(n, drop));
      canvas.addEventListener('keydown', (e) => { const d = { ArrowLeft: -.35, ArrowRight: .35 }[e.key]; if (d) { e.preventDefault(); turn.t += d; wake(); } });

      new IntersectionObserver(([e]) => { // plays once when half of it is in view, rests when it is not
        onScreen = e.isIntersecting;
        if (ready && !begun && e.intersectionRatio >= .5) { begun = true; if (!calm.matches) playing = true; }
        wake();
      }, { threshold: [0, .5] }).observe(this);
      const near = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return; near.disconnect();
        fetch(HERE + 'guardian-print.bin').then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(r.status))).then((buf) => {
          scene = stage(gl, canvas, buf); ready = true; box.classList.add('live');
          if (calm.matches && !begun) { t = END; begun = true; }
          scene(t, 0); label();
          new ResizeObserver(() => ready && scene(t, turn.x)).observe(canvas);
          const r = this.getBoundingClientRect(); if (!begun && Math.min(innerHeight, r.bottom) - Math.max(0, r.top) >= r.height / 2) { begun = playing = true; }
          wake();
        }).catch((err) => { console.error('guardian-print', err); photo(); });
      }, { rootMargin: '600px' });
      near.observe(this);
    }
  });

  function stage(gl, canvas, buf) {
    const program = (vs, fs) => {
      const p = gl.createProgram();
      [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([k, src]) => { const s = gl.createShader(k); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(s); gl.attachShader(p, s); });
      gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw gl.getProgramInfoLog(p);
      const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); }
      return { p, u };
    };
    const main = program(VS, FS), dark = program(SVS, SFS);
    const mesh = (pos, nor, idx) => {
      const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
      [pos, nor].forEach((d, i) => { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, d instanceof Int8Array ? gl.BYTE : gl.FLOAT, d instanceof Int8Array, 0, 0); });
      if (idx) { gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW); }
      return () => { gl.bindVertexArray(vao); idx ? gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0) : gl.drawArrays(gl.TRIANGLES, 0, pos.length / 3); };
    };
    const head = new Uint16Array(buf, 0, 8), nv = [head[0], head[2], head[4]], nf = [head[1], head[3], head[5]], rows = head[6], cols = head[7]; let at = 16;
    const take = (T, n) => { const a = new T(buf, at, n); at += a.byteLength; return a; };
    const pos = nv.map((n) => Float32Array.from(take(Int16Array, n * 3), (x) => x / 100)), idx = nf.map((n) => take(Uint16Array, n * 3)), nor = nv.map((n) => take(Int8Array, n * 3)), rim = [0, 1].map(() => take(Uint8Array, rows * cols));
    const parts = pos.map((p, i) => mesh(p, nor[i], idx[i]));
    const outline = (i, h, a) => { // reach of the part at height h and angle a, blended between samples
      const y = Math.min(rows - 1.001, Math.max(0, h / .56 - .5)), x = ((a / TAU * cols) % cols + cols) % cols, y0 = y | 0, x0 = x | 0, g = (r, c) => rim[i][r * cols + c % cols] / 3;
      return mix(mix(g(y0, x0), g(y0, x0 + 1), x - x0), mix(g(y0 + 1, x0), g(y0 + 1, x0 + 1), x - x0), y - y0);
    };
    const bed = mesh(...slab(108, 82, 9, -3.2, 0)), cap = mesh(...lathe([[0, 0], [27.2, 0], [27.7, .5], [27.7, 3], [0, 3]]));
    // the maker's side profile, turned round the axis; z 15.05 is the glass
    const screen = mesh(...lathe([[0, 0], [18.5, 0], [22.5, 1.1], [24.5, 2.13], [26, 3.2], [27.5, 4.9], [27.5, 11.85], [26.5, 13.55], [24.5, 15.05], [0, 15.05]], 120));
    const brass = mesh(...lathe([[0, 0], [.55, 0], [3.4, 3.6], [3.4, 5.4], [0, 5.4]], 40)), block = mesh(...lathe([[0, 5.4], [8.6, 5.4], [9.6, 6.4], [9.6, 14], [8.6, 15], [0, 15]], 4, TAU / 8)), pipe = mesh(...lathe([[0, 15], [2.6, 15], [2.6, 19], [6.4, 19], [6.4, 21], [5, 21], [5, 23], [6.4, 23], [6.4, 25], [5, 25], [5, 27], [6.4, 27], [6.4, 29], [5, 29], [5, 31], [6.4, 31], [6.4, 33], [0, 33]], 40));
    const SIZE = 2048, map = gl.createTexture(), fbo = gl.createFramebuffer();
    gl.bindTexture(gl.TEXTURE_2D, map); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SIZE, SIZE);
    [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, map, 0); gl.drawBuffers([gl.NONE]);
    gl.enable(gl.DEPTH_TEST); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    return (t, turn) => {
      const dpr = Math.min(devicePixelRatio || 1, 2), W = Math.round(canvas.clientWidth * dpr), H = Math.round(canvas.clientHeight * dpr); if (!W || !H) return;
      if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
      const S = pose(t, outline), sp = S.spin + turn * (1 - S.stand), tu = (turn - .34) * S.stand, [cs, ss, ct, st, cy, sy] = [Math.cos(sp), Math.sin(sp), Math.cos(S.tilt), Math.sin(S.tilt), Math.cos(tu), Math.sin(tu)];
      const col = (x, y, z) => { [x, z] = [x * cy + z * sy, z * cy - x * sy]; [x, y] = [x * cs - y * ss, x * ss + y * cs]; return [x, y * ct + z * st, z * ct - y * st]; };
      const c3 = [col(1, 0, 0), col(0, 1, 0), col(0, 0, 1)], R = c3.flat(); // columns
      const unit = (a) => { const l = Math.hypot(...a); return a.map((x) => x / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
      const lz = unit([-.5, .75, .75]), lx = unit(cross([0, 1, 0], lz)), ly = cross(lz, lx), reach = mix(135, 95, S.stand), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
      const L = c3.flatMap((c) => [dot(lx, c) / reach, dot(ly, c) / reach, -dot(lz, c) / 230]);
      const far = 480, aspect = W / H, half = Math.max(S.view[1], S.view[0] / aspect), fy = far / half;
      const N = [...S.tip.slice(0, 2), S.tip[2] + .1];
      const solids = [ // draw call, place, colour, kind, gloss
        ...parts.map((d, i) => [d, S.parts[i].off, i ? COPPER : INDIGO, 0, .55, i]),
        ...(S.screen && S.screenOn > .01 ? [[screen, [S.screen[0], S.screen[1], S.screen[2] + 2.85], [.035, .038, .045], 2, 1], [cap, S.screen, INDIGO, 3, .5]] : []),
        ...(S.nozzle ? [[brass, N, [.62, .36, .10], 3, 1.4], [block, N, [.10, .11, .13], 3, .8], [pipe, N, [.42, .44, .48], 3, 1.2]] : []),
      ];
      gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, SIZE, SIZE); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(dark.p); gl.uniformMatrix3fv(dark.u.L, false, L); gl.uniform3fv(dark.u.cen, S.cen);
      solids.forEach(([d, off, , , , i]) => { gl.uniform3fv(dark.u.off, off); gl.uniform1f(dark.u.top, i === undefined ? 999 : S.parts[i].top); d(); });

      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.BLEND); gl.useProgram(main.p);
      const u = main.u; gl.uniformMatrix3fv(u.R, false, R); gl.uniformMatrix3fv(u.L, false, L); gl.uniform3fv(u.cen, S.cen); gl.uniform3f(u.eye, 0, 0, far); gl.uniform2f(u.lens, fy / aspect, fy); gl.uniform1f(u.lit, S.lit); gl.uniform3fv(u.hot, S.tip);
      const put = (d, off, color, kind, gloss, alpha, i) => { gl.uniform3fv(u.off, off); gl.uniform3fv(u.color, color); gl.uniform1i(u.kind, kind); gl.uniform1f(u.gloss, gloss); gl.uniform1f(u.alpha, alpha); if (kind === 0) { const q = S.parts[i]; gl.uniform4f(u.cut, q.top, q.sweep, S.hot === i ? 1 : 0, 0); gl.uniform2fv(u.mid, JOBS[i].mid); } d(); };
      if (S.bed > .003) put(bed, [0, -4, S.drop - .15], [.030, .037, .050], 1, .35, S.bed);
      solids.forEach(([d, off, color, kind, gloss, i]) => put(d, off, color, kind, gloss, 1, i));
    };
  }
})();
