// Scroll-driven lifecycle stage rail (DWS). Adapted from Taste Skill "step-rail" (MIT).
// Without this script the stages are a plain stacked list. x-dc can rebuild the
// DOM, so nothing is cached: every pass re-queries, and clicks are delegated.
(function () {
  if (window.__stageRailInit) return;
  window.__stageRailInit = true;

  function show(rail, active) {
    rail.querySelectorAll('[data-stage]').forEach(function (b) {
      if (+b.getAttribute('data-stage') === active) b.setAttribute('aria-current', 'step');
      else b.removeAttribute('aria-current');
    });
    // a stage with no screenshot keeps the previous one
    var layers = rail.querySelectorAll('.sr-layer'), shown;
    layers.forEach(function (l) { if (+l.getAttribute('data-for') <= active) shown = l; });
    layers.forEach(function (l) { l.classList.toggle('is-shown', l === shown); });
  }

  function update() {
    document.querySelectorAll('[data-stage-rail]').forEach(function (rail) {
      rail.classList.add('sr-on');
      var active = 0;
      rail.querySelectorAll('[data-stage]').forEach(function (b, i) {
        if (b.parentNode.getBoundingClientRect().top <= innerHeight * 0.5) active = i;
      });
      show(rail, active);
      var list = rail.querySelector('.sr-list'), r = list.getBoundingClientRect();
      list.style.setProperty('--sr-p', Math.max(0, Math.min(1, (innerHeight * 0.5 - r.top) / r.height)).toFixed(4));
    });
  }

  var pending = false;
  function schedule() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(function () { pending = false; update(); });
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-stage-rail] [data-stage]');
    if (!b) return;
    if (matchMedia('(min-width: 1024px)').matches) {
      // bring the stage just above mid-viewport so the scroll position agrees with the choice
      scrollBy({
        top: b.parentNode.getBoundingClientRect().top - innerHeight * 0.45,
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
      });
    }
    show(b.closest('[data-stage-rail]'), +b.getAttribute('data-stage'));
  });
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });
  update();
})();
