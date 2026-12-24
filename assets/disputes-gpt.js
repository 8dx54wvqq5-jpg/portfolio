/* Disputes GPT demo on the AI Intake case study: a customer story, the AI reading it, the agent's checks, the log.
   Scripted, no model runs. Mounts on [data-disputes-gpt] once support.js has rendered the page (about:ready). */
(() => {
  const CSS = `
.dg { container-type: inline-size; max-width: 760px; margin: 0 auto; scroll-margin-top: 72px; color: #111928; }
.dg [hidden] { display: none !important; }
.dg * { box-sizing: border-box; }
.dg-app { background: #fff; border: 1px solid #D5D8DE; border-radius: 12px; overflow: hidden; box-shadow: 0 16px 40px rgba(21,23,28,.1); min-height: 560px; display: flex; flex-direction: column; }
.dg-top { display: flex; align-items: center; gap: 12px; padding: 12px 20px; border-bottom: 1px solid #E5E7EB; font-size: 14px; }
.dg-mark { width: 32px; height: 32px; border-radius: 8px; background: #1A56DB; display: grid; place-items: center; flex: none; }
.dg-top b { display: block; font-size: 16px; font-weight: 800; line-height: 1.25; } .dg-top small { font-size: 12.5px; color: #5B6577; }
.dg-tag { margin-left: auto; font-size: 12.5px; font-weight: 700; color: #723B13; background: #FDF6B2; border-radius: 4px; padding: 4px 8px; white-space: nowrap; }
.dg-steps { display: flex; list-style: none; margin: 0; padding: 0 20px; border-bottom: 1px solid #E5E7EB; gap: 24px; font-size: 13.5px; font-weight: 700; color: #5B6577; }
.dg-steps li { padding: 11px 0 9px; border-bottom: 2px solid transparent; } .dg-steps [aria-current] { color: #1A56DB; border-color: #1A56DB; }
.dg-main { flex: 1; padding: 28px 28px 32px; } .dg h3 { font-size: 25px; font-weight: 800; line-height: 1.2; letter-spacing: -.02em; margin: 0 0 8px; outline: none; text-wrap: balance; } .dg h3 + .dg-call { margin-top: 18px; }
.dg p { font-size: 15px; line-height: 1.6; color: #4B5563; margin: 0 0 20px; max-width: 62ch; }
.dg button { font: 700 14.5px/1.2 Manrope, sans-serif; min-height: 44px; padding: 0 18px; border-radius: 6px; border: 1px solid #C3D4F8; background: #fff; color: #1A56DB; cursor: pointer; transition: transform 140ms ease-out, background-color 160ms; }
.dg button:active { transform: scale(.97); } .dg button.pri { background: #1A56DB; border-color: #1A56DB; color: #fff; } .dg button.txt { border-color: transparent; padding: 0 10px; }
.dg button:hover { background: #EBF2FF; } .dg button.pri:hover { background: #1747B5; } .dg button:disabled { background: #E5E7EB; border-color: #E5E7EB; color: #5B6577; cursor: not-allowed; }
.dg :is(button, input, summary):focus-visible, .dg label:has(:focus-visible) { outline: 3px solid #155DFC; outline-offset: 2px; }
.dg-row { display: flex; gap: 10px; flex-wrap: wrap; align-items: center; }
/* the idea the whole demo hangs on: a word in the call, a line, a field */
.dg-hero { display: grid; grid-template-columns: 1fr 40px 1fr; align-items: center; margin: 4px 0 26px; }
.dg-say { font-size: 18px; line-height: 1.75; font-weight: 600; } .dg-hero .dg-say { background: #F3F5F9; border-radius: 12px 12px 12px 2px; padding: 18px; font-size: 17px; }
.dg-hero svg { width: 40px; height: 145px; } .dg-mini { display: grid; gap: 8px; } .dg-mini div { display: flex; justify-content: space-between; align-items: center; gap: 8px; border: 1px solid #E5E7EB; border-radius: 6px; padding: 9px 12px; font-size: 14px; font-weight: 700; }
.dg mark { background: transparent; color: inherit; border-radius: 3px; padding: 1px 2px; box-decoration-break: clone; -webkit-box-decoration-break: clone; transition: background-color 200ms, color 200ms; } .dg mark.on { background: #D6E4FF; } .dg mark.hot { background: #1A56DB; color: #fff; }
.dg-rules { list-style: none; padding: 0; margin: 0 0 26px; display: grid; gap: 10px; } .dg-rules li { font-size: 15px; line-height: 1.5; color: #4B5563; } .dg-rules b { color: #111928; }
.dg .lv { font-size: 12.5px; font-weight: 800; padding: 3px 9px; border-radius: 4px; white-space: nowrap; } .dg .High { color: #03543F; background: #DEF7EC; } .dg .Medium { color: #723B13; background: #FDF6B2; } .dg .Low { color: #9B1C1C; background: #FDE8E8; }
.dg fieldset { border: 0; padding: 0; margin: 0 0 20px; display: grid; gap: 10px; } .dg legend { font-size: 14px; font-weight: 800; margin-bottom: 10px; padding: 0; }
.dg label.opt { display: flex; gap: 12px; align-items: flex-start; border: 1px solid #D5D8DE; border-radius: 8px; padding: 13px 14px; cursor: pointer; font-size: 15px; line-height: 1.5; } .dg label.opt:has(:checked) { border-color: #1A56DB; background: #F3F7FF; } .dg .opt input { accent-color: #1A56DB; width: 18px; height: 18px; margin: 2px 0 0; flex: none; } .dg .opt b { display: block; font-size: 14px; }
.dg .opt i { font-style: normal; color: #5B6577; font-size: 13.5px; }
.dg-call { background: #F3F5F9; border-radius: 12px 12px 12px 2px; padding: 16px 18px; margin-bottom: 20px; } .dg-call small { display: block; font-size: 13px; font-weight: 700; color: #5B6577; margin-bottom: 4px; }
.dg-f { border-top: 1px solid #E5E7EB; padding: 12px 0; } #dg-fs .dg-f, .dg-why { animation: dgin 240ms cubic-bezier(.16,1,.3,1); } .dg details { margin-top: 14px; } .dg summary { font-size: 14px; font-weight: 700; color: #046C4E; cursor: pointer; padding: 11px 0; } .dg td .lv { display: inline-block; margin-top: 5px; } .dg-f:last-of-type { border-bottom: 1px solid #E5E7EB; }
.dg-line { display: grid; grid-template-columns: 136px 1fr auto auto; gap: 12px; align-items: center; min-height: 32px; } .dg-line span:first-child { font-size: 13.5px; color: #5B6577; font-weight: 600; } .dg-line b { font-size: 15.5px; } .dg-ok { font-size: 13.5px; font-weight: 700; color: #046C4E; }
.dg-why { margin: 10px 0 4px; background: #F9FAFB; border-radius: 8px; padding: 16px; } .dg-why p { font-size: 14.5px; margin-bottom: 14px; color: #374151; } .dg-why input[type=text] { font: 600 15px Manrope, sans-serif; height: 44px; border: 1px solid #6B7484; border-radius: 6px; padding: 0 12px; min-width: 0; flex: 1 1 180px; }
.dg-foot { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; margin-top: 22px; font-size: 14px; color: #4B5563; }
.dg table { width: 100%; border-collapse: collapse; font-size: 14px; margin-bottom: 22px; } .dg th { text-align: left; font-size: 13px; color: #5B6577; padding: 8px 10px 8px 0; border-bottom: 1px solid #D5D8DE; } .dg td { padding: 11px 10px 11px 0; border-bottom: 1px solid #E5E7EB; vertical-align: top; } .dg td s { color: #5B6577; }
.dg-note { border-top: 1px solid #E5E7EB; background: #F9FAFB; padding: 14px 28px; font-size: 14px; line-height: 1.55; color: #374151; } .dg-note b { color: #111928; }
.dg .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.dg-fly { position: fixed; z-index: 9; pointer-events: none; font: 700 15.5px/1.4 Manrope, sans-serif; color: #fff; background: #1A56DB; border-radius: 4px; padding: 2px 7px; white-space: nowrap; }
/* welcome: words light up, lines draw, fields land */
.dg-hero mark { animation: dgmark 300ms both; animation-delay: calc(300ms + var(--n) * 160ms); }
.dg-hero path { stroke-dasharray: 1; animation: dgdraw 420ms cubic-bezier(.65,0,.35,1) both; animation-delay: calc(760ms + var(--n) * 180ms); }
.dg-mini div { animation: dgland 320ms cubic-bezier(.16,1,.3,1) both; animation-delay: calc(1020ms + var(--n) * 180ms); }
.dg-mini .lv { animation: dgpop 300ms cubic-bezier(.34,1.56,.64,1) both; animation-delay: calc(1220ms + var(--n) * 180ms); }
.dg-enter { animation: dgenter 280ms cubic-bezier(.16,1,.3,1); }
.dg-ok.new { animation: dgpop 300ms cubic-bezier(.34,1.56,.64,1) both; }
.dg tbody tr { animation: dgin 280ms cubic-bezier(.16,1,.3,1) both; animation-delay: calc(var(--n) * 60ms); }
.dg td s { text-decoration: none; background: linear-gradient(#9B1C1C, #9B1C1C) 0 55% / 100% 1.5px no-repeat; animation: dgstrike 420ms 640ms cubic-bezier(.65,0,.35,1) both; }
.dg-steps li { transition: color 200ms, border-color 200ms; }
.dg-was { display: none; }
.dg-moments { display: grid; gap: 12px; } .dg .dg-moments button { text-align: left; padding: 18px 20px; border-color: #D5D8DE; color: #111928; animation: dgin 320ms cubic-bezier(.16,1,.3,1) both; animation-delay: calc(120ms + var(--n) * 90ms); } .dg .dg-moments button:hover { border-color: #1A56DB; background: #F3F7FF; }
.dg-moments b { display: block; font-size: 17px; font-weight: 800; } .dg-moments span { display: block; font-size: 15px; font-weight: 600; color: #4B5563; line-height: 1.5; margin-top: 4px; }
.dg-bill { border: 1px solid #E5E7EB; border-radius: 12px; margin: 16px 0 20px; max-width: 400px; } .dg-bill > div { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; padding: 13px 16px; font-size: 16px; animation: dgin 320ms cubic-bezier(.16,1,.3,1) both; animation-delay: calc(200ms + var(--n) * 450ms); } .dg-bill > div + div { border-top: 1px solid #E5E7EB; } .dg-bill small { display: block; font-size: 13px; color: #5B6577; }
.dg-bill em { flex-basis: 100%; font-style: normal; font-size: 14.5px; font-weight: 700; color: #9B1C1C; margin-top: 6px; animation: dgpop 320ms 1000ms cubic-bezier(.34,1.56,.64,1) both; transform-origin: left; }
.dg-you { background: #EBF2FF; border-radius: 12px 12px 2px 12px; padding: 16px 18px; margin: 0 0 22px; animation: dgin 320ms 1300ms cubic-bezier(.16,1,.3,1) both; } .dg-you small { display: block; font-size: 13px; font-weight: 700; color: #4B5563; }
.dg-ask { margin-bottom: 20px; } .dg-chat { display: grid; gap: 8px; margin-bottom: 20px; } .dg .dg-chat p { margin: 0; padding: 10px 14px; border-radius: 12px; font-weight: 600; font-size: 15px; animation: dgin 300ms cubic-bezier(.16,1,.3,1) both; } .dg .dg-chat p:first-child { justify-self: end; background: #1A56DB; color: #fff; border-bottom-right-radius: 2px; } .dg .dg-chat p:last-child { justify-self: start; background: #E9ECF1; color: #111928; border-bottom-left-radius: 2px; animation-delay: 500ms; }
.dg label.opt.fit { border-color: #046C4E; background: #F0FBF6; } .dg .opt strong { margin-left: auto; font-size: 13px; color: #046C4E; white-space: nowrap; animation: dgpop 320ms 950ms cubic-bezier(.34,1.56,.64,1) both; }
@keyframes dgmark { from { background-color: transparent; } } @keyframes dgdraw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
@keyframes dgland { from { opacity: 0; transform: translateX(-14px); } } @keyframes dgpop { from { opacity: 0; transform: scale(.8); } }
@keyframes dgenter { from { opacity: 0; transform: translateX(16px); } } @keyframes dgstrike { from { background-size: 0 1.5px; } }
@keyframes dgin { from { opacity: 0; transform: translateY(6px); } }
@container (max-width: 560px) {
  .dg-main { padding: 22px 18px 26px; } .dg-note { padding: 14px 18px; } .dg-top { padding: 12px 14px; gap: 8px; } .dg-top b { white-space: nowrap; } .dg-top small { display: none; } .dg-tag { font-size: 12px; padding: 4px 6px; } .dg-steps { padding: 0 14px; gap: 14px; font-size: 13px; white-space: nowrap; } .dg h3 { font-size: 22px; }
  .dg-hero { grid-template-columns: 1fr; gap: 12px; } .dg-hero svg { display: none; } .dg-line { grid-template-columns: 1fr auto; gap: 2px 12px; } .dg-line span:first-child { grid-column: 1 / -1; } .dg-line .dg-ok { grid-column: 1 / -1; }
  .dg .pri { flex: 1 1 100%; } .dg label.opt { flex-wrap: wrap; } .dg .opt > span { flex: 1; } .dg .opt strong { flex-basis: 100%; margin-left: 30px; } .dg th:nth-child(2), .dg td:nth-child(2) { display: none; } .dg table { font-size: 13.5px; } .dg :is(th, td) { padding-right: 6px; } .dg :is(th, td):last-child { padding-right: 0; } .dg-was { display: block; font-size: 13px; margin-top: 2px; }
}
@media (prefers-reduced-motion: reduce) { .dg * { animation: none !important; transition: none !important; } }`;
  const FRAME = `<div class="dg-app">
  <div class="dg-top"><span class="dg-mark"><svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M2 4h9M2 9h5M2 14h3"/><path d="M9 12l2.5 2.5L16 9"/></svg></span><div><b>Disputes GPT</b><small>AI intake inside Disputes Workspace</small></div><span class="dg-tag">Pilot, simulated</span></div>
  <ol class="dg-steps" hidden><li>Your story</li><li>AI reads</li><li>You check</li><li>Log</li></ol>
  <div class="dg-main"></div><div class="dg-note"></div><div class="sr" aria-live="polite"></div>
</div>`;

  // fields: [field, AI value, level, words in the call, evidence, choices for Low]
  // ask: the agent's question on the Low field, the customer's answer, the choice that answer points to
  const CALLS = [
    { name: 'Billed twice for one ride', moment: 'You take one Uber home. Two charges show up.', bill: [['Uber', 'Mar 3', '$47.50'], ['Uber', 'Mar 3', '$47.50', 'One ride. Why two?']],
      say: 'I was charged $47.50 twice for the same Uber ride on March 3rd. I only took one trip.', fields: [
      ['What went wrong', 'Duplicate charge', 'High', 'charged'], ['Amount', '$47.50', 'High', '$47.50'], ['Times charged', '2', 'High', 'twice'], ['Charge date', 'Mar 3', 'High', 'March 3rd'],
      ['Merchant', 'Uber Technologies', 'Medium', 'Uber', 'The card statement says UBER *TRIP HELP.UBER.CO. The customer said Uber, so the two agree.'],
      ['Reason', 'Someone else used the card (10.4)', 'Low', 'only took one trip', 'The AI read this as a ride the customer never took. That would make it fraud.', ['Someone else used the card (10.4)', 'Billed twice for one purchase (12.6.1)', 'Never received it (13.1)']]],
      ask: ['Did you take the ride yourself?', 'Yes, once. I was just billed for it twice.', 'Billed twice for one purchase (12.6.1)'], end: 'The AI read it as fraud. One question told you it was a double charge.' },
    { name: 'It never arrived', moment: 'You order running shoes. The box never comes.', bill: [['Northfield', 'Apr 12', '$129.00', 'Paid. Still no shoes.']],
      say: 'I ordered running shoes from Northfield on April 12 for $129. They never came.', fields: [
      ['What went wrong', 'Item not received', 'High', 'never came'], ['Amount', '$129.00', 'High', '$129'], ['Order date', 'Apr 12', 'High', 'April 12'], ['Reason', 'Never received it (13.1)', 'High', 'ordered'],
      ['Merchant', 'Northfield Shoes', 'Medium', 'Northfield', 'The card statement says SP NORTHFIELD. The customer bought shoes there, so it looks like the same shop.'],
      ['Contacted the shop', 'Not said on the call', 'Low', '', 'The customer never mentioned it, so the AI has nothing to go on.', ['Yes, no reply from the shop', 'No, not yet', 'Not said on the call']]],
      ask: ['Have you contacted the shop?', 'I emailed them twice. Nobody wrote back.', 'Yes, no reply from the shop'], end: 'The AI could only use what was said. You asked for the part that was missing.' },
    { name: 'Cancelled, still charged', moment: 'You cancel a streaming plan. It charges you again.', bill: [['StreamBox', 'Jun 2', '$15.99', 'I cancelled this in May.']],
      say: 'I cancelled my StreamBox plan in May and they still charged me $15.99 on June 2.', fields: [
      ['What went wrong', 'Cancelled subscription', 'High', 'cancelled'], ['Amount', '$15.99', 'High', '$15.99'], ['Charge date', 'Jun 2', 'High', 'June 2'], ['Merchant', 'StreamBox', 'High', 'StreamBox'],
      ['Cancelled on', 'May, no day given', 'Medium', 'in May', 'The customer gave a month and no day. Any day in May is before the June 2 charge.'],
      ['Reason', 'Repeat payment after cancelling (13.2)', 'Low', 'plan', 'Two reasons cover cancellations. The AI picked this one because of the word “plan”.', ['Repeat payment after cancelling (13.2)', 'Cancelled an order or service (13.7)', 'Billed twice for one purchase (12.6.1)']]],
      ask: ['Did it renew every month?', 'Yes, every month until I cancelled.', 'Repeat payment after cancelling (13.2)'], end: 'This time the AI was unsure and still right. Asking is how you found out.' },
  ];
  function init() {
  const root = document.querySelector('[data-disputes-gpt]');
  if (!root || root.firstElementChild) return;
  document.head.appendChild(Object.assign(document.createElement('style'), { textContent: CSS }));
  root.className = 'dg'; root.innerHTML = FRAME;
  const track = (name) => window.va && window.va('event', { name: `AI Intake · prototype ${name}` });
  const $ = (q) => root.querySelector(q), main = $('.dg-main'), note = $('.dg-note'), steps = $('.dg-steps'), live = $('.sr');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = (t) => t.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
  let last = -1, fresh = [], asked = false, call = CALLS[0], log = {}, open = -1, editing = false, run = 0;
  const say = () => call.fields.reduce((t, f, i) => (f[3] ? t.replace(f[3], `<mark data-i="${i}">${f[3]}</mark>`) : t), call.say);
  const show = (step, html, why) => {
    run++; document.querySelectorAll('.dg-fly').forEach((x) => x.remove()); steps.hidden = step < 0; [...steps.children].forEach((li, i) => (i === step ? li.setAttribute('aria-current', 'step') : li.removeAttribute('aria-current')));
    main.innerHTML = html;
    if (step !== last) { main.classList.remove('dg-enter'); void main.offsetWidth; main.classList.add('dg-enter'); } last = step;
    note.innerHTML = why; note.hidden = !why; const h = $('h3'); h.tabIndex = -1; if (step >= 0) { h.focus({ preventScroll: true }); if (h.getBoundingClientRect().top < 80) root.scrollIntoView({ block: 'start', behavior: still ? 'auto' : 'smooth' }); }
  };

  function welcome() {
    show(-1, `<h3>Has a charge on your card ever been wrong?</h3><p>Pick the one you know best. You will call the bank about it, then switch seats and be the agent who picks up.</p>
      <div class="dg-moments">${CALLS.map((c, i) => `<button data-pick="${i}" style="--n:${i}"><b>${c.name}</b><span>${c.moment}</span></button>`).join('')}</div>`, '');
  }
  function story() {
    show(0, `<h3>You open your bank app</h3>
      <div class="dg-bill">${call.bill.map((r, i) => `<div style="--n:${i}"><span><b>${r[0]}</b><small>${r[1]}</small></span><b>${r[2]}</b>${r[3] ? `<em>${r[3]}</em>` : ''}</div>`).join('')}</div>
      <div class="dg-say dg-you"><small>So you call the bank and say</small>“${call.say}”</div>
      <div class="dg-row"><button class="pri" data-go="seat">Switch seats: be the agent</button><button class="txt" data-go="welcome">Pick another story</button></div>`, '');
  }
  function seat() {
    // one word from this story for each level; a Low field may have no words behind it
    const said = ['High', 'Medium', 'Low'].reduce((t, lv, n) => {
      const word = call.fields.find((f) => f[2] === lv)[3];
      return word ? t.replace(word, `<mark class="on" style="--n:${n}">${word}</mark>`) : t;
    }, call.say);
    show(0, `<h3>Now you are the agent on that call</h3><p>You type what the customer tells you. Disputes GPT reads it, fills in the dispute form, and says how sure it is about each field.</p>
      <div class="dg-hero"><div class="dg-say">“${said}”</div>
      <svg viewBox="0 0 40 145" fill="none" stroke="#1A56DB" stroke-width="1.5" aria-hidden="true"><path pathLength="1" style="--n:0" d="M2 72C20 72 20 22 38 22"/><path pathLength="1" style="--n:1" d="M2 72h36"/><path pathLength="1" style="--n:2" d="M2 72c18 0 18 51 36 51"/></svg>
      <div class="dg-mini"><div style="--n:0">Review and accept <span class="lv High">High</span></div><div style="--n:1">Check the evidence <span class="lv Medium">Medium</span></div><div style="--n:2">Ask, then decide <span class="lv Low">Low</span></div></div></div>
      <p><b>It never approves or denies a dispute.</b> That stays with you.</p>
      <div class="dg-row"><button class="pri" data-go="read">Send it to Disputes GPT</button></div>`,
      '<b>This is a scripted demo.</b> No live model is running, and nothing you do is sent anywhere.');
  }
  const field = (f, i) => {
    const l = log[i], act = open === i;
    return `<div class="dg-f" data-f="${i}"><div class="dg-line"><span>${f[0]}</span><b>${esc(l ? l.final : f[1])}</b><span class="lv ${f[2]}">${f[2]}</span>${l ? `<span class="dg-ok${fresh.includes(i) ? ' new' : ''}">${l.act}</span>` : act ? '<span></span>' : `<button class="txt" data-open="${i}" aria-label="Check ${f[0]}">Check</button>`}</div>${act && !l ? panel(f, i) : ''}</div>`;
  };
  const panel = (f, i) => {
    const [q, a, fit] = call.ask, opts = () => `<fieldset><legend>${asked ? 'Pick the one that fits the answer' : 'Or decide without asking'}</legend>${f[5].map((o) => `<label class="opt${asked && o === fit ? ' fit' : ''}"><input type="radio" name="dgo" value="${o}"><span>${o}${o === f[1] ? ' <i>AI suggestion</i>' : ''}</span>${asked && o === fit ? '<strong>Fits the answer</strong>' : ''}</label>`).join('')}</fieldset><button class="pri" data-choose="${i}" disabled>Use this</button>`;
    if (f[5]) return `<div class="dg-why"><p>${f[4]} The customer is still on the line.</p>${asked ? `<div class="dg-chat"><p>${q}</p><p>${a}</p></div>` : `<div class="dg-row dg-ask"><button class="pri" data-ask="1">Ask: “${q}”</button></div>`}${opts()}</div>`;
    return `<div class="dg-why"><p>${f[4] || `The customer said “${f[3]}”.`}</p>${editing ? `<div class="dg-row"><input type="text" id="dg-in" aria-label="${f[0]}" value="${esc(f[1])}"><button class="pri" data-save="${i}">Save change</button></div>`
      : `<div class="dg-row"><button class="pri" data-ok="${i}">${f[2] === 'High' ? 'Accept' : 'Looks right'}</button><button data-edit="${i}">Change it</button></div>`}</div>`;
  };
  const callBox = () => `<div class="dg-call"><small>What the customer said</small><div class="dg-say">“${say()}”</div></div>`;

  // the cardholder's word travels to the field it fills
  async function fly(from, to, text) {
    const a = from.getClientRects()[0], b = to.getBoundingClientRect(), el = document.createElement('span');
    el.className = 'dg-fly'; el.textContent = text; el.style.left = `${b.left}px`; el.style.top = `${b.top}px`; document.body.append(el); to.style.opacity = 0;
    const t = `translate(${a.left - b.left}px, ${a.top - b.top}px)`;
    await el.animate([{ transform: t }, { transform: 'none' }], { duration: 360, easing: 'cubic-bezier(.65,0,.35,1)' }).finished.catch(() => {});
    el.remove(); to.style.opacity = ''; to.animate([{ color: '#1A56DB' }, { color: '#111928' }], { duration: 400 });
  }

  async function read() {
    log = {}; open = -1; editing = asked = false;
    show(1, `<h3>Reading the call…</h3>${callBox()}<div id="dg-fs"></div><div class="dg-foot"><span></span><button class="txt" data-go="skip">Skip the animation</button></div>`, '<b>Watch the words.</b> Each field comes from something the customer said, so the agent can see where a value came from.');
    const me = run, wait = (ms) => new Promise((r) => setTimeout(r, still ? 0 : ms));
    await wait(500);
    for (let i = 0; i < call.fields.length; i++) {
      if (me !== run) return;
      const m = $(`mark[data-i="${i}"]`), f = call.fields[i];
      main.querySelectorAll('mark.hot').forEach((x) => { x.className = 'on'; }); if (m) m.className = 'hot';
      await wait(180); if (me !== run) return;
      $('#dg-fs').insertAdjacentHTML('beforeend', `<div class="dg-f"><div class="dg-line"><span>${f[0]}</span><b>${f[1]}</b><span class="lv ${f[2]}">${f[2]}</span></div></div>`);
      const val = $('#dg-fs').lastElementChild.querySelector('b');
      if (m && !still) await fly(m, val, f[3]); else await wait(420);
    }
    if (me === run) { await wait(500); if (me === run) review(); }
  }
  function review(focus) {
    const F = call.fields, left = F.map((_, i) => i).filter((i) => !log[i]), highs = left.filter((i) => F[i][2] === 'High');
    if (open < 0 && !highs.length && left.length) open = left[0];
    const lv = open >= 0 && F[open] ? F[open][2] : highs.length ? 'High' : '';
    show(2, `<h3>${!left.length ? 'Every field has your decision' : highs.length ? `${highs.length} it is sure about, ${left.length - highs.length} it is not` : lv === 'Medium' ? 'Check this one before you accept it' : asked ? 'Now you know more than the AI' : 'The AI is guessing. You can ask.'}</h3>
      ${callBox()}<div>${F.map((f, i) => (log[i] && left.length ? '' : field(f, i))).join('')}</div>
      ${left.length && left.length < F.length ? `<details><summary>${F.length - left.length} decided</summary>${F.map((f, i) => (log[i] ? field(f, i) : '')).join('')}</details>` : ''}
      <div class="dg-foot"><span>${left.length ? `${left.length} left to check` : `${F.length} of ${F.length} decided`}</span>${highs.length ? `<button class="${open < 0 ? 'pri' : ''}" data-go="highs">Accept the ${highs.length} High fields</button>` : `<button class="${left.length ? '' : 'pri'}" data-go="done" ${left.length ? 'disabled' : ''}>Create the case</button>`}</div>`,
      !left.length ? '<b>Why there is a last button.</b> The AI never submits. The agent is accountable for the case, so the agent creates it.'
      : lv === 'High' ? '<b>Why not a percentage?</b> An early version showed numbers. Stakeholders told me a percentage did not tell an agent what to do, so each level now has a next step.'
      : lv === 'Medium' ? '<b>Why the evidence comes first.</b> The agent reads the reason before agreeing, so accepting is a decision and not a habit.'
      : '<b>Why nothing is preselected.</b> On a Low field the AI can suggest a value, but a person has to pick one.');
    main.querySelectorAll('mark').forEach((m) => { m.className = +m.dataset.i === open ? 'hot' : 'on'; });
    if (focus) $(focus)?.focus({ preventScroll: true });
  }
  const decide = (i, final, act) => { log[i] = { final, act }; fresh = [i]; open = -1; editing = false; live.textContent = `${call.fields[i][0]}: ${act}`; };
  function done() {
    const F = call.fields, L = Object.values(log), changed = F.filter((f, i) => log[i].final !== f[1]).length;
    track('completed');
    show(3, `<h3>You made ${F.length} decisions. The AI made none.</h3><p>${changed ? `You changed ${changed} of its ${F.length} suggestions. The log keeps both versions.` : `You kept all ${F.length} suggestions, and the log shows that it was your choice.`} ${log[F.findIndex((f) => f[5])].final === call.ask[2] ? call.end : `${asked ? 'The customer’s answer pointed' : 'Asking the customer would have pointed'} to “${call.ask[2]}”. The log is how a reviewer would notice.`}</p>
      <table><thead><tr><th scope="col">Field</th><th scope="col">AI said</th><th scope="col">Final value</th><th scope="col">You</th></tr></thead><tbody>${F.map((f, i) => `<tr style="--n:${i}"><td>${f[0]}<br><span class="lv ${f[2]}">${f[2]}</span></td><td>${log[i].final !== f[1] ? `<s>${f[1]}</s>` : f[1]}</td><td><b>${esc(log[i].final)}</b>${log[i].final !== f[1] ? `<span class="dg-was">AI said <s>${f[1]}</s></span>` : ''}</td><td>${log[i].act}</td></tr>`).join('')}</tbody></table>
      <div class="dg-row"><button class="pri" data-go="welcome">Try another story</button></div>`,
      '<b>Why keep both values?</b> Compliance can see who decided what. The team can see which fields agents keep correcting.');
  }
  const go = { welcome, seat, read, done, skip: () => review('h3'), highs: () => { call.fields.forEach((f, i) => { if (f[2] === 'High' && !log[i]) decide(i, f[1], 'Accepted'); }); review('h3'); } };
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.go) return go[d.go]();
    if (d.pick) { call = CALLS[d.pick]; track('started'); return story(); }
    if (d.ask) { asked = true; live.textContent = call.ask[1]; return review('[name=dgo]'); }
    if (d.open) { open = +d.open; editing = false; return review('.dg-why button, .dg-why input'); }
    if (d.edit) { editing = true; return review('#dg-in'); }
    if (d.ok) decide(+d.ok, call.fields[d.ok][1], call.fields[d.ok][2] === 'High' ? 'Accepted' : 'Verified');
    if (d.save) { const v = $('#dg-in').value.trim(); if (!v) return $('#dg-in').focus(); decide(+d.save, v, v === call.fields[d.save][1] ? 'Verified' : 'Edited'); }
    if (d.choose) { const v = $('[name=dgo]:checked').value; decide(+d.choose, v, v === call.fields[d.choose][1] ? 'Confirmed' : 'Overridden'); }
    review('h3');
  });
  root.addEventListener('change', (e) => { if (e.target.name === 'dgo') $('[data-choose]').disabled = false; });
  root.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.id === 'dg-in') $('[data-save]').click(); });
  welcome();
  }
  if (window.__aboutReady) init(); else addEventListener('about:ready', init, { once: true });
})();
