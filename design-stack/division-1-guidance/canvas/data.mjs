// GEL-next Division 1 guidance data — derived from the audit of the live repo.
// All hex values are the real primitives from packages/style-config/src/css/themes/theme-*.css.

const ramp = (p) => {
  const [s50, s100, s200, s300, s400, s500, s600, s700, s800, s900, s950] = p;
  return { 50: s50, 100: s100, 200: s200, 300: s300, 400: s400, 500: s500, 600: s600, 700: s700, 800: s800, 900: s900, 950: s950 };
};

export const brands = {
  wbc: {
    key: 'wbc',
    name: 'Westpac',
    font: 'Westpac',
    fontStack: "'Westpac', Georgia, serif",
    weightNote: 'Single bold weight only — every weight maps to one font file.',
    weightWarn: true,
    roles: {
      primary: ramp(['#fff0f0','#facccb','#f46e69','#f1423c','#ee221b','#da1710','#b9140e','#99100b','#780d09','#570906','#370604']),
      hero:    ramp(['#f1f0fa','#e2e1f4','#a9a5df','#6f69c9','#423c97','#1f1c4f','#18144d','#130f48','#0d093e','#090538','#060236']),
      pop:     ramp(['#fff5fd','#ffecfb','#ffcff6','#ff9eed','#ff6ee4','#ff3ddb','#d934ba','#b32b99','#8c2278','#59154d','#330c2c']),
      holler:  ramp(['#faf1fd','#ebcdf9','#ce84f0','#bc57eb','#ad32e6','#991ad6','#8717ba','#70139b','#5c0f7f','#450c5f','#2e0840']),
      muted:   ramp(['#f9f9fa','#f5f5f6','#dedee1','#b6b6bc','#8e8d98','#706f7c','#5b5b6a','#464651','#323238','#1c1c1f','#161619']),
    },
  },
  stg: {
    key: 'stg',
    name: 'St.George',
    font: 'Dragon Bold',
    fontStack: "'Dragon Bold', 'Trebuchet MS', sans-serif",
    weightNote: 'Single bold display cut only — no light/regular weight files.',
    weightWarn: true,
    roles: {
      primary: ramp(['#fff0f0','#ffc7c7','#f87272','#f44848','#f21818','#e30000','#bc0000','#980000','#750000','#5b0000','#380000']),
      hero:    ramp(['#ecf8f0','#c2eace','#6dcb89','#2fa854','#219d4b','#008739','#007334','#005f32','#004833','#003323','#002a1c']),
      pop:     ramp(['#f1fbe5','#e5f7cf','#c2ec8e','#abe562','#93d83b','#78be20','#619b18','#4b7910','#365909','#223b04','#132402']),
      holler:  ramp(['#f5f2fb','#e6dff5','#bba3e2','#9b73d2','#814ec5','#502d79','#46276b','#3e225f','#341b50','#2c1645','#27133e']),
      muted:   ramp(['#f9f9f9','#f5f5f4','#e1e1e0','#b2b2ae','#8d8c81','#727163','#5e5d55','#4c4c48','#393937','#1c1c1c','#141414']),
    },
  },
  bom: {
    key: 'bom',
    name: 'Bank of Melbourne',
    font: 'Brown Pro',
    fontStack: "'Brown Pro', 'Segoe UI', sans-serif",
    weightNote: 'Three real weights: light / regular / bold. Best-equipped brand.',
    weightWarn: false,
    roles: {
      primary: ramp(['#fff4f3','#ffcbc7','#ff7c6a','#f24300','#e43f00','#d13900','#b02f00','#8f2400','#6f1a00','#501000','#380900']),
      hero:    ramp(['#f6f5ff','#dad6fe','#c6c0fd','#a094fc','#685ac0','#534891','#433781','#33286a','#261b58','#20024e','#1b0045']),
      pop:     ramp(['#f6f5ff','#ebe9fe','#dad6fe','#c6c0fd','#b2aafd','#a094fc','#7d67fa','#5b31f8','#3d0dc0','#200470','#140250']),
      holler:  ramp(['#eeedf8','#dfddf3','#c1bce8','#a39cdc','#8379cf','#685ac0','#5141ac','#3f3288','#2b2162','#19123e','#0e0928']),
      muted:   ramp(['#fbfbfd','#f7f7f7','#dedee1','#b6b6bc','#8e8d98','#706f7c','#5b5b6a','#464651','#323238','#1c1c1f','#161619']),
    },
  },
  bsa: {
    key: 'bsa',
    name: 'BankSA',
    font: 'Aller',
    fontStack: "'Aller', 'Segoe UI', sans-serif",
    weightNote: 'Two weights: light + bold.',
    weightWarn: false,
    roles: {
      primary: ramp(['#fef0f1','#fccbcc','#f96a6f','#f9434f','#ed1f30','#d81b2b','#b61523','#98101b','#7a0a14','#56050b','#380205']),
      hero:    ramp(['#e9f1fb','#b5d0f2','#4c8de1','#2574da','#1050a2','#002f6c','#00285e','#002657','#001f47','#001b3d','#001838']),
      pop:     ramp(['#e3fafc','#c1f6fa','#69ebf7','#09d9ec','#00c9db','#00adbd','#00919e','#007580','#00545c','#00383d','#002529']),
      holler:  ramp(['#fbeef6','#f4cce3','#e689bd','#db529e','#cf2b86','#a22269','#871c57','#6e1747','#541237','#3b0c26','#2e0a1e']),
      muted:   ramp(['#f9f9fa','#f5f5f6','#dedee1','#b6b6bc','#8e8d98','#706f7c','#5b5b6a','#464651','#323238','#1c1c1f','#161619']),
    },
  },
};

