/* Cards on Home and Work that play their main idea on hover. Mouse only, and nothing is loaded or built before the first hover.
   data-wipe="<wireframe image>" (Banfield): shows the early wireframe, then the final screen wipes back over it.
   data-play="intake | tools | grid | system | quotes | score | picks" (AI Intake, Disputes Workspace, 360 Control, Design System, CPQ, Food Safety, Engage): draws over the thumbnail in the thumbnail's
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

  const STEPS = ['Intake', 'Review', 'Fraud', 'Chargeback'], mid = (i) => 511 + i * 250; // four tools in a row
  const leg = (d, x, y, turn, fill) => `<g data-leg><path d="${d}" pathLength="1" stroke-dasharray="1" fill="none" stroke="${fill}" stroke-width="7"/><path d="M12 0l-28-15v30z" fill="${fill}" transform="translate(${x} ${y}) rotate(${turn})"/></g>`;
  // the 360 Control table, sample data. The Users rows are the ones in the thumbnail.
  const GOOD = ['#0B6B3A', '#D6F5E3'], WAIT = ['#8A4B00', '#FFEBC2'], STOP = ['#A3162A', '#FFDDE1'];
  const TABS = {
    Users: [['Omar Haddad', 'Program admin', 'Active', GOOD], ['June Castillo', 'Cardholder', 'Active', GOOD], ['Ravi Menon', 'Cardholder', 'Invited', WAIT], ['Elise Roy', 'Cardholder', 'Locked', STOP]],
    Cards: [['Card 1234', 'Omar Haddad', 'Active', GOOD], ['Card 5678', 'June Castillo', 'Active', GOOD], ['Card 2468', 'Ravi Menon', 'Ordered', WAIT], ['Card 1357', 'Elise Roy', 'Locked', STOP]],
    Transactions: [['Nova Travel', '$84.10', 'Posted', GOOD], ['Oak Bakery', '$12.50', 'Pending', WAIT], ['Pine Garage', '$310.00', 'Posted', GOOD], ['Elm Studio', '$95.00', 'Declined', STOP]],
    'Audit logs': [['Limit changed', 'Omar Haddad', 'Today', GOOD], ['Card locked', 'Omar Haddad', 'Today', GOOD], ['User invited', 'June Castillo', 'Monday', WAIT], ['Card ordered', 'June Castillo', 'Monday', WAIT]],
  };
  const tableRow = ([name, more, status, [ink, fill]], i) => { const y = 304 + i * 104, w = status.length * 15 + 54; return rect(405, y + 1, 950, 90, '#fff', 'stroke="#D5D8DF" stroke-width="2" rx="19"') + text(432, y + 57, 32, name, 'fill="#101828"') + text(832, y + 57, 28, more, 'fill="#4A5565" font-weight="700"') + rect(1334 - w, y + 18, w, 56, fill, 'rx="28"') + text(1334 - w / 2, y + 56, 28, status, `fill="${ink}" text-anchor="middle"`); };
  // one part of the Design System sheet: the finished part is cut from the thumbnail, the old look sits on top of it
  // x, y, w, h: its place in the thumbnail. dx, dy, turn: where it starts. The rest is the old look.
  const part = ([x, y, w, h, dx, dy, turn, fill, stroke, rx, words, ink, size, font]) => `<g data-p="translate(${dx}px, ${dy}px) rotate(${turn}deg)" data-mid="${x + w / 2}px ${y + h / 2}px"><svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}"><image href="/assets/ds-thumb-hero.webp" width="1760" height="800"/></svg><g data-old>${rect(x - 3, y - 3, w + 6, h + 6, '#fff')}${rect(x + 2, y + 2, w - 4, h - 4, fill, `stroke="${stroke}" stroke-width="3" rx="${rx}"`)}${text(x + w / 2, y + h / 2 + size * .35, size, words, `fill="${ink}" text-anchor="middle" font-family="${font || 'Manrope, sans-serif'}"`)}</g></g>`;
  const PARTS = [
    [416, 180, 232, 80, 14, 10, -4, '#D9D9D9', '#8C8C8C', 0, 'Submit', '#222', 30, 'Arial, sans-serif'],
    [672, 180, 216, 80, -6, -26, 3, '#2E7D32', '#2E7D32', 40, 'SAVE', '#fff', 32, 'Verdana, sans-serif'],
    [912, 172, 216, 96, 10, 18, -3, '#F28C28', '#B8610B', 14, 'Submit', '#fff', 34, 'Georgia, serif'],
    [1152, 180, 192, 80, 8, -20, 5, '#5B3A8C', '#5B3A8C', 6, 'Go', '#fff', 34, 'Arial, sans-serif'],
    [416, 346, 448, 84, 0, 24, 2, '#FFFDE7', '#A89F68', 0, 'MERCHANT', '#666', 26, 'Verdana, sans-serif'],
    [896, 346, 448, 84, 18, -14, -2, '#ECEFF1', '#90A4AE', 26, 'Amount', '#455A64', 32, 'Georgia, serif'],
    [416, 552, 136, 56, 6, 8, -7, '#D6F5E3', '#0B6B3A', 0, 'Urgent', '#0B6B3A', 26, 'Arial, sans-serif'],
    [568, 552, 138, 56, 10, -16, 5, '#D92D20', '#D92D20', 28, 'Review', '#fff', 26, 'Verdana, sans-serif'],
    [722, 552, 126, 56, 14, 14, -4, '#F59E0B', '#F59E0B', 8, 'Ready', '#222', 28, 'Georgia, serif'],
    [896, 552, 114, 56, 6, -18, 6, '#ECEDF1', '#98A2B3', 0, '87%', '#344054', 28, 'Arial, sans-serif'],
    [1026, 552, 160, 56, 8, 16, -5, '#ECEDF1', '#98A2B3', 28, '61%', '#344054', 28, 'Verdana, sans-serif'],
    [1202, 552, 104, 56, 22, -10, 4, '#ECEDF1', '#98A2B3', 6, '18%', '#344054', 28, 'Georgia, serif'],
    [416, 644, 928, 124, 0, 14, 1, '#F5F5F5', '#BDBDBD', 0, 'Duplicate charge?', '#666', 36, 'Georgia, serif'],
  ];
  // CPQ quote rows and Food Safety check rows, all sample data
  const quote = (y, name, status, ink, fill, more = '') => `<g ${more}>${rect(404, y, 952, 86, '#fff', 'stroke="#D5D8DF" stroke-width="2" rx="16"')}${text(434, y + 55, 34, name, 'fill="#101828"')}${rect(1110, y + 17, 216, 52, fill, 'rx="26"')}${text(1218, y + 53, 27, status, `fill="${ink}" text-anchor="middle"`)}</g>`;
  const CHECKS = [['148°F', 827, 127], ['38°F', 840, 114], ['Done', 830, 124]];
  // Engage survey tiles: name, color, icon in a 40 x 40 box
  const SUBJECTS = [
    ['Animals', '#1F7A8C', '<ellipse cx="20" cy="27" rx="8.5" ry="7"/><circle cx="8.500" cy="19" r="3.800"/><circle cx="15.500" cy="12" r="4"/><circle cx="24.500" cy="12" r="4"/><circle cx="31.500" cy="19" r="3.800"/>'],
    ['Nature', '#3F7D4E', '<path d="M7 34C4 15 16 6 35 6c1 19-8 29-22 26l11-15z"/>'],
    ['Space', '#3B4BA3', '<circle cx="20" cy="20" r="10"/><ellipse cx="20" cy="20" rx="18" ry="5" fill="none" stroke="#fff" stroke-width="2.500" transform="rotate(-24 20 20)"/>'],
    ['Physics', '#B5432F', '<path d="M23 3L8 23h10l-3 14 17-21H21z"/>'],
    ['Adventure', '#7B4B94', '<path d="M3 33L16 9l7 12 4-6 10 18z"/>'],
    ['History', '#8A6100', '<path d="M6 34V12h5v4h5v-4h8v4h5v-4h5v22H24v-8a4 4 0 0 0-8 0v8z"/>'],
  ];
  const tile = ([name, color, icon], i) => { const x = 404 + (i % 3) * 324, y = 194 + (i / 3 | 0) * 252; return rect(x, y, 304, 232, '#FFE9D2', 'rx="24"') + rect(x, y, 304, 232, '#8A4400', 'rx="24" data-on opacity="0"') + rect(x + 84, y + 24, 136, 128, color, 'rx="18"') + `<g fill="#fff" transform="translate(${x + 102} ${y + 38}) scale(2.500)">${icon}</g>` + text(x + 152, y + 200, 34, name, 'fill="#101828" text-anchor="middle"') + text(x + 152, y + 200, 34, name, 'fill="#fff" text-anchor="middle" data-on opacity="0"'); };
  const scenes = {
    // the student taps pictures in the survey, and those taps lead to the home screen in the thumbnail
    picks: {
      svg: rect(370, 98, 1020, 702, '#fff') + text(408, 160, 40, 'What do you like?', 'fill="#101828"') + SUBJECTS.map(tile).join('') + frame + `<g data-hand>${cursor(635, 352, 166, '#101828', 'student')}</g>`,
      run(svg, go) {
        const on = svg.querySelectorAll('[data-on]'), stops = [[0, 0], [-75, -50], [574, -50], [250, 202], [0, 0]];
        const hand = (i, delay, duration) => svg.querySelector('[data-hand]').animate({ transform: [stops[i], stops[i + 1]].map(([x, y]) => `translate(${x}px, ${y}px)`) }, { delay, duration, easing: INOUT, fill: 'forwards' });
        [0, 2, 4].forEach((k, i) => {
          hand(i, 200 + i * 600, 380);
          [0, 1].forEach((j) => go(on[k * 2 + j], { opacity: [0, 1] }, { delay: 580 + i * 600, duration: 120, easing: 'ease' }));
        });
        hand(3, 2050, 380);
        return 2450;
      },
    },
    // the broker picks Duplicate quote and the copy opens a gap in the list, ready to edit
    quotes: {
      svg: rect(370, 98, 1020, 702, '#fff') + rect(370, 98, 1020, 86, '#1F5FBF') + text(408, 153, 36, 'My quotes', 'fill="#fff"')
        + quote(206, 'Harbor Dental', 'Complete', '#0B6B3A', '#D6F5E3')
        + quote(306, 'Harbor Dental copy', 'In progress', '#8A4B00', '#FFEBC2', 'data-copy')
        + `<g data-down>${quote(306, 'Oak Bakery', 'In progress', '#8A4B00', '#FFEBC2')}${quote(406, 'Pine Garage', 'Complete', '#0B6B3A', '#D6F5E3')}</g>`
        + rect(1492, 336, 252, 70, '#155DFC', 'rx="14" data-pick') + text(1510, 381, 28, 'Duplicate quote', 'fill="#fff" textLength="219" lengthAdjust="spacingAndGlyphs" data-pick')
        + frame + cursor(1091, 132, 144, '#0B6B4F', 'broker'),
      run(svg, go) {
        svg.querySelectorAll('[data-pick]').forEach((p) => go(p, { opacity: [0, 1, 1, 0] }, { delay: 450, duration: 700, easing: 'ease' }));
        go(svg.querySelector('[data-down]'), { transform: ['none', 'translateY(100px)'] }, { delay: 800, duration: 380, easing: INOUT });
        go(svg.querySelector('[data-copy]'), { opacity: [0, 1], transform: ['translateY(-100px)', 'none'] }, { delay: 820, duration: 420, easing: OUT });
        return 2300;
      },
    },
    // each check is logged, and the score grows with it. The grade and the rank come last.
    score: {
      svg: CHECKS.map(([, x, w], i) => `<g data-todo>${rect(438, 266 + i * 136, 52, 52, '#fff')}${rect(444, 272 + i * 136, 40, 40, '#fff', 'stroke="#98A2B3" stroke-width="4" rx="16"')}${rect(x - 3, 261 + i * 136, w + 6, 64, '#fff')}</g>`).join('')
        + rect(1030, 252, 296, 222, '#fff') + '<g fill="none" stroke-width="26"><circle cx="1178" cy="360.500" r="87" stroke="#E7E9EE"/><circle data-ring cx="1178" cy="360.500" r="87" stroke="#1F8A4C" pathLength="100" stroke-dasharray="100" transform="rotate(-90 1178 360.500)"/></g>'
        + ['0%', '32%', '64%', '96%'].map((n) => text(1178, 378, 51, n, 'fill="#101828" text-anchor="middle" data-n')).join('')
        + rect(1014, 560, 148, 122, '#fff', 'data-last') + rect(1194, 560, 148, 122, '#fff', 'data-last')
        + frame + cursor(967, 112, 262, '#1F6B2C', 'store manager'),
      run(svg, go) {
        const all = (s) => svg.querySelectorAll(s), n = all('[data-n]'), ring = svg.querySelector('[data-ring]');
        n.forEach((t, i) => i && (t.style.opacity = 0));
        all('[data-todo]').forEach((g, i) => {
          const at = 400 + i * 480;
          go(g, { opacity: [1, 0] }, { delay: at, duration: 180, easing: 'ease' });
          ring.animate({ strokeDashoffset: [100 - i * 32, 68 - i * 32] }, { delay: at + 80, duration: 380, easing: OUT, fill: i ? 'forwards' : 'both' });
          n[i].animate({ opacity: [1, 0] }, { delay: at + 180, duration: 60, fill: 'forwards' });
          n[i + 1].animate({ opacity: [0, 1] }, { delay: at + 220, duration: 100, fill: 'forwards' });
        });
        all('[data-last]').forEach((r, i) => go(r, { opacity: [1, 0] }, { delay: 1800 + i * 160, duration: 220, easing: 'ease' }));
        return 2500;
      },
    },
    // before: every part has its own look and place. After: each one moves onto the sheet and takes the shared style.
    system: {
      svg: rect(370, 98, 1020, 702, '#fff', 'data-cover') + PARTS.map(part).join('') + frame + cursor(643, 402, 180, '#C11574', 'designer'),
      run(svg, go) {
        svg.querySelectorAll('[data-p]').forEach((p, i) => {
          const at = 700 + i * 75;
          go(p, { transform: [p.dataset.p, 'none'] }, { delay: at, duration: 420, easing: OUT });
          p.style.transformBox = 'view-box'; p.style.transformOrigin = p.dataset.mid; // the uncut picture inside would move the centre
          go(p.querySelector('[data-old]'), { opacity: [1, 0] }, { delay: at + 60, duration: 220, easing: 'ease' });
        });
        go(svg.querySelector('[data-cover]'), { opacity: [1, 0] }, { delay: 1500, duration: 400, easing: 'ease' });
        return 2200;
      },
    },
    // two of the customer's words fill the fields they support. No word settles the reason code, so the agent picks it.
    intake: {
      svg: rect(412, 126, 900, 72, '#fff') + rect(660, 134, 138, 56, '#C3F0DA', 'rx="8" data-w') + rect(874, 134, 126, 56, '#FBE48A', 'rx="8" data-w')
        + [['“Charged', 420, 224], ['twice', 668, 122], ['by', 808, 54], ['Uber”', 880, 142]].map(([w, x, l]) => text(x, 178, 47, w, `fill="#101828" textLength="${l}" lengthAdjust="spacingAndGlyphs"`)).join('')
        + [262, 411].map((y) => rect(446, y, 420, 56, '#fff', 'data-v')).join('') + rect(446, 556, 420, 68, '#fff')
        + [['10.4', 452, 122], ['12.6.1', 590, 146]].map(([w, x, l], i) => `<g data-o>${rect(x, 560, l, 58, '#fff', 'stroke="#98A2B3" stroke-width="3" rx="12"')}${i ? rect(x, 560, l, 58, '#155DFC', 'rx="12" data-pick') : ''}${text(x + l / 2, 601, 34, w, 'fill="#101828" text-anchor="middle"')}${i ? text(x + l / 2, 601, 34, w, 'fill="#fff" text-anchor="middle" data-pick') : ''}</g>`).join('')
        + [262, 411, 560].map((y) => rect(1130, y - 26, 186, 74, '#fff', 'data-c')).join('')
        + rect(412, 646, 960, 154, '#fff') + rect(420, 663, 264, 81, '#155DFC', 'rx="16"') + text(552, 714, 30, 'Confirm', 'fill="#fff" text-anchor="middle"')
        + frame + `<g data-hand>${cursor(651, 668, 273, '#6D3BF5', 'human decides')}</g>`,
      run(svg, go) {
        const all = (s) => svg.querySelectorAll(s), w = all('[data-w]'), v = all('[data-v]'), c = all('[data-c]'), hand = svg.querySelector('[data-hand]');
        [0, 1].forEach((i) => {
          const at = 350 + i * 480;
          go(w[i], { transform: ['scaleX(0)', 'none'] }, { delay: at, duration: 240, easing: OUT }, 'left');
          go(v[i], { transform: ['none', 'scaleX(0)'] }, { delay: at + 140, duration: 300, easing: OUT }, 'right');
          go(c[i], { opacity: [1, 0] }, { delay: at + 300, duration: 180, easing: 'ease' });
        });
        all('[data-o]').forEach((o) => go(o, { opacity: [0, 1] }, { delay: 1400, duration: 200, easing: 'ease' }));
        go(c[2], { opacity: [1, 0] }, { delay: 1500, duration: 180, easing: 'ease' });
        hand.animate({ transform: ['none', 'translate(50px, -62px)'] }, { delay: 1800, duration: 380, easing: INOUT, fill: 'forwards' });
        all('[data-pick]').forEach((p) => go(p, { opacity: [0, 1] }, { delay: 2200, duration: 120, easing: 'ease' }));
        hand.animate({ transform: ['translate(50px, -62px)', 'none'] }, { delay: 2650, duration: 340, easing: INOUT, fill: 'forwards' });
        return 3050;
      },
    },
    // before: the agent jumps from intake to step 3 and back to 2. After: the tools join up and the steps run in order.
    tools: {
      svg: rect(368, 96, 1024, 720, '#F1F2F5') + '<g transform="translate(0 60)">'
        + STEPS.map((name, i) => `<g data-t>${rect(400 + i * 250, 290, 222, 190, '#fff', 'stroke="#C9CED8" stroke-width="3" rx="14"')}<circle cx="${mid(i)}" cy="362" r="42" fill="#98A2B3"/><circle data-r cx="${mid(i)}" cy="362" r="42" fill="#B42318"/><circle data-b cx="${mid(i)}" cy="362" r="42" fill="#155DFC"/>${text(mid(i), 379, 46, i + 1, 'fill="#fff" text-anchor="middle"')}${text(mid(i), 452, 32, name, 'fill="#101828" text-anchor="middle"')}</g>`).join('')
        + `<g data-jumps>${leg('M511 274C511 130 1011 130 1011 262', 1011, 262, 90, '#B42318')}${leg('M1011 496C1011 600 761 600 761 508', 761, 508, 270, '#B42318')}${leg('M761 274C761 130 1261 130 1261 262', 1261, 262, 90, '#B42318')}</g>`
        + `<g data-run>${[0, 1, 2].map((i) => leg(`M${573 + i * 222} 240h166`, 743 + i * 222, 240, 0, '#155DFC')).join('')}</g>`
        + '</g>' + frame + cursor(1083, 116, 252, '#101828', 'dispute agent'),
      run(svg, go) {
        const all = (s) => svg.querySelectorAll(s), r = all('[data-r]'), b = all('[data-b]');
        const line = (g, delay, duration) => { go(g, { opacity: [0, 1] }, { delay, duration: 40 }); go(g.firstChild, { strokeDashoffset: [1, 0] }, { delay, duration, easing: INOUT }); go(g.lastChild, { opacity: [0, 1] }, { delay: delay + duration * .8, duration: 80 }); };
        const lit = (c, delay) => go(c, { opacity: [0, 1] }, { delay, duration: 120, easing: 'ease' });
        lit(r[0], 0);
        all('[data-jumps] [data-leg]').forEach((g, i) => { line(g, 300 + i * 420, 360); lit(r[[2, 1, 3][i]], 600 + i * 420); });
        go(svg.querySelector('[data-jumps]'), { opacity: [1, 0] }, { delay: 1950, duration: 160, easing: 'ease' });
        all('[data-t]').forEach((g, i) => go(g, { transform: ['none', `translateX(${(1.5 - i) * 28}px)`] }, { delay: 1950, duration: 420, easing: INOUT }));
        lit(b[0], 2250);
        all('[data-run] [data-leg]').forEach((g, i) => { line(g, 2350 + i * 260, 220); lit(b[i + 1], 2550 + i * 260); });
        return 3700;
      },
    },
    // one table: the tab moves, the rows change
    grid: {
      svg: rect(370, 200, 1020, 590, '#fff') + rect(404, 204, 226, 72, '#E3EDFF', 'rx="16" data-tab')
        + Object.keys(TABS).map((t, i) => text(517 + i * 242, 250, 30, t, 'fill="#364153" text-anchor="middle"')).join('')
        + Object.values(TABS).map((rows, k) => `<g data-rows opacity="${k ? 0 : 1}">${rows.map(tableRow).join('')}</g>`).join('')
        + frame + cursor(1083, 104, 238, '#C2410C', 'issuer admin'),
      run(svg, go) {
        const tab = svg.querySelector('[data-tab]'), rows = svg.querySelectorAll('[data-rows]');
        for (let i = 1; i < 4; i++) {
          const at = i * 620 - 200;
          go(tab, { transform: [`translateX(${(i - 1) * 242}px)`, `translateX(${i * 242}px)`] }, { delay: at, duration: 260, easing: INOUT, fill: 'forwards' });
          go(rows[i - 1], { opacity: [1, 0] }, { delay: at, duration: 120, easing: 'ease', fill: 'forwards' });
          go(rows[i], { opacity: [0, 1], transform: ['translateY(14px)', 'none'] }, { delay: at + 90, duration: 240, easing: OUT, fill: 'forwards' });
        }
        return 2500;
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
