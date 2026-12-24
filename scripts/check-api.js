// Checks the chat limit and what the Clarity proxy passes on, without calling either service.
//   node scripts/check-api.js
const assert = require('assert');
const reply = () => ({ status(c) { this.code = c; return this; }, json(o) { this.body = o; return this; }, setHeader() {}, send() {}, end() {} });

(async () => {
  global.fetch = async () => ({ ok: true, json: async () => ({ choices: [{ message: { content: 'hi' } }] }) });
  const log = console.log; console.log = () => {};
  const chat = require('../api/chat.js');
  const ask = async (ip) => {
    const res = reply();
    await chat({ method: 'POST', headers: { 'x-real-ip': ip }, body: { messages: [{ role: 'user', content: 'q' }] } }, res);
    return res.code;
  };
  for (let i = 0; i < 20; i++) assert.strictEqual(await ask('1.1.1.1'), 200);
  assert.strictEqual(await ask('1.1.1.1'), 429);
  assert.strictEqual(await ask('2.2.2.2'), 200, 'one visitor must not block another');
  console.log = log;

  let sent;
  global.fetch = async (url, o) => { sent = o.headers; return { status: 204, headers: new Headers(), arrayBuffer: async () => new ArrayBuffer(0) }; };
  const { default: proxy } = await import('../api/clarity.js');
  const headers = { host: 'x', 'x-vercel-oidc-token': 'secret', forwarded: 'sig=secret', 'x-forwarded-for': '1.1.1.1', 'user-agent': 'UA', cookie: '_clck=1' };
  await proxy({ method: 'POST', query: { sub: 'www', path: 'collect' }, headers, async *[Symbol.asyncIterator]() {} }, reply());
  assert.deepStrictEqual(sent, { 'x-forwarded-for': '1.1.1.1', 'user-agent': 'UA', cookie: '_clck=1' });
  console.log('ok: chat limit and Clarity headers');
})();
