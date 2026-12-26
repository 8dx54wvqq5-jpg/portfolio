// Personal links: /r/Company.focus[.role][.channel], or /r/Company.360-ds-cpq for hand-picked projects.
// /r/Company_Priya.focus also greets one person by first name.
// Used by api/r.js (redirect), utm.html (builder) and assets/hello.js (greeting).
(function (root) {
  var projects = {
    '360': ['/360-control', '360 Control', 'Card admin, prototyped in code', 'c360'],
    intake: ['/ai-dispute-intake', 'AI-Assisted Dispute Intake', 'LLM pilot, prototype to try', 'ai-intake'],
    ds: ['/design-system', 'Design System', '45+ components, tokens first', 'ds'],
    dws: ['/dispute-workspace', 'Disputes Workspace', 'One place to work a dispute', 'dws'],
    cpq: ['/cpq', 'CPQ', 'Insurance quoting research', 'cpq'],
    food: ['/food-safety', 'Food Safety', 'Food logs on desktop and mobile', 'fs'],
    engage: ['/engage', 'Engage', 'iPad app for school libraries', 'engage'],
    banfield: ['/banfield', 'Banfield', 'Decision support for vets', 'banfield'],
    eco: ['/ecocash', 'Eco-Cash', 'Student concept, conservation', 'ecocash'],
    gea: ['/gea', 'GEA-Spin', 'Student concept, campus laundry', 'academic'],
    study: ['/studytable', 'Studytable', 'Choosing a major, my capstone', 'academic']
  };
  var focus = {
    ai: ['intake', '360', 'ds'],
    systems: ['ds', '360', 'intake'],
    enterprise: ['360', 'dws', 'cpq'],
    mobile: ['food', 'engage', 'banfield']
  };
  var channels = ['application', 'email', 'linkedin', 'resume', 'interview'];

  // 'ai' or 'ds-cpq-360' -> up to three project codes, or null when it is not a personal link
  function picks(code) {
    if (!/^[a-z0-9-]{2,40}$/.test(code || '')) return null;
    if (Object.prototype.hasOwnProperty.call(focus, code)) return focus[code];
    var list = code.split('-');
    var ok = list.length > 1 && list.length < 4 && list.every(function (c, i) {
      return Object.prototype.hasOwnProperty.call(projects, c) && list.indexOf(c) === i;
    });
    return ok ? list : null;
  }
  // The name comes from the link, so letters, numbers, spaces and a short length only.
  function name(slug) {
    if (!/^[A-Za-z0-9-]{1,30}$/.test(slug || '') || channels.indexOf(slug.toLowerCase()) !== -1) return '';
    var n = slug.replace(/-+/g, ' ').trim();
    return n === n.toLowerCase() ? n.replace(/\b[a-z]/g, function (c) { return c.toUpperCase(); }) : n;
  }
  // One or two short words, letters only: it fits the speech bubble and cannot carry a message.
  function person(slug) {
    if (!/^[A-Za-z]{1,14}([_-][A-Za-z]{1,14})?$/.test(slug || '')) return '';
    var n = slug.replace('_', ' ');
    return n === n.toLowerCase() ? n.replace(/\b[a-z]/g, function (c) { return c.toUpperCase(); }) : n;
  }
  function target(slug) {
    var parts = String(slug || '').split('.'), company = parts[0].split('_')[0], to = parts[0].slice(company.length + 1);
    parts = parts.map(function (p) { return p.toLowerCase(); }); // only the company and person keep their capitals
    var code = parts[1] || '';
    if (!/^[A-Za-z0-9-]{1,60}$/.test(company)) return null;
    var hello = picks(code), rest = parts.slice(2).filter(function (p) { return /^[a-z0-9-]{1,60}$/.test(p); });
    var source = company.toLowerCase();
    var channel = channels.indexOf(source) !== -1 ? source : rest.filter(function (p) { return channels.indexOf(p) !== -1; })[0];
    var role = rest.filter(function (p) { return p !== channel; })[0];
    // 'control' is the old code for 360 Control
    var page = code === 'control' ? projects['360'] : !hello && Object.prototype.hasOwnProperty.call(projects, code) && projects[code];
    var q = 'utm_source=' + source + '&utm_medium=' + (channel || 'referral') + '&utm_campaign=jobsearch' + (role ? '&utm_content=' + role : '');
    if (person(to)) q += '&to=' + to;
    if (hello) q += '&hi=' + company + '&pick=' + code;
    return (page ? page[0] : '/') + '?' + q;
  }
  var api = { projects: projects, focus: focus, channels: channels, picks: picks, name: name, person: person, target: target };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.PF_LINKS = api;
})(this);
