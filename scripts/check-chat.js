// Checks the chatbot's content against the site.
//   node scripts/check-chat.js          files only
//   node scripts/check-chat.js --live   also asks the bot on abhikant.com
const fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, '..');
const c = require('../api/_content.js');
const pages = JSON.parse(fs.readFileSync(path.join(root, 'vercel.json'), 'utf8')).rewrites
  .filter((r) => r.destination.endsWith('.dc.html')).map((r) => r.source).filter((s) => !['/work', '/about'].includes(s));

for (const p of pages) assert(c.projects.some((x) => x.path === p), `The chatbot knows nothing about ${p}`);
for (const p of c.projects) {
  assert(pages.includes(p.path), `${p.name}: ${p.path} is not a page`);
  assert(fs.existsSync(path.join(root, 'assets', p.thumb)), `${p.name}: assets/${p.thumb} is missing`);
  assert(p.starters.length >= 3 && p.starters.every((q) => q.endsWith('?')), `${p.name}: needs three questions`);
}
assert(!JSON.stringify(c).includes('\u2014'), 'Em dash in the content');
console.log(`ok: ${c.projects.length} projects match the site`);

// One question only: Groq's free plan allows 100 a day.
if (process.argv.includes('--live')) (async () => {
  const r = await fetch('https://abhikant.com/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages: [{ role: 'user', content: 'List all of your case studies, one per line, name and link only.' }] }) });
  const { reply = '' } = await r.json().catch(() => ({}));
  const missing = c.projects.filter((p) => !reply.includes(p.path)).map((p) => p.name);
  const ok = r.ok && !missing.length && /FOLLOWUPS:/.test(reply);
  console.log(ok ? 'ok: the live bot answers and links every project' : `Needs a look (HTTP ${r.status}). Missing: ${missing.join(', ')}\n${reply}`);
  process.exitCode = ok ? 0 : 1;
})();
