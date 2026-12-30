// Jour : Matin (ce que je fais) et Soir (ce que je note).
import { plus, jourNom, jourLong, maj, nJour, nMois, J_LONG, rang, mediane, decalages, dureeNuit, enHeures } from './dates.js';
import { actives, detail, enPause } from './habitudes.js';
import { pad, tenir, panneau, carte, seance, aDetails, coche, journal, aujNote, faite, prevue, COL, COCHE } from './communs.js';
import { DOUL, SIGNES, question } from './cycle.js';
import { listesDe } from './vue-listes.js';
const SOLEIL = 'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2', LUNE = 'M20 14A8 8 0 1 1 10 4a6.5 6.5 0 0 0 10 10z';

export const taches = (D) => D.toutes('t').filter((t) => t.jour).sort((a, b) => (a.ordre || 0) - (b.ordre || 0));
export const nouvelleTache = (A, nom, jour) => {
  const t = 't/' + crypto.randomUUID().slice(0, 12) + '/', ordre = 1 + Math.max(0, ...taches(A.D).map((x) => x.ordre || 0));
  return A.ecrit({ [t + 'nom']: nom, [t + 'jour']: jour, [t + 'orig']: jour, [t + 'src']: 'Ajoutée à la main', [t + 'ordre']: ordre });
};
export const deplace = (A, id, jour, ref, apres) => {
  const L = taches(A.D).filter((x) => x.id !== id), i = ref ? L.findIndex((x) => x.id === ref) + (apres ? 1 : 0) : L.length, a = L[i - 1], b = L[i];
  const ordre = a && b ? ((a.ordre || 0) + (b.ordre || 0)) / 2 : a ? (a.ordre || 0) + 1 : b ? (b.ordre || 0) - 1 : 1;
  return A.ecrit({ ['t/' + id + '/jour']: jour, ['t/' + id + '/ordre']: ordre });
};
export const supprime = (A, id) => { const F = A.D.fiche('t', id), o = { ['t/' + id + '/sup']: true }; Object.keys(F).forEach((k) => { o['t/' + id + '/' + k] = null; }); return A.fait('Tâche supprimée', A.ecrit(o)); };
export const dequand = (j) => (j === 'x' ? 'sans jour' : jourNom(j));
export const tache = (A, t) => {
  const { u, auj } = A, d = !!t.fait, retard = t.jour !== 'x' && t.jour < auj && !d, bouge = t.jour !== t.orig, id = t.id, nom = (t.nom || '').trim() || 'Tâche sans nom', muet = () => Date.now() - (A.mute || 0) < 350;
  const col = retard || (t.orig !== 'x' && t.orig < auj) ? '#A81C62' : '#3E5DB0', sw = u.sw && u.sw.id === id ? u.sw.dx : 0, fin = () => { A.w = null; A.maj({ sw: null }); };
  const choix = (jours) => jours.map((k) => { const on = t.jour === k; return { j: 'LMMJVSD'[rang(k)], n: nJour(k), full: jourLong(k), on, bg: on ? '#8A1B50' : '#F7E4EC', fg: on ? '#FFFFFF' : '#2B1622', pick: () => { A.maj({ pick: '' }); if (!on) A.fait(nom + ' : ' + (k === auj ? "aujourd'hui" : jourNom(k)), deplace(A, id, k)); } }; });
  return { id, name: t.nom || '', nom, done: d, late: retard, jour: t.jour, from: t.jour === 'x' ? '' : jourNom(t.jour), choix,
    meta: d ? 'Fait' : bouge && t.orig !== 'x' ? 'Prévue ' + dequand(t.orig) : t.src || '', wmeta: d ? 'Fait' : retard ? 'En retard, prévue ' + dequand(t.jour) : bouge && t.orig !== 'x' ? 'Prévue ' + dequand(t.orig) + ' au départ' : t.jour === 'x' ? 'Sans jour' : t.src || '',
    card: d ? '#EBD0DC' : '#FFFFFF', ink: d ? '#5E4955' : '#2B1622', ring: d ? '#8A1B50' : col, tick: d ? '#FFFFFF' : 'transparent', fill: d ? '#8A1B50' : 'transparent', strike: d ? 'line-through' : 'none', pop: d ? 'pop 0.45s ease-out' : 'none', anim: u.glisse === id && !sw ? 'glisse 0.4s ease-out' : 'none',
    dx: sw, show: sw ? 1 : 0, side: sw < 0 ? 'flex-end' : 'flex-start', behind: sw ? '#5B2A86' : 'transparent', ease: sw ? 'none' : 'transform 0.2s',
    down: (e) => { if (!d) A.w = { id, x: e.clientX, y: e.clientY, k: A.echelle(e.currentTarget), on: false, dx: 0 }; },
    slide: (e) => { const w = A.w; if (!w || w.id !== id) return; const dx = (e.clientX - w.x) / w.k, dy = (e.clientY - w.y) / w.k; if (!w.on) { if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy)) return; w.on = true; try { e.currentTarget.setPointerCapture(e.pointerId); } catch {} } w.dx = dx; A.maj({ sw: { id, dx } }); },
    up: () => { const w = A.w; if (!w) return; if (w.on) A.mute = Date.now(); if (w.on && Math.abs(w.dx) > 80) A.fait(nom + ' : repoussé à demain', deplace(A, id, plus(auj, 1))); fin(); }, cancel: fin,
    today: () => { A.maj({ glisse: id }); A.fait(nom + " : mis à aujourd'hui", deplace(A, id, auj)); },
    tard: () => A.fait(nom + ' : remis à plus tard', deplace(A, id, 'x')),
    toggle: () => { if (!muet()) A.ecrit({ ['t/' + id + '/fait']: d ? null : auj }); }, remove: () => { if (!muet()) { A.maj({ pick: '' }); supprime(A, id); } },
    picking: u.pick === id, open: () => { if (!muet()) A.maj({ pick: u.pick === id ? '' : id }); }, renomme: (e) => A.ecrit({ ['t/' + id + '/nom']: e.target.value }), fini: (e) => { if (e.key === 'Enter') { e.preventDefault(); A.maj({ pick: '' }); } },
    wbg: d ? 'transparent' : '#FFFFFF', wring: d ? '#6A5461' : col, wfill: d ? '#6A5461' : 'transparent', wtick: d ? '#FFFFFF' : 'transparent' };
};
export const rdvDe = (D, j) => D.toutes('r').filter((r) => r.jour === j).sort((a, b) => parseInt(a.h, 10) - parseInt(b.h, 10)).map(({ h, t }) => ({ h, t }));

