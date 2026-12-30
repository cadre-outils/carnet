// Habitudes : ce qui est prévu, fait, en pause, et combien il en reste dans la semaine.
import { rang, lundi, plus, semaine } from './dates.js';
export const COL = { C: ['#A81C62', '#F7E4EC'], T: ['#5B2A86', '#EDE3F6'], L: ['#8A4B6E', '#F3E9EF'], E: ['#3E5DB0', '#E3E9F8'], B: ['#6A5461', '#EFE6EA'] };
export const LOGOS = [['Haltère', 'M3 9v6M6 7v10M18 7v10M21 9v6M6 12h12'], ['Marche', 'M8 3c2 0 3 2 3 5s-1 5-3 5-3-2-3-5 1-5 3-5zM6 16h4M16 9c2 0 3 2 3 5s-1 4-3 4-3-1-3-4 1-5 3-5zM14 21h4'], ['Musique', 'M9 18V6l11-2v12M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z'], ['Reprise', 'M5 8a8 8 0 1 1-1 4M5 3v5h5M12 9a3 3 0 1 1-3 3'], ['Envoi', 'M21 3L10 14M21 3l-7 18-4-7-7-4z'], ['Échange', 'M21 12a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 15-5z'], ['Maison', 'M3 11l9-8 9 8M5 10v11h14V10M10 21v-6h4v6'], ['Cœur', 'M2 12h5l2-6 5 12 2-6h6'], ['Soleil', 'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2'], ['Livre', 'M12 6c-2-2-5-2-9-2v14c4 0 7 0 9 2 2-2 5-2 9-2V4c-4 0-7 0-9 2zM12 6v14'], ['Lune', 'M20 14A8 8 0 1 1 10 4a6.5 6.5 0 0 0 10 10z'], ['Graphique', 'M3 21h18M6 21v-7M12 21V9M18 21V4'], ['Plante', 'M12 21v-9M12 12c0-4 3-7 8-7 0 5-3 7-8 7zM12 15c0-3-3-5-7-5 0 4 3 5 7 5z'], ['Étoile', 'M12 3l2.700 5.800 6.300.800-4.600 4.300 1.200 6.200L12 17l-5.600 3.100 1.200-6.200L3 9.600l6.300-.800z']];
export const COCHE = 'M4 12.5l5.5 5.5L20 6.5';

// certains réglages gardent leur histoire, pour ne pas changer les semaines passées
export const aDate = (H, j, defaut) => { let v = defaut; for (const [d, x] of [...(H || [])].sort((a, b) => (a[0] < b[0] ? -1 : 1))) if (d <= j) v = x; return v; };
export const nouvelle = (H, j, v) => [...(H || []).filter(([d]) => d < j), [j, v]];
export const actives = (D, j) => D.toutes('h').filter((h) => h.coul && (!h.fin || j < h.fin)).sort((a, b) => (a.ordre || 0) - (b.ordre || 0));
export const cible = (h, lun) => aDate(h.but, plus(lun, 6), h.coul === 'B' ? 0 : ((h.but || [])[0] || [0, 1])[1]);
export const enPause = (D, id, j) => D.toutes('p').some((p) => (p.h || []).includes(id) && p.du <= j && j <= p.au);
export const semainePause = (D, id, lun) => semaine(lun).filter((j) => enPause(D, id, j)).length >= 4;
export const faite = (D, id, j) => !!D.fiche('j', j)['f:' + id];
export const prevue = (D, h, j) => { const e = D.fiche('j', j)['p:' + h.id]; if (e !== undefined) return !!e; return !(h.debut && j < h.debut) && !enPause(D, h.id, j) && aDate(h.jours, j, []).includes(rang(j)); };
export const reste = (D, h, lun) => cible(h, lun) - semaine(lun).filter((j) => faite(D, h.id, j) || prevue(D, h, j)).length;

// détails d'une séance : durée et type notés le jour même, sinon ceux de la dernière fois
export const detail = (D, h, j) => {
  const f = D.fiche('j', j), dur = h.durees || [], typ = (h.types || []).map((t) => t.n);
  const d = f['d:' + h.id], i = Math.max(0, dur.indexOf(d)), t = f['y:' + h.id] || (typ.includes(h.dernier) ? h.dernier : typ[0]) || '';
  const hors = d && !dur.includes(d);
  return { i, t, duree: hors ? d : dur[i] || '', lignes: [...(dur.length || hors ? [!hors && i === 0 && dur.length > 1 ? 'Séance courte' : 'Séance ' + (hors ? d : dur[i])] : []), ...(t ? [t] : [])] };
};
// contenu : une ligne par minute ; la liste se refait si la séance est plus longue
export const contenu = (h, d) => {
  const L = ((h.types || []).find((t) => t.n === d.t) || { c: [] }).c.filter((x) => x.trim()), min = parseInt(d.duree, 10);
  if (!L.length || !min || !/^\d+\s*min/.test(d.duree)) return { L, min: '', tours: '' };
  const n = Math.min(L.length, min), t = Math.max(1, Math.floor(min / n));
  return { L: L.slice(0, n), min: '1 min', tours: t > 1 ? 'Refais la liste ' + t + ' fois.' : d.i === 0 && (h.durees || []).length > 1 ? 'Une seule fois suffit, et ça compte autant.' : 'Une seule fois.' };
};
