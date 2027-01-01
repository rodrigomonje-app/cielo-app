// El publicador reemplaza la versión: al cambiar, el teléfono baja la app completa de una vez y nunca mezcla archivos viejos y nuevos.
const VERSION = '20270101-140758', APP = 'cielo-' + VERSION;
const ARCHIVOS = ['./', 'index.html', 'estilo.css', 'datos.js', 'astro.js', 'app.js', 'icono.svg', 'icono-192.png', 'icono-512.png', 'manifest.webmanifest'];
self.addEventListener('install', e => e.waitUntil(caches.open(APP).then(c => c.addAll(ARCHIVOS.map(a => new Request(a, { cache: 'reload' })))).then(() => self.skipWaiting())));
// Senderos comparte este almacén: solo se borra lo de Cielo.
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('cielo-') && n !== APP).map(n => caches.delete(n)))).then(() => self.clients.claim())));
// Abre desde la copia guardada: al instante y sin señal.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(APP).then(c => c.match(e.request, { ignoreSearch: true })).then(copia => copia || fetch(e.request)));
});