const carteCycle = (A, j) => {
  const K = A.K(j), F = A.D.fiche('j', j), Z = A.D.fiche('c', j), signes = K.dernier ? A.D.toutes('c').some((c) => c.id > K.dernier && c.id < j && (c.sg || []).length) : false;
  const mo = question(K, j, { debute: F.cdeb, fini: F.cfin }, signes || K.notees.size > 0 && [...K.notees].some((o) => o > K.dernier && o < j));
  const T = { avant: ['#F1E9F7', '#7A2E52', '#A8376B'], debut: ['#FBDDE8', '#7A1846', '#C2306F'], pendant: ['#F6C6D8', '#6B0F3A', '#8A1B50'], ovu: ['#E1E8F8', '#2A3F7C', '#3E5DB0'], rien: ['#F9EEF3', '#7A2E52', '#8E6FA8'] }[mo], ton = { ...K.anneau, fond: T[0], encre: T[1], acc: T[2] };
  const b = (name, on, pick) => ({ name, on, pick, bg: on ? ton.acc : '#FFFFFF', fg: on ? '#FFFFFF' : ton.encre }), C = 'c/' + j + '/', sg = Z.sg || [];
  const D = { t: 'Des douleurs ?', o: DOUL.map((n) => b(n, Z.doul === n, () => A.ecrit({ [C + 'doul']: Z.doul === n ? null : n }))) };
  const jours = (v, du = 0, n = K.duree) => Object.fromEntries(Array.from({ length: n }, (_, i) => ['c/' + plus(j, du + i) + '/R', v]));
  if (mo === 'avant') return { ...ton, mo, texte: 'Règles prévues dans ' + K.r + (K.r > 1 ? ' jours.' : ' jour.'), q: [D] };
  if (mo === 'debut') return { ...ton, mo, texte: F.cdeb ? 'Noté : les ' + K.duree + ' jours habituels sont enregistrés.' : F.cpas ? "D'accord, je redemande demain." : K.resume + '.', q: [{ t: 'Elles ont commencé ?', o: [b('Oui', !!F.cdeb, () => A.ecrit(F.cdeb ? { ...jours(null, 0, 14), ['j/' + j + '/cdeb']: null } : { ...jours(true), ['j/' + j + '/cdeb']: true, ['j/' + j + '/cpas']: null })), b('Pas encore', !!F.cpas && !F.cdeb, () => A.ecrit({ ...(F.cdeb ? jours(null, 0, 14) : {}), ['j/' + j + '/cdeb']: null, ['j/' + j + '/cpas']: F.cpas ? null : true }))] }, D] };
  // « C'est fini » retire ce jour et les suivants déjà enregistrés ; « Oui » les remet
  const suite = () => { const L = []; for (let i = 0; K.regles.has(plus(j, i)); i++) L.push(plus(j, i)); return L; };
  if (mo === 'pendant') return { ...ton, mo, texte: F.cfin ? 'Noté : terminées, les jours prévus restants sont retirés.' : K.ici.nom + ', déjà enregistré.', q: [{ t: 'Toujours en cours ?', o: [b('Oui', !!F.cenc, () => A.ecrit({ ['j/' + j + '/cenc']: F.cenc ? null : true, ...(F.cfin ? { ...Object.fromEntries(F.cfin.map((k) => ['c/' + k + '/R', true])), ['j/' + j + '/cfin']: null } : {}) })), b("C'est fini", !!F.cfin, () => { if (F.cfin) A.ecrit({ ...Object.fromEntries(F.cfin.map((k) => ['c/' + k + '/R', true])), ['j/' + j + '/cfin']: null }); else { const L = suite(); A.ecrit({ ...Object.fromEntries(L.map((k) => ['c/' + k + '/R', null])), ['j/' + j + '/cfin']: L, ['j/' + j + '/cenc']: null }); } })] }, ...(!F.cfin && K.ici.j <= 3 ? [D] : [])] };
  if (mo === 'ovu') return { ...ton, mo, texte: 'Ovulation estimée vers le ' + nJour([...K.ovu].find((x) => x >= plus(j, -1) && x <= plus(j, 1))) + ', aucun signe noté pour ce cycle.', q: [{ t: "Un signe aujourd'hui ?", o: SIGNES.map((n, i) => b(n, sg.includes(n), () => { const L = sg.includes(n) ? sg.filter((x) => x !== n) : i === 4 ? [n] : [...sg.filter((x) => x !== SIGNES[4]), n]; A.ecrit({ [C + 'sg']: L.length ? L : null }); })) }] };
  return { ...ton, mo, phase: K.resume, q: [] };
};

