// Mes listes : sur la page Jour, toutes, et une liste ouverte.
const listes = (D) => D.toutes('l').filter((l) => l.vue).sort((a, b) => (a.ordre || 0) - (b.ordre || 0));
const elements = (D, l) => D.toutes('e').filter((e) => e.l === l).sort((a, b) => (a.ordre || 0) - (b.ordre || 0));
const elem = (A) => (x) => ({ id: x.id, t: x.t || '', on: !!x.f, bg: x.f ? '#8A1B50' : '#FFFFFF', fg: x.f ? '#FFFFFF' : 'transparent', c: x.f ? '#5E4955' : '#2B1622', s: x.f ? 'line-through' : 'none', toggle: () => A.ecrit({ ['e/' + x.id + '/f']: x.f ? null : true }), remove: () => A.fait((x.t || 'Élément') + ' : enlevé', A.ecrit(vides('e', x))) });
const vides = (t, x) => Object.fromEntries(Object.keys(x).filter((k) => k !== 'id').map((k) => [t + '/' + x.id + '/' + k, null]));
const nouvelle = (A) => () => { const id = crypto.randomUUID().slice(0, 12), L = listes(A.D); A.ecrit({ ['l/' + id + '/vue']: 'oui', ['l/' + id + '/ordre']: 1 + Math.max(0, ...L.map((l) => l.ordre || 0)) }); A.maj({ draft: '', sup: false }); A.va('liste/' + id); };
export const listesDe = (A) => {
  const { D, u } = A, T = listes(D).map((l) => { const E = elements(D, l.id), f = E.filter((x) => x.f).length, o = !!u.montre[l.id]; return { id: l.id, vue: l.vue, name: l.nom || 'Liste sans nom', n: E.length ? f + ' sur ' + E.length : 'Vide', open: () => { A.maj({ draft: '', sup: false }); A.va('liste/' + l.id); }, ouverte: o, bouton: o ? 'Réduire' : 'Montrer', montrer: () => A.maj({ montre: { ...u.montre, [l.id]: !o } }), top: [...E].sort((a, b) => !!a.f - !!b.f).map(elem(A)) }; });
  return { lTout: T, lJour: T.filter((l) => l.vue === 'oui'), hasLists: T.length > 0, allLists: () => A.va('listes'), newList: nouvelle(A), closeList: () => A.retour('jour'), pBg: '#FAF5F6' };
};
export const vueListe = (A, id) => {
  const { D, u } = A, l = D.fiche('l', id), E = elements(D, id), f = E.filter((x) => x.f).length; if (!l.vue) return null;
  const ajoute = () => { const v = u.draft.trim(); if (!v) return; const e = 'e/' + crypto.randomUUID().slice(0, 12) + '/'; A.ecrit({ [e + 'l']: id, [e + 't']: v, [e + 'ordre']: 1 + Math.max(0, ...E.map((x) => x.ordre || 0)) }); A.maj({ draft: '' }); };
  const ferme = () => { if (!l.nom && !E.length) A.ecrit(vides('l', { ...l, id })); A.retour('jour'); };
  return { pBg: '#FAF5F6', closeList: ferme, draft: u.draft, setDraft: (e) => A.maj({ draft: e.target.value }), addItem: ajoute, enter: (e) => { if (e.key === 'Enter') ajoute(); },
    L: { name: l.nom || '', setName: (e) => A.ecrit({ ['l/' + id + '/nom']: e.target.value }), items: E.map(elem(A)), etat: !E.length ? 'Ajoute ton premier élément' : f === E.length ? 'Tout est prêt !' : f + ' sur ' + E.length + (f > 1 ? ' cochés' : ' coché'), reset: () => { if (f) A.fait('Tout est décoché', A.ecrit(Object.fromEntries(E.map((x) => ['e/' + x.id + '/f', null])))); }, supprTxt: u.sup ? 'Confirmer la suppression' : 'Supprimer la liste',
      suppr: () => { if (!u.sup) { A.maj({ sup: true }); return; } const a = A.ecrit(Object.assign(vides('l', { ...l, id }), ...E.map((x) => vides('e', x)))); A.maj({ sup: false }); A.retour('jour'); A.fait('Liste supprimée', a); },
      vues: [['oui', 'Affichée', 'M4 9h16v6H4zM8 12h8'], ['non', 'Pas affichée', 'M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6zM4 4l16 16']].map(([k, name, d]) => ({ name, d, on: l.vue === k, bg: l.vue === k ? '#8A1B50' : '#F7E4EC', fg: l.vue === k ? '#FFFFFF' : '#2B1622', pick: () => A.ecrit({ ['l/' + id + '/vue']: k }) })) } };
};
