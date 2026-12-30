'use strict';
// Garde le programme sur le téléphone, pour l'ouvrir sans réseau.
// Changer VERSION à chaque envoi, sinon le téléphone garde l'ancienne.
const VERSION = 'carnet-0.1';
const FICHIERS = ['./', 'index.html', 'style.css', 'app.js', 'moteur.js', 'ecrans.js', 'coffre.js', 'donnees.js', 'dates.js', 'cycle.js', 'habitudes.js', 'exemples.js', 'communs.js', 'version.js', 'vue-jour.js', 'vue-semaine.js', 'vue-listes.js', 'vue-cycle.js', 'vue-suivi.js', 'vue-objectifs.js', 'vue-reglages.js', 'manifest.webmanifest', 'icone-192.png', 'icone-512.png', 'fraunces.woff2', 'figtree-400.woff2', 'figtree-500.woff2', 'figtree-600.woff2'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FICHIERS.map((f) => new Request(f, { cache: 'reload' }))))); });
self.addEventListener('message', (e) => { if (e.data === 'installe') self.skipWaiting(); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((L) => Promise.all(L.filter((k) => /^(carnet|essai)-/.test(k) && k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then((c) => c.match(e.request, { ignoreSearch: true })).then((r) => r || fetch(e.request)));
});