export const vueJour = (A) => {
  const { D, u, auj } = A, hier = u.hier, matin = u.vue === 'matin', soir = !matin, j = hier ? plus(auj, -1) : auj, veille = plus(auj, -1), dem = plus(auj, 1), F = D.fiche('j', j), note = (o) => A.note(j, o), prenom = D.fiche('a', 'moi').prenom || '', nom = prenom ? ' ' + prenom : '';
  const toutes = taches(D).map((t) => tache(A, t)), late = toutes.filter((t) => t.late), duJour = toutes.filter((t) => t.jour === auj).sort((a, b) => a.done - b.done), left = duJour.filter((t) => !t.done).length, demain = toutes.filter((t) => t.jour === dem && !t.done);
  const H = actives(D, j).filter((h) => (h.nom || '').trim() || faite(D, h.id, j));
  const demainH = (h) => () => { A.maj({ exo: '', det: '' }); A.fait(h.nom + ' : repoussé à demain', A.ecrit({ ['j/' + auj + '/p:' + h.id]: false, ['j/' + dem + '/p:' + h.id]: true })); };
  const habs = H.map((h) => {
    const d = faite(D, h.id, j), p = prevue(D, h, j), c = COL[h.coul], dt = detail(D, h, j), riche = aDetails(h), ouvre = () => A.maj(matin && seance(h) ? { exo: u.exo === h.id ? '' : h.id } : { det: u.det === h.id ? '' : h.id });
    const act = riche && (d || p) ? ouvre : !d && p && !hier ? demainH(h) : null;
    return { h, id: h.id, name: h.nom, done: d, prevue: p, lignes: dt.lignes, fini: d && dt.lignes.length > 0, nom: d && dt.t ? h.nom + ' : ' + dt.t.toLowerCase() : h.nom, icon: d ? COCHE : h.ico, tenir: tenir(A, h.id, act), fg: d ? '#FFFFFF' : '#2B1622', mbg: d ? c[0] : '#FFFFFF', mdisc: d ? '#FFFFFF' : c[1], ico: c[0], anim: d && u.last === h.id ? 'pop 0.45s ease-out' : 'none',
      toggle: () => { if (A.tenu) return; A.maj({ last: d ? '' : h.id, ...(d && u.det === h.id ? { det: '' } : {}) }); coche(A, h, j); } };
  });
  const prev = habs.filter((h) => h.prevue && !(matin && seance(h.h))), attendues = habs.filter((h) => h.prevue), nP = attendues.filter((h) => h.done).length;
  const grandes = habs.filter((h) => seance(h.h) && (h.prevue || h.done)).map((x) => { const ouvert = u.exo === x.id; return { ...carte(A, x.h, j), ...x, ico: x.h.ico, col: COL[x.h.coul][0], quand: x.done ? '' : x.h.quand || '', bg: x.done ? COL[x.h.coul][0] : '#FFFFFF', fg: x.done ? '#FFFFFF' : 'transparent', ouvert, plier: () => A.maj({ exo: ouvert ? '' : x.id }), report: !x.done && x.prevue, demain: demainH(x.h) }; });
  const precis = habs.filter((x) => u.det === x.id && aDetails(x.h) && (soir || !seance(x.h))).map((x) => ({ ...panneau(A, x.h, j, true, () => A.maj({ det: '' })), report: !x.done && x.prevue && !hier, demain: demainH(x.h) }));
  // sommeil : mes heures habituelles sont proposées en clair, comptées une fois confirmées
  const N = D.toutes('j').filter((x) => x.lit && x.leve && x.id < auj).sort((a, b) => (a.id < b.id ? 1 : -1)).slice(0, 7), A0 = D.fiche('j', auj), propose = !(A0.lit && A0.leve) && !A0.lit && !A0.leve && N.length > 0, bed = A0.lit || (propose ? mediane(N.map((x) => x.lit), 720) : ''), up = A0.leve || (propose ? mediane(N.map((x) => x.leve), 0) : '');
  const nuit = (lit, leve) => A.note(auj, { lit, leve, dec: lit && leve ? decalages(auj, lit, leve) : null }), dec = A0.dec || (bed && up ? decalages(auj, bed, up) : null), m = bed && up ? dureeNuit(bed, up, dec) : 0;
  const poidsVu = D.toutes('j').filter((x) => x.poids && x.id <= j).sort((a, b) => (a.id < b.id ? 1 : -1))[0], kg = F.poids ?? (poidsVu ? poidsVu.poids : '60,0'), num = (v) => parseFloat(String(v).replace(',', '.')) || 0, bump = (x) => () => note({ poids: Math.max(0, num(kg) + x).toFixed(1).replace('.', ',') });
  const debut = D.fiche('a', 'moi').debut || auj, hierVide = debut < auj && !aujNote(D, veille), ok = !!F.clos, cy = soir ? carteCycle(A, j) : { q: [], arcs: [] }, rdvs = rdvDe(D, auj), rdvDemain = rdvDe(D, dem), L = listesDe(A);
  const ajouteJ = () => { const v = u.neuveJ.trim(); if (v) { nouvelleTache(A, v, auj); A.maj({ neuveJ: '' }); } };
  const semaine = () => { A.maj({ suite: rang(auj) >= 5, toast: '', pick: '' }); A.va('semaine'); };
  return { ...L, ...journal(A, j), msg: A.message(),
    pBg: soir ? '#EAD5DE' : '#FAF5F6', nBg: soir ? '#F9EEF3' : '#FFFFFF', hBg: matin ? '#8A1B50' : '#F7CFDF', tBg: soir ? '#7A2E52' : '#F5D6E3', tFg: soir ? '#FFFFFF' : '#2B1622', barBg: matin ? '#E6D0DB' : '#D8B4C5', so: soir ? { y: 116, a: '#8E3D63', b: '#B05C82', c: '#F0B6CC', d: '#64233F', e: '#521B34' } : { y: 58, a: '#F9E4EC', b: '#EFB3CB', c: '#D42A78', d: '#DE9DBA', e: '#C4749A' },
    matin, soir, moments: [{ name: 'Matin', sub: 'Je fais', d: SOLEIL, on: matin, bg: matin ? '#8A1B50' : '#F9EEF3', fg: matin ? '#FFFFFF' : '#8A1B50', pick: () => A.maj({ vue: 'matin', hier: false, kgo: false, det: '' }) }, { name: 'Soir', sub: 'Je note', d: LUNE, on: soir, bg: soir ? '#8A1B50' : '#E6D0DB', fg: soir ? '#FFFFFF' : '#4A1A32', pick: () => A.maj({ vue: 'soir', hier: false, kgo: false, det: '' }) }],
    dN: nJour(j), dJ: maj(J_LONG[rang(j)]), dM: nMois(j) + ' ' + j.slice(0, 4), salut: matin ? 'Bonjour' + nom : hier ? 'On complète hier' : ok ? 'Repose-toi bien' + (prenom ? ', ' + prenom : '') : 'Bonsoir' + nom, titre: !duJour.length ? 'Journée libre' : !left ? 'Tout est fait !' : left === 1 ? "Plus qu'une chose" : left + ' choses à faire',
    ajJ: u.ajJ, ajTour: u.ajJ ? 45 : 0, ajDit: u.ajJ ? 'Fermer' : 'Ajouter une tâche', ajTog: () => A.maj({ ajJ: !u.ajJ, neuveJ: '', pick: '' }), neuveJ: u.neuveJ, setNeuveJ: (e) => A.maj({ neuveJ: e.target.value }), ajouteJ, neuveJOk: (e) => { if (e.key === 'Enter') ajouteJ(); },
    late, hasLate: late.length > 0, lateTitle: 'En retard, ' + late.length, tasks: duJour.map((t) => ({ ...t, jours: t.choix([0, 1, 2, 3, 4, 5].map((i) => plus(auj, i))) })), demain: demain.map((t) => ({ id: t.id, name: t.nom })), demTitle: demain.length ? demain.length + (demain.length > 1 ? ' tâches prévues' : ' tâche prévue') : 'Aucune tâche prévue', demainOn: soir && !hier, rdvDemain, rdvDem: rdvDemain.length > 0,
    party: matin && duJour.length > 0 && !left, confetti: [[6, 20, 0], [18, 58, 1], [30, 14, 2], [44, 40, 3], [56, 12, 0], [66, 52, 2], [76, 22, 1], [86, 60, 3], [93, 16, 0], [82, 92, 2], [60, 88, 1], [96, 100, 3]].map(([x, y, q], i) => ({ x, y, w: i % 2 ? 9 : 14, h: i % 3 ? 9 : 5, r: i % 2 ? '50%' : '3px', c: ['#F7B6D0', '#C9A8F0', '#A9C0F7', '#D42A78'][q], a: i * 37 })),
    openWeek: semaine, semOn: !hier, bed, up, durO: propose ? 0.55 : 1, propose, confirme: () => nuit(bed, up), setBed: (e) => { if (e.target.value) nuit(e.target.value, up); }, setUp: (e) => { if (e.target.value) nuit(bed, e.target.value); }, dur: m ? enHeures(m) : '', bien: !propose && m > 420,
    fait: !attendues.length ? (hier ? 'Rien de prévu ce jour-là' : "Rien de prévu aujourd'hui") : nP === attendues.length ? 'Tout est fait, bravo !' : '', grandes: matin ? grandes : [], prevues: prev, precis, soirHab: attendues.map((h) => ({ ...h, mbg: h.done ? '#8A1B50' : '#FFFFFF', mdisc: h.done ? '#FFFFFF' : '#F4DFE8', ico: '#8A1B50' })), rest: habs.filter((h) => !h.prevue).map((h) => ({ ...h, col: h.done ? '#8A1B50' : '#B57F97', cbg: h.done ? '#8A1B50' : '#FFFFFF', cfg: h.done ? '#FFFFFF' : '#7A2E52' })), autre: 'Autre chose de fait ?',
    rdvs, rdvOn: rdvs.length > 0 && !u.exo, hierTodo: hierVide, hierSoir: !hier && hierVide, goHier: () => { A.maj({ vue: 'soir', hier: true, toast: '', kgo: false, det: '' }); scrollTo(0, 0); }, question: hier ? "Mon état d'hier" : 'Mon état', pad: pad(F.res, F.ene, note),
    closed: ok, open: !ok, closedText: hier ? 'La journée de ' + J_LONG[rang(j)] + ' est enregistrée.' : 'Le reste attendra demain.', close: () => note({ clos: true }), reopen: () => note({ clos: null }), cy, cyLigne: soir && cy.mo === 'rien', cyCarte: soir && cy.mo !== 'rien',
    kg, kgVu: u.kgo || !F.poids, kgOpen: u.kgo, kgShut: !u.kgo, kc: matin ? { fond: '#F7E4EC', encre: '#8A1B50', rond: '#8A1B50', ico: '#FFFFFF', champ: '#FFFFFF' } : { fond: '#945873', encre: '#FFFFFF', rond: '#FFFFFF', ico: '#945873', champ: '#FCF3F7' }, kgOpenIt: () => A.maj({ kgo: true }), setKg: (e) => note({ poids: e.target.value.replace(/[^\d.,]/g, '') }), kgLess: bump(-0.1), kgMore: bump(0.1), kgOk: () => { note({ poids: kg }); A.maj({ kgo: false }); A.fait('Poids noté : ' + kg + ' kg', { ['j/' + j + '/poids']: null }); } };
};
