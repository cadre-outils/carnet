// Chiffrement et stockage sur le téléphone. Rien n'est envoyé sur internet.
// Une clé tirée au hasard chiffre tout. Elle est protégée deux fois : par la phrase et par la clé de secours.
const TOURS = 600000, LETTRES = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const texte = new TextEncoder(), lisible = new TextDecoder();
const en64 = (b) => { const o = new Uint8Array(b); let s = ''; for (let i = 0; i < o.length; i += 8192) s += String.fromCharCode(...o.subarray(i, i + 8192)); return btoa(s); };
const de64 = (t) => Uint8Array.from(atob(t), (c) => c.charCodeAt(0));
const hasard = (n) => crypto.getRandomValues(new Uint8Array(n));

const base = new Promise((ok, non) => {
  const r = indexedDB.open('carnet', 1);
  r.onupgradeneeded = () => { r.result.createObjectStore('reglages'); r.result.createObjectStore('paquets', { keyPath: 'id' }); r.result.createObjectStore('abimes', { autoIncrement: true }); };
  r.onsuccess = () => ok(r.result); r.onerror = () => non(r.error);
});
const faire = async (tables, mode, f) => {
  const b = await base;
  return new Promise((ok, non) => { const t = b.transaction(tables, mode, mode === 'readwrite' ? { durability: 'strict' } : undefined), r = f(t); t.oncomplete = () => ok(r && r.result); t.onerror = t.onabort = () => non(t.error); });
};
export const reglage = (k) => faire(['reglages'], 'readonly', (t) => t.objectStore('reglages').get(k));
export const regle = (k, v) => faire(['reglages'], 'readwrite', (t) => t.objectStore('reglages').put(v, k));
export const lirePaquet = (id) => faire(['paquets'], 'readonly', (t) => t.objectStore('paquets').get(id));
export const lirePaquets = () => faire(['paquets'], 'readonly', (t) => t.objectStore('paquets').getAll());
export const ecrirePaquet = (p) => faire(['paquets'], 'readwrite', (t) => t.objectStore('paquets').put(p));
// un paquet illisible est mis de côté, jamais effacé
export const metDeCote = (p) => faire(['paquets', 'abimes'], 'readwrite', (t) => { t.objectStore('abimes').add(p); t.objectStore('paquets').delete(p.id); });
export const nbAbimes = () => faire(['abimes'], 'readonly', (t) => t.objectStore('abimes').count());
export const toutEffacer = () => faire(['reglages', 'paquets', 'abimes'], 'readwrite', (t) => { for (const x of ['reglages', 'paquets', 'abimes']) t.objectStore(x).clear(); });

export const normal = (s) => s.trim().replace(/\s+/g, ' ').normalize('NFC');
export const normalCle = (s) => s.toUpperCase().replace(/[^A-Z0-9]/g, '');
export const nbMots = (s) => normal(s).split(' ').filter((m) => m.length > 1).length;
const depuis = async (secret, sel, tours) => {
  const p = await crypto.subtle.importKey('raw', texte.encode(secret), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: sel, iterations: tours }, p, { name: 'AES-GCM', length: 256 }, false, ['wrapKey', 'unwrapKey']);
};
const enferme = async (cle, secret) => {
  const sel = hasard(16), iv = hasard(12);
  return { sel: en64(sel), iv: en64(iv), tours: TOURS, cle: en64(await crypto.subtle.wrapKey('raw', cle, await depuis(secret, sel, TOURS), { name: 'AES-GCM', iv })) };
};
const libere = async (c, secret, sortable) => crypto.subtle.unwrapKey('raw', de64(c.cle), await depuis(secret, de64(c.sel), c.tours), { name: 'AES-GCM', iv: de64(c.iv) }, { name: 'AES-GCM' }, sortable, ['encrypt', 'decrypt']);
export const neuveCle = () => { let s = ''; while (s.length < 24) for (const b of hasard(32)) if (b < 248 && s.length < 24) s += LETTRES[b % 31]; return s; };
export const parQuatre = (s) => s.match(/.{4}/g);

export const chiffre = async (cle, id, objet) => { const iv = hasard(12); return { id, iv: en64(iv), texte: en64(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: texte.encode(id) }, cle, texte.encode(JSON.stringify(objet)))) }; };
export const dechiffre = async (cle, p) => JSON.parse(lisible.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: de64(p.iv), additionalData: texte.encode(p.id) }, cle, de64(p.texte))));

export const creer = async (phrase, secours) => {
  const libre = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']);
  const coffre = { v: 1, phrase: await enferme(libre, normal(phrase)), secours: await enferme(libre, normalCle(secours)) };
  // la clé gardée sur le téléphone ne peut pas être recopiée hors du navigateur
  const cle = await libere(coffre.phrase, normal(phrase), false);
  await regle('secours', await chiffre(cle, 'secours', secours));
  await regle('coffre', coffre); await regle('cle', cle);
  return cle;
};
export const ouvrir = async (secret, parCle) => {
  const c = await reglage('coffre'), cle = await libere(parCle ? c.secours : c.phrase, parCle ? normalCle(secret) : normal(secret), false);
  await regle('cle', cle); return cle;
};
export const verrouille = () => faire(['reglages'], 'readwrite', (t) => t.objectStore('reglages').delete('cle'));
export const voirSecours = async (phrase) => { const c = await reglage('coffre'), cle = await libere(c.phrase, normal(phrase), false); return dechiffre(cle, await reglage('secours')); };
export const changerPhrase = async (ancienne, nouvelle) => { const c = await reglage('coffre'), libre = await libere(c.phrase, normal(ancienne), true); await regle('coffre', { ...c, phrase: await enferme(libre, normal(nouvelle)) }); };
