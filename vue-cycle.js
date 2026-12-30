// Mon cycle : calendrier, bulle des symptômes et encadré pour corriger un jour.
import { cle, temps, plus, ecart, MOIS, maj, jourMois, J_LONG, rang, nJour } from './dates.js';
import { DOUL, SIGNES, symptome } from './cycle.js';
const TONS = { regles: ['#F5C6D8', '#701541', '#8A1B50'], apres: ['#FBE9F0', '#86365E', '#A8557F'], fertile: ['#E4EBFB', '#2F4A94', '#4A66B5'], ovu: ['#B4C5F0', '#1F3473', '#3E5DB0'], lut: ['#EBE5F6', '#5A3F7A', '#7A5C98'], avant: ['#F0DAE5', '#73385A', '#945873'], rien: ['#F3ECEF', '#4E3A46', '#7A2E52'] };
const rien = () => {};
export const vueCycle = (A) => {
  const { D, u, auj } = A, K = A.K(auj), C = (k) => D.fiche('c', k), s = u.cy, set = (o) => A.maj({ cy: { ...A.u.cy, ...o } });
  const lot = (k) => Array.from({ length: K.duree }, (_, i) => plus(k, i)), pres = (k) => [...K.regles].some((x) => Math.abs(ecart(x, k)) <= 2), R = (L, v) => Object.fromEntries(L.map((k) => ['c/' + k + '/R', v]));
  const b = new Date(Date.UTC(+auj.slice(0, 4), +auj.slice(5, 7) - 1 + s.m, 1)), y = b.getUTCFullYear(), mo = b.getUTCMonth(), vide = (b.getUTCDay() + 6) % 7, len = new Date(Date.UTC(y, mo + 1, 0)).getUTCDate(), days = [];
  for (let i = 0; i < vide; i++) days.push({ id: 'v' + i, n: '', tag: '', off: true, round: '0', band: 'transparent', dash: 'solid', line: 'transparent', ring: 'transparent', bg: 'transparent', fg: 'transparent', w: 400, pain: 0, plus: 0, zoom: 1, rs: 'dotted', label: 'Vide' });
  let last = len; if (!s.m) { const need = nJour(auj) + 15; if (need > len) last = need + (7 - (vide + need) % 7) % 7; }
  const annule = () => { clearTimeout(A.tC); if (A.u.cy.presse) set({ presse: '' }); };
  const montre = () => setTimeout(() => { const d = document.querySelector('[data-detail]'); if (!d) return; const a = d.getBoundingClientRect(), q = Math.min(a.bottom - innerHeight + 90, a.top - 120); if (q > 0) scrollBy({ top: q, behavior: 'smooth' }); }, 80);
  for (let i = 1; i <= last; i++) {
    const k = cle(Date.UTC(y, mo, i)), q = K.regles.has(k), z = C(k), p = symptome(z), fut = k > auj, eR = !q && k >= auj && K.aVenir.has(k), eF = !q && !eR && K.fertile.has(k), oE = eF && K.ovu.has(k), oN = K.notees.has(k), jn = nJour(k), g = K.regles.has(plus(k, -1)) === q ? '0' : '22px', d = K.regles.has(plus(k, 1)) === q ? '0' : '22px', sel = k === s.sel;
    days.push({ id: k, n: String(jn), tag: i > len && jn === 1 ? MOIS[+k.slice(5, 7) - 1].slice(0, 4) + '.' : '', off: fut && !(s.edit && s.tool === 'R'), round: g + ' ' + d + ' ' + d + ' ' + g, band: q ? '#F7E4EC' : 'transparent', bg: q ? '#8A1B50' : oN ? '#3E5DB0' : eR ? '#FADCE7' : oE ? '#B4C5F0' : eF ? '#EDF1FB' : 'transparent', fg: q || oN ? '#FFFFFF' : '#2B1622', w: k === auj ? 800 : 600, rs: sel ? 'solid' : 'dotted',
      dash: eR || (eF && !oN) ? 'dotted' : 'solid', line: eR ? '#9B1F5E' : oE ? '#3E5DB0' : eF ? '#7F97D6' : k === auj ? '#2B1622' : 'transparent', ring: sel || (k === auj && (eR || q)) ? '#2B1622' : 'transparent', pain: p && !(sel && s.ecrit) ? 1 : 0, plus: sel && s.ecrit ? 1 : 0, zoom: k === s.presse ? 1.25 : 1,
      label: jourMois(k) + (q ? ', règles notées' : '') + (oN ? ', ovulation notée' : oE ? ', ovulation estimée' : '') + (eR ? ', règles estimées' : '') + (eF && !oE ? ', période fertile estimée' : '') + (p ? ', symptômes notés' : ''),
      appui: (e) => { if (s.edit || fut) return; A.pC = [e.clientX, e.clientY]; clearTimeout(A.tC); set({ presse: k }); A.tC = setTimeout(() => { A.long = Date.now(); set({ sel: k, ecrit: true, presse: '', lot: null }); montre(); }, 450); },
      tap: () => {
        if (Date.now() - (A.glisseC || 0) < 400) return; if (A.long) { const l = A.long; A.long = 0; if (Date.now() - l < 3000) return; }
        if (!s.edit) { set({ sel: p && !(sel && !s.ecrit) ? k : '', ecrit: false }); return; }
        if (s.tool === 'O') A.ecrit({ ['c/' + k + '/O']: oN ? null : true }); else if (q) A.ecrit(R([k], null)); else A.ecrit(R(pres(k) ? [k] : lot(k), true));
      } });
  }
  const N = maj(MOIS[mo]) + ' ' + y, k = s.sel, z = k ? C(k) : {}, ph = k ? K.phase(k) : null, ton = ph && TONS[ph.c];
  const bulle = () => {
    const i = k && !s.ecrit && symptome(z) ? days.findIndex((d) => d.id === k) : -1; if (i < 0) return { on: false };
    const c = i % 7, x = c * 46 + 23, bas = (Math.ceil(days.length / 7) - Math.floor(i / 7)) * 52 - 8, lignes = [...(z.doul && z.doul !== DOUL[0] ? ['Douleurs ' + z.doul.toLowerCase()] : []), ...(z.sg || []).filter((q) => q !== SIGNES[4])];
    return { on: true, lignes, x, f: bas - 1, b: bas + 6, l: c < 4 ? Math.max(0, x - 26) + 'px' : 'auto', r: c < 4 ? 'auto' : Math.max(0, 322 - x - 26) + 'px', fond: ton[1], aria: jourMois(k) + ', ' + ph.nom + ' : ' + lignes.join(', ') + '. Modifier', modif: () => { set({ ecrit: true }); montre(); } };
  };
  const detail = () => {
    if (!k || !s.ecrit) return { on: false };
    const eR = K.regles.has(k), sg = z.sg || [], puce = (name, on, pick) => ({ name, on, pick, bg: on ? ton[2] : '#FFFFFF', fg: on ? '#FFFFFF' : ton[1] });
    const regle = () => { if (eR) { A.ecrit(R(s.lot && s.lot[0] === k ? s.lot : [k], null)); set({ lot: null }); } else { const L = pres(k) ? [k] : lot(k); A.ecrit(R(L, true)); set({ lot: L }); } };
    const ferme = () => set({ sel: '', ecrit: false, lot: null });
    return { on: true, titre: maj(J_LONG[rang(k)]) + ' ' + jourMois(k), phase: ph.nom + (ph.j && !eR ? ', J' + ph.j : ''), fond: ton[0], encre: ton[1], acc: ton[2], bouton: 'Terminé', bascule: () => (symptome(C(k)) ? set({ ecrit: false, lot: null }) : ferme()), ferme,
      q: [{ t: 'Règles', o: [puce(eR || pres(k) ? 'Règles ce jour-là' : 'Elles ont commencé ce jour-là', eR, regle)] }, { t: 'Douleurs', o: DOUL.map((n) => puce(n, z.doul === n, () => A.ecrit({ ['c/' + k + '/doul']: z.doul === n ? null : n }))) }, ...(eR && !sg.length ? [] : [{ t: "Signes d'ovulation", o: SIGNES.map((n, i) => puce(n, sg.includes(n), () => { const L = sg.includes(n) ? sg.filter((q) => q !== n) : i === 4 ? [n] : [...sg.filter((q) => q !== SIGNES[4]), n]; A.ecrit({ ['c/' + k + '/sg']: L.length ? L : null }); })) }])] };
  };
  const go = (d) => set({ sel: '', ecrit: false, m: Math.max(-14, Math.min(3, s.m + d)) });
  return { pBg: '#FAF5F6', an: K.anneau, cycleTexte: K.texte, duree: K.duree, peutDebuter: !K.regles.has(auj), debutees: K.regles.has(auj) && K.ici.j === 1, debute: () => A.ecrit({ ...R(lot(auj), true), ['j/' + auj + '/cdeb']: true, ['j/' + auj + '/cpas']: null }), annule: () => A.ecrit({ ...R([...K.regles].filter((x) => x >= auj), null), ['j/' + auj + '/cdeb']: null }),
    month: last > len ? N + ' et début ' + MOIS[(mo + 1) % 12] : N, days, prev: () => go(-1), next: () => go(1), edit: s.edit, toggleEdit: () => set({ edit: !s.edit, sel: '', ecrit: false }), editLabel: s.edit ? 'Terminé' : 'Corriger mes règles ou mon ovulation', tools: [['R', 'Règles', '#A81C62'], ['O', 'Ovulation', '#3E5DB0']].map(([t, name, c]) => ({ name, on: s.tool === t, bg: s.tool === t ? c : 'transparent', fg: s.tool === t ? '#FFFFFF' : '#2B1622', line: c, pick: () => set({ tool: t }) })),
    bul: bulle(), det: detail(), lache: annule, bouge: (e) => { if (A.pC && Math.hypot(e.clientX - A.pC[0], e.clientY - A.pC[1]) > 10) annule(); }, menu: (e) => e.preventDefault(), down: (e) => { A.xC = e.clientX; }, release: (e) => { const dx = e.clientX - (A.xC ?? e.clientX); A.xC = null; if (Math.abs(dx) > 40) { A.glisseC = Date.now(); go(dx < 0 ? 1 : -1); } } };
};
