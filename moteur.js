// Affiche les écrans : lit le HTML à trous de ecrans.js et ne change à l'écran que ce qui a bougé.
// Aucun texte saisi n'est lu comme du HTML.
const SVG = 'http://www.w3.org/2000/svg', VIDES = new Set(['input', 'br']);
const ENT = { '&#39;': "'", '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&nbsp;': '\u00a0' };
const clair = (t) => t.replace(/&(#39|amp|lt|gt|quot|nbsp);/g, (x) => ENT[x]);
let num = 0;

// « {{a.b}} » : lecture d'une valeur ; plusieurs morceaux : texte assemblé
const chemin = (t) => { const p = t.trim().split('.'); return (s) => { let v = s; for (const k of p) { if (v === undefined || v === null) return undefined; v = v[k]; } return v; }; };
const trous = (t) => {
  const m = t.split(/\{\{([^}]*)\}\}/);
  if (m.length === 1) return t;
  if (m.length === 3 && !m[0] && !m[2]) return chemin(m[1]);
  const L = m.map((x, i) => (i % 2 ? chemin(x) : x));
  return (s) => L.map((x) => { if (typeof x === 'string') return x; const v = x(s); return v === undefined || v === null ? '' : v; }).join('');
};
export const compile = (html) => {
  const racine = { c: [] }, pile = [racine], re = /<(\/?)([a-zA-Z][\w-]*)((?:\s+[^\s=>/]+(?:="[^"]*")?)*)\s*(\/?)>|([^<]+)/g;
  let m;
  while ((m = re.exec(html))) {
    const haut = pile[pile.length - 1];
    if (m[5] !== undefined) { const t = clair(m[5]).replace(/\s+/g, ' '); if (t !== ' ' || !/\n/.test(m[5])) haut.c.push({ id: ++num, x: trous(t) }); continue; }
    if (m[1]) { if (haut.t === m[2]) pile.pop(); continue; }
    const n = { id: ++num, t: m[2], a: [], c: [] };
    for (const a of m[3].matchAll(/([^\s=]+)(?:="([^"]*)")?/g)) n.a.push([a[1], trous(clair(a[2] === undefined ? '' : a[2]))]);
    if (n.t === 'sc-if') n.si = n.a.find((a) => a[0] === 'value')[1];
    if (n.t === 'sc-for') { n.pour = n.a.find((a) => a[0] === 'list')[1]; n.nom = n.a.find((a) => a[0] === 'as')[1]; }
    haut.c.push(n);
    if (!m[4] && !VIDES.has(n.t)) pile.push(n);
  }
  if (pile.length !== 1) throw new Error('Écran mal fermé : ' + pile[pile.length - 1].t);
  return racine.c;
};
const rends = (L, s, suf, out) => {
  for (const n of L) {
    if (n.t === undefined) out.push({ k: n.id + suf, x: typeof n.x === 'function' ? String(n.x(s) ?? '') : n.x });
    else if (n.si) { if (n.si(s)) rends(n.c, s, suf, out); }
    else if (n.pour) (n.pour(s) || []).forEach((v, i) => { const q = Object.create(s); q[n.nom] = v; rends(n.c, q, suf + ':' + (v && v.id !== undefined ? v.id : i), out); });
    else { const p = {}; for (const [k, v] of n.a) p[k] = typeof v === 'function' ? v(s) : v; const c = []; rends(n.c, s, suf, c); out.push({ k: n.id + suf, t: n.t, p, c }); }
  }
  return out;
};
const EV = /^on[A-Z]/;
const pose = (el, k, v, neuf) => {
  if (EV.test(k)) {
    const e = k === 'onChange' ? 'input' : k.slice(2).toLowerCase();
    if (!el._e) el._e = {};
    if (!(k in el._e)) el.addEventListener(e, (x) => { const f = el._e[k]; if (f) f(x); });
    el._e[k] = v; return;
  }
  if (k === 'style') { el.style.cssText = v; return; }
  if (k === 'value') { v = v === undefined || v === null ? '' : String(v); if (el.value !== v) el.value = v; return; }
  if (k === 'ref') { if (neuf && v) v(el); return; }
  if (k === 'foc') { if (neuf) queueMicrotask(() => el.focus()); return; }
  if (k === 'disabled') { el.disabled = !!v; return; }
  if (v === undefined || v === null || (v === false && !k.startsWith('aria-'))) el.removeAttribute(k); else el.setAttribute(k, v);
};
const cree = (v, svg) => {
  if (v.t === undefined) { v.el = document.createTextNode(v.x); return v.el; }
  const ici = svg || v.t === 'svg', el = ici ? document.createElementNS(SVG, v.t) : document.createElement(v.t);
  v.el = el;
  // la valeur se pose après min, max et type
  for (const k in v.p) if (k !== 'value') pose(el, k, v.p[k], true);
  for (const c of v.c) el.appendChild(cree(c, ici));
  if ('value' in v.p) pose(el, 'value', v.p.value, true);
  return el;
};
const suit = (pere, av, ap, svg) => {
  const vieux = new Map(av.map((v) => [v.k, v]));
  for (const v of ap) {
    const o = vieux.get(v.k);
    if (!o) { cree(v, svg); continue; }
    vieux.delete(v.k); v.el = o.el;
    if (v.t === undefined) { if (v.x !== o.x) v.el.data = v.x; continue; }
    for (const k in v.p) if (k === 'value' || (v.p[k] !== o.p[k] && k !== 'ref')) pose(v.el, k, v.p[k], false);
    suit(v.el, o.c, v.c, svg || v.t === 'svg');
  }
  for (const o of vieux.values()) o.el.remove();
  let place = pere.firstChild;
  for (const v of ap) { if (v.el === place) place = place.nextSibling; else pere.insertBefore(v.el, place); }
};
export const afficheur = (racine) => {
  let avant = [], ecran = null;
  return (arbre, valeurs) => {
    const ap = rends(arbre, valeurs, '', []);
    if (arbre !== ecran) { racine.replaceChildren(); avant = []; ecran = arbre; }
    suit(racine, avant, ap, false); avant = ap;
  };
};
