/* Cards on Home and Work that play their main idea on hover. Mouse only, and nothing is loaded or built before the first hover.
   data-wipe="<wireframe image>" (Banfield): shows the early wireframe, then the final screen wipes back over it.
   data-play="intake | tools | grid" (AI Intake, Disputes Workspace, 360 Control): draws over the thumbnail in the thumbnail's
   own 1760 x 800 units, then clears. If a thumbnail is exported again, check the positions below. */
(function () {
  if (window.__cardWipe) return;
  window.__cardWipe = true;
  const mouse = matchMedia('(hover: hover) and (pointer: fine)'), reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const CARD = 'a[data-frame], .wk-card', OUT = 'cubic-bezier(.23,1,.32,1)', INOUT = 'cubic-bezier(.77,0,.175,1)';
  const COVER = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;';

  async function wipe(box) {
    const img = new Image();
    img.src = box.dataset.wipe; img.alt = '';
    img.style.cssText = COVER + 'object-fit:cover;object-position:top;';
    try {
      await img.decode();
      if (!box.closest(CARD).matches(':hover')) return; // the pointer left while it loaded
      box.appendChild(img);
      await img.animate({ opacity: [0, 1] }, { duration: 160, easing: 'ease' }).finished;
      await img.animate({ clipPath: ['inset(0 0 0 0)', 'inset(0 0 0 100%)'] }, { delay: 450, duration: 700, easing: INOUT, fill: 'forwards' }).finished;
    } finally { img.remove(); }
  }

  // ---- drawn scenes ----
  const rect = (x, y, w, h, fill, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${more}/>`;
  const text = (x, y, size, words, more = '') => `<text x="${x}" y="${y}" font-size="${size}" ${more}>${words}</text>`;
  // the selected frame, its handles and the cursor label sit above the scene, as in the thumbnail
  const frame = rect(368, 96, 1024, 720, 'none', 'stroke="#155DFC" stroke-width="5"') + [[368, 96], [1392, 96], [368, 488], [1392, 488]].map(([x, y]) => rect(x - 9, y - 9, 18, 18, '#fff', 'stroke="#155DFC" stroke-width="5"')).join('');
  const cursor = (x, y, w, fill, words) => `<path d="M${x} ${y}l34 24-20 2-9 18z" fill="${fill}" stroke="#fff" stroke-width="4" stroke-linejoin="round"/><path d="M${x + 27} ${y + 36}h${w - 29}a29 29 0 0 1 0 58h${58 - w}a29 29 0 0 1-29-29z" fill="${fill}"/>` + text(x + 27 + w / 2, y + 76, 31, words, 'fill="#fff" text-anchor="middle"');

  const TOOLS = [['Intake', 0, 0, -3], ['Authorization review', 1, 0, 2], ['Fraud work', 0, 1, 2], ['Chargebacks', 1, 1, -2.5]];
  const TABS = ['Users', 'Cards', 'Transactions', 'Logs'];
  const scenes = {
    // the customer's words light up one by one, and each fills a field that is already in the thumbnail
    intake: {
      svg: rect(412, 126, 900, 72, '#fff') + rect(660, 134, 172, 56, '#C3F0DA', 'rx="8" data-w') + rect(1050, 134, 132, 56, '#FBE48A', 'rx="8" data-w') + rect(842, 134, 134, 56, '#FBCFCF', 'rx="8" data-w')
        + [['“Charged', 420, 224], ['$47.50', 666, 160], ['twice', 848, 122], ['by', 988, 54], ['Uber”', 1056, 142]].map(([w, x, l]) => text(x, 178, 47, w, `fill="#101828" textLength="${l}" lengthAdjust="spacingAndGlyphs"`)).join('')
        + [262, 411, 560].map((y) => rect(446, y, 420, 56, '#fff', 'data-v') + rect(1130, y - 26, 186, 74, '#fff', 'data-c')).join(''),
      run(svg, go) {
        const w = svg.querySelectorAll('[data-w]'), v = svg.querySelectorAll('[data-v]'), c = svg.querySelectorAll('[data-c]');
        [0, 1, 2].forEach((i) => {
          const at = 350 + i * 480;
          go(w[i], { transform: ['scaleX(0)', 'none'] }, { delay: at, duration: 240, easing: OUT }, 'left');
          go(v[i], { transform: ['none', 'scaleX(0)'] }, { delay: at + 140, duration: 300, easing: OUT }, 'right');
          go(c[i], { opacity: [1, 0] }, { delay: at + 300, duration: 180, easing: 'ease' });
        });
        return 2300;
      },
    },
    // four tools slide together, and the workspace is what they become
    tools: {
      svg: rect(368, 96, 1024, 720, '#F1F2F5')
        + TOOLS.map(([name, x, y, r]) => `<g data-t="${x},${y},${r}">${rect(420 + x * 480, 160 + y * 300, 440, 260, '#fff', 'stroke="#C9CED8" stroke-width="3" rx="14"')}${rect(420 + x * 480, 160 + y * 300, 440, 44, '#E4E7EC', 'rx="14"')}${text(640 + x * 480, 374 + y * 300, 38, name, 'fill="#101828" text-anchor="middle"')}</g>`).join('')
        + frame + cursor(1131, 508, 253, '#101828', 'dispute agent'),
      run(svg, go) {
        svg.querySelectorAll('[data-t]').forEach((g, i) => {
          const [x, y, r] = g.dataset.t.split(',').map(Number);
          go(g, { transform: [`rotate(${r}deg)`, `translate(${x ? -20 : 20}px, ${y ? -20 : 20}px)`] }, { delay: 550 + i * 50, duration: 600, easing: INOUT });
        });
        return 1420;
      },
    },
    // one table: the tab moves, the rows change
    grid: {
      svg: rect(420, 220, 970, 590, '#fff') + rect(462, 250, 196, 66, '#E3EDFF', 'rx="12" data-tab')
        + TABS.map((t, i) => text(560 + i * 224, 294, 32, t, 'fill="#101828" text-anchor="middle"')).join('') + rect(446, 340, 918, 3, '#D5D9E0')
        + TABS.map((t, k) => `<g data-rows opacity="${k ? 0 : 1}">${[0, 1, 2, 3].map((r) => rect(470, 386 + r * 104, 150 + ((k * 67 + r * 91) % 130), 24, '#344054', 'rx="12"') + rect(800, 386 + r * 104, 110 + ((k * 83 + r * 47) % 120), 24, '#C9CED8', 'rx="12"') + rect(1150, 378 + r * 104, 150, 40, (k + r) % 3 ? '#D7F3E6' : '#FDEBC1', 'rx="20"') + rect(446, 446 + r * 104, 918, 2, '#ECEDF1')).join('')}</g>`).join('')
        + frame + cursor(1052, 482, 237, '#D9480F', 'issuer admin'),
      run(svg, go) {
        const tab = svg.querySelector('[data-tab]'), rows = svg.querySelectorAll('[data-rows]');
        for (let i = 1; i < 4; i++) {
          const at = i * 480;
          go(tab, { transform: [`translateX(${(i - 1) * 224}px)`, `translateX(${i * 224}px)`] }, { delay: at, duration: 260, easing: INOUT, fill: 'forwards' });
          go(rows[i - 1], { opacity: [1, 0] }, { delay: at, duration: 120, easing: 'ease', fill: 'forwards' });
          go(rows[i], { opacity: [0, 1], transform: ['translateY(14px)', 'none'] }, { delay: at + 90, duration: 240, easing: OUT, fill: 'forwards' });
        }
        return 2050;
      },
    },
  };

  async function draw(box) {
    const scene = scenes[box.dataset.play], card = box.closest(CARD), hold = document.createElement('div');
    hold.setAttribute('aria-hidden', 'true');
    hold.style.cssText = COVER;
    hold.innerHTML = `<svg viewBox="0 0 1760 800" preserveAspectRatio="xMidYMin slice" width="100%" height="100%" style="display:block" font-family="Manrope, sans-serif" font-weight="800">${scene.svg}</svg>`;
    box.appendChild(hold);
    let left;
    const gone = new Promise((r) => { left = r; card.addEventListener('pointerleave', r, { once: true }); });
    try {
      hold.animate({ opacity: [0, 1] }, { duration: 160, easing: 'ease' });
      const total = scene.run(hold.firstChild, (el, frames, timing, from) => {
        el.style.transformBox = 'fill-box'; el.style.transformOrigin = from ? `${from} center` : 'center';
        el.animate(frames, { fill: 'both', ...timing });
      });
      await Promise.race([gone, new Promise((r) => setTimeout(r, total))]); // leaving the card ends it early
      await hold.animate({ opacity: [1, 0] }, { duration: 260, easing: 'ease', fill: 'forwards' }).finished;
    } finally { card.removeEventListener('pointerleave', left); hold.remove(); }
  }

  async function play(box) {
    if (box.dataset.wiping) return; // a second hover lets the first run finish
    box.dataset.wiping = '1';
    box.style.position = 'relative';
    try { await (box.dataset.play ? draw(box) : wipe(box)); } catch (e) { /* the card stays as it is */ } finally { delete box.dataset.wiping; }
  }

  document.addEventListener('pointerover', (e) => {
    if (e.pointerType !== 'mouse' || !mouse.matches || reduce.matches) return;
    const card = e.target.closest(CARD), box = card && card.querySelector('[data-wipe], [data-play]');
    if (box && !card.contains(e.relatedTarget)) play(box);
  });
})();
