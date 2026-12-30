// Ma semaine : placer les tâches et les habitudes, et régler les pauses.
import { plus, lundi, semaine, deA, maj, jourLong, jourMois, nJour, rang } from './dates.js';
import { actives, reste, semainePause, cible, faite, prevue, COL, COCHE } from './habitudes.js';
import { taches, tache, rdvDe, deplace, nouvelleTache } from './vue-jour.js';

const poseHab = (A, id, j) => A.ecrit({ ['j/' + j + '/p:' + id]: true });
// glisser par les points : le jour visé s'éclaire, le lâcher range l'élément
const prise = (A, id, hab) => {
  const ote = () => { A.g = null; A.maj({ drag: null, ...(A.u.ouvre ? { ouvre: false } : {}) }); };
  return {
    grab: (e) => { e.preventDefault(); const el = e.currentTarget; try { el.setPointerCapture(e.pointerId); } catch {} const y0 = el.getBoundingClientRect().top; A.g = { id, y: e.clientY, k: A.echelle(el.parentElement) }; A.maj({ pick: '', drag: { id, dy: 0 } }); A.rend(); A.g.y += el.getBoundingClientRect().top - y0; },
    drag: (e) => {
      const g = A.g; if (!g || g.id !== id) return; const el = document.elementFromPoint(e.clientX, e.clientY), j = el && el.closest('[data-jour]'), c = el && el.closest('[data-tache]'), jour = j && j.getAttribute('data-jour'); let ref = c && c.getAttribute('data-tache'), apres = false;
      if (c) { const r = c.getBoundingClientRect(); apres = e.clientY > r.top + r.height / 2; }
      const s0 = scrollY; if (e.clientY > innerHeight - 90) scrollBy(0, 14); else if (e.clientY < 60) scrollBy(0, -14); g.y -= scrollY - s0;
      g.to = jour && ((jour !== 'x' && jour >= A.auj) || (jour === 'x' && !hab)) ? { jour, ref: ref && !ref.startsWith('hab:') ? ref : null, apres } : null;
      A.maj({ drag: { id, dy: (e.clientY - g.y) / g.k, over: g.to && jour, ref: g.to && g.to.ref } });
    },
    drop: () => { const g = A.g; if (g && g.to) { if (hab) A.fait(hab.nom + ' : prévue', poseHab(A, hab.id, g.to.jour)); else deplace(A, id, g.to.jour, g.to.ref !== id ? g.to.ref : null, g.to.apres); } ote(); }, nodrop: ote };
};
const tenu = (A, id) => { const d = A.u.drag && A.u.drag.id === id ? A.u.drag : null; const cache = A.u.drag && A.u.plie && A.u.ouvre && !d; return { op: cache ? 0 : 1, dy: d ? d.dy : 0, z: d ? 5 : 0, pe: d || cache ? 'none' : 'auto', shadow: d ? '0 10px 24px rgba(43,22,34,0.28)' : 'none', mark: !d && A.u.drag && A.u.drag.ref === id ? '#8A1B50' : 'transparent' }; };

