// Checks the chatbot's content against the site.
//   node scripts/check-chat.js          files only
//   node scripts/check-chat.js --live   also asks abhikant.com about every project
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

if (process.argv.includes('--live')) (async () => {
  const bad = (await Promise.all(c.projects.map(async (p) => {
    const r = await fetch('https://abhikant.com/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: [{ role: 'user', content: `Tell me about ${p.name}.` }] }) });
    const { reply = '' } = await r.json().catch(() => ({}));
    return r.ok && reply.includes(p.path) && /FOLLOWUPS:/.test(reply) ? null : `${p.name}: ${r.status} ${reply.slice(0, 160)}`;
  }))).filter(Boolean);
  console.log(bad.length ? 'Needs a look:\n' + bad.join('\n') : 'ok: live answers link every project');
  process.exitCode = bad.length ? 1 : 0;
})();
