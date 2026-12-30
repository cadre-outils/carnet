// Morceaux partagés par plusieurs écrans : jauges, appui long, durées et types, gratitudes et réussites.
import { COL, COCHE, detail, contenu, aDate, faite, prevue } from './habitudes.js';
import { plus } from './dates.js';
const ETATS = { D: 'dynamique', S: 'sereine', T: 'tendue', F: 'fatiguée' }, FORCE = ['', 'Un peu', 'Assez', 'Très'];
const borne = (v, a, b) => Math.max(a, Math.min(b, v));
// une même forme partout : pointes = tendue, pétales = dynamique, aplatie = fatiguée, ronde = sereine
const forme = (t, d, f, R) => 'M' + Array.from({ length: 168 }, (_, i) => { const a = (i / 168) * Math.PI * 2, r = R * (1 + t * 0.38 * Math.abs(((i / 12) % 1) * 2 - 1) + d * 0.38 * Math.abs(Math.cos(a * 4))); return (r * Math.cos(a) * (1 + f * 0.25)).toFixed(1) + ' ' + (r * Math.sin(a) * (1 - f * 0.4)).toFixed(1); }).join('L') + 'Z';
// « très » seulement quand ressenti et énergie sont tous les deux loin du milieu
const intensite = (r, e) => { const a = Math.abs(r - 0.5) * 2, b = Math.abs(e - 0.5) * 2, moy = (a + b) / 2; return Math.min(a, b) >= 0.55 && moy >= 0.72 ? 3 : moy >= 0.4 ? 2 : 1; };
export const etatDit = (res, ene) => { if (!res || !ene) return ''; const x = (res - 1) / 9, y = 1 - (ene - 1) / 9; return FORCE[intensite(x, y)] + ' ' + ETATS[y < 0.5 ? (x < 0.5 ? 'T' : 'D') : x < 0.5 ? 'F' : 'S']; };
const SOMBRE = ['#5C2440', '#84305A', '#A8376B', '#C2306F', '#D42A78'];
export const pad = (res, ene, note) => {
  const ex = res ? (res - 1) / 9 : null, ey = ene ? 1 - (ene - 1) / 9 : null, x = ex ?? 0.5, y = ey ?? 0.5, f = (v) => borne((v - 0.42) / 0.5, 0, 1), vu = ex !== null && ey !== null;
  const jauge = (n, mots, vide, champ) => {
    const v = n ? n - 1 : -1, k = Math.max(0, Math.floor(v / 2)), non = v < 0;
    return { v: non ? 4 : v, mot: non ? vide : mots[k], k: non ? '#A81C62' : SOMBRE[k], kb: non ? '#A81C62' : SOMBRE[k], dit: non ? 'À noter' : mots[k] + ', ' + n * 10 + ' %', pc: (non ? 5 : n) * 10 + ' %', ex: 122, ex9: 113, op: 1,
      c1: non ? '#8A1B50' : ['#3F1A2E', '#5C2440', '#7A1846', '#8A1B50', '#8A1B50'][k], c2: non ? '#B3256A' : SOMBRE[k], w: (28.2 * (non ? 5 : n)).toFixed(1), p: non ? 177 : (40 + v * 274 / 9).toFixed(1), g: ((non ? 4.5 : v) * 274 / 9).toFixed(1), o: v < 2 ? 0 : 1, fin: v > 7 ? 0 : 1, appel: non ? 'souffle 1.6s ease-in-out infinite' : 'none', t: non ? 0 : ((v - 4.5) * 2.4).toFixed(1), points: [1, 2, 3, 4, 5, 6, 7, 8].map((i) => (20 + i * 274 / 9).toFixed(1)),
      yeux: v > 7 ? 'M-13 -5Q-9 -10 -5 -5M5 -5Q9 -10 13 -5' : v > -1 && v < 2 ? 'M-12 -4.5L-6 -7M12 -4.5L6 -7' : 'M-9 -7v3M9 -7v3', bouche: v > 7 ? 'M-10 4Q0 7 10 4Q8 15 0 15Q-8 15 -10 4Z' : ((c) => 'M-9 ' + (8 - c * 0.35).toFixed(1) + 'Q0 ' + (8 + c).toFixed(1) + ' 9 ' + (8 - c * 0.35).toFixed(1))(non ? 5 : (v - 4.5) * 2.4), dedans: v > 7 ? '#D42A78' : 'none',
      set: (e) => note({ [champ]: +e.target.value + 1 }) };
  };
  return { d: forme(f(1 - x) * f(1 - y), f(x) * f(1 - y), f(1 - x) * f(y), 58), oR: vu ? 1 : 0, wR: vu ? 26 : 0, etat: etatDit(res, ene), invite: vu ? '' : ex === null && ey === null ? 'Glisse pour noter ton état' : ex === null ? 'Et ton ressenti ?' : 'Et ton énergie ?',
    E: jauge(ene, ['Très basse', 'Basse', 'Moyenne', 'Haute', 'Très haute'], 'À plat ou à fond ?', 'ene'), R: jauge(res, ['Très difficile', 'Plutôt difficile', 'Mitigé', 'Plutôt agréable', 'Très agréable'], 'Difficile ou agréable ?', 'res') };
};
// appui long : lance l'action, et le relâchement ne compte pas comme un toucher
export const tenir = (A, id, act) => {
  const fin = () => { clearTimeout(A.tT); if (A.u.appui) A.maj({ appui: '' }); }, z = A.u.appui === id;
  return { z: z ? 0.95 : 1, dt: z ? '0.5s' : '0.15s', menu: (e) => e.preventDefault(), up: fin,
    down: (e) => {
      A.tenu = false; if (e.button || !act) return; if (e.target.closest && e.target.closest('button') && e.target.closest('button') !== e.currentTarget) return;
      A.pT = [e.clientX, e.clientY]; clearTimeout(A.tT); A.maj({ appui: id });
      A.tT = setTimeout(() => { A.tenu = true; const libre = () => { setTimeout(() => { A.tenu = false; }, 80); removeEventListener('pointerup', libre); removeEventListener('pointercancel', libre); }; addEventListener('pointerup', libre); addEventListener('pointercancel', libre); if (navigator.vibrate && navigator.userActivation?.hasBeenActive) navigator.vibrate(12); A.maj({ appui: '' }); act(); }, 550);
    },
    move: (e) => { if (A.pT && Math.hypot(e.clientX - A.pT[0], e.clientY - A.pT[1]) > 10) fin(); } };
};
// curseur de durée, avec autant de crans que de durées
export const curseur = (A, h, j) => {
  const L = h.durees || [], n = L.length, d = detail(A.D, h, j), f = (i) => (n > 1 ? i / (n - 1) : 0);
  const noms = L.map((x, i) => ({ n: i === 0 ? 'Courte' : i === n - 1 ? x : x.replace(/\s*min$/, ''), s: 'position: absolute; ' + (i === 0 ? 'left: 0' : i === n - 1 ? 'right: 0' : 'left: calc(20px + (100% - 40px) * ' + f(i).toFixed(4) + '); transform: translateX(-50%)') })).filter((_, i) => n < 6 || i === 0 || i === n - 1);
  return { i: d.i, max: Math.max(1, n - 1), f: f(d.i).toFixed(4), dit: d.i === 0 && n > 1 ? 'Courte, ' + d.duree : d.duree, noms, set: (e) => A.note(j, { ['d:' + h.id]: L[+e.target.value] }) };
};
export const puces = (A, h, j) => (h.types || []).map(({ n }) => { const on = detail(A.D, h, j).t === n; return { name: n, on, bg: on ? '#8A1B50' : '#FFFFFF', fg: on ? '#FFFFFF' : '#7A2E52', pick: () => A.ecrit({ ['j/' + j + '/y:' + h.id]: n, ['h/' + h.id + '/dernier']: n }) }; });
export const aDetails = (h) => (h.durees || []).length > 0 || (h.types || []).length > 0;
export const seance = (h) => (h.durees || []).length > 0 || (h.types || []).some((t) => t.c.length > 0);
// cocher garde aussi la durée et le type de ce jour-là
export const coche = (A, h, j) => { const on = faite(A.D, h.id, j), d = detail(A.D, h, j); return A.note(j, on ? { ['f:' + h.id]: null } : { ['f:' + h.id]: true, ['d:' + h.id]: d.duree || null, ['y:' + h.id]: d.t || null }); };
export const panneau = (A, h, j, ouvert, plier) => { const d = detail(A.D, h, j); return { id: h.id, name: h.nom || 'Sans nom', temps: (h.durees || []).length > 1, types: (h.types || []).length > 0, ouvert, bouton: ouvert ? 'Fermer' : 'Modifier', plier, dit: [d.duree && d.i === 0 && (h.durees || []).length > 1 ? 'courte' : d.duree, d.t.toLowerCase()].filter(Boolean).join(', '), o: puces(A, h, j), tps: curseur(A, h, j) }; };
export const carte = (A, h, j) => { const d = detail(A.D, h, j), c = contenu(h, d); return { ...panneau(A, h, j), exos: c.L.map((name, i) => ({ name, n: i + 1 })), min: c.min, tours: c.tours }; };
export { COL, COCHE, aDate, faite, prevue, plus };

