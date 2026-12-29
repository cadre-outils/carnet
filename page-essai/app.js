'use strict';
// Page d'essai : aucune donnée réelle, aucun envoi sur internet.
// Une clé tirée au hasard chiffre les notes. Elle est elle-même protégée par la phrase.
const $ = (id) => document.getElementById(id);
const TOURS = 600000;
const enTexte = (b) => btoa(String.fromCharCode(...new Uint8Array(b)));
const enOctets = (t) => Uint8Array.from(atob(t), (c) => c.charCodeAt(0));
let cle = null;

// ---- stockage du téléphone
const base = new Promise((ok, non) => {
  const r = indexedDB.open('essai', 1);
  r.onupgradeneeded = () => { r.result.createObjectStore('reglages'); r.result.createObjectStore('notes', { keyPath: 'id' }); };
  r.onsuccess = () => ok(r.result);
  r.onerror = () => non(r.error);
});
const faire = async (table, mode, f) => {
  const b = await base;
  return new Promise((ok, non) => {
    const t = b.transaction(table, mode), r = f(t.objectStore(table));
    t.oncomplete = () => ok(r && r.result);
    t.onerror = t.onabort = () => non(t.error);
  });
};
const lire = (k) => faire('reglages', 'readonly', (s) => s.get(k));
const ecrire = (k, v) => faire('reglages', 'readwrite', (s) => s.put(v, k));

// ---- chiffrement
const depuisPhrase = async (phrase, sel) => {
  const p = await crypto.subtle.importKey('raw', new TextEncoder().encode(phrase.trim().normalize('NFC')), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: sel, iterations: TOURS }, p, { name: 'AES-GCM', length: 256 }, false, ['wrapKey', 'unwrapKey']);
};
const creer = async (phrase) => {
  const sel = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const neuve = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']);
  const coffre = await crypto.subtle.wrapKey('raw', neuve, await depuisPhrase(phrase, sel), { name: 'AES-GCM', iv });
  await ecrire('coffre', { sel: enTexte(sel), iv: enTexte(iv), cle: enTexte(coffre) });
  return ouvrir(phrase);
};
const ouvrir = async (phrase) => {
  const c = await lire('coffre');
  // la clé gardée sur le téléphone ne peut pas être recopiée hors du navigateur
  return crypto.subtle.unwrapKey('raw', enOctets(c.cle), await depuisPhrase(phrase, enOctets(c.sel)), { name: 'AES-GCM', iv: enOctets(c.iv) }, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']);
};
const chiffrer = async (id, objet) => {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const t = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: new TextEncoder().encode(id) }, cle, new TextEncoder().encode(JSON.stringify(objet)));
  return { id, iv: enTexte(iv), texte: enTexte(t) };
};
const dechiffrer = async (n) => JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: enOctets(n.iv), additionalData: new TextEncoder().encode(n.id) }, cle, enOctets(n.texte))));

// ---- affichage
const montrer = async () => {
  const connu = !!(await lire('coffre'));
  $('entree').hidden = !!cle;
  $('notes').hidden = $('fin').hidden = !cle;
  $('titre-entree').textContent = connu ? 'Retape ta phrase d\'essai' : 'Une phrase d\'essai';
  if (cle) {
    const lignes = [];
    for (const n of await faire('notes', 'readonly', (s) => s.getAll())) {
      const li = document.createElement('li'), d = document.createElement('small');
      try { const o = await dechiffrer(n); li.textContent = o.texte; d.textContent = new Date(o.quand).toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' }) + (o.hors ? ', hors connexion' : ''); li.dataset.q = o.quand; }
      catch { li.textContent = 'Note illisible, gardée telle quelle'; li.dataset.q = 0; }
      li.append(d); lignes.push(li);
    }
    $('liste').replaceChildren(...lignes.sort((a, b) => b.dataset.q - a.dataset.q));
  }
  controles();
};
const controles = async () => {
  const nb = await faire('notes', 'readonly', (s) => s.count());
  const durable = navigator.storage && navigator.storage.persisted ? await navigator.storage.persisted() : false;
  const L = [
    ['Réseau', navigator.onLine ? 'Connecté' : 'Hors connexion'],
    ['Ouvert depuis l\'icône', matchMedia('(display-mode: standalone)').matches ? 'Oui' : 'Non'],
    ['Prêt sans réseau', navigator.serviceWorker && navigator.serviceWorker.controller ? 'Oui' : 'Pas encore, recharge la page'],
    ['Stockage durable', durable ? 'Oui' : 'Non'],
    ['Notes chiffrées', String(nb)]];
  $('controles').replaceChildren(...L.flatMap(([a, b]) => { const t = document.createElement('dt'), d = document.createElement('dd'); t.textContent = a; d.textContent = b; return [t, d]; }));
};

// ---- gestes
$('form-phrase').addEventListener('submit', async (e) => {
  e.preventDefault();
  const phrase = $('phrase').value, connu = !!(await lire('coffre')), b = e.submitter || $('form-phrase').querySelector('button');
  $('erreur').textContent = '';
  if (!connu && phrase.trim().split(/\s+/).length < 4) { $('erreur').textContent = 'Il faut au moins quatre mots.'; return; }
  b.disabled = true;
  try { cle = connu ? await ouvrir(phrase) : await creer(phrase); await ecrire('cle', cle); $('phrase').value = ''; if (navigator.storage && navigator.storage.persist) await navigator.storage.persist(); }
  catch { $('erreur').textContent = connu ? 'Ce n\'est pas la bonne phrase.' : 'Le chiffrement n\'a pas marché.'; }
  b.disabled = false;
  montrer();
});
$('form-note').addEventListener('submit', async (e) => {
  e.preventDefault();
  const texte = $('note').value.trim(); if (!texte) return;
  const n = await chiffrer(crypto.randomUUID(), { texte, quand: Date.now(), hors: !navigator.onLine });
  await faire('notes', 'readwrite', (s) => s.put(n));
  $('note').value = '';
  montrer();
});
$('stocke').addEventListener('click', async () => {
  const p = $('brut'); p.hidden = !p.hidden;
  if (!p.hidden) { const L = await faire('notes', 'readonly', (s) => s.getAll()); p.textContent = L.length ? L.map((n) => n.texte).join('\n\n') : 'Rien pour l\'instant.'; }
});
$('verrou').addEventListener('click', async () => { cle = null; await faire('reglages', 'readwrite', (s) => s.delete('cle')); montrer(); });
$('efface').addEventListener('click', async () => {
  if (!confirm('Effacer toutes les notes d\'essai ?')) return;
  cle = null;
  await faire('notes', 'readwrite', (s) => s.clear());
  await faire('reglages', 'readwrite', (s) => s.clear());
  $('brut').hidden = true;
  montrer();
});
addEventListener('online', controles); addEventListener('offline', controles);
if (navigator.serviceWorker) { navigator.serviceWorker.addEventListener('controllerchange', controles); navigator.serviceWorker.register('sw.js'); }
lire('cle').then((c) => { cle = c || null; montrer(); });
