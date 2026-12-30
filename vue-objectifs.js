// Objectifs, version courte, et la fiche d'une habitude : la même pour toutes.
import { plus, lundi, J_LONG, jourMois } from './dates.js';
import { actives, cible, nouvelle, aDate, COL, LOGOS } from './habitudes.js';
import { OBJECTIFS } from './exemples.js';
const s = (n, un, pl) => (n ? n + (n > 1 ? pl : un) : '');
const resume = (h) => [s((h.durees || []).length, ' durée', ' durées'), s((h.types || []).length, ' type', ' types'), h.rap ? 'rappel ' + (h.heure || '10:00') : ''].filter(Boolean).join(', ') || 'Ajouter des détails';
// un changement compte dès lundi ; une habitude née cette semaine change tout de suite
const change = (A, h, n) => { const l = lundi(A.auj), neuve = (h.debut || '') >= l; return A.ecrit({ ['h/' + h.id + '/but']: nouvelle(h.but, neuve ? l : plus(l, 7), n) }); };
const prochaine = (A, h) => cible(h, plus(lundi(A.auj), 7));
export const creerHabitude = (A, nom, coul) => { const id = crypto.randomUUID().slice(0, 12), k = 'h/' + id + '/', l = lundi(A.auj); A.ecrit({ [k + 'nom']: nom, [k + 'coul']: coul, [k + 'ico']: LOGOS[coul === 'B' ? 8 : 13][1], [k + 'but']: [[l, coul === 'B' ? 0 : 1]], [k + 'debut']: l, [k + 'ordre']: 1 + Math.max(0, ...A.D.toutes('h').map((h) => h.ordre || 0)) }); return id; };
export const vueObjectifs = (A) => {
  const { D, u, auj } = A, H = actives(D, auj);
  return { pBg: '#FAF5F6', groupes: Object.keys(OBJECTIFS).map((k) => { const v = u.neuves[k] || '', c = COL[k][0], bonus = k === 'B', ajoute = () => { if (!v.trim()) return; const id = creerHabitude(A, v.trim(), k); A.maj({ neuves: {}, ty: -1 }); A.va('habitude/' + id); };
    return { id: k, c, fixe: bonus, cible: !bonus, trait: bonus ? '0' : '1.5px dashed #D9C3CE', nom: bonus ? OBJECTIFS.B : D.fiche('o', k).nom ?? '', setNom: (e) => A.ecrit({ ['o/' + k + '/nom']: e.target.value }), neuve: v, setNeuve: (e) => A.maj({ neuves: { ...u.neuves, [k]: e.target.value } }), touche: (e) => { if (e.key === 'Enter') ajoute(); }, ajoute, place: bonus ? 'Ajouter un bonus' : 'Ajouter une habitude',
      habs: H.filter((h) => h.coul === k).map((h) => { const n = prochaine(A, h); return { id: h.id, h: '#habitude/' + h.id, name: h.nom || 'Sans nom', ico: h.ico, resume: resume(h), n, moins: () => { if (n > 1) change(A, h, n - 1); }, plus: () => { if (n < 7) change(A, h, n + 1); }, oM: n > 1 ? 1 : 0.35, oP: n < 7 ? 1 : 0.35 }; }) }; }) };
};
export const vueHabitude = (A, id) => {
  const { D, u, auj } = A, h = { ...D.fiche('h', id), id }; if (!h.coul) return null;
  const [c, soft] = COL[h.coul], maj = (o) => A.ecrit(Object.fromEntries(Object.entries(o).map(([k, v]) => ['h/' + id + '/' + k, v]))), jours = aDate(h.jours, auj, []), durees = h.durees || [], types = h.types || [], T = types[u.ty], n = prochaine(A, h), ici = cible(h, lundi(auj)), sw = (on) => ({ bg: on ? c : soft, fg: on ? '#FFFFFF' : '#2B1622' });
  const corps = (f) => maj({ types: types.map((y, i) => (i === u.ty ? { ...y, c: f(y.c) } : y)) }), ajout = (k, fait) => { const ok = () => { const v = (A.u[k] || '').trim(); if (v) { fait(v); A.maj({ [k]: '' }); } }; return { v: u[k] || '', set: (e) => A.maj({ [k]: e.target.value }), ok, touche: (e) => { if (e.key === 'Enter') ok(); } }; };
  const sort = () => { A.maj({ ty: -1, nDu: '', nTy: '' }); A.retour('objectifs'); };
  return { pBg: '#FAF5F6', ton: c, soft, goal: h.coul === 'B' ? OBJECTIFS.B : D.fiche('o', h.coul).nom || OBJECTIFS[h.coul], fi: {
    titre: (h.nom || '').trim() || 'Nouvelle habitude', nom: h.nom || '', setNom: (e) => maj({ nom: e.target.value }), cible: h.coul !== 'B', n, moins: () => { if (n > 1) change(A, h, n - 1); }, plus: () => { if (n < 7) change(A, h, n + 1); }, des: n !== ici ? 'Dès le ' + jourMois(plus(lundi(auj), 7)) + '. Cette semaine reste à ' + ici + '.' : '',
    logos: LOGOS.map(([nom, d]) => ({ nom, d, on: h.ico === d, ...sw(h.ico === d), tap: () => maj({ ico: d }) })), jours: J_LONG.map((nom, i) => { const on = jours.includes(i); return { nom, l: 'LMMJVSD'[i], on, ...sw(on), tap: () => maj({ jours: nouvelle(h.jours, auj, on ? jours.filter((x) => x !== i) : [...jours, i].sort()) }) }; }), quand: h.quand || '', setQuand: (e) => maj({ quand: e.target.value }), rap: !!h.rap, rappel: () => maj({ rap: h.rap ? null : true }), rBg: h.rap ? c : '#8C6F7E', rX: h.rap ? 26 : 4, heure: h.heure || '10:00', setHeure: (e) => { if (e.target.value) maj({ heure: e.target.value }); },
    duOn: durees.length > 0, durees: durees.map((nom, i) => ({ nom, retire: () => A.fait(nom + ' : enlevé', maj({ durees: durees.filter((_, j) => j !== i) })) })), du: ajout('nDu', (v) => { const w = /^\d+$/.test(v) ? v + ' min' : v; if (!durees.includes(w)) maj({ durees: [...durees, w] }); }),
    tyOn: types.length > 0, types: types.map((y, i) => { const on = i === u.ty; return { nom: y.n, on, bg: on ? c : '#FFFFFF', fg: on ? '#FFFFFF' : c, tap: () => A.maj({ ty: on ? -1 : i }) }; }), ty: ajout('nTy', (v) => { if (types.some((t) => t.n === v)) return; maj({ types: [...types, { n: v, c: [] }] }); A.maj({ ty: types.length }); }),
    coOn: !!T, coNom: T ? T.n : '', lignes: T ? T.c.map((v, i) => ({ v, dit: 'Ligne ' + (i + 1), set: (e) => corps((L) => L.map((y, j) => (j === i ? e.target.value : y))), retire: () => A.fait('Ligne enlevée', corps((L) => L.filter((_, j) => j !== i))) })) : [], ligne: () => corps((L) => [...L, '']), typeMoins: () => { const a = maj({ types: types.filter((_, i) => i !== u.ty) }); A.maj({ ty: -1 }); A.fait(T.n + ' : enlevé', a); },
    cap: h.cap || '', setCap: (e) => maj({ cap: e.target.value.replace(/\D/g, '').slice(0, 2) }), ferme: sort, arrete: () => { const a = maj({ fin: auj }); sort(); A.fait((h.nom || 'Habitude') + ' : arrêtée', a); } } };
};
