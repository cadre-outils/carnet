// Premier démarrage, retour avec la phrase ou la clé, et réglages.
import * as C from './coffre.js';
import { creerHabitude } from './vue-objectifs.js';
import { actives, LOGOS } from './habitudes.js';
import { remplis } from './exemples.js';
import { VERSION } from './version.js';
const T = { 1: ['Bienvenue', 'Ma phrase secrète', 'Elle chiffre tout ce que tu écris. Tu la tapes une seule fois sur ce téléphone.'], 2: ['Presque fini', 'Ma clé de secours', 'Elle rouvre ton planner si tu oublies ta phrase.'], 3: ['Dernière étape', 'Mon planner', 'Tout se change ensuite dans les réglages.'], 4: ['Planner verrouillé', 'Retrouver mes données', 'Elles sont toujours sur ce téléphone, chiffrées.'] };
const bt = (ok) => (ok ? '#8A1B50' : '#EAD9E1'), ft = (ok) => (ok ? '#FFFFFF' : '#5E4955');
export const copier = async (t) => { try { await navigator.clipboard.writeText(t); setTimeout(async () => { try { if ((await navigator.clipboard.readText()) === t) await navigator.clipboard.writeText(''); } catch {} }, 60000); return true; } catch { return false; } };
export const vueDebut = (A) => {
  const s = A.u.deb, e = s.e, set = (o) => A.maj({ deb: { ...A.u.deb, ...o } }), ch = (k) => (ev) => set({ [k]: ev.target.value, erreur: '' }), va = (n) => () => { set({ e: n }); scrollTo(0, 0); };
  const mots = Math.min(4, C.nbMots(s.ph)), ok1 = mots > 3 && C.normal(s.ph) === C.normal(s.ph2) && !s.occupe, ok2 = !!s.cle && C.normalCle(s.fin) === s.cle.slice(20) && !s.occupe, ok4 = s.rep.trim().length > 0 && !s.occupe;
  return { pBg: '#FAF5F6', e1: e === 1, e2: e === 2, e3: e === 3, e4: e === 4, haut: T[e][0], titre: T[e][1], sous: T[e][2], compte: e < 4 ? e + ' sur 3' : '', nPas: 3, pas: e < 4 ? [1, 2, 3].map((i) => (i <= e ? '#FFFFFF' : 'rgba(255,255,255,0.35)')) : [],
    ph: s.ph, ph2: s.ph2, setPh: ch('ph'), setPh2: ch('ph2'), type: s.vu ? 'text' : 'password', vu: s.vu, voir: () => set({ vu: !s.vu }), voirDit: s.vu ? 'Masquer' : 'Afficher', force: [1, 2, 3, 4].map((i) => (i <= mots ? '#8A1B50' : '#EAD9E1')), forceDit: mots > 3 ? 'Quatre mots ou plus' : mots + ' sur 4 mots', ecart: s.ph2 && mots > 3 && C.normal(s.ph) !== C.normal(s.ph2) ? 'Les deux phrases sont différentes.' : '', non1: !ok1, b1: bt(ok1), f1: ft(ok1), suiteDit: 'Continuer',
    suite1: () => { if (ok1) { set({ e: 2, cle: s.cle || C.neuveCle() }); scrollTo(0, 0); } }, cle: s.cle ? C.parQuatre(s.cle) : [], copie: async () => set({ cop: (await copier(s.cle)) ? 'oui' : 'non' }), copieDit: s.cop === 'oui' ? 'Copiée' : s.cop === 'non' ? 'Copie impossible, note-la à la main' : 'Copier', fin: s.fin, setFin: ch('fin'), non2: !ok2, b2: bt(ok2), f2: ft(ok2),
    suite2: async () => { if (!ok2) return; set({ occupe: true }); try { await A.entre(await C.creer(s.ph, s.cle), true); set({ e: 3, ph: '', ph2: '', fin: '', cle: '', occupe: false }); scrollTo(0, 0); } catch (x) { set({ occupe: false }); A.panne(x); } }, retour1: va(1),
    prenom: s.prenom, setPrenom: ch('prenom'), exemples: () => set({ ex: !s.ex }), rOn: s.ex, rBg: s.ex ? '#8A1B50' : '#8C6F7E', rX: s.ex ? 26 : 4,
    commence: () => { A.ecrit({ 'a/moi/prenom': s.prenom.trim(), 'a/moi/debut': A.auj, ...(s.ex ? remplis(A.auj, LOGOS) : {}) }); A.maj({ deb: null }); A.remplace('jour'); scrollTo(0, 0); },
    quoi: s.parCle ? 'Ma clé de secours' : 'Ma phrase secrète', typeR: s.parCle ? 'text' : 'password', repEx: s.parCle ? 'Les 24 caractères' : '', rep: s.rep, setRep: ch('rep'), bascule: () => set({ parCle: !s.parCle, rep: '', erreur: '' }), basculeDit: s.parCle ? 'Utiliser ma phrase' : "J'ai oublié ma phrase, utiliser ma clé", erreur: s.erreur, non4: !ok4, b4: bt(ok4), f4: ft(ok4), ouvrirDit: s.occupe ? 'Un instant...' : 'Ouvrir mon planner',
    ouvrir: async () => { if (!ok4) return; set({ occupe: true, erreur: '' }); let cle; try { cle = await C.ouvrir(s.rep, s.parCle); } catch { set({ occupe: false, erreur: s.parCle ? "Ce n'est pas la bonne clé." : "Ce n'est pas la bonne phrase." }); return; } await A.entre(cle); A.maj({ deb: null }); } };
};
export const debutVide = (e) => ({ e, ph: '', ph2: '', vu: false, fin: '', cle: '', cop: '', prenom: '', ex: true, rep: '', parCle: false, erreur: '', occupe: false });
export const vueReglages = (A) => {
  const { D, u, auj } = A, s = u.reg, set = (o) => A.maj({ reg: { ...A.u.reg, ...o } }), ch = (k) => (e) => set({ [k]: e.target.value, dit: '' }), propre = { phrase: '', neuve: '', neuve2: '', dit: '', cleVue: '' };
  const ajoute = () => { const v = s.neuf.trim(); if (v) { creerHabitude(A, v, 'B'); set({ neuf: '' }); } };
  const secret = (k, nom, plusF) => ({ nom, on: s.sec === k, tap: () => set({ ...propre, sec: s.sec === k ? '' : k }), demande: true, nouvelle: false, ...plusF });
  const essaie = async (f) => { set({ dit: 'Un instant...', cleVue: '' }); try { await f(); } catch { set({ dit: "Ce n'est pas la bonne phrase." }); } };
  return { pBg: '#FAF5F6', prenom: D.fiche('a', 'moi').prenom || '', setPrenom: (e) => A.ecrit({ 'a/moi/prenom': e.target.value }), neuf: s.neuf, setNeuf: (e) => set({ neuf: e.target.value }), ajoute, touche: (e) => { if (e.key === 'Enter') ajoute(); }, bonus: actives(D, auj).filter((h) => h.coul === 'B').map((h) => ({ id: h.id, nom: h.nom || 'Sans nom', tap: () => A.fait((h.nom || 'Bonus') + ' : enlevé', A.ecrit({ ['h/' + h.id + '/fin']: auj })) })),
    phrase: s.phrase, setPhrase: ch('phrase'), neuve: s.neuve, setNeuve: ch('neuve'), neuve2: s.neuve2, setNeuve2: ch('neuve2'), dit: s.dit, cleVue: s.cleVue,
    secrets: [secret('p', 'Changer ma phrase secrète', { nouvelle: true, bouton: 'Changer', ok: () => { if (C.nbMots(s.neuve) < 4) set({ dit: 'Il faut au moins quatre mots.' }); else if (C.normal(s.neuve) !== C.normal(s.neuve2)) set({ dit: 'Les deux phrases sont différentes.' }); else essaie(async () => { await C.changerPhrase(s.phrase, s.neuve); set({ ...propre, dit: 'Phrase changée.' }); }); } }),
      secret('c', 'Revoir ma clé de secours', { bouton: 'Voir', ok: () => essaie(async () => { const c = await C.voirSecours(s.phrase); set({ ...propre, cleVue: C.parQuatre(c).join(' ') }); }) }),
      secret('v', 'Redemander la phrase', { demande: false, bouton: 'Verrouiller maintenant', ok: () => A.verrouille() })],
    controles: [['Prêt sans réseau', navigator.serviceWorker && navigator.serviceWorker.controller ? 'Oui' : 'Pas encore'], ['Stockage durable', A.durable ? 'Oui' : 'Non'], ['Ouvert par l\'icône', matchMedia('(display-mode: standalone)').matches ? 'Oui' : 'Non'], ['Version', VERSION]].map(([n, v]) => ({ n, v })),
    effDit: s.eff ? 'Rien n\'est encore dans OneDrive : tout sera perdu pour toujours.' : 'Pour repartir de zéro.', effOn: s.eff, effBt: s.eff ? "Confirmer l'effacement" : 'Effacer mes données ici', effBg: s.eff ? '#8A1B50' : 'transparent', effFg: s.eff ? '#FFFFFF' : '#8A1B50', garde: () => set({ eff: false }), efface: () => { if (s.eff) A.efface(); else set({ eff: true }); } };
};
