/* The Muse test rings on the About page. The three rings are Abhikant's own model files (muse-rings.bin: six uint16 counts,
   then int16 x,y,z in 0.01 mm and uint16 triangles for each). The gadget is drawn from its official sizes, with its face taken from the photo.
   Without WebGL 2 the panel shows the photo instead. */
(function () {
  const TAU = Math.PI * 2, calm = matchMedia('(prefers-reduced-motion: reduce)');
  // yaw turns the ring on its own axis; pitch 0 looks straight at the screen, past 90 looks at the back.
  const STEPS = [
    { tag: 'NOT PRINTED', color: [.66, .69, .75], yaw: -.35, pitch: 2.35, lift: -21, bore: 25.9 },
    { tag: 'PRINTED', color: [.95, .95, .93], yaw: -.72, pitch: 1.02, lift: 0, bore: 99 },
    { tag: 'REDRAWN', color: [.16, .42, 1], yaw: -.72, pitch: 1.02, lift: 0, bore: 99 },
  ];
  const VS = `#version 300 es
    in vec3 p; uniform vec2 rot; uniform float lift, aspect; out vec3 m, v;
    void main() {
      m = p; vec3 q = p + vec3(0, 0, lift - 9.);
      float a = cos(rot.x), b = sin(rot.x), c = cos(rot.y), d = sin(rot.y);
      q = vec3(q.x * a - q.y * b, q.x * b + q.y * a, q.z);
      v = vec3(q.x, q.y * c + q.z * d, q.z * c - q.y * d);
      float w = 190. - v.z, f = 4.1 * min(1., aspect / 1.15);
      gl_Position = vec4(v.x * f / aspect, v.y * f, 3. * w - 520., w);
    }`;
  const FS = `#version 300 es
    precision highp float; in vec3 m, v; uniform vec3 color; uniform float top, bore; uniform int kind; uniform sampler2D face; out vec4 o;
    void main() {
      if (kind == 0 && m.z > top) discard;
      vec3 n = normalize(cross(dFdx(v), dFdy(v))); if (n.z < 0.) n = -n;
      vec3 c = color; float r = length(m.xy);
      if (kind == 1) {
        c = vec3(.40, .41, .44);
        if (m.z > 14.9 && r < 24.6) c = vec3(.02);
        if (r > bore) c = vec3(.95, .27, .24);
      }
      float light = .34 + .62 * max(dot(n, normalize(vec3(-.45, .75, .8))), 0.) + .16 * max(dot(n, normalize(vec3(.8, -.5, .5))), 0.);
      if (kind == 0) light *= 1. - .05 * smoothstep(.2, .8, abs(fract(m.z / .56) * 2. - 1.)) * (1. - abs(n.z) * .5); // print layers
      if (kind == 2) light = .55 + light * .6;
      c *= light;
      if (kind == 1 && m.z > 14.9 && r < 24.6) c = max(c, texture(face, vec2(455. + m.x * 8.6, 324. - m.y * 8.45) / vec2(920., 640.)).rgb);
      if (kind == 0 && top < 18.3 && m.z > top - .7) c = vec3(.36, .60, 1.);
      o = vec4(c, 1.);
    }`;

  function gadget() { // the maker's side profile, turned around the axis, plus the two side buttons
    const prof = [[0, 0], [18.5, 0], [20.5, .46], [22.5, 1.1], [24.5, 2.13], [26, 3.2], [27.5, 4.9], [27.5, 11.85], [26.5, 13.55], [24.6, 14.97], [24.5, 15.05], [0, 15.05]], N = 120, body = [], keys = [];
    const at = ([r, z], i) => [r * Math.cos(i / N * TAU), r * Math.sin(i / N * TAU), z + .3];
    for (let i = 0; i < N; i++) for (let k = 1; k < prof.length; k++) {
      const a = at(prof[k - 1], i), b = at(prof[k - 1], i + 1), c = at(prof[k], i), d = at(prof[k], i + 1);
      body.push(...a, ...b, ...c, ...b, ...d, ...c);
    }
    for (const s of [1, -1]) {
      const t = s * 40 / 360 * TAU, P = (r, y, z) => [r * Math.cos(t) - y * Math.sin(t), r * Math.sin(t) + y * Math.cos(t), z];
      const q = (a, b, c, d) => keys.push(...a, ...b, ...c, ...a, ...c, ...d), R = 28.6, y = 2.9, l = 8.8, h = 11.8;
      q(P(R, -y, l), P(R, y, l), P(R, y, h), P(R, -y, h)); q(P(26, -y, h), P(R, -y, h), P(R, y, h), P(26, y, h)); q(P(26, -y, l), P(R, -y, l), P(R, y, l), P(26, y, l));
      q(P(26, -y, l), P(R, -y, l), P(R, -y, h), P(26, -y, h)); q(P(26, y, l), P(R, y, l), P(R, y, h), P(26, y, h));
    }
    return [body, keys];
  }

  function start(root) {
    const stage = root.querySelector('.mc-stage'), canvas = root.querySelector('canvas'), tag = root.querySelector('.mc-tag'), btns = [...root.querySelectorAll('.mc-step')];
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: true });
    let step = 1, ready = false, raf = 0, last = 0, seen = false, tour = 0, held = null, trail = [], meshes, U;
    const ring = { top: 99 }, S = {}; // S holds springs: x value, v speed, t target, r response in seconds
    ['yaw', 'pitch', 'lift'].forEach((k) => { S[k] = { x: STEPS[1][k], v: 0, t: STEPS[1][k], r: .6 }; });

    const wake = () => { if (ready && !raf) { last = 0; raf = requestAnimationFrame(tick); } };
    function tick(now) {
      raf = 0;
      const dt = Math.min((now - (last || now - 16)) / 1000, .04); last = now;
      let busy = false;
      for (const s of Object.values(S)) {
        if (held && s !== S.lift) continue;
        if (calm.matches) { s.x = s.t; s.v = 0; continue; }
        const w = TAU / s.r; // no overshoot, keeps the speed it was let go with
        for (let i = 0; i < 4; i++) { s.v += (w * w * (s.t - s.x) - 2 * w * s.v) * dt / 4; s.x += s.v * dt / 4; }
        if (Math.abs(s.t - s.x) > .0008 || Math.abs(s.v) > .004) busy = true;
      }
      if (ring.top < 18.5) {
        ring.top = calm.matches ? 99 : ring.top + dt * 9;
        busy = true;
        if (ring.top >= 18.5) { ring.top = 99; S.lift.t = STEPS[step].lift; }
      }
      draw();
      if (busy) raf = requestAnimationFrame(tick);
    }
    function draw() {
      const dpr = Math.min(devicePixelRatio || 1, 2), w = Math.round(stage.clientWidth * dpr), h = Math.round(stage.clientHeight * dpr), d = STEPS[step];
      if (!w || !h) return;
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      gl.viewport(0, 0, w, h); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform2f(U.rot, S.yaw.x, S.pitch.x); gl.uniform1f(U.aspect, w / h); gl.uniform1f(U.top, ring.top); gl.uniform1f(U.bore, d.bore);
      const put = (mesh, kind, color, lift) => { gl.bindVertexArray(mesh.vao); gl.uniform1i(U.kind, kind); gl.uniform3fv(U.color, color); gl.uniform1f(U.lift, lift); mesh.idx ? gl.drawElements(gl.TRIANGLES, mesh.n, gl.UNSIGNED_SHORT, 0) : gl.drawArrays(gl.TRIANGLES, 0, mesh.n); };
      const low = step === 0 ? 8 : 0; // keeps the pair centred while they are apart
      put(meshes[step], 0, d.color, low); put(meshes[3], 1, [1, 1, 1], S.lift.x + low); put(meshes[4], 2, [1, .78, .2], S.lift.x + low);
    }
    function go(i, auto) {
      if (!auto) clearTimeout(tour);
      step = i; const d = STEPS[i];
      btns.forEach((b, k) => b.setAttribute('aria-pressed', k === i));
      tag.textContent = d.tag; root.dataset.step = i;
      const turn = Math.round((S.yaw.x - d.yaw) / TAU) * TAU; // the short way round
      S.yaw.t = d.yaw + turn; S.pitch.t = d.pitch; S.lift.t = d.lift; S.yaw.r = S.pitch.r = .9;
      ring.top = 99;
      if (i === 1 && !calm.matches) { ring.top = 0; S.lift.t = -46; } // prints first, then the gadget goes in from the back
      wake();
    }

    btns.forEach((b, i) => b.addEventListener('click', () => go(i)));
    const LO = .15, HI = 2.95, soft = (v) => { const o = v < LO ? v - LO : v > HI ? v - HI : 0; return o ? v - o + o * .55 / (1 + .55 * Math.abs(o)) : v; };
    canvas.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      clearTimeout(tour); canvas.setPointerCapture(e.pointerId);
      held = { x: e.clientX, y: e.clientY, yaw: S.yaw.x, pitch: S.pitch.x, touch: e.pointerType === 'touch' }; trail = []; stage.classList.add('held');
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!held) return;
      S.yaw.x = held.yaw + (e.clientX - held.x) * .009;
      if (!held.touch) S.pitch.x = soft(held.pitch - (e.clientY - held.y) * .009);
      trail.push([e.timeStamp, S.yaw.x, S.pitch.x]); if (trail.length > 6) trail.shift();
      wake();
    });
    const drop = () => {
      if (!held) return;
      held = null; stage.classList.remove('held');
      const a = trail[0], b = trail[trail.length - 1], ms = a ? b[0] - a[0] : 0, fresh = ms > 0 && performance.now() - b[0] < 80;
      [['yaw', 1], ['pitch', 2]].forEach(([k, i]) => {
        const s = S[k]; s.v = fresh ? (b[i] - a[i]) / ms * 1000 : 0; s.r = .9;
        s.t = s.x + s.v * .16; // where the flick was going
      });
      S.pitch.t = Math.min(HI, Math.max(LO, S.pitch.t));
      wake();
    };
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((n) => canvas.addEventListener(n, drop));
    canvas.addEventListener('keydown', (e) => {
      const d = { ArrowLeft: ['yaw', -.35], ArrowRight: ['yaw', .35], ArrowUp: ['pitch', .25], ArrowDown: ['pitch', -.25] }[e.key];
      if (!d) return;
      e.preventDefault(); clearTimeout(tour);
      S[d[0]].t += d[1]; S.pitch.t = Math.min(HI, Math.max(LO, S.pitch.t)); wake();
    });

    const play = () => { // walks through the three once, until someone takes over
      if (!ready || !seen || calm.matches) return;
      go(0, true); tour = setTimeout(() => { go(1, true); tour = setTimeout(() => go(2, true), 7600); }, 4600);
    };
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); seen = true; play(); } }, { threshold: .5 });
    io.observe(stage);
    const photo = () => { ready = false; canvas.remove(); stage.classList.remove('live'); stage.insertAdjacentHTML('afterbegin', '<img src="/assets/muse-gadget.webp" alt="">'); };
    if (!gl) { photo(); return; }
    canvas.addEventListener('webglcontextlost', photo);

    const near = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      near.disconnect();
      const pic = new Image(); pic.src = '/assets/muse-gadget.webp';
      Promise.all([fetch('/assets/muse-rings.bin').then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(r.status))), pic.decode()]).then(([buf]) => {
        const prog = gl.createProgram();
        [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(([type, src]) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(s); gl.attachShader(prog, s); });
        gl.bindAttribLocation(prog, 0, 'p'); gl.linkProgram(prog); gl.useProgram(prog);
        U = Object.fromEntries(['rot', 'lift', 'aspect', 'color', 'top', 'bore', 'kind'].map((n) => [n, gl.getUniformLocation(prog, n)]));
        const mesh = (pts, idx) => {
          const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
          gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, pts, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
          if (idx) { gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW); }
          return { vao, idx: !!idx, n: idx ? idx.length : pts.length / 3 };
        };
        const count = new Uint16Array(buf, 0, 6); let at = 12;
        meshes = [0, 1, 2].map((i) => {
          const v = Float32Array.from(new Int16Array(buf, at, count[i * 2] * 3), (n) => n / 100); at += count[i * 2] * 6;
          const t = new Uint16Array(buf, at, count[i * 2 + 1]); at += t.byteLength;
          return mesh(v, t);
        }).concat(gadget().map((g) => mesh(new Float32Array(g))));
        gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, pic);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.generateMipmap(gl.TEXTURE_2D);
        gl.enable(gl.DEPTH_TEST);
        ready = true; stage.classList.add('live'); draw();
        new ResizeObserver(() => ready && draw()).observe(stage);
        play();
      }).catch(photo);
    }, { rootMargin: '600px' });
    near.observe(stage);
  }

  const init = () => document.querySelectorAll('.mc:not([data-on])').forEach((el) => { el.dataset.on = ''; start(el); });
  if (window.__aboutReady) init(); else addEventListener('about:ready', init, { once: true });
})();
