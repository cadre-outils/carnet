// Calculs du cycle : estimations seulement.
import { temps, cle, plus, ecart, jourMois } from './dates.js';
const DAY = 864e5;
export const DOUL = ['Aucune', 'Légères', 'Moyennes', 'Fortes'], SIGNES = ['Glaires transparentes', "Douleur d'un côté", 'Seins sensibles', 'Libido plus forte', 'Rien de particulier'];
export const symptome = (z) => !!z && ((!!z.doul && z.doul !== DOUL[0]) || (z.sg || []).some((x) => x !== SIGNES[4]));
// durées habituelles : 6 et 28 jours au départ, puis la moyenne des 3 derniers cycles
const moy3 = (a, defaut) => (a.length < 3 ? defaut : Math.round(a.slice(-3).reduce((x, y) => x + y, 0) / 3));
const COUL = { regles: '#8A1B50', apres: '#F0CBDA', fertile: '#BCCBF0', ovu: '#3E5DB0', lut: '#D9D0EC', avant: '#E3B3CB' }, POINT = { regles: '#8A1B50', apres: '#C77A9E', fertile: '#7F97D6', ovu: '#3E5DB0', lut: '#8E6FA8', avant: '#8E6FA8' };

export const calcule = (R, O, auj) => {
  const regles = new Set(R), notees = new Set(O), tri = [...R].sort(), debuts = [];
  tri.forEach((k) => { if (!debuts.length || ecart(debuts[debuts.length - 1], k) > 14) debuts.push(k); });
  const ecarts = debuts.slice(1).map((x, i) => ecart(debuts[i], x)).filter((g) => g < 46);
  const durees = debuts.map((x) => tri.filter((k) => k >= x && ecart(x, k) < 14)).filter((L) => L[L.length - 1] < auj).map((L) => L.length);
  const duree = moy3(durees, 6), long = moy3(ecarts, 28), a = debuts.length > 0, dernier = a ? debuts[debuts.length - 1] : '';
  const prevue = a ? plus(dernier, long) : '', retard = a && prevue < auj, depart = retard ? auj : prevue;
  const tous = a ? [...debuts, depart, plus(depart, long), plus(depart, 2 * long), plus(depart, 3 * long)] : [];
  const aVenir = new Set(), fertile = new Set(), ovu = new Set();
  tous.forEach((x, i) => {
    if (i >= debuts.length) for (let j = 0; j < duree; j++) aVenir.add(plus(x, j));
    if (!i) return;
    const n = O.filter((o) => o > tous[i - 1] && o < x).sort(), o = n.length ? n[n.length - 1] : plus(x, -14);
    for (let j = 0; j <= 5; j++) fertile.add(plus(o, -j)); ovu.add(o);
  });
  const phase = (k) => {
    const deb = debuts.filter((q) => q <= k).pop(), j = deb ? ecart(deb, k) + 1 : 0, suiv = tous.find((q) => q > k), ov = [...ovu].filter((o) => o >= (deb || '') && (!suiv || o < suiv)).sort().pop();
    const [c, nom] = regles.has(k) ? ['regles', 'Jour ' + j + ' des règles'] : notees.has(k) ? ['ovu', 'Ovulation notée'] : ovu.has(k) ? ['ovu', 'Ovulation estimée'] : fertile.has(k) ? ['fertile', 'Période fertile estimée'] : !j ? ['rien', 'Avant mes premières notes'] : k >= prevue && deb === dernier ? ['avant', 'Règles attendues'] : suiv && ecart(k, suiv) <= 3 ? ['avant', 'Avant les règles'] : ov && k > ov ? ['lut', "Après l'ovulation"] : ['apres', 'Après les règles'];
    return { c, nom, j };
  };
  const r = a ? ecart(auj, prevue) : 0, ici = a ? phase(auj) : { c: 'rien', j: 0 };
  const attendues = () => 'Règles attendues depuis ' + -r + (r < -1 ? ' jours' : ' jour');
  const COURT = { regles: 'Règles', apres: 'Après les règles', fertile: 'Période fertile', lut: "Après l'ovulation", avant: "Après l'ovulation" };
  const resume = !a ? 'Noter mes dernières règles' : ici.c === 'regles' ? 'Règles, jour ' + ici.j : r < 0 ? attendues() : r === 0 ? "Règles prévues aujourd'hui" : r < 5 ? 'Règles dans ' + r + (r > 1 ? ' jours' : ' jour') : (ici.c === 'ovu' ? ici.nom : COURT[ici.c]) + ', jour ' + ici.j;
  const texte = !a ? 'Note un premier jour pour commencer.' : regles.has(auj) ? 'Jour ' + ici.j + ' des règles' : r > 0 ? 'Prochaines règles dans ' + r + (r > 1 ? ' jours' : ' jour') + ', vers le ' + jourMois(prevue) : r === 0 ? "Règles prévues aujourd'hui" : attendues();
  // anneau : une part par phase
  const ovJ = (() => { if (!a) return long - 13; const o = O.filter((x) => x > dernier).sort().pop(); return o ? Math.min(long - 1, ecart(dernier, o) + 1) : long - 13; })(), dR = a ? Math.max(1, tri.filter((k) => k >= dernier).length) : 6;
  const parts = [['regles', 0, dR], ['apres', dR, ovJ - 6], ['fertile', Math.max(dR, ovJ - 6), ovJ - 1], ['ovu', ovJ - 1, ovJ], ['lut', ovJ, long - 3], ['avant', Math.max(ovJ, long - 3), long]].filter(([, x, y]) => y > x);
  const pt = (d) => { const an = d / long * Math.PI * 2; return (39 * Math.sin(an)).toFixed(2) + ' ' + (-39 * Math.cos(an)).toFixed(2); };
  const arcs = parts.map(([c, x, y]) => ({ c: COUL[c], d: 'M' + pt(x + 0.12) + 'A39 39 0 ' + ((y - x - 0.24) / long > 0.5 ? 1 : 0) + ' 1 ' + pt(y - 0.12) }));
  const jx = Math.min(long, Math.max(1, ici.j)), an = (jx - 0.5) / long * Math.PI * 2;
  const anneau = { arcs, grand: a ? 'J' + ici.j : '', sur: long, px: (39 * Math.sin(an)).toFixed(1), py: (-39 * Math.cos(an)).toFixed(1), pc: a ? POINT[ici.c] || POINT.lut : '#C9A9B8' };
  return { a, regles, notees, debuts, duree, long, dernier, prevue, retard, aVenir, fertile, ovu, phase, ici, r, resume, texte, anneau };
};
// une seule question au bon moment ; sinon une seule ligne
export const question = (K, auj, jourNote, signesDuCycle) => {
  if (!K.a) return 'rien';
  if (jourNote.debute) return 'debut';
  if (K.regles.has(auj) || jourNote.fini) return 'pendant';
  if (K.r <= 0) return 'debut';
  if (K.r <= 2) return 'avant';
  const o = [...K.ovu].find((x) => Math.abs(ecart(x, auj)) <= 1);
  if (o && !signesDuCycle) return 'ovu';
  return 'rien';
};
