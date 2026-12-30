// Exemples inventés, pour l'essai seulement.
import { plus, lundi, semaine } from './dates.js';
export const OBJECTIFS = { T: 'Objectif violet', E: 'Objectif bleu', L: 'Objectif prune', C: 'Objectif framboise', B: 'Mes bonus, sans cible' };
export const exemples = (auj) => {
  const o = {}, lun = lundi(auj), pose = (t, id, f) => { for (const k in f) o[t + '/' + id + '/' + k] = f[k]; };
  Object.entries({ T: 'Exemple : la chorale', E: 'Exemple : les voisins', L: 'Exemple : le potager', C: 'Exemple : la souplesse' }).forEach(([k, nom]) => pose('o', k, { nom }));
  const H = [['ex1', 'Étirements', 'C', 0, 2, [1, 3], { quand: 'Après le café', durees: ['3 min', '10 min', '15 min', '20 min'], types: [{ n: 'Tout le corps', c: ['Bras vers le ciel', 'Dos rond, dos creux', 'Jambe tendue', 'Torsion assise', 'Épaules en arrière'] }, { n: 'Dos', c: ['Dos rond, dos creux', 'Torsion assise', 'Posture de l\'enfant', 'Bras vers le ciel', 'Pencher de côté'] }, { n: 'Jambes', c: ['Jambe tendue', 'Papillon', 'Talon vers la fesse', 'Fente douce', 'Mollets au mur'] }], cap: '30' }], ['ex2', 'Tour du lac', 'C', 1, 2, [], {}], ['ex3', 'Chorale', 'T', 2, 2, [2], { types: [{ n: 'Répétition', c: [] }, { n: 'À la maison', c: [] }] }], ['ex4', 'Café avec un voisin', 'E', 5, 1, [], {}], ['ex5', 'Potager', 'L', 12, 1, [5], { types: [{ n: 'Semis', c: [] }, { n: 'Arrosage', c: [] }, { n: 'Récolte', c: [] }] }], ['ex6', 'Mots croisés', 'B', 9, 0, [], {}], ['ex7', 'Balcon au soleil', 'B', 8, 0, [], {}]];
  return { o, pose, H, lun };
};
export const remplis = (auj, LOGOS) => {
  const { o, pose, H, lun } = exemples(auj);
  H.forEach(([id, nom, coul, ico, n, jours, plusF], i) => pose('h', id, { nom, coul, ico: LOGOS[ico][1], but: [[lun, n]], jours: [[lun, jours]], ordre: i + 1, debut: lun, ...plusF }));
  [['Arroser les plantes', 0], ['Commander des graines', 0], ['Rendre le livre à la bibliothèque', 0], ['Imprimer les partitions', 1], ['Réparer le vélo', 2], ['Trier le garage', -1], ['Choisir une couleur pour la clôture', null]].forEach(([nom, d], i) => pose('t', 'ex' + i, { nom, jour: d === null ? 'x' : plus(auj, d), orig: d === null ? 'x' : plus(auj, d), src: 'Exemple', ordre: i + 1 }));
  [[0, '9 h 30', 'Marché aux plantes'], [0, '14 h 00', 'Atelier poterie'], [1, '10 h 00', 'Coiffeur'], [3, '18 h 30', 'Répétition de la chorale']].forEach(([d, h, t], i) => pose('r', 'ex' + i, { jour: plus(auj, d), h, t }));
  pose('l', 'ex1', { nom: 'Pique-nique', vue: 'oui', ordre: 1 }); pose('l', 'ex2', { nom: 'Idées de dimanche', vue: 'non', ordre: 2 });
  [['ex1', 'Nappe', true], ['ex1', 'Gourde'], ['ex1', 'Fruits'], ['ex1', 'Jeu de cartes'], ['ex2', 'Musée'], ['ex2', 'Tarte aux pommes']].forEach(([l, t, f], i) => pose('e', 'ex' + i, { l, t, f: f || null, ordre: i + 1 }));
  [-79, -51, -22].forEach((d) => { for (let i = 0; i < 6; i++) o['c/' + plus(auj, d + i) + '/R'] = true; });
  o['c/' + plus(auj, -22) + '/doul'] = 'Légères';
  return o;
};
