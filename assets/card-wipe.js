/* Banfield card on Home and Work: hover shows the early wireframe, then the final screen wipes back over it.
   Mark the picture's box with data-wipe="<wireframe image>". The wireframe loads on the first hover, so it costs nothing before that.
   Its picture is transparent outside the selected frame and lines up with the thumbnail underneath. */
(function () {
  if (window.__cardWipe) return;
  window.__cardWipe = true;
  const mouse = matchMedia('(hover: hover) and (pointer: fine)'), reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const CARD = 'a[data-frame], .wk-card';

  async function play(box) {
    if (box.dataset.wiping) return; // a second hover lets the first run finish
    box.dataset.wiping = '1';
    const img = new Image();
    img.src = box.dataset.wipe; img.alt = '';
    img.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:top;pointer-events:none;';
    try {
      await img.decode();
      if (!box.closest(CARD).matches(':hover')) return; // the pointer left while it loaded
      box.style.position = 'relative';
      box.appendChild(img);
      await img.animate({ opacity: [0, 1] }, { duration: 160, easing: 'ease' }).finished;
      await img.animate({ clipPath: ['inset(0 0 0 0)', 'inset(0 0 0 100%)'] }, { delay: 450, duration: 700, easing: 'cubic-bezier(.77,0,.175,1)', fill: 'forwards' }).finished;
    } catch (e) { /* no wireframe: the card stays as it is */ } finally { img.remove(); delete box.dataset.wiping; }
  }

  document.addEventListener('pointerover', (e) => {
    if (e.pointerType !== 'mouse' || !mouse.matches || reduce.matches) return;
    const card = e.target.closest(CARD), box = card && card.querySelector('[data-wipe]');
    if (box && !card.contains(e.relatedTarget)) play(box);
  });
})();
