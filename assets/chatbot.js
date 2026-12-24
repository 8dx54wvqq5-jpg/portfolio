/* Portfolio chat: the cartoon avatar answers questions through /api/chat.
   What it knows, its suggested questions and its project cards all live in api/_content.js. */
(function () {
  'use strict';
  if (document.getElementById('ab-chat-trigger')) return;

  // used until /api/chat answers, or if it never does
  var info = { starters: ['What’s your strongest case study?', 'How do you approach enterprise UX?', 'How do you design with AI?', 'Are you open to new roles?'], projects: [] };
  var mouse = window.matchMedia('(hover: hover)'); // on a phone, focusing the field pops the keyboard over the chat
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  var KEY = 'ab-chat';

  // ── Styles ──────────────────────────────────────────────────────────────
  var st = document.createElement('style');
  st.id = 'chatbot-css';
  st.textContent = `
  #ab-chat-trigger,#ab-chat-callout,#ab-chat-panel{--ease:cubic-bezier(.22,1,.36,1);--pop:cubic-bezier(.34,1.56,.64,1);box-sizing:border-box;font-family:Manrope,sans-serif;color:#101828}
  #ab-chat-panel *{box-sizing:border-box}
  #ab-chat-panel :is(button,a){font:inherit;cursor:var(--cur-link,pointer);-webkit-tap-highlight-color:transparent}
  #ab-chat-panel :is(button,a):focus-visible,#ab-chat-trigger:focus-visible{outline:3px solid #155DFC;outline-offset:2px}

  /* the avatar is drawn at 164px and scaled to fit */
  .ab-face{position:relative;display:block;flex:none;width:calc(164px*var(--s));height:calc(164px*var(--s))}
  .ab-face pf-avatar{position:absolute;left:0;top:0;width:164px;margin:0;transform:scale(var(--s));transform-origin:0 0}

  /* pill */
  #ab-chat-trigger{--s:.25;position:fixed;bottom:22px;right:22px;z-index:400;display:flex;align-items:center;padding:5px;background:#fff;border:1px solid #D5D8DF;border-radius:999px;box-shadow:0 10px 28px rgba(16,24,40,.2);font-size:14px;font-weight:700;cursor:var(--cur-link,pointer);animation:ab-hop .7s var(--pop) both;transition:transform .16s var(--ease),box-shadow .16s ease,opacity .16s ease,visibility 0s}
  #ab-chat-trigger:active{transform:scale(.96)}
  #ab-chat-trigger.ab-away{opacity:0;visibility:hidden;transform:scale(.9);transition-delay:0s,0s,0s,.16s}
  .ab-label{display:inline-flex;align-items:center;gap:8px;max-width:0;opacity:0;overflow:hidden;white-space:nowrap;transition:max-width .28s var(--ease),opacity .2s ease}
  .ab-label>span{padding-left:9px}
  .ab-label kbd{margin-right:10px;padding:1px 6px;border:1px solid #D5D8DF;border-radius:5px;background:#F2F4F7;color:#4A5565;font:600 11px/1.5 "JetBrains Mono",monospace}
  #ab-chat-trigger:is(.ab-full,:focus-visible) .ab-label{max-width:220px;opacity:1}
  @media (hover:hover){#ab-chat-trigger:hover{transform:translateY(-2px);box-shadow:0 14px 34px rgba(16,24,40,.26)}#ab-chat-trigger:hover .ab-label{max-width:220px;opacity:1}}
  @media (hover:none){.ab-label kbd{display:none}.ab-label>span{padding-right:12px}}
  @keyframes ab-hop{from{transform:translateY(80px)}}

  /* one hello per session */
  #ab-chat-callout{position:fixed;bottom:86px;right:24px;z-index:400;max-width:calc(100vw - 48px);padding:10px 14px;background:#fff;border:1px solid #D5D8DF;border-radius:16px 16px 4px 16px;box-shadow:0 10px 28px rgba(16,24,40,.18);font-size:14px;font-weight:600;pointer-events:none;transform-origin:100% 100%;transform:scale(.86);opacity:0;transition:transform .32s var(--pop),opacity .16s ease}
  #ab-chat-callout.show{transform:none;opacity:1}

  /* panel */
  #ab-chat-backdrop{position:fixed;inset:0;z-index:401;background:rgba(16,24,40,.28);opacity:0;visibility:hidden;transition:opacity .2s ease,visibility 0s .2s}
  #ab-chat-backdrop.open{opacity:1;visibility:visible;transition-delay:0s}
  #ab-chat-panel{position:fixed;right:22px;bottom:22px;z-index:402;display:flex;flex-direction:column;width:min(420px,calc(100vw - 44px));height:min(660px,calc(100dvh - 92px));overflow:hidden;background:#fff;border:1px solid #D5D8DF;border-radius:22px;box-shadow:0 30px 80px rgba(16,24,40,.34);transform-origin:calc(100% - 26px) calc(100% - 26px);transform:scale(.86);opacity:0;visibility:hidden;transition:transform .2s var(--ease),opacity .16s ease,visibility 0s .2s}
  #ab-chat-panel.open{transform:none;opacity:1;visibility:visible;transition:transform .32s var(--ease),opacity .16s ease,visibility 0s}
  #ab-chat-panel.ab-instant,#ab-chat-panel.ab-instant+#ab-chat-backdrop{transition:none}

  .ab-head{position:relative;flex:none;display:flex;align-items:center;gap:12px;min-height:72px;padding:10px 12px 10px 14px;background:#F9CD4B radial-gradient(rgba(23,25,31,.13) 1.4px,transparent 1.5px) 0 0/16px 16px;border-bottom:3px solid #17191F}
  .ab-head .ab-face{--s:.31}
  .ab-who{flex:1;min-width:0}
  .ab-who b{display:block;font:700 18px/1.2 Fraunces,serif}
  .ab-who small{display:block;margin-top:2px;font-size:12.5px;font-weight:600;line-height:1.35;color:#3A2F0A}
  .ab-icon{flex:none;display:grid;place-items:center;width:44px;height:44px;padding:0;border:0;border-radius:12px;background:none;color:#17191F;transition:background .12s ease,transform .12s var(--ease)}
  .ab-icon:active{transform:scale(.92)}
  .ab-icon[hidden]{display:none}
  @media (hover:hover){.ab-icon:hover{background:rgba(255,255,255,.5)}}

  .ab-log{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;display:flex;flex-direction:column;gap:14px;padding:18px 16px;scrollbar-width:thin;scrollbar-color:#D5D8DF transparent}
  .ab-log:focus{outline:0}
  .ab-log>*{flex:none}
  .ab-hello{display:flex;flex-direction:column;align-items:center;gap:4px;margin:auto 0 4px;text-align:center}
  .ab-hello .ab-face{--s:.78;margin-bottom:10px}
  .ab-hello h2{margin:0;font:700 25px/1.2 Fraunces,serif;letter-spacing:-.01em}
  .ab-hello p{margin:0;font-size:15px;line-height:1.5;color:#4A5565}
  .ab-chips{display:flex;flex-direction:column;align-items:stretch;gap:8px;margin-bottom:auto}
  .ab-chip{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:44px;padding:9px 14px;border:1px solid #D5D8DF;border-radius:14px;background:#fff;color:#101828;font-size:14.5px!important;font-weight:600!important;line-height:1.35;text-align:left;transition:border-color .12s ease,background .12s ease,transform .12s var(--ease)}
  .ab-chip svg{flex:none;color:#155DFC;transition:transform .16s var(--ease)}
  .ab-chip:active{transform:scale(.98)}
  @media (hover:hover){.ab-chip:hover{border-color:#155DFC;background:#F3F7FF}.ab-chip:hover svg{transform:translateX(3px)}}

  .ab-me{align-self:flex-end;max-width:84%;padding:10px 14px;border-radius:18px 18px 5px 18px;background:#155DFC;color:#fff;font-size:15px;line-height:1.5;overflow-wrap:anywhere}
  .ab-ai{align-self:stretch;display:flex;flex-direction:column;align-items:flex-start;gap:10px}
  .ab-text{max-width:94%;padding:11px 15px;border-radius:5px 18px 18px 18px;background:#F2F4F7;font-size:15px;line-height:1.58;overflow-wrap:anywhere}
  .ab-text p{margin:0}.ab-text p+p,.ab-text p+ul,.ab-text ul+p{margin-top:9px}
  .ab-text ul{margin:0;padding-left:19px}.ab-text li+li{margin-top:4px}
  .ab-text a{color:#0F4AD0;font-weight:600;text-underline-offset:2px}
  .ab-bad .ab-text{background:#FFF1EF;color:#8F1D14}

  .ab-card{display:flex;align-items:center;gap:12px;width:100%;padding:8px;border:1px solid #D5D8DF;border-radius:16px;background:#fff;color:#101828;text-decoration:none;transition:border-color .12s ease,transform .16s var(--ease),box-shadow .16s ease}
  .ab-card img{flex:none;width:96px;height:60px;border-radius:10px;object-fit:cover;background:#ECEDF1}
  .ab-card span{flex:1;min-width:0}
  .ab-card b{display:block;font-size:15px;line-height:1.3}
  .ab-card small{display:block;font-size:13px;color:#4A5565}
  .ab-card svg{flex:none;margin-right:6px;color:#155DFC;transition:transform .16s var(--ease)}
  .ab-card:active{transform:scale(.985)}
  @media (hover:hover){.ab-card:hover{border-color:#155DFC;transform:translateY(-2px);box-shadow:0 8px 20px rgba(16,24,40,.12)}.ab-card:hover svg{transform:translateX(3px)}}

  .ab-row{display:flex;flex-wrap:wrap;gap:8px}
  .ab-cta{display:inline-flex;align-items:center;min-height:44px;padding:0 16px;border:0;border-radius:12px;background:#155DFC;color:#fff;font-size:14px!important;font-weight:700!important;text-decoration:none;transition:background .12s ease,transform .12s var(--ease)}
  .ab-cta:active{transform:scale(.96)}
  @media (hover:hover){.ab-cta:hover{background:#0F4AD0}}
  .ab-rate{display:flex;align-items:center;margin:-6px 0 -8px;font-size:13px;color:#4A5565}
  .ab-rate .ab-icon{color:#4A5565}
  .ab-rate .ab-icon[aria-pressed=true]{color:#155DFC}
  .ab-rate .ab-icon[aria-pressed=true] svg{fill:#D6E4FF;animation:ab-pop .32s var(--pop)}
  @media (hover:hover){.ab-rate .ab-icon:hover{background:#F2F4F7}}

  .ab-wait{display:flex;align-items:center;gap:10px;font-size:14px;font-weight:600;color:#4A5565}
  .ab-px{display:grid;grid-template-columns:repeat(3,5px);gap:2px}
  .ab-px i{width:5px;height:5px;border-radius:1px;background:#155DFC;animation:ab-twinkle 1.1s ease-in-out infinite;animation-delay:calc(var(--d)*110ms)}

  .ab-form{flex:none;display:flex;gap:6px;margin:0 12px 6px;padding:5px;border:1px solid #98A2B3;border-radius:18px;background:#fff;transition:border-color .12s ease,box-shadow .16s ease}
  .ab-form:focus-within{border-color:#155DFC;box-shadow:0 0 0 3px #D6E4FF}
  .ab-form input{flex:1;min-width:0;padding:0 6px 0 11px;border:0;outline:0;background:none;color:#101828;font:500 16px/1.4 Manrope,sans-serif;cursor:text}
  .ab-form input::placeholder{color:#667085;opacity:1}
  .ab-send{flex:none;display:grid;place-items:center;width:44px;height:44px;padding:0;border:0;border-radius:13px;background:#155DFC;color:#fff;transition:background .16s ease,color .16s ease,transform .12s var(--ease)}
  .ab-send:disabled{background:#ECEDF1;color:#667085;cursor:var(--cur-arrow,default)!important}
  .ab-send:not(:disabled):active{transform:scale(.92)}
  .ab-send:not(:disabled) svg{animation:ab-pop .24s var(--pop)}
  .ab-note{flex:none;margin:0;padding:0 16px 10px;font-size:12px;line-height:1.4;text-align:center;color:#5B6577}

  /* entrances: only on what is new, so nothing replays when the list is redrawn */
  .ab-new{animation:ab-rise .24s var(--ease) both;animation-delay:calc(var(--i,0)*50ms)}
  .ab-new .ab-w{animation:ab-word .3s ease-out both;animation-delay:calc(var(--n)*var(--step))}
  .ab-new .ab-after{animation:ab-rise .28s var(--ease) both;animation-delay:var(--end)}
  @keyframes ab-rise{from{opacity:0;transform:translateY(8px)}}
  @keyframes ab-word{from{opacity:0;filter:blur(3px)}}
  @keyframes ab-pop{from{transform:scale(.7)}}
  @keyframes ab-twinkle{50%{opacity:.2}}
  @keyframes ab-fade{from{opacity:0}}

  @media (max-width:640px){
    #ab-chat-trigger{right:16px;bottom:max(16px,env(safe-area-inset-bottom))}
    #ab-chat-callout{right:16px;bottom:80px}
    #ab-chat-panel{left:0;right:0;bottom:0;width:100%;height:min(720px,calc(100dvh - 40px));border-width:1px 0 0;border-radius:22px 22px 0 0;transform:translateY(100%);opacity:1;padding-bottom:env(safe-area-inset-bottom)}
  }
  @media (max-height:640px){.ab-hello .ab-face{--s:.5}}
  @media (prefers-reduced-motion:reduce){
    #ab-chat-trigger,.ab-px i{animation:none}
    #ab-chat-panel,#ab-chat-panel.open,#ab-chat-callout{transform:none;transition:opacity .16s ease,visibility 0s}
    #ab-chat-panel:not(.open){opacity:0}
    #ab-chat-panel *,#ab-chat-trigger{transition-property:opacity,background-color,border-color,color!important}
    .ab-new,.ab-new .ab-w,.ab-new .ab-after{animation:ab-fade .16s ease both;animation-delay:0s}
    #ab-chat-panel :is(button,a):is(:hover,:active),#ab-chat-trigger:is(:hover,:active),#ab-chat-panel svg{transform:none;animation:none!important}
  }`;
  document.head.appendChild(st);

  // ── Helpers ─────────────────────────────────────────────────────────────
  function svg(d, size) {
    return '<svg width="' + (size || 18) + '" height="' + (size || 18) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>';
  }
  var ARROW = svg('M5 12h14M13 6l6 6-6 6', 16);
  var THUMB = 'M7 11v9H4v-9zM7 11l4-8c1.7 0 2.5 1.1 2.5 2.6L13 9h5.5c1.300 0 2.100 1.200 1.800 2.400l-1.700 7c-.3 1-1.100 1.600-2.100 1.600H7';
  var FACE = '<span class="ab-face"><pf-avatar mini quiet></pf-avatar></span>';

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function track(name, data) {
    try { if (window.va) window.va('event', { name: name, data: data }); } catch (e) {}
    try { if (window.clarity) window.clarity('event', name.toLowerCase().replace(/ /g, '_')); } catch (e) {}
  }

  // Contact links leave the sentence and become buttons under it.
  var CTAS = [[/resumego\.link/, 'Resume'], [/linkedin\.com/, 'LinkedIn'], [/^mailto:/, 'Email me']];
  var LINK = /\[([^\]]+)\]\(((?:https:\/\/|mailto:|\/)[^\s)]*)\)/g;

  // Turns the reply's small Markdown (links, bold, lists) into HTML. Everything is escaped first.
  function format(raw) {
    var ctas = [], cards = [], n = 0;
    var text = raw.replace(LINK, function (whole, label, url) {
      var cta = CTAS.filter(function (c) { return c[0].test(url); })[0];
      if (cta) { if (!ctas.some(function (c) { return c.url === url; })) ctas.push({ url: url, label: cta[1] }); return label; }
      var p = info.projects.filter(function (x) { return x.path === url; })[0];
      if (p && cards.indexOf(p) < 0 && cards.length < 2 && url !== location.pathname) cards.push(p);
      return whole;
    });
    // no link in the answer: fall back to projects it names
    if (!cards.length) cards = info.projects.filter(function (p) { return p.path !== location.pathname && text.indexOf(p.name) >= 0; }).slice(0, 2);
    function words(s) { // each word fades in on its own
      return s.replace(/[^\s]+/g, function (w) { return '<span class="ab-w" style="--n:' + n++ + '">' + w + '</span>'; });
    }
    function inline(s) {
      var out = '', at = 0, re = /\[([^\]]+)\]\(((?:https:\/\/|\/)[^\s)]*)\)|\*\*([^*]+)\*\*/g, m;
      while ((m = re.exec(s))) {
        out += words(esc(s.slice(at, m.index)));
        out += m[3] ? '<strong>' + words(esc(m[3])) + '</strong>'
          : '<a href="' + esc(m[2]) + '"' + (m[2][0] === '/' ? '' : ' target="_blank" rel="noopener noreferrer"') + '>' + words(esc(m[1])) + '</a>';
        at = re.lastIndex;
      }
      return out + words(esc(s.slice(at)));
    }
    var html = '', list = false;
    text.split(/\n+/).forEach(function (line) {
      line = line.trim();
      if (!line) return;
      var li = /^(?:[-•*]|\d+\.)\s+(.*)/.exec(line);
      if (!!li !== list) { html += li ? '<ul>' : '</ul>'; list = !!li; }
      html += li ? '<li>' + inline(li[1]) + '</li>' : '<p>' + inline(line.replace(/^#+\s*/, '')) + '</p>';
    });
    return { html: html + (list ? '</ul>' : ''), ctas: ctas, cards: cards, step: Math.min(24, 1100 / Math.max(n, 1)), words: n };
  }

  // ── State ───────────────────────────────────────────────────────────────
  var messages = []; // { role, content, followups?, error?, rated? }
  try { messages = JSON.parse(sessionStorage.getItem(KEY)) || []; } catch (e) {}
  if (!Array.isArray(messages)) messages = [];
  if (messages.length && messages[messages.length - 1].role === 'user') messages.pop(); // left mid-question
  var pending = null;  // AbortController for the question in flight
  var shown = messages.length;
  function save() { try { sessionStorage.setItem(KEY, JSON.stringify(messages.slice(-30))); } catch (e) {} }

  // ── DOM ─────────────────────────────────────────────────────────────────
  var panel = document.createElement('div');
  panel.id = 'ab-chat-panel';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-modal', 'true');
  panel.setAttribute('aria-label', 'Chat with the AI version of Abhikant');
  panel.innerHTML =
    '<div class="ab-head">' + FACE +
      '<div class="ab-who"><b>Abhikant</b><small>The AI version of me</small></div>' +
      '<button type="button" class="ab-icon ab-fresh" aria-label="Start a new chat">' + svg('M4 5v5h5M4.6 10a8 8 0 1 1-.4 4.5') + '</button>' +
      '<button type="button" class="ab-icon ab-shut" aria-label="Close chat">' + svg('M6 6l12 12M18 6 6 18') + '</button>' +
    '</div>' +
    '<div class="ab-log" role="log" aria-live="polite" tabindex="-1"></div>' +
    '<form class="ab-form"><input aria-label="Your question" placeholder="Ask about my work" autocomplete="off" maxlength="500" enterkeyhint="send">' +
      '<button class="ab-send" aria-label="Send" disabled>' + svg('M12 19V5M6 11l6-6 6 6', 20) + '</button></form>' +
    '<p class="ab-note">AI can get things wrong. Check the case studies.</p>';
  var backdrop = document.createElement('div');
  backdrop.id = 'ab-chat-backdrop';

  var trigger = document.createElement('button');
  trigger.id = 'ab-chat-trigger';
  trigger.type = 'button';
  trigger.setAttribute('aria-label', 'Ask the AI version of Abhikant');
  trigger.setAttribute('aria-haspopup', 'dialog');
  trigger.innerHTML = FACE + '<span class="ab-label"><span>Ask my AI</span><kbd>⌘K</kbd></span>';
  trigger.querySelector('pf-avatar').inert = true; // just a picture here: the pill is the button
  if (/^\/(index\.html)?$/.test(location.pathname)) trigger.classList.add('ab-full'); // home shows the label
  document.body.append(panel, backdrop, trigger);

  var log = panel.querySelector('.ab-log'), form = panel.querySelector('form'), input = form.querySelector('input');
  var sendBtn = panel.querySelector('.ab-send'), fresh = panel.querySelector('.ab-fresh');
  var headFace = panel.querySelector('.ab-head .ab-face');

  if (!customElements.get('pf-avatar') && !document.querySelector('script[src*="avatar.js"]')) {
    var s = document.createElement('script');
    s.src = '/assets/avatar.js';
    document.head.appendChild(s);
  }
  function mood(m, ms) { panel.querySelectorAll('pf-avatar').forEach(function (a) { if (a.mood) a.mood(m, ms); if (ms && a.bump) a.bump(); }); }

  // ── Render ──────────────────────────────────────────────────────────────
  function chips(list, cls) {
    return '<div class="ab-chips ' + cls + '">' + list.map(function (q, i) {
      return '<button type="button" class="ab-chip' + (cls ? '' : ' ab-new') + '" style="--i:' + (i + 1) + '">' + esc(q) + ARROW + '</button>';
    }).join('') + '</div>';
  }
  function here() { return info.projects.filter(function (p) { return p.path === location.pathname; })[0]; }

  function message(m, i) {
    var isNew = i >= shown ? ' ab-new' : '', last = i === messages.length - 1;
    if (m.role === 'user') return '<div class="ab-me' + isNew + '">' + esc(m.content) + '</div>';
    var f = format(m.content), after = '';
    after += f.cards.map(function (p) {
      return '<a class="ab-card ab-after" href="' + esc(p.path) + '"><img src="/assets/' + esc(p.thumb) + '" alt="" width="96" height="60"><span><b>' + esc(p.name) + '</b><small>' + esc(p.line) + '</small></span>' + ARROW + '</a>';
    }).join('');
    if (f.ctas.length) after += '<div class="ab-row ab-after">' + f.ctas.map(function (c) {
      return '<a class="ab-cta" href="' + esc(c.url) + '"' + (c.url.indexOf('mailto:') ? ' target="_blank" rel="noopener noreferrer"' : '') + '>' + c.label + '</a>';
    }).join('') + '</div>';
    if (m.error) after += '<div class="ab-row ab-after"><button type="button" class="ab-cta ab-retry">Try again</button></div>';
    else after += '<div class="ab-rate ab-after" data-i="' + i + '">' + ['up', 'down'].map(function (v) {
      return '<button type="button" class="ab-icon" data-rate="' + v + '" aria-pressed="' + (m.rated === v) + '" aria-label="' + (v === 'up' ? 'Helpful' : 'Not helpful') + '"><span style="display:grid' + (v === 'down' ? ';transform:rotate(180deg)' : '') + '">' + svg(THUMB, 17) + '</span></button>';
    }).join('') + '<span role="status">' + (m.rated ? 'Thanks' : '') + '</span></div>';
    if (last && m.followups && m.followups.length) after += chips(m.followups, 'ab-after');
    return '<div class="ab-ai' + (m.error ? ' ab-bad' : '') + isNew + '" style="--step:' + f.step.toFixed(1) + 'ms;--end:' + Math.round(f.words * f.step + 80) + 'ms"><div class="ab-text">' + f.html + '</div>' + after + '</div>';
  }

  // A personal link (assets/hello.js) opens the chat with one question about each picked project.
  function helloStarters() {
    var q = window.pfHello ? window.pfHello.paths.map(function (path) {
      var p = info.projects.filter(function (x) { return x.path === path; })[0];
      return p && p.starters[0];
    }).filter(Boolean) : [];
    return q.length ? q.concat('Are you open to new roles?') : null;
  }

  function render() {
    var talking = messages.length > 0;
    fresh.hidden = headFace.hidden = !talking;
    headFace.style.display = talking ? '' : 'none';
    if (!talking) {
      var p = here();
      log.innerHTML = '<div class="ab-hello ab-new">' + FACE + '<h2>Hey! What’s on your mind?</h2><p>' +
        (p ? 'Ask me about ' + esc(p.name) + ', or anything else I worked on.' : 'Ask me about my work, my process or my background.') + '</p></div>' +
        chips(p ? p.starters : helloStarters() || info.starters, '');
    } else {
      log.innerHTML = messages.map(message).join('') + (pending
        ? '<div class="ab-wait ab-new" role="status"><span class="ab-px" aria-hidden="true">' + [0, 1, 2, 1, 2, 3, 2, 3, 4].map(function (d) { return '<i style="--d:' + d + '"></i>'; }).join('') + '</span>' + (here() ? 'Reading this case study' : 'Thinking') + '</div>' : '');
    }
    var isAnswer = talking && shown < messages.length && messages[messages.length - 1].role === 'assistant';
    shown = messages.length;
    log.scrollTop = log.scrollHeight;
    if (isAnswer) { // a long answer starts at its first line
      var el = log.lastElementChild;
      log.scrollTop = Math.min(log.scrollTop, el.offsetTop - log.offsetTop - 14);
    }
    sync();
  }
  function sync() { sendBtn.disabled = !!pending || !input.value.trim(); }

  // ── Ask ─────────────────────────────────────────────────────────────────
  function send(text) {
    text = text.trim();
    if (!text || pending) return;
    var mine = pending = new AbortController();
    var timer = setTimeout(function () { mine.abort(); }, 28000);
    messages.push({ role: 'user', content: text });
    input.value = '';
    track('Chat Message Sent', { page: location.pathname });
    render();
    mood('hmm');

    var main = document.querySelector('main') || document.body;
    fetch('/api/chat', {
      method: 'POST', signal: mine.signal, headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: messages.filter(function (m) { return !m.error; }).slice(-10).map(function (m) { return { role: m.role, content: m.content }; }),
        pageContext: { path: location.pathname, title: document.title, text: (main.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 2000) }
      })
    }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then(function (d) {
      var follow = [];
      var reply = String(d.reply || '').replace(/\n?\s*\**FOLLOWUPS:\**\s*([^\n]+)\s*$/i, function (_, list) {
        // a cut-off answer can leave half a question, so keep only whole ones
        follow = list.split('|').map(function (q) { return q.trim(); }).filter(function (q) { return q.length > 8 && q.slice(-1) === '?'; }).slice(0, 2);
        return '';
      }).trim();
      if (!reply) throw new Error('empty');
      return { role: 'assistant', content: reply, followups: follow };
    }).catch(function () {
      return { role: 'assistant', error: true, content: 'I could not get an answer just now. Try again, or email me at [abhikant5540@gmail.com](mailto:abhikant5540@gmail.com).' };
    }).then(function (m) {
      clearTimeout(timer);
      if (pending !== mine) return; // they started a new chat while this was on its way
      pending = null;
      messages.push(m);
      if (!m.error) save();
      render();
      if (m.error) { track('Chat Error', { page: location.pathname }); mood('oh', 1600); } else mood('grin', 1900);
      if (isOpen && mouse.matches) input.focus();
    });
  }

  function reset() {
    if (pending) { var p = pending; pending = null; p.abort(); }
    messages = []; shown = 0; save(); render(); (mouse.matches ? input : log).focus();
  }

  // ── Open and close ──────────────────────────────────────────────────────
  var isOpen = false, openedAt = 0, asked = 0;
  function count() { return messages.filter(function (m) { return m.role === 'user'; }).length; }

  // instant: opened or closed from the keyboard, so no transition
  function toggle(open, instant) {
    if (open === isOpen) return;
    isOpen = open;
    panel.classList.toggle('ab-instant', !!instant);
    panel.classList.toggle('open', open);
    backdrop.classList.toggle('open', open);
    trigger.classList.toggle('ab-away', open);
    if (open) {
      openedAt = Date.now(); asked = count();
      hideCallout();
      render();
      track('Chat Opened', { page: location.pathname });
      (mouse.matches ? input : log).focus({ preventScroll: true });
    } else {
      var secs = Math.round((Date.now() - openedAt) / 1000), sent = count() - asked;
      track('Chat Closed', { page: location.pathname, seconds_open: secs, messages_sent: sent });
      try { if (window.clarity) { window.clarity('set', 'chat_duration_s', String(secs)); window.clarity('set', 'chat_message_count', String(sent)); } } catch (e) {}
      trigger.focus({ preventScroll: true });
    }
  }

  // ── Events ──────────────────────────────────────────────────────────────
  trigger.addEventListener('click', function (e) { toggle(true, e.detail === 0); });
  backdrop.addEventListener('click', function () { toggle(false); });
  panel.querySelector('.ab-shut').addEventListener('click', function (e) { toggle(false, e.detail === 0); });
  fresh.addEventListener('click', reset);
  input.addEventListener('input', sync);
  form.addEventListener('submit', function (e) { e.preventDefault(); send(input.value); });

  log.addEventListener('click', function (e) {
    var chip = e.target.closest('.ab-chip'), rate = e.target.closest('[data-rate]');
    if (chip) return send(chip.textContent);
    if (rate) {
      var row = rate.closest('.ab-rate'), m = messages[row.dataset.i];
      m.rated = rate.dataset.rate; save();
      row.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b === rate)); });
      row.querySelector('[role=status]').textContent = 'Thanks';
      track(m.rated === 'up' ? 'Chat Helpful' : 'Chat Not Helpful', { page: location.pathname });
      if (m.rated === 'up') mood('grin', 1400);
      return;
    }
    if (e.target.closest('.ab-retry') && !pending) {
      messages.pop();
      var q = messages.pop();
      shown = messages.length;
      if (q) send(q.content);
    }
  });

  document.addEventListener('keydown', function (e) {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); toggle(!isOpen, true); }
    if (!isOpen) return;
    if (e.key === 'Escape') toggle(false, true);
    if (e.key === 'Tab') { // keep focus inside the open dialog
      var all = [].filter.call(panel.querySelectorAll('button:not(:disabled),a[href],input,pf-avatar'), function (el) { return el.getClientRects().length; });
      var first = all[0], end = all[all.length - 1], at = document.activeElement;
      if (e.shiftKey && (at === first || !panel.contains(at))) { e.preventDefault(); end.focus(); }
      else if (!e.shiftKey && (at === end || !panel.contains(at))) { e.preventDefault(); (first.tagName === 'PF-AVATAR' ? all[1] : first).focus(); }
    }
  });

  // ── Hello, once per session ─────────────────────────────────────────────
  var callout;
  function hideCallout() {
    if (!callout) return;
    var c = callout; callout = null;
    c.classList.remove('show');
    setTimeout(function () { c.remove(); }, 340);
  }
  var greeted = true;
  try { greeted = sessionStorage.getItem('ab-chat-nudged'); sessionStorage.setItem('ab-chat-nudged', '1'); } catch (e) {}
  if (!greeted) setTimeout(function () {
    if (isOpen) return;
    callout = document.createElement('div');
    callout.id = 'ab-chat-callout';
    callout.setAttribute('aria-hidden', 'true');
    callout.textContent = 'Hey! Got a question about my work?';
    document.body.appendChild(callout);
    callout.getBoundingClientRect(); // start from the hidden state
    callout.classList.add('show');
    var a = trigger.querySelector('pf-avatar');
    if (a.mood && !calm.matches) { a.mood('grin', 1800); a.bump(); }
    setTimeout(hideCallout, 9000);
    window.addEventListener('scroll', hideCallout, { once: true, passive: true });
  }, 2600);

  // ── Questions and project cards for this page ───────────────────────────
  fetch('/api/chat').then(function (r) { return r.ok ? r.json() : Promise.reject(); }).then(function (d) {
    info = d;
    if (isOpen && !messages.length) render();
  }).catch(function () {}); // the defaults above still work
})();
