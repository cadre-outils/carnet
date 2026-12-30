// Point d'entrée : l'état de l'écran, les pages et l'enregistrement.
import { afficheur, compile } from './moteur.js';
import * as ECRANS from './ecrans.js';
import * as C from './coffre.js';
import { Donnees } from './donnees.js';
import { journee, moment } from './dates.js';
import { calcule } from './cycle.js';
import { vueJour } from './vue-jour.js';
import { vueSemaine } from './vue-semaine.js';
import { vueListe, listesDe } from './vue-listes.js';
import { vueCycle } from './vue-cycle.js';
import { vueSuivi, vueCorriger } from './vue-suivi.js';
import { vueObjectifs, vueHabitude } from './vue-objectifs.js';
import { vueReglages, vueDebut, debutVide } from './vue-reglages.js';

const VUES = { jour: vueJour, semaine: vueSemaine, listes: listesDe, liste: vueListe, cycle: vueCycle, suivi: vueSuivi, corriger: vueCorriger, objectifs: vueObjectifs, habitude: vueHabitude, reglages: vueReglages, bilan: () => ({ pBg: '#FAF5F6' }), debut: vueDebut };
const ONGLET = { jour: 'jour', semaine: 'jour', listes: 'jour', liste: 'jour', cycle: 'jour', suivi: 'suivi', corriger: 'suivi', reglages: 'suivi', objectifs: 'objectifs', habitude: 'objectifs', bilan: 'bilan' };
const arbres = {}, affiche = afficheur(document.getElementById('app'));
const secret0 = { neuf: '', sec: '', phrase: '', neuve: '', neuve2: '', dit: '', cleVue: '', eff: false };
const depart = () => ({ vue: moment(new Date()), hier: false, toast: '', sauve: false, appui: '', pick: '', sw: null, drag: null, glisse: '', last: '', exo: '', det: '', kgo: false, ajJ: false, neuveJ: '', ouvG: false, ouvR: false, plus: {}, dets: {}, montre: {}, draft: '', sup: false, suite: false, neuve: '', passe: false, plie: false, ouvre: false, haut: 0, hp: '', pz: false, pzH: [], pzDu: '', pzAu: '', sem: 0, cy: { m: 0, tool: 'R', sel: '', ecrit: false, presse: '', lot: null, edit: false }, neuves: {}, ty: -1, nDu: '', nTy: '', reg: secret0, deb: null, tard: {}, maj: false });

const A = {
  u: depart(), D: null, auj: journee(new Date()), chemins: [], durable: false,
  maj(o) { Object.assign(A.u, o); A.demande(); },
  demande() { if (!A.prevu) { A.prevu = true; queueMicrotask(() => { if (A.prevu) A.rend(); }); } },
  rend() {
    A.prevu = false; if (!A.pret) return;
    let [page, id] = A.u.deb ? ['debut'] : A.page();
    let v = VUES[page] ? VUES[page](A, id) : null; if (!v) { page = 'jour'; v = vueJour(A); }
    const actif = ONGLET[page], u = A.u;
    affiche(arbres[page] || (arbres[page] = compile(ECRANS[page])), { nBg: '#FFFFFF', barre: true, nav: [['jour', 'Jour'], ['suivi', 'Suivi'], ['objectifs', 'Objectifs'], ['bilan', 'Bilan']].map(([k, nom]) => ({ h: '#' + k, nom, on: k === actif ? 'page' : null, bg: k === actif ? '#8A1B50' : 'transparent', fg: k === actif ? '#FFFFFF' : '#4E3A46' })), sauve: u.sauve && !u.toast, sauveDit: 'Enregistré', toast: u.toast, undo: A.annule, ...v });
  },
  // pages : l'adresse ne porte que le nom de la page, jamais un contenu
  page() { return location.hash.slice(1).split('/').map(decodeURIComponent); },
  va(p) { location.hash = '#' + p; },
  remplace(p) { history.replaceState(null, '', '#' + p); A.chemins[A.chemins.length - 1] = '#' + p; A.demande(); },
  retour(p) { const L = A.chemins; if (L.length > 1 && L[L.length - 2].split('/')[0] === '#' + p) history.back(); else A.remplace(p); },
  // écriture
  ecrit(o) { return A.D.ecrit(o); },
  note(j, o) { return A.ecrit(Object.fromEntries(Object.entries(o).map(([k, v]) => ['j/' + j + '/' + k, v]))); },
  fait(toast, avant) { A.avant = avant; A.maj({ toast }); clearTimeout(A.tB); A.tB = setTimeout(() => A.maj({ toast: '' }), 8000); },
  annule() { clearTimeout(A.tB); if (A.avant) A.ecrit(A.avant); A.avant = null; A.maj({ toast: '' }); },
  K(auj) { const T = A.D.toutes('c'); return calcule(T.filter((x) => x.R).map((x) => x.id), T.filter((x) => x.O).map((x) => x.id), auj); },
  echelle: (el) => (el.offsetWidth ? el.getBoundingClientRect().width / el.offsetWidth : 1),
  // un seul message à la fois, sans jamais bloquer la saisie
  message() {
    const rouge = { on: true, bg: '#7A2E52', fg: '#FFFFFF', d: 'M12 8v5M12 17h.01M12 3l10 18H2z' }, tard = (k) => () => A.maj({ tard: { ...A.u.tard, [k]: true } });
    if (A.D.rate) return { ...rouge, t: 'Pas encore enregistré', x: 'Le téléphone refuse d\'écrire. Garde le planner ouvert : il réessaie tout seul.' };
    if (A.D.abimes && !A.u.tard.abime) return { ...rouge, t: 'Un fichier est illisible', x: 'Il est mis de côté, rien n\'est effacé.', b: "D'accord", fait: tard('abime'), tard: tard('abime') };
    if (A.u.maj && !A.u.tard.maj) return { ...rouge, d: 'M12 4v11M7 10l5 5 5-5M5 20h14', t: 'Une mise à jour est prête', x: 'Tes saisies restent sur ce téléphone.', b: 'Installer', fait: async () => { await A.D.termine(); A.attente.postMessage('installe'); }, tard: tard('maj') };
    if (!navigator.onLine) return { on: true, bg: '#E6DFE3', fg: '#2B1622', d: 'M3 3l18 18M8.5 16.5a5 5 0 0 1 7 0M5 13a10 10 0 0 1 5-2.7M14 10.3A10 10 0 0 1 19 13M12 20h.01', t: 'Hors connexion', x: 'Tout est enregistré sur ce téléphone.' };
    return { on: false };
  },
  signale(quoi) { if (quoi === 'garde') { A.maj({ sauve: true }); clearTimeout(A.tS); A.tS = setTimeout(() => A.maj({ sauve: false }), 1500); } else A.demande(); },
  async entre(cle, garde) { A.D = await Donnees.ouvre(cle, A.signale); if (navigator.storage && navigator.storage.persist) A.durable = await navigator.storage.persist(); if (!garde) A.demande(); },
  async verrouille() { await A.D.termine(); await C.verrouille(); await A.D.arrete(); A.D = null; A.u = { ...depart(), deb: debutVide(4) }; A.remplace('jour'); },
  async efface() { await A.D.arrete(); await C.toutEffacer(); A.D = null; A.u = { ...depart(), deb: debutVide(1) }; A.remplace('jour'); scrollTo(0, 0); },
  // matin et soir se suivent tout seuls, même si la page reste ouverte
  horloge() {
    const d = new Date(), j = journee(d), m = moment(d);
    if (j !== A.auj || m !== A.mo) { const jour = j !== A.auj; A.auj = j; A.mo = m; A.maj({ vue: m, hier: false, kgo: false, exo: '', det: '', ...(jour ? { plus: {}, dets: {}, ouvG: false, ouvR: false, suite: false, cy: { ...A.u.cy, m: 0 } } : {}) }); }
  },
  panne(e) { const p = document.getElementById('panne'); p.hidden = false; p.textContent = 'Un problème est arrivé. Recharge la page ; tes données restent sur ce téléphone. Détail technique : ' + (e && e.message ? e.message : e); },
};
A.mo = moment(new Date());