export const vueSemaine = (A) => {
  const { D, u, auj } = A, lun = plus(lundi(auj), u.suite ? 7 : 0), J = semaine(lun), avenir = J.filter((j) => j >= auj), choix = u.suite ? J : Array.from({ length: 7 }, (_, i) => plus(auj, i));
  const T = taches(D).map((t) => { const x = tache(A, t); return { ...x, ...prise(A, t.id), ...tenu(A, t.id), choices: x.choix(choix) }; }), H = actives(D, J[6]).filter((h) => (h.nom || '').trim());
  const aPlacer = [...T.filter((t) => t.late), ...T.filter((t) => t.jour === 'x' && !t.done)];
  const habX = H.filter((h) => cible(h, lun) > 0 && !semainePause(D, h.id, lun)).map((h) => { const n = reste(D, h, lun), id = 'hab:' + h.id; return { n, id, name: h.nom, icon: h.ico, c: COL[h.coul][0], wmeta: 'Habitude, encore ' + n + ' cette semaine-là'.replace(u.suite ? '' : '-là', ''), strike: 'none', wbg: '#FFFFFF', ...prise(A, id, h), ...tenu(A, id), picking: u.pick === id, open: () => A.maj({ pick: u.pick === id ? '' : id }), choices: avenir.map((k) => ({ j: 'LMMJVSD'[rang(k)], n: nJour(k), full: jourLong(k), on: false, bg: '#F7E4EC', fg: '#2B1622', pick: () => { A.maj({ pick: '' }); A.fait(h.nom + ' : ' + jourLong(k), poseHab(A, h.id, k)); } })) }; }).filter((h) => h.n > 0);
  const nX = aPlacer.length + habX.length, plie = u.plie && !u.ouvre, fantome = !!u.drag && u.plie && u.ouvre;
  const jour = (j) => {
    const L = T.filter((t) => t.jour === j && !t.late), rdv = rdvDe(D, j), n = L.filter((t) => !t.done).length, over = u.drag && u.drag.over === j, fut = j >= auj, o = u.hp === j;
    const habs = H.filter((h) => faite(D, h.id, j) || prevue(D, h, j)).map((h) => { const d = faite(D, h.id, j); return { id: h.id, name: h.nom, icon: d ? COCHE : h.ico, etat: d ? 'Fait' : 'Prévu', c: d ? COL[h.coul][0] : '#5E4955', w: d ? 600 : 400 }; });
    return { id: j, key: j, name: maj(jourLong(j)), rdv, fut, habs, list: L.map((t) => (fantome ? { ...t, op: 1, pe: 'auto' } : t)), hOn: fut || habs.length > 0, hOpen: o, hLabel: o ? 'Fermer' : '+ habitude', hTog: () => A.maj({ hp: o ? '' : j, pick: '' }),
      hPick: H.map((h) => { const on = prevue(D, h, j), c = COL[h.coul][0]; return { id: h.id, name: h.nom, on, c, bg: on ? c : '#FFFFFF', fg: on ? '#FFFFFF' : c, tap: () => A.ecrit({ ['j/' + j + '/p:' + h.id]: !on }) }; }),
      count: n ? n + ' à faire' : L.length ? 'Tout est fait' : rdv.length || habs.length ? '' : 'Libre', bg: over ? '#F3CFDE' : j === auj ? '#F7DCE7' : j < auj ? '#E6DFE3' : '#F1E6EB', line: over ? '#8A1B50' : 'transparent' };
  };
  const passes = J.filter((j) => j < auj).map(jour).filter((d) => d.list.length || d.habs.length), ajouteT = () => { const v = u.neuve.trim(); if (v) { nouvelleTache(A, v, 'x'); A.maj({ neuve: '' }); } };
  const pzOk = u.pzH.length > 0 && !!u.pzDu && !!u.pzAu && u.pzDu <= u.pzAu, suivants = avenir.filter((j) => j > auj);
  return { pBg: '#FAF5F6', closeWeek: () => A.retour('jour'), wDates: deA(J[0], J[6]), wHint: 'Tiens les points pour glisser un élément, ou touche son nom pour le modifier ou choisir le jour.',
    quelles: [['Cette semaine', false], ['La suivante', true]].map(([nom, s]) => { const on = !!u.suite === s; return { nom, on, bg: on ? '#FFFFFF' : 'transparent', fg: on ? '#8A1B50' : '#FFFFFF', pick: () => A.maj({ suite: s, pick: '', hp: '' }) }; }),
    tray: { fond: fantome ? 'transparent' : '#F7D3E1', pe: fantome ? 'none' : 'auto', op: fantome ? 0 : 1, ombre: fantome ? 'none' : '0 6px 18px rgba(122,46,82,0.2)', limite: u.plie && u.ouvre && !fantome ? 'max-height: 45vh; overflow-y: auto' : '', taches: aPlacer, habs: habX, line: u.drag && u.drag.over === 'x' ? '#8A1B50' : 'transparent', dit: nX ? nX + (nX > 1 ? ' éléments' : ' élément') : 'Tout est placé !', ouverte: !plie && nX > 0, colle: u.plie, tour: plie ? 0 : 180, bas: plie || !nX ? 6 : 10, vide: plie ? Math.max(0, u.haut - 56) : 0, pos: u.plie ? 'sticky' : 'relative', tap: () => { if (u.plie) A.maj({ ouvre: !u.ouvre }); } }, boiteRef: (el) => { A.boite = el; }, nJ: choix.length,
    neuve: u.neuve, setNeuve: (e) => A.maj({ neuve: e.target.value }), ajouteT, neuveOk: (e) => { if (e.key === 'Enter') ajouteT(); }, passe: { on: !u.suite && passes.length > 0, ouvert: u.passe, tour: u.passe ? 180 : 0, tap: () => A.maj({ passe: !u.passe }) },
    groups: u.suite ? [{ name: 'Jour par jour', color: '#8A1B50', days: J.map(jour) }] : [...(u.passe && passes.length ? [{ name: 'Passés', color: '#5E4955', days: passes }] : []), { name: "Aujourd'hui", color: '#8A1B50', days: [jour(auj)] }, ...(suivants.length ? [{ name: 'À venir', color: '#2B1622', days: suivants.map(jour) }] : [])],
    pz: { ouvert: u.pz, bouton: u.pz ? 'Fermer' : 'Mettre en pause', plier: () => A.maj({ pz: !u.pz, pzDu: u.pzDu || auj }), du: u.pzDu, au: u.pzAu, setDu: (e) => A.maj({ pzDu: e.target.value }), setAu: (e) => A.maj({ pzAu: e.target.value }), non: !pzOk, bg: pzOk ? '#8A1B50' : '#EAD9E1', fg: pzOk ? '#FFFFFF' : '#5E4955',
      liste: D.toutes('p').filter((p) => p.h && p.au >= auj).sort((a, b) => (a.du < b.du ? -1 : 1)).map((p) => ({ id: p.id, noms: p.h.map((h) => D.fiche('h', h).nom || 'Habitude').join(', '), dates: 'Du ' + jourMois(p.du) + ' au ' + jourMois(p.au), retire: () => A.fait('Pause retirée', A.ecrit({ ['p/' + p.id + '/h']: null, ['p/' + p.id + '/du']: null, ['p/' + p.id + '/au']: null })) })),
      choix: H.filter((h) => h.coul !== 'B').map((h) => { const on = u.pzH.includes(h.id), c = COL[h.coul][0]; return { id: h.id, name: h.nom, on, c, bg: on ? c : '#FFFFFF', fg: on ? '#FFFFFF' : c, tap: () => A.maj({ pzH: on ? u.pzH.filter((x) => x !== h.id) : [...u.pzH, h.id] }) }; }),
      // les séances déjà posées dans la pause sont retirées ; j'en remets une si je veux
      valide: () => { if (!pzOk) return; const k = 'p/' + crypto.randomUUID().slice(0, 12) + '/', o = { [k + 'h']: u.pzH, [k + 'du']: u.pzDu, [k + 'au']: u.pzAu }; for (const x of D.toutes('j')) if (x.id >= auj && x.id >= u.pzDu && x.id <= u.pzAu) for (const h of u.pzH) if (x['p:' + h] !== undefined) o['j/' + x.id + '/p:' + h] = null; const a = A.ecrit(o); A.maj({ pz: false, pzH: [], pzDu: '', pzAu: '' }); A.fait('Pause ajoutée', a); } } };
};
