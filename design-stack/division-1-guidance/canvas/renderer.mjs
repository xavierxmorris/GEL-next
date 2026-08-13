// Renderer for the GEL-next Division 1 guidance canvas.
// Produces a single self-contained HTML document. Data is injected as JSON and
// all interactivity is vanilla client JS. App theme tokens style the chrome
// (with fallbacks); GEL brand tokens style the showcased content.

import { brands, reserved, roleIntent, topRecommendations, auditGroups, tokenGuidance, meta } from './data.mjs';

export function renderHtml(instanceId) {
  const payload = JSON.stringify({
    brands, reserved, roleIntent, topRecommendations, auditGroups, tokenGuidance, meta, instanceId,
  }).replace(/</g, '\\u003c');

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${meta.title}</title>
<style>${CSS}</style>
</head>
<body>
<div id="app" data-mode="light"></div>
<script type="application/json" id="data">${payload}</script>
<script>${CLIENT}</script>
</body>
</html>`;
}

const CSS = `
:root{
  --bg: var(--background-color-default, #ffffff);
  --panel: var(--true-color-white, #ffffff);
  --ink: var(--text-color-default, #1f2328);
  --muted-ink: var(--text-color-muted, #59636e);
  --line: var(--border-color-default, #d1d9e0);
  --focus: var(--color-focus-outline, #0969da);
  --radius: 12px;
  --shadow-sm: 0 1px 2px rgba(0,0,0,.06);
  --shadow-md: 0 6px 18px rgba(0,0,0,.10);
  --sans: var(--font-sans, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif);
  --mono: var(--font-mono, "SFMono-Regular", Consolas, monospace);
  --accent:#da1710; --accent-ink:#ffffff; --hero:#1f1c4f; --brand-font: var(--sans);
}
*{box-sizing:border-box}
html,body{margin:0}
body{background:var(--bg);color:var(--ink);font-family:var(--sans);font-size:14px;line-height:1.5;-webkit-font-smoothing:antialiased}
#app{max-width:1100px;margin:0 auto;padding:0 20px 64px}
a{color:var(--accent);text-decoration:none}
a:hover{text-decoration:underline}
h1,h2,h3{margin:0;line-height:1.2;text-wrap:balance}
button{font-family:inherit;cursor:pointer}
button:focus-visible,[tabindex]:focus-visible{outline:2px solid var(--focus);outline-offset:2px}
code{font-family:var(--mono);font-size:.82em}

/* Header */
.masthead{position:sticky;top:0;z-index:10;background:color-mix(in srgb,var(--bg) 88%,transparent);backdrop-filter:blur(8px);
  border-bottom:1px solid var(--line);margin:0 -20px 22px;padding:16px 20px 0}
.mast-top{display:flex;flex-wrap:wrap;gap:14px;align-items:flex-start;justify-content:space-between}
.brandmark{display:flex;gap:12px;align-items:center}
.chip-brand{width:42px;height:42px;border-radius:10px;background:var(--accent);position:relative;flex:none;box-shadow:var(--shadow-sm)}
.chip-brand::after{content:"";position:absolute;inset:auto 7px 7px auto;width:14px;height:14px;border-radius:50%;background:var(--hero)}
.eyebrow{font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--muted-ink);font-weight:600}
.title{font-size:22px;font-weight:700;letter-spacing:-.01em}
.controls{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.seg{display:inline-flex;background:color-mix(in srgb,var(--ink) 6%,transparent);border-radius:999px;padding:3px}
.seg button{border:0;background:transparent;color:var(--muted-ink);padding:6px 12px;border-radius:999px;font-size:12.5px;font-weight:600;transition:background .15s,color .15s}
.seg button[aria-pressed="true"]{background:var(--panel);color:var(--ink);box-shadow:var(--shadow-sm)}
.seg.brandseg button[aria-pressed="true"]{background:var(--accent);color:var(--accent-ink)}
.tabs{display:flex;gap:2px;margin-top:14px;overflow-x:auto}
.tabs button{border:0;background:transparent;color:var(--muted-ink);padding:10px 14px;font-size:13px;font-weight:600;border-bottom:2px solid transparent;white-space:nowrap}
.tabs button[aria-selected="true"]{color:var(--ink);border-bottom-color:var(--accent)}

/* Panels */
.panel{display:none;animation:fade .25s ease}
.panel.active{display:block}
@keyframes fade{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.panel.active{animation:none}}

/* Stage / hero */
.stage{border-radius:16px;padding:28px;color:var(--accent-ink);position:relative;overflow:hidden;
  background:linear-gradient(135deg,var(--hero),var(--accent));box-shadow:var(--shadow-md)}
.stage .kicker{font-size:12px;letter-spacing:.12em;text-transform:uppercase;opacity:.85;font-weight:600}
.stage h2{font-family:var(--brand-font);font-size:clamp(28px,2vw+18px,44px);font-weight:800;letter-spacing:-.02em;margin:8px 0 10px}
.stage p{max-width:60ch;font-size:15px;opacity:.94;margin:0}
.stage .meta-row{display:flex;flex-wrap:wrap;gap:10px;margin-top:18px}
.badge{display:inline-flex;align-items:center;gap:6px;background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.28);
  padding:5px 11px;border-radius:999px;font-size:12px;font-weight:600}
.badge.warn{background:rgba(255,196,0,.2);border-color:rgba(255,196,0,.5)}

.grid{display:grid;gap:16px}
.cards-3{grid-template-columns:repeat(auto-fit,minmax(230px,1fr))}
.card{background:var(--panel);border:1px solid var(--line);border-radius:var(--radius);padding:16px;box-shadow:var(--shadow-sm)}
.card h3{font-size:14px;margin-bottom:6px}
.card .lead{color:var(--muted-ink);font-size:13px}
.sectionhead{margin:26px 0 12px}
.sectionhead h2{font-size:16px;font-weight:700}
.sectionhead p{color:var(--muted-ink);margin:4px 0 0;font-size:13px}

/* Palette */
.palette-role{margin-bottom:18px}
.role-head{display:flex;align-items:baseline;gap:10px;margin-bottom:8px}
.role-head .name{font-weight:700;font-size:13px;text-transform:capitalize}
.role-head .intent{color:var(--muted-ink);font-size:12px}
.ramp{display:grid;grid-template-columns:repeat(11,1fr);gap:4px}
.swatch{aspect-ratio:1;border-radius:8px;position:relative;border:1px solid rgba(0,0,0,.06);cursor:pointer;transition:transform .12s}
.swatch:hover{transform:translateY(-3px)}
.swatch .step{position:absolute;left:5px;top:4px;font-size:9px;font-weight:700;mix-blend-mode:difference;color:#fff}
.swatch .hexv{position:absolute;left:5px;bottom:4px;font-size:8.5px;font-family:var(--mono);mix-blend-mode:difference;color:#fff;opacity:0;transition:opacity .12s}
.swatch:hover .hexv{opacity:1}
.feedback{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:10px}
.fb{border-radius:10px;padding:12px;color:#fff;font-weight:600;font-size:12.5px;border:1px solid rgba(0,0,0,.08)}
.fb small{display:block;font-family:var(--mono);font-weight:500;opacity:.85;margin-top:3px}
.darknote{font-size:12px;color:var(--muted-ink);margin:2px 0 14px;display:flex;gap:8px;align-items:center}
.dot{width:8px;height:8px;border-radius:50%;background:var(--accent)}

/* Recommendations */
.rec{background:var(--panel);border:1px solid var(--line);border-radius:var(--radius);margin-bottom:12px;overflow:hidden}
.rec-head{display:flex;gap:12px;align-items:flex-start;padding:15px 16px;width:100%;border:0;background:transparent;text-align:left;color:inherit}
.pri{flex:none;font-family:var(--mono);font-size:11px;font-weight:700;padding:3px 8px;border-radius:6px;color:#fff}
.pri.P0{background:#c40000}.pri.P1{background:#c53b00}.pri.P2{background:#5b5b6a}
.rec-head .rt{flex:1}
.rec-head .rt .h{font-weight:700;font-size:14px}
.rec-head .rt .p{color:var(--muted-ink);font-size:12.5px;margin-top:2px}
.chev{flex:none;color:var(--muted-ink);transition:transform .2s}
.rec[open-state="1"] .chev{transform:rotate(90deg)}
.rec-body{display:none;padding:0 16px 16px 16px;border-top:1px solid var(--line)}
.rec[open-state="1"] .rec-body{display:block}
.rec-body .lbl{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted-ink);font-weight:700;margin-top:12px}
.rec-body .val{font-size:13px;margin-top:3px}
.rec-body code{background:color-mix(in srgb,var(--ink) 6%,transparent);padding:2px 5px;border-radius:5px}

/* Audit */
.verdict{font-size:10.5px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;padding:3px 8px;border-radius:999px}
.verdict.strong{background:#e6f4ea;color:#0a7d33}
.verdict.mixed{background:#fdf1e3;color:#9a5b00}
.verdict.weak{background:#fdeaea;color:#b02121}
[data-mode="dark"] .verdict.strong{background:#12331f;color:#57d98a}
[data-mode="dark"] .verdict.mixed{background:#3a2a12;color:#e9a94a}
[data-mode="dark"] .verdict.weak{background:#3a1616;color:#f08a8a}
.audit-item{background:var(--panel);border:1px solid var(--line);border-radius:var(--radius);padding:14px 16px;margin-bottom:10px}
.audit-item .ah{display:flex;gap:10px;align-items:center;margin-bottom:8px}
.audit-item .ah h3{font-size:14px}
.audit-item ul{margin:0;padding-left:18px}
.audit-item li{font-size:13px;margin:4px 0;color:var(--ink)}

/* Guidance */
.cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px}
.col h3{display:flex;align-items:center;gap:8px;font-size:14px;margin-bottom:8px}
.col ul{list-style:none;margin:0;padding:0}
.col li{background:var(--panel);border:1px solid var(--line);border-left:3px solid var(--accent);border-radius:8px;padding:10px 12px;margin-bottom:8px;font-size:12.5px}

/* Footer */
.foot{margin-top:34px;padding-top:18px;border-top:1px solid var(--line);color:var(--muted-ink);font-size:12px}
.foot .skills{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}
.foot .skills span{background:color-mix(in srgb,var(--ink) 6%,transparent);padding:3px 9px;border-radius:999px;font-weight:600;font-size:11.5px}
.toast{position:fixed;left:50%;bottom:20px;transform:translateX(-50%) translateY(20px);background:var(--ink);color:var(--bg);
  padding:8px 14px;border-radius:999px;font-size:12.5px;font-weight:600;opacity:0;transition:opacity .2s,transform .2s;pointer-events:none;z-index:50}
.toast.show{opacity:1;transform:translateX(-50%) translateY(0)}

/* Dark mode for the canvas chrome */
#app[data-mode="dark"]{--bg:#161619;--panel:#1c1c1f;--ink:#f5f5f6;--muted-ink:#b6b6bc;--line:#323238}
`;

const CLIENT = `
const DATA = JSON.parse(document.getElementById('data').textContent);
const app = document.getElementById('app');
let state = { brand: 'wbc', mode: 'light', tab: 'overview' };

const el = (tag, attrs = {}, kids = []) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') n.className = v;
    else if (k === 'html') n.innerHTML = v;
    else if (k.startsWith('on') && typeof v === 'function') n.addEventListener(k.slice(2), v);
    else if (v !== null && v !== undefined) n.setAttribute(k, v);
  }
  (Array.isArray(kids) ? kids : [kids]).forEach(c => c != null && n.append(c.nodeType ? c : document.createTextNode(String(c))));
  return n;
};
const esc = s => String(s).replace(/[&<>]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
function codeify(s){
  return esc(s)
    .replace(/(useBreakpoint\\(\\)|resolveResponsiveVariant\\(\\)|Promise\\.all|tailwind-variants|useFocusRing|useDarkMode\\(\\)|responsiveVariants)/g,'<code>$1</code>')
    .replace(/(--[a-z][a-z0-9-]*(?:-\\*)?|\\[data-theme="dark"\\]\\{\\}|dark:|z-\\[999\\]|pb-\\[0\\.25rem\\]|#[0-9a-fA-F]{6})/g,'<code>$1</code>')
    .replace(/([a-zA-Z0-9_.\\/-]+\\.(?:css|tsx|ts|mdoc)(?::[0-9,-]+)?)/g,'<code>$1</code>');
}

function contrastInk(hex){
  const h = hex.replace('#',''); const r=parseInt(h.slice(0,2),16),g=parseInt(h.slice(2,4),16),b=parseInt(h.slice(4,6),16);
  return (0.299*r+0.587*g+0.114*b) > 150 ? '#161619' : '#ffffff';
}

function applyBrandVars(){
  const b = DATA.brands[state.brand];
  const dark = state.mode === 'dark';
  const accent = dark ? b.roles.primary[300] : b.roles.primary[500];
  const hero = dark ? b.roles.hero[400] : b.roles.hero[500];
  document.documentElement.style.setProperty('--accent', accent);
  document.documentElement.style.setProperty('--accent-ink', contrastInk(accent));
  document.documentElement.style.setProperty('--hero', hero);
  document.documentElement.style.setProperty('--brand-font', b.fontStack);
  app.setAttribute('data-mode', state.mode);
}

function toast(msg){
  let t = document.querySelector('.toast');
  if(!t){ t = el('div',{class:'toast'}); document.body.append(t); }
  t.textContent = msg; t.classList.add('show');
  clearTimeout(t._t); t._t = setTimeout(()=>t.classList.remove('show'), 1400);
}

/* ---------- Header ---------- */
function header(){
  const b = DATA.brands[state.brand];
  const brandSeg = el('div',{class:'seg brandseg', role:'group','aria-label':'Brand'},
    Object.values(DATA.brands).map(br => el('button',{
      'aria-pressed': String(br.key===state.brand),
      onclick: ()=>{ state.brand=br.key; render(); toast(br.name+' theme applied'); }
    }, br.name.split(' ')[0]))
  );
  const modeSeg = el('div',{class:'seg', role:'group','aria-label':'Theme mode'},
    ['light','dark'].map(m => el('button',{
      'aria-pressed': String(m===state.mode),
      onclick: ()=>{ state.mode=m; render(); }
    }, m[0].toUpperCase()+m.slice(1)))
  );
  const tabs = el('div',{class:'tabs', role:'tablist'},
    [['overview','Overview'],['palette','Palette Lab'],['recs','Recommendations'],['audit','Audit'],['guidance','Token Guidance']]
      .map(([id,label]) => el('button',{role:'tab','aria-selected':String(id===state.tab),onclick:()=>{state.tab=id;render();}}, label))
  );
  return el('header',{class:'masthead'},[
    el('div',{class:'mast-top'},[
      el('div',{class:'brandmark'},[
        el('div',{class:'chip-brand'}),
        el('div',{},[
          el('div',{class:'eyebrow'}, DATA.meta.subtitle),
          el('div',{class:'title'}, DATA.meta.title),
        ]),
      ]),
      el('div',{class:'controls'},[
        el('div',{},[el('div',{class:'eyebrow',style:'margin-bottom:4px'},'Brand'), brandSeg]),
        el('div',{},[el('div',{class:'eyebrow',style:'margin-bottom:4px'},'Theme'), modeSeg]),
      ]),
    ]),
    tabs,
  ]);
}

/* ---------- Panels ---------- */
function overview(){
  const b = DATA.brands[state.brand];
  const stage = el('div',{class:'stage'},[
    el('div',{class:'kicker'}, b.name + ' · ' + state.mode + ' theme'),
    el('h2',{}, 'One system. Four brands. One line of code.'),
    el('p',{}, DATA.meta.blurb),
    el('div',{class:'meta-row'},[
      el('span',{class:'badge'}, 'Brand font · ' + b.font),
      el('span',{class:'badge'+(b.weightWarn?' warn':'')}, (b.weightWarn?'⚠ ':'✓ ') + b.weightNote),
      el('span',{class:'badge'}, DATA.meta.pr),
    ]),
  ]);
  const counts = el('div',{class:'grid cards-3',style:'margin-top:18px'},[
    ['2','P0 — trust-critical','Dark mode is a ghost feature · the site doesn\\u2019t dogfood its tokens'],
    ['3','P1 — quality lift','JS breakpoints · typography tokens · missing token families'],
    ['3 docs + 3 snippets','Deliverables','Audit · token guidance · frontend direction, plus non-breaking CSS proposals'],
  ].map(([n,h,p]) => el('div',{class:'card'},[
    el('div',{style:'font-size:26px;font-weight:800;letter-spacing:-.02em;color:var(--accent)'}, n),
    el('h3',{}, h), el('div',{class:'lead'}, p),
  ])));
  return el('div',{},[stage, counts]);
}

function palette(){
  const b = DATA.brands[state.brand];
  const dark = state.mode==='dark';
  const wrap = el('div',{});
  wrap.append(el('div',{class:'sectionhead'},[
    el('h2',{}, b.name + ' primitives'),
    el('p',{}, dark
      ? 'Dark preview — grounds drop to muted-950, text lifts to muted-50, accents lift ~2 steps (per the proposals/ dark-token remap). Illustrative; verify AA.'
      : 'Full 50\\u2013950 ramps per role. Hover a swatch to copy its hex.'),
  ]));
  if(dark) wrap.append(el('div',{class:'darknote'},[el('span',{class:'dot'}),'Rendering the Division 1 dark-mode proposal — these tokens are empty in the live repo today.']));

  ['primary','hero','pop','holler','muted'].forEach(role => {
    const steps = DATA.brands[state.brand].roles[role];
    const ramp = el('div',{class:'ramp'},
      Object.entries(steps).map(([step,hex]) => el('div',{
        class:'swatch', style:'background:'+hex, title:role+'-'+step+' '+hex,
        onclick:()=>{ navigator.clipboard?.writeText(hex); toast('Copied '+hex); }
      },[ el('span',{class:'step'}, step), el('span',{class:'hexv'}, hex) ]))
    );
    wrap.append(el('div',{class:'palette-role'},[
      el('div',{class:'role-head'},[
        el('span',{class:'name'}, role),
        el('span',{class:'intent'}, DATA.roleIntent[role]),
      ]),
      ramp,
    ]));
  });

  wrap.append(el('div',{class:'sectionhead'},[
    el('h2',{}, 'Reserved feedback palette'),
    el('p',{}, 'Brand-agnostic — identical across all four brands (--reserved-* in colors.css). A green means the same thing everywhere.'),
  ]));
  wrap.append(el('div',{class:'feedback'},
    DATA.reserved.map(f => el('div',{class:'fb',style:'background:'+f.hex+';color:'+contrastInk(f.hex)},[
      document.createTextNode(f.name), el('small',{}, f.hex),
    ]))
  ));
  return wrap;
}

function recs(){
  const wrap = el('div',{});
  wrap.append(el('div',{class:'sectionhead'},[
    el('h2',{}, 'Five highest-impact recommendations'),
    el('p',{}, 'Tap a card for the problem, the fix, and where the evidence lives.'),
  ]));
  DATA.topRecommendations.forEach((r,i) => {
    const body = el('div',{class:'rec-body'},[
      el('div',{class:'lbl'}, 'Problem'), el('div',{class:'val',html:codeify(r.problem)}),
      el('div',{class:'lbl'}, 'Direction'), el('div',{class:'val',html:codeify(r.action)}),
      el('div',{class:'lbl'}, 'Evidence'), el('div',{class:'val',html:codeify(r.evidence)}),
    ]);
    const card = el('div',{class:'rec','open-state': i===0?'1':'0'});
    const head = el('button',{class:'rec-head','aria-expanded':String(i===0), onclick:()=>{
      const open = card.getAttribute('open-state')==='1';
      card.setAttribute('open-state', open?'0':'1');
      head.setAttribute('aria-expanded', String(!open));
    }},[
      el('span',{class:'pri '+r.priority}, r.priority),
      el('span',{class:'rt'},[ el('span',{class:'h'}, r.title), el('span',{class:'p'}, 'Tap to expand') ]),
      el('span',{class:'chev'}, '\\u203a'),
    ]);
    card.append(head, body); wrap.append(card);
  });
  return wrap;
}

function audit(){
  const wrap = el('div',{});
  wrap.append(el('div',{class:'sectionhead'},[
    el('h2',{}, 'Design language audit'),
    el('p',{}, 'Verdict per area. The engineering spine is strong; the taste debt is concentrated and finishable.'),
  ]));
  DATA.auditGroups.forEach(g => {
    wrap.append(el('div',{class:'audit-item'},[
      el('div',{class:'ah'},[
        el('span',{class:'verdict '+g.verdict}, g.verdict),
        el('h3',{}, g.title),
      ]),
      el('ul',{}, g.points.map(p => el('li',{html:codeify(p)}))),
    ]));
  });
  return wrap;
}

function guidance(){
  const wrap = el('div',{});
  wrap.append(el('div',{class:'sectionhead'},[
    el('h2',{}, 'Token & theme guidance'),
    el('p',{}, 'Prioritised recommendations for @westpac/style-config. Every item is additive or a remap of existing ramps — no component source touched.'),
  ]));
  const meta = {P0:['#c40000','Trust / correctness'],P1:['#c53b00','Quality / coherence'],P2:['#5b5b6a','Polish / future-proofing']};
  wrap.append(el('div',{class:'cols'},
    Object.entries(DATA.tokenGuidance).map(([tier,items]) => el('div',{class:'col'},[
      el('h3',{},[ el('span',{class:'pri '+tier,style:'background:'+meta[tier][0]}, tier), document.createTextNode(meta[tier][1]) ]),
      el('ul',{}, items.map(it => el('li',{html:codeify(it)}))),
    ]))
  ));
  return wrap;
}

function footer(){
  return el('div',{class:'foot'},[
    el('div',{}, 'Grounded in the installed skills:'),
    el('div',{class:'skills'}, DATA.meta.skills.map(s => el('span',{}, s))),
    el('div',{style:'margin-top:6px'}, DATA.meta.impeccableNote),
    el('div',{style:'margin-top:8px'},[document.createTextNode('Docs: '), el('code',{}, DATA.meta.docs)]),
  ]);
}

function panelFor(tab){
  switch(tab){
    case 'palette': return palette();
    case 'recs': return recs();
    case 'audit': return audit();
    case 'guidance': return guidance();
    default: return overview();
  }
}

function render(){
  applyBrandVars();
  app.innerHTML = '';
  app.append(header());
  const p = el('div',{class:'panel active', role:'tabpanel'});
  p.append(panelFor(state.tab));
  app.append(p);
  app.append(footer());
}

render();
`;