// Shared, brand-agnostic feedback palette (--reserved-* in colors.css)
export const reserved = [
  { name: 'success', hex: '#008000' },
  { name: 'info', hex: '#0074c4' },
  { name: 'warning', hex: '#c53b00' },
  { name: 'danger', hex: '#c40000' },
  { name: 'system', hex: '#ffff00' },
];

export const roleIntent = {
  primary: 'Primary actions & key brand moments (buttons, active nav).',
  hero: 'Large brand surfaces & headings (hero band, H1/H2 → --text-heading).',
  pop: 'High-energy highlight, used sparingly (promo badge, "new" flag).',
  holler: 'Attention / emphasis + focus rings (--border-focus).',
  muted: 'Neutral grounds, text, borders — the workhorse ramp.',
};

export const topRecommendations = [
  {
    id: 'dark-mode',
    priority: 'P0',
    title: 'Dark mode is a ghost feature',
    problem: 'All four brands ship empty [data-theme="dark"]{} blocks, yet the dark variant is registered, a useDarkMode() hook exists, and the docs teach it — so dark: utilities compile to light values. A silent no-op that looks supported.',
    action: 'Ship real dark tokens (a remap of the existing 50–950 ramps) for all four brands in lockstep, or remove the surface area entirely. Add a build gate that fails CI when a light token has no dark value.',
    evidence: 'theme-{wbc,stg,bom,bsa}.css:198-201 · borders.css:33-35 · colors.css:5',
  },
  {
    id: 'dogfood',
    priority: 'P0',
    title: "apps/site doesn't dogfood its own tokens",
    problem: "The docs site runs a parallel --color-gel-* / Guardian+Graphik language. Its hero red #c80038 isn't even the Westpac brand red #da1710. The showroom is painted a different colour than the paint it sells.",
    action: 'Rebuild the site chrome on the semantic tokens it ships and let the brand switcher drive the whole page. Reserve a thin, documented editorial skin for long-form article type.',
    evidence: 'apps/site/.../globals.css:20-39 · hero.component.tsx:9',
  },
  {
    id: 'js-breakpoints',
    priority: 'P1',
    title: 'Responsiveness is resolved in JavaScript, system-wide',
    problem: 'useBreakpoint() (Zustand + matchMedia) + resolveResponsiveVariant() drive size/look variants in 40+ components. SSR/first paint renders the "initial" variant then re-resolves after mount → hydration flicker and resize re-render storms.',
    action: "Move responsiveness to CSS via tailwind-variants responsiveVariants (emit md:/lg: classes). Keep useBreakpoint() only where the value is genuinely needed in JS. Zero runtime cost, SSR-correct.",
    evidence: 'breakpoints.hook.ts:8-9,85-88 · button.component.tsx:36-47',
  },
  {
    id: 'typography',
    priority: 'P1',
    title: 'Typography is under-tokenised and unequal',
    problem: 'One 11-step ramp; body and brand scales are numerically identical; no weight, tracking, or fluid tokens. WBC & STG map every weight 100–900 to a single bold font file, so those brands have one usable weight while BOM/BSA have three.',
    action: 'Add --font-weight-* and --tracking-* tokens (negative tracking on display sizes). Source the missing weight cuts for WBC/STG or document the degradation. Collapse the duplicated body/brand ramps.',
    evidence: 'typography.css:30-95 · brand-fonts.css:45-63',
  },
  {
    id: 'token-families',
    priority: 'P1',
    title: 'Fill missing token families + document role intent',
    problem: 'No elevation, motion, z-index, or opacity scales — depth and layering are improvised per component (z-[999] appears raw). Evocative role names (pop / holler / sing / dance) carry no in-repo usage intent map.',
    action: 'Add --shadow-*, --duration-*/--ease-*, --z-*, and --opacity-* scales (all additive). Publish a token intent table so authors know when to reach for holler vs pop.',
    evidence: 'utilities.css:8-12 · layout.tsx:25 · theme-wbc.css:47-94',
  },
];

