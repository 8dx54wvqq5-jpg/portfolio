// Checks the personal links in assets/links.js.  node scripts/check-links.js
const fs = require('fs'), path = require('path'), assert = require('assert');
const L = require('../assets/links.js');
const root = path.join(__dirname, '..');
const routes = JSON.parse(fs.readFileSync(path.join(root, 'vercel.json'), 'utf8')).rewrites.map((r) => r.source);
for (const [code, [route, , , thumb]] of Object.entries(L.projects)) {
  assert(routes.includes(route), `${code}: ${route} is not a page`);
  assert(fs.existsSync(path.join(root, `assets/${thumb}-thumb-hero.webp`)), `${code}: thumbnail missing`);
}
for (const f of Object.values(L.focus)) assert(f.length === 3 && f.every((c) => L.projects[c]));
const utm = (s, m, r) => `utm_source=${s}&utm_medium=${m}&utm_campaign=jobsearch${r ? '&utm_content=' + r : ''}`;
const cases = {
  // links sent before personal links existed must land where they always did, without a greeting
  'tsd': '/?' + utm('tsd', 'referral'),
  'instacart.dws': '/dispute-workspace?' + utm('instacart', 'referral'),
  'stripe.control.lead': '/360-control?' + utm('stripe', 'referral', 'lead'),
  'stripe.home.lead': '/?' + utm('stripe', 'referral', 'lead'),
  'Stripe.ai': '/?' + utm('stripe', 'referral') + '&hi=Stripe&pick=ai',
  'JPMorgan-Chase.ds-cpq.product-designer.email': '/?' + utm('jpmorgan-chase', 'email', 'product-designer') + '&hi=JPMorgan-Chase&pick=ds-cpq',
  'Stripe.AI.Lead': '/?' + utm('stripe', 'referral', 'lead') + '&hi=Stripe&pick=ai',
  'resume.ai': '/?' + utm('resume', 'resume') + '&hi=resume&pick=ai',
  'stripe.constructor': '/?' + utm('stripe', 'referral'),
  'stripe.ds-ds': '/?' + utm('stripe', 'referral'),
  '<b>.ai': null, 'a b.ai': null, '': null,
};
for (const [slug, want] of Object.entries(cases)) assert.strictEqual(L.target(slug), want, slug);
assert.strictEqual(L.name('luxury-presence'), 'Luxury Presence');
assert.strictEqual(L.name('OpenAI'), 'OpenAI');
assert.strictEqual(L.name('resume'), '');
assert.strictEqual(L.name('<img>'), '');
console.log('ok: personal links');
