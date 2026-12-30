// Chaque champ est gardé à part, avec un numéro d'ordre : la modification la plus récente l'emporte.
// Les champs sont rangés par paquets chiffrés : un par mois pour les jours, un par sujet pour le reste.
import * as C from './coffre.js';
const paquetDe = (k) => { const [t, id] = k.split('/'); return t === 'j' ? 'j-' + id.slice(0, 7) : t; };
const recent = (a, b) => !b || a[1] > b[1] || (a[1] === b[1] && a[2] > b[2]);

export class Donnees {
  constructor(cle, appareil, signale) { this.cle = cle; this.appareil = appareil; this.signale = signale; this.champs = new Map(); this.fiches = {}; this.sale = new Set(); this.ordre = 0; this.abimes = 0; }
  static async ouvre(cle, signale) {
    let a = await C.reglage('appareil'); if (!a) { a = crypto.randomUUID().slice(0, 8); await C.regle('appareil', a); }
    const d = new Donnees(cle, a, signale);
    for (const p of await C.lirePaquets()) { try { d.fusionne(await C.dechiffre(cle, p)); } catch { await C.metDeCote(p); } }
    d.abimes = await C.nbAbimes();
    d.canal = new BroadcastChannel('carnet');
    d.canal.onmessage = async (e) => { for (const n of e.data) await d.relit(n); signale('change'); };
    return d;
  }
  pose(k, c) {
    this.champs.set(k, c); if (c[1] > this.ordre) this.ordre = c[1];
    const i = k.indexOf('/'), j = k.indexOf('/', i + 1), t = k.slice(0, i), id = k.slice(i + 1, j), n = k.slice(j + 1);
    const T = this.fiches[t] || (this.fiches[t] = {}), F = T[id] || (T[id] = {});
    if (c[0] === null) delete F[n]; else F[n] = c[0];
  }
  fusionne(o) { for (const k in o) if (recent(o[k], this.champs.get(k))) this.pose(k, o[k]); }
  async relit(nom) { const p = await C.lirePaquet(nom); if (p) this.fusionne(await C.dechiffre(this.cle, p)); }
  // lecture : une fiche entière, ou toutes celles d'un type
  fiche(t, id) { return (this.fiches[t] && this.fiches[t][id]) || {}; }
  toutes(t) { return Object.entries(this.fiches[t] || {}).filter(([, f]) => Object.keys(f).length).map(([id, f]) => ({ ...f, id })); }
  // écriture : { 't/abc/nom': 'texte' } ; null enlève. Rend de quoi annuler.
  ecrit(o) {
    const avant = {};
    for (const k in o) {
      const v = o[k] === undefined || o[k] === '' ? null : o[k], a = this.champs.get(k);
      if (JSON.stringify(a ? a[0] : null) === JSON.stringify(v)) continue;
      avant[k] = a ? a[0] : null;
      this.pose(k, [v, ++this.ordre, this.appareil]); this.sale.add(paquetDe(k));
    }
    if (Object.keys(avant).length) { this.signale('change'); this.garde(); }
    return avant;
  }
  // enregistre tout de suite ; les frappes suivantes partent juste après
  garde() { if (!this.enCours) this.enCours = this.vide().finally(() => { this.enCours = null; if (this.sale.size && !this.ferme) { if (this.rate) setTimeout(() => this.garde(), 2000); else this.garde(); } }); return this.enCours; }
  async vide() {
    if (this.ferme) return;
    const noms = [...this.sale]; this.sale.clear();
    try {
      await navigator.locks.request('carnet', async () => {
        for (const n of noms) {
          // un autre onglet a pu écrire entre-temps : on fusionne avant d'enregistrer
          const p = await C.lirePaquet(n); if (p) { try { this.fusionne(await C.dechiffre(this.cle, p)); } catch { await C.metDeCote(p); this.abimes += 1; } }
          const o = {}; for (const [k, c] of this.champs) if (paquetDe(k) === n) o[k] = c;
          const q = await C.chiffre(this.cle, n, o);
          if (this.ferme) return;
          await C.ecrirePaquet(q);
        }
      });
      if (this.canal && !this.ferme) this.canal.postMessage(noms);
      this.rate = false; this.signale('garde');
    } catch (e) { noms.forEach((n) => this.sale.add(n)); this.rate = true; this.signale('rate'); }
  }
  async termine() { while (this.sale.size || this.enCours) { await this.garde(); if (this.rate) break; } }
  async arrete() { this.ferme = true; if (this.enCours) await this.enCours.catch(() => {}); if (this.canal) this.canal.close(); }
}