export const auditGroups = [
  {
    title: 'Token architecture',
    verdict: 'strong',
    points: [
      'Clean 3-tier pipeline: W3C source → CSS custom properties → Tailwind @theme inline static. Keep this — it is the system\'s biggest asset.',
      'Brand-agnostic "reserved" feedback palette (success/info/warning/danger) mapped once at :root. Correct call.',
      'Interaction states are first-class tokens (--surface-hover-*, --surface-active-*) — above-average maturity.',
    ],
  },
  {
    title: 'Palette & colour',
    verdict: 'strong',
    points: [
      'WBC red + indigo hero is a confident, trustworthy financial pairing with enough tension to feel current.',
      'Full 50→950 ramps give real tonal room and support dark mode with no new primitives.',
      'Focus colour is a deliberate off-brand violet (holler-300) so focus never blends into a primary button.',
      'Watch-out: filled active states step lighter (primary-200) under white text — verify 4.5:1 contrast.',
    ],
  },
  {
    title: 'Typography',
    verdict: 'weak',
    points: [
      'No font-weight tokens; weight is set ad-hoc in components.',
      'No letter-spacing tokens — 60px display type gets body tracking and reads loose.',
      'No fluid/clamp type; responsive size = swapping utilities via the JS breakpoint system.',
      'WBC & STG can only render one weight; BOM & BSA have real weight range. Silent hierarchy flattening on two brands.',
    ],
  },
  {
    title: 'Spacing, radius & layout',
    verdict: 'mixed',
    points: [
      '6px base unit (0.375rem) is unusual; Button styles concede they drop to arbitrary values like pb-[0.25rem].',
      'Radius scale is complete and sensible (0–24 + full), brand-neutral.',
      'Breakpoints & containers are coherent (xsl 576 → xl 1584).',
      'Focus ring is well tokenised: 2px solid, 3px offset, --border-focus.',
    ],
  },
  {
    title: 'Components (@westpac/ui)',
    verdict: 'mixed',
    points: [
      'tailwind-variants slot model applied consistently — Button is a clean exemplar.',
      'react-aria useFocusRing + aria-hidden icons + semantic <button> = respectable a11y baseline.',
      'Systemic smell: JS-driven responsive variants across 40+ components (hydration flicker + resize re-renders).',
    ],
  },
  {
    title: 'apps/site (the showroom)',
    verdict: 'weak',
    points: [
      'Parallel --color-gel-* token universe; hero red ≠ brand red.',
      'Dead/duplicated CSS: typography-site-* utility reads body sizes; every @font-face re-declared; a doubled line-height var.',
      'Light-only, brand pinned to wbc on the chrome (the brand-aware section proves the pattern works).',
      'Credit: data fetching is parallelised (Promise.all); a vision-filter a11y simulator ships.',
    ],
  },
];

export const tokenGuidance = {
  P0: [
    'Resolve the dark-mode contradiction — ship real dark tokens or hide the feature honestly.',
    'Add a dark-parity gate to the token build so light/dark never drift.',
    'Set color-scheme + <meta name="theme-color"> once dark lands.',
  ],
  P1: [
    'Tokenise typography weight & tracking; equalise brand font weight ranges.',
    'Fill missing token families: elevation, motion, z-index, opacity (all additive).',
    'Document the semantic intent map — especially pop / holler / sing / dance.',
    'Verify interaction-state contrast, then encode the rule (active = darker for filled, lighter for soft).',
  ],
  P2: [
    'Re-check reserved feedback colours against dark backgrounds; provide dark-tuned values.',
    'Anchor the 6px spacing base on a documented rationale + a "common values" reference.',
    'Offer a small set of clamp()-based fluid display sizes for hero headlines.',
  ],
};

export const meta = {
  title: 'GEL-next — Design Guidance',
  subtitle: 'Design Stack · Division 1 · Guidance & Taste',
  blurb: 'One system, four brands, one semantic contract. This canvas is the interactive companion to the Division 1 audit — switch brand and theme to watch the token layer morph.',
  skills: ['frontend-design', 'theme-factory', 'canvas-design', 'web-design-guidelines', 'vercel-react-best-practices'],
  impeccableNote: 'The impeccable command suite named in the brief is not installed in this environment; its opinionated-critique role is covered by frontend-design + web-design-guidelines.',
  docs: 'design-stack/division-1-guidance/ — README.md · design-audit.md · token-theme-guidance.md · frontend-direction.md · proposals/',
  pr: 'PR #1 · Design Stack Div 1: Guidance & Taste',
};
