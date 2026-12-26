/* Greeting for personal links (assets/links.js). ?hi=Stripe&pick=ai makes the home avatar wave,
   greet the company (or one person, with &to=Priya) and deal three projects. It plays once, then stays put for this tab.
   Without a personal link window.pfHello is not set and the page is unchanged. */
(function () {
  var L = window.PF_LINKS, KEY = 'pf_hello', saved = null;
  var q = new URLSearchParams(location.search);
  try { saved = JSON.parse(sessionStorage.getItem(KEY)); } catch (e) {}
  var fresh = L.picks(q.get('pick')) && { hi: q.get('hi') || '', to: q.get('to') || '', pick: q.get('pick') };
  var data = fresh || saved;
  var codes = data && L.picks(data.pick);
  if (!codes) return;
  var name = L.name(data.hi), person = L.person(data.to);
  var reduce = matchMedia('(prefers-reduced-motion: reduce)');

  var hello = window.pfHello = {
    name: name,
    paths: codes.map(function (c) { return L.projects[c][0]; }),
    lines: ['Hi ' + (person ? person + '!' : name ? name + ' team!' : 'there!'), 'Start with ' + (codes.length === 2 ? 'these two.' : 'these three.')],
    play: !data.played && !reduce.matches,
    save: function () { data.played = true; try { sessionStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {} },
    rows: function () {
      return '<div class="picks"><div class="pk-top">' + (name ? 'Picked for ' + name : 'A good place to start') + '</div>' + codes.map(function (c, i) {
        var p = L.projects[c];
        return '<a class="pk" style="--i:' + i + '" href="' + p[0] + '?view=short"><img src="/assets/' + p[3] + '-thumb-hero.webp" alt="" width="68" height="44"><span><b>' + p[1] + '</b><small>' + p[2] + '</small></span><i aria-hidden="true">→</i></a>';
      }).join('') + '</div>';
    },
    track: function (root) {
      root.querySelectorAll('.pk').forEach(function (a) {
        a.addEventListener('click', function () { window.va && window.va('event', { name: 'Picked project · ' + a.pathname.slice(1) }); });
      });
    },
    css: `
      .pk-top { font: 600 13px/1.4 'JetBrains Mono', monospace; color: #5B6577; margin-bottom: 6px; }
      .pk { position: relative; display: flex; align-items: center; gap: 12px; min-height: 56px; margin: 0 -8px; padding: 5px 8px; border-radius: 10px; color: #101828; text-decoration: none; cursor: var(--cur-link, pointer); transition: background-color 150ms ease-out; }
      .pk img { flex: none; width: 68px; height: 44px; object-fit: cover; object-position: top; border-radius: 7px; border: 1px solid #E2E4E9; }
      .pk span { flex: 1; min-width: 0; } .pk b { display: block; font-size: 16px; line-height: 1.25; } .pk small { display: block; font-size: 14px; line-height: 1.35; color: #4A5565; }
      .pk i { font-style: normal; font-weight: 800; color: #155DFC; transition: transform 160ms cubic-bezier(.23,1,.32,1); }
      .pk:active { background: #E4ECFF; }
      .pk:focus-visible { outline: 3px solid #155DFC; outline-offset: 1px; }
      @media (hover: hover) { .pk:hover { background: #F1F5FF; } .pk:hover i { transform: translateX(3px); } }
      .wait .pk { visibility: hidden; }
      .deal .pk { animation: pk 420ms cubic-bezier(.23,1,.32,1) both; animation-delay: calc(var(--i) * 110ms); }
      @keyframes pk { from { opacity: 0; transform: translateY(-34px) rotate(-3deg); } }
      @media (prefers-reduced-motion: reduce) { .pk, .pk i { animation: none !important; transition: none !important; } }`
  };
  if (fresh) try { sessionStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {}
  if (!hello.play) hello.save();

  // Phones: the avatar is a small circle, so the projects sit under it.
  customElements.define('pf-picks', class extends HTMLElement {
    connectedCallback() {
      if (this.shadowRoot) return;
      var root = this.attachShadow({ mode: 'open' });
      root.innerHTML = '<style>:host { display: block; margin: 0 0 26px; font-family: Manrope, sans-serif; }' + hello.css + '</style><div class="' + (hello.play ? 'wait' : '') + '">' + hello.rows() + '</div>';
      hello.track(root);
      document.addEventListener('pf-hello-deal', function (e) { root.lastElementChild.className = e.detail ? 'deal' : ''; });
    }
  });
})();
