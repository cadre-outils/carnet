// Jours écrits « 2027-01-05 ». Les calculs se font en temps universel, donc sans piège de changement d'heure.
export const J_LONG = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
export const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
export const DEBUT_SOIR = 21, FIN_SOIR = 4;
const p2 = (n) => String(n).padStart(2, '0');
export const temps = (j) => Date.parse(j + 'T00:00:00Z');
export const cle = (t) => new Date(t).toISOString().slice(0, 10);
export const plus = (j, n) => cle(temps(j) + n * 864e5);
export const ecart = (a, b) => Math.round((temps(b) - temps(a)) / 864e5);
export const rang = (j) => (new Date(temps(j)).getUTCDay() + 6) % 7;
export const lundi = (j) => plus(j, -rang(j));
export const semaine = (l) => [0, 1, 2, 3, 4, 5, 6].map((i) => plus(l, i));
export const calendaire = (d) => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
// la soirée compte pour la veille jusqu'à 04:00
export const journee = (d) => { const j = calendaire(d); return d.getHours() < FIN_SOIR ? plus(j, -1) : j; };
export const moment = (d) => { const h = d.getHours(); return h >= DEBUT_SOIR || h < FIN_SOIR ? 'soir' : 'matin'; };
export const nJour = (j) => +j.slice(8);
export const nMois = (j) => MOIS[+j.slice(5, 7) - 1];
const un = (n) => (n === 1 ? '1er' : String(n));
export const jourMois = (j) => un(nJour(j)) + ' ' + nMois(j);
export const jourNom = (j) => J_LONG[rang(j)] + ' ' + nJour(j);
export const jourLong = (j) => J_LONG[rang(j)] + ' ' + jourMois(j);
export const maj = (t) => t[0].toUpperCase() + t.slice(1);
export const deA = (a, b) => 'Du ' + (a.slice(0, 7) === b.slice(0, 7) ? un(nJour(a)) : jourMois(a)) + ' au ' + jourMois(b);
// sommeil : heures locales, avec le décalage du moment de chaque heure
const minutes = (h) => { const a = h.split(':').map(Number); return a[0] * 60 + a[1]; };
const decalage = (j, h) => { const a = j.split('-').map(Number), b = h.split(':').map(Number); return -new Date(a[0], a[1] - 1, a[2], b[0], b[1]).getTimezoneOffset(); };
// le coucher est de la veille quand son heure est plus tardive que celle du lever
export const decalages = (j, lit, leve) => [decalage(minutes(lit) >= minutes(leve) ? plus(j, -1) : j, lit), decalage(j, leve)];
export const dureeNuit = (lit, leve, dec) => { const m = (minutes(leve) - minutes(lit) + 1440) % 1440; return dec ? m - (dec[1] - dec[0]) : m; };
export const enHeures = (m) => Math.floor(m / 60) + 'h' + (m % 60 ? p2(m % 60) : '');
// heure habituelle : médiane, en comptant les heures après minuit comme tardives
export const mediane = (L, midi) => { if (!L.length) return ''; const a = L.map((h) => (minutes(h) - midi + 1440) % 1440).sort((x, y) => x - y), m = (a[(a.length - 1) >> 1] + midi) % 1440; return p2(Math.floor(m / 60)) + ':' + p2(m % 60); };
