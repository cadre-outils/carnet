// Suivi, version courte : la semaine en liste, et « Corriger un jour ».
import { plus, lundi, semaine, deA, maj, jourNom, jourLong, decalages, dureeNuit, enHeures } from './dates.js';
import { actives, faite, COL, COCHE } from './habitudes.js';
import { pad, panneau, aDetails, coche, journal, etatDit } from './communs.js';
export const vueSuivi = (A) => {
  const { D, u, auj } = A, lun = plus(lundi(auj), 7 * u.sem);
  return { pBg: '#FAF5F6', titre: deA(lun, plus(lun, 6)), faux: false, un: 1, dernier: u.sem >= 0, oB: u.sem >= 0 ? 0.3 : 1, avant: () => A.maj({ sem: u.sem - 1 }), apres: () => A.maj({ sem: Math.min(0, u.sem + 1) }),
    jours: semaine(lun).filter((j) => j <= auj).map((j) => { const F = D.fiche('j', j), n = actives(D, j).filter((h) => faite(D, h.id, j)).length, L = [etatDit(F.res, F.ene), F.lit && F.leve ? enHeures(dureeNuit(F.lit, F.leve, F.dec)) + ' de sommeil' : '', n ? n + (n > 1 ? ' habitudes faites' : ' habitude faite') : ''].filter(Boolean); return { id: j, h: '#corriger/' + j, nom: maj(jourNom(j)), dit: L.join(', ') || 'Rien de noté', bg: j === auj ? '#F7DCE7' : '#FFFFFF' }; }) };
};
export const vueCorriger = (A, j) => {
  const { D, u, auj } = A; if (!/^\d{4}-\d\d-\d\d$/.test(j) || j > auj) return null;
  const F = D.fiche('j', j), note = (o) => A.note(j, o), H = actives(D, j).filter((h) => (h.nom || '').trim()), va = (k) => () => { A.maj({ plus: {}, dets: {}, det: '' }); A.remplace('corriger/' + k); }, nuit = (lit, leve) => note({ lit, leve, dec: lit && leve ? decalages(j, lit, leve) : null });
  return { ...journal(A, j), pBg: '#FAF5F6', titre: maj(jourNom(j)), ferme: () => { A.maj({ sem: Math.round((Date.parse(lundi(j)) - Date.parse(lundi(auj))) / 6048e5) }); A.retour('suivi'); }, avant: va(plus(j, -1)), apres: va(plus(j, 1)), premier: false, dernier: j >= auj, oA: 1, oB: j < auj ? 1 : 0.3,
    pad: pad(F.res, F.ene, note), lit: F.lit || '', leve: F.leve || '', setLit: (e) => nuit(e.target.value, F.leve), setLeve: (e) => nuit(F.lit, e.target.value), duree: F.lit && F.leve ? enHeures(dureeNuit(F.lit, F.leve, F.dec)) : '',
    habs: H.map((h) => { const on = faite(D, h.id, j), c = COL[h.coul][0]; return { id: h.id, name: h.nom, on, c, icon: on ? COCHE : h.ico, bg: on ? c : '#FFFFFF', fg: on ? '#FFFFFF' : c, tap: () => coche(A, h, j) }; }), precis: H.filter((h) => faite(D, h.id, j) && aDetails(h)).map((h) => { const o = u.det === h.id; return panneau(A, h, j, o, () => A.maj({ det: o ? '' : h.id })); }),
    poids: F.poids || '', setPoids: (e) => note({ poids: e.target.value.replace(/[^\d.,]/g, '') }) };
};