// gratitudes et réussites d'un jour
export const journal = (A, j) => {
  const F = A.D.fiche('j', j), u = A.u, plusDe = (k) => u.plus[j + k] || 0;
  const lignes = (k) => { let n = 1; for (const c in F) { const m = c.match(/^([a-z]+)(\d+)(d?)$/); if (m && m[1] === k) n = Math.max(n, +m[2] + 1); } return Array.from({ length: Math.max(n, plusDe(k)) }, (_, i) => i); };
  const ajoute = (k) => () => A.maj({ plus: { ...u.plus, [j + k]: lignes(k).length + 1 }, foc: k });
  const G = lignes('g'), nG = G.filter((i) => (F['g' + i] || '').trim()).length, P = ['rp', 'rr'], nR = P.reduce((n, k) => n + lignes(k).filter((i) => (F[k + i] || '').trim()).length, 0);
  const pli = (k, dit) => ({ ouvert: !!u[k], tour: u[k] ? 180 : 0, dit, plier: () => A.maj({ [k]: !u[k] }) });
  return { cG: pli('ouvG', nG ? nG + (nG > 1 ? ' gratitudes' : ' gratitude') : "Ce qui m'a fait du bien"), cR: pli('ouvR', nR ? nR + (nR > 1 ? ' réussites' : ' réussite') : 'Perso et pro'), coeur: nG ? '#FFFFFF' : 'transparent', coeurAnim: nG ? 'pop 0.45s ease-out' : 'none', etoile: nR ? '#8A1B50' : 'transparent', starFill: nR ? '#8A1B50' : 'transparent', starAnim: nR ? 'pop 0.45s ease-out' : 'none',
    grat: G.map((i) => ({ v: F['g' + i] || '', label: 'Gratitude ' + (i + 1), set: (e) => A.note(j, { ['g' + i]: e.target.value }) })), plusG: ajoute('g'),
    blocs: [['Perso', 'rp', 'Ce dont je suis fière'], ['Pro', 'rr', "Ce que j'ai fait avancer"]].map(([name, k, hint], q) => ({ name, hint, trait: q ? '#E3C3D1' : 'transparent', haut: q ? 14 : 0, plus: 'Une autre réussite ' + name.toLowerCase(), add: ajoute(k), items: lignes(k).map((i) => { const o = !!F[k + i + 'd'] || !!u.dets[j + k + i]; return { t: F[k + i] || '', d: F[k + i + 'd'] || '', o, ferme: !o, label: 'Réussite ' + name.toLowerCase() + ' ' + (i + 1), setT: (e) => A.note(j, { [k + i]: e.target.value }), setD: (e) => A.note(j, { [k + i + 'd']: e.target.value }), tog: () => A.maj({ dets: { ...u.dets, [j + k + i]: true } }) }; }) })) };
};
export const aujNote = (D, j) => { const F = D.fiche('j', j); return Object.keys(F).some((k) => ['res', 'ene', 'clos', 'poids', 'cdeb', 'cpas', 'cfin', 'cenc'].includes(k) || /^(g|rp|rr)\d+d?$/.test(k)) || Object.keys(D.fiche('c', j)).some((k) => k !== 'R'); };
