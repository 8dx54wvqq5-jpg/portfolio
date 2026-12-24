// Short links built by utm.html. vercel.json rewrites /r/:slug here as ?s=:slug.
const { target } = require('../assets/links.js');

module.exports = function handler(req, res) {
  const to = target(req.query.s);
  if (!to) return res.status(400).end();
  res.writeHead(302, { Location: to });
  res.end();
};
