// <pf-vinyl><img ...></pf-vinyl>: a die-cut vinyl sticker with a corner that curls and peels.
// The page's canvas code moves the parent link; this only draws the peel and the slap down.
(function () {
  if (customElements.get('pf-vinyl')) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const NX = -.78, NY = -.6258;            // peel direction, bottom-right corner toward top-left
  const SNAP = 45;                         // let go this close to home and it sticks back in place

  const CSS = `
    :host { display: block; width: var(--w); height: var(--h); position: relative; transform: rotate(var(--r, 0deg)); }
    .lift, .front, .curl, .back, .gloss { position: absolute; inset: 0; }
    .lift { filter: drop-shadow(0 1px 1px rgba(16,24,40,.32)) drop-shadow(0 4px 6px rgba(16,24,40,.16)); transition: filter 200ms ease-out; }
    .lift.up { filter: drop-shadow(0 3px 3px rgba(16,24,40,.2)) drop-shadow(0 22px 18px rgba(16,24,40,.26)); }
    .hold { position: absolute; inset: 0; transition: transform 220ms cubic-bezier(.23,1,.32,1); }
    .up .hold { transform: scale(1.12) rotate(var(--tilt, 0deg)); }
    .slap .hold { animation: slap 340ms cubic-bezier(.23,1,.32,1); }
    @keyframes slap { 0% { transform: scale(1.12); } 45% { transform: scale(.95); } 100% { transform: none; } }
    img { display: block; width: 100%; height: 100%; }
    .gloss, .back { -webkit-mask: var(--m) 0 0 / 100% 100% no-repeat; mask: var(--m) 0 0 / 100% 100% no-repeat; }
    .gloss { background: linear-gradient(112deg, rgba(255,255,255,0) 36%, rgba(255,255,255,.5) 45%, rgba(255,255,255,.12) 53%, rgba(255,255,255,0) 60%) var(--g, 30%) 0 / 260% 100% no-repeat; }
    .curl { filter: drop-shadow(-2px -2px 3px rgba(16,24,40,.38)); pointer-events: none; }
    .back { transform-origin: 0 0; }
    @media (prefers-reduced-motion: reduce) { *, .slap .hold { animation: none !important; transition: none !important; } }`;

  class Vinyl extends HTMLElement {
    // support.js fills in attributes after it inserts the element, so wait a frame
    connectedCallback() { requestAnimationFrame(() => { if (this.isConnected) this.setup(); }); }
    setup() {
      if (this.off) this.off.abort();
      const img = this.querySelector('img'), link = this.closest('a');
      if (!img || !link) return;
      this.w = +img.getAttribute('width'); this.h = +img.getAttribute('height');
      if (!this.shadowRoot) {
        const src = new URL(img.getAttribute('src'), document.baseURI).href;
        this.attachShadow({ mode: 'open' }).innerHTML = `<style>${CSS}</style><div class="lift" style="--m:url('${src}')"><div class="hold">
          <div class="front"><img src="${src}" alt="" draggable="false"><div class="gloss"></div></div><div class="curl"><div class="back"></div></div></div></div>`;
      }
      const $ = (s) => this.shadowRoot.querySelector(s);
      this.el = { lift: $('.lift'), front: $('.front'), back: $('.back') };
      this.link = link; this.home = [link.offsetLeft, link.offsetTop];
      [this.from, this.to] = this.dataset.edge.split(' ').map(Number); // where the cut shape starts and ends along the peel
      this.v = 0; this.p = this.goal = this.at(.09); this.draw();
      // once after load, each corner lifts in turn to show that these peel
      const turn = [...document.querySelectorAll('pf-vinyl')].indexOf(this) * 140;
      if (!reduce.matches) this.hint = setTimeout(() => { if (!this.held) { this.aim(.5); this.hint = setTimeout(() => { if (!this.held) this.aim(.09); }, 520); } }, 3400 + turn);
      this.off = new AbortController();
      const on = (t, k, f) => t.addEventListener(k, f, { signal: this.off.signal });
      on(link, 'pointerenter', (e) => { if (e.pointerType === 'mouse' && performance.now() > (this.flat || 0)) this.aim(.38); });
      on(link, 'pointerleave', () => { if (!this.held) this.aim(.09); });
      on(link, 'pointermove', (e) => { const r = this.getBoundingClientRect(); this.el.lift.style.setProperty('--g', 100 - (e.clientX - r.left) / r.width * 100 + '%'); });
      on(link, 'focus', () => { if (link.matches(':focus-visible')) this.aim(.4); });
      on(link, 'blur', () => this.aim(.09));
      on(link, 'pointerdown', (e) => { this.held = { x: e.clientX, left: link.offsetLeft, top: link.offsetTop }; });
      on(window, 'pointermove', (e) => this.drag(e));
      on(window, 'pointerup', () => this.drop());
      on(window, 'pointercancel', () => this.drop());
    }
    disconnectedCallback() { if (this.off) this.off.abort(); clearTimeout(this.timer); clearTimeout(this.hint); cancelAnimationFrame(this.raf); this.raf = 0; }
    at(k) { return this.from + (this.to - this.from) * k; }
    aim(k) {
      this.goal = this.at(k);
      if (reduce.matches) { this.p = this.goal; this.draw(); return; }
      if (!this.raf) { this.last = performance.now(); this.raf = requestAnimationFrame((t) => this.step(t)); }
    }
    drag(e) {
      const h = this.held; if (!h) return;
      if (!h.up) {
        if (Math.abs(this.link.offsetLeft - h.left) + Math.abs(this.link.offsetTop - h.top) < 6) return; // the hand tool pans, it does not peel
        h.up = true;
        this.el.lift.classList.remove('slap'); this.el.lift.classList.add('up');
        this.aim(.8); this.timer = setTimeout(() => this.aim(.05), 150); // folds right over, then flops flat in the hand
      }
      const vx = e.clientX - h.x; h.x = e.clientX;
      h.tilt = (h.tilt || 0) * .8 + Math.max(-14, Math.min(14, vx * 1.2)) * .2;
      if (!reduce.matches) this.el.lift.style.setProperty('--tilt', h.tilt + 'deg');
    }
    drop() {
      const h = this.held; this.held = null;
      if (!h || !h.up) return;
      clearTimeout(this.timer);
      const s = this.link.style;
      if (Math.hypot(this.link.offsetLeft - this.home[0], this.link.offsetTop - this.home[1]) < SNAP) {
        s.left = this.home[0] + 'px'; s.top = this.home[1] + 'px';

      }
      this.el.lift.classList.remove('up'); this.el.lift.classList.add('slap');
      this.flat = performance.now() + 250; // letting go fires pointerenter; stay pressed flat
      this.aim(.09);
    }
    step(now) {
      const f = Math.min(2, (now - this.last) / 16.7); this.last = now;
      this.v = (this.v + (this.goal - this.p) * .09 * f) * Math.pow(.74, f);
      this.p = Math.max(0, this.p + this.v * f);
      this.draw();
      this.raf = Math.abs(this.v) + Math.abs(this.goal - this.p) > .05 ? requestAnimationFrame((t) => this.step(t)) : 0;
    }
    // The sticker is cut along a line p pixels in from the corner. The cut piece is mirrored over that line, showing its back.
    draw() {
      const { w, h, p } = this, far = 2 * (w + h);
      const half = (dir) => {
        const x = w + p * NX, y = h + p * NY, a = [x - NY * far, y + NX * far], b = [x + NY * far, y - NX * far];
        return `polygon(${[a, b, [b[0] + NX * far * dir, b[1] + NY * far * dir], [a[0] + NX * far * dir, a[1] + NY * far * dir]].map((c) => c.map((n) => n.toFixed(1) + 'px').join(' ')).join(',')})`;
      };
      const k = 2 * (w * NX + h * NY + p), b = this.el.back.style;
      this.el.front.style.clipPath = half(1);
      b.clipPath = half(-1);
      b.transform = `matrix(${1 - 2 * NX * NX},${-2 * NX * NY},${-2 * NX * NY},${1 - 2 * NY * NY},${k * NX},${k * NY})`;
      const px = (n) => Math.max(0, n).toFixed(1) + 'px', d = p - this.from;
      b.background = `linear-gradient(${Math.atan2(NX, -NY)}rad, #D3D7DE ${px(this.from)}, #F4F5F7 ${px(this.from + d * .45)}, #FFFFFF ${px(p - d * .25)}, #C3C8D1 ${px(p)})`;
    }
  }
  customElements.define('pf-vinyl', Vinyl);
})();
