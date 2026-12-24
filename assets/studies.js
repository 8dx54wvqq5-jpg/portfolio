// Single source of truth for case-study identity.
// When adding a study, also update vercel.json rewrites and sitemap.xml.
// `hero` (optional) feeds the next-study card in footer.js; studies without one
// are skipped in the next-study sequence. `icon` names a drawing in leftnav.js.
window.STUDIES = [
  { key: '360-control', icon: 'product', hero: 'assets/c360-thumb-hero.webp', file: '360 Control.dc.html', route: '/360-control', label: '360 Control', short: '360 Control', files: ['360 Control.dc.html', '360-control'], footerLabel: 'case study · 360 control' },
  { key: 'ai-dispute-intake', icon: 'ai', hero: 'assets/ai-intake-thumb-hero.webp', file: 'AI-Dispute-Intake.dc.html', route: '/ai-dispute-intake', label: 'AI-Assisted Dispute Intake', short: 'AI Intake', files: ['AI-Dispute-Intake.dc.html', 'ai-dispute-intake'], footerLabel: 'case study · AI-Assisted Dispute Intake' },
  { key: 'design-system', icon: 'system', hero: 'assets/ds-thumb-hero.webp', file: 'DS.dc.html', route: '/design-system', label: 'Design System', short: 'DS', files: ['DS.dc.html', 'design-system'], footerLabel: 'case study · design system' },
  { key: 'dispute-workspace', icon: 'product', hero: 'assets/dws-thumb-hero.webp', file: 'DWS.dc.html', route: '/dispute-workspace', label: 'Disputes Workspace', short: 'DWS', files: ['DWS.dc.html', 'dispute-workspace'], footerLabel: 'case study · disputes workspace' },
  { key: 'cpq', icon: 'product', hero: 'assets/cpq-thumb-hero.webp', file: 'CPQ.dc.html', route: '/cpq', label: 'CPQ', short: 'CPQ', files: ['CPQ.dc.html', 'cpq'], footerLabel: 'case study · cpq' },
  { key: 'food-safety', icon: 'product', hero: 'assets/fs-thumb-hero.webp', file: 'FoodSafety.dc.html', route: '/food-safety', label: 'Food Safety', short: 'Food Safety', files: ['FoodSafety.dc.html', 'food-safety'], footerLabel: 'case study · food safety · logile' },
  { key: 'engage', icon: 'tablet', hero: 'assets/engage-thumb-hero.webp', file: 'Engage.dc.html', route: '/engage', label: 'Engage', short: 'Engage', files: ['Engage.dc.html', 'engage'], footerLabel: 'case study · engage · photon × follett' },
  { key: 'banfield', icon: 'product', hero: 'assets/banfield-thumb-hero.webp', file: 'Banfield.dc.html', route: '/banfield', label: 'Banfield', short: 'Banfield', files: ['Banfield.dc.html', 'banfield'], footerLabel: 'case study · banfield · photon' },
  { key: 'ecocash', icon: 'academic', hero: 'assets/ecocash-thumb-hero.webp', file: 'EcoCash.dc.html', route: '/ecocash', label: 'Eco-Cash', short: 'Eco-Cash', files: ['EcoCash.dc.html', 'ecocash'], footerLabel: 'case study · eco-cash' },
  { key: 'gea', icon: 'academic', file: 'GEA.dc.html', route: '/gea', label: 'GEA-Spin', short: 'GEA-Spin', files: ['GEA.dc.html', 'gea'], footerLabel: 'case study · gea-spin' },
  { key: 'studytable', icon: 'academic', file: 'Studytable.dc.html', route: '/studytable', label: 'Studytable', short: 'Studytable', files: ['Studytable.dc.html', 'studytable'], footerLabel: 'case study · studytable' }
];