// la boîte « À placer » se replie sur une ligne quand elle sort de l'écran
const surDefile = () => {
  const el = A.boite, u = A.u; if (!el || !el.isConnected || u.drag || !el.offsetHeight) return;
  const k = A.echelle(el), y = el.parentElement.getBoundingClientRect().top / k + 20, h = u.plie ? u.haut : el.offsetHeight;
  if (!u.plie && y + h < 56) A.maj({ plie: true, ouvre: false, haut: h }); else if (u.plie && y + h >= 56) A.maj({ plie: false, ouvre: false });
};
const taille = () => { const z = Math.max(0.82, Math.min(486, document.documentElement.clientWidth) / 390); document.body.style.zoom = z; document.documentElement.style.setProperty('--h', innerHeight / z + 'px'); };

addEventListener('scroll', surDefile, { passive: true });
addEventListener('resize', taille); taille();
addEventListener('hashchange', () => { const h = location.hash || '#jour', L = A.chemins; if (L[L.length - 2] === h) L.pop(); else L.push(h); A.maj({ pick: '', plie: false, ouvre: false, hp: '', reg: secret0, drag: null }); A.rend(); scrollTo(0, 0); });
addEventListener('online', () => A.demande()); addEventListener('offline', () => A.demande());
addEventListener('error', (e) => A.panne(e.error || e.message)); addEventListener('unhandledrejection', (e) => A.panne(e.reason));
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') A.horloge(); else if (A.D) A.D.garde(); });
setInterval(() => A.horloge(), 15000);

if (navigator.serviceWorker) {
  const suivi = (r) => { const w = r.waiting; if (w && navigator.serviceWorker.controller) { A.attente = w; A.maj({ maj: true }); } };
  navigator.serviceWorker.register('sw.js').then((r) => { suivi(r); r.addEventListener('updatefound', () => { const n = r.installing; if (n) n.addEventListener('statechange', () => suivi(r)); }); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && navigator.onLine) r.update().catch(() => {}); }); }).catch(() => {});
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (A.attente) location.reload(); else A.demande(); });
}
(async () => {
  // l'ancienne page d'essai laisse la place
  indexedDB.deleteDatabase('essai');
  if (navigator.serviceWorker) for (const r of await navigator.serviceWorker.getRegistrations()) if (r.scope.endsWith('/page-essai/')) r.unregister();
  if (!location.hash) history.replaceState(null, '', '#jour'); A.chemins.push(location.hash);
  const cle = await C.reglage('cle');
  if (cle) { await A.entre(cle); if (!A.D.fiche('a', 'moi').debut) A.u.deb = debutVide(3); } else A.u.deb = debutVide((await C.reglage('coffre')) ? 4 : 1);
  A.pret = true; A.rend();
})().catch((e) => A.panne(e));
