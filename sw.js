const APP = 'cielo-app', ARCHIVOS = ['./', 'index.html', 'estilo.css', 'datos.js', 'astro.js', 'app.js', 'icono.svg', 'manifest.webmanifest'];
self.addEventListener('install', e => e.waitUntil(caches.open(APP).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
// Primero internet, para recibir mejoras; sin señal, o si tarda más de 3 segundos, la copia guardada.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const red = fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); e.waitUntil(caches.open(APP).then(c => c.put(e.request, k))); } return r; });
  e.respondWith(caches.open(APP).then(c => c.match(e.request, { ignoreSearch: true })).then(copia => copia
    ? Promise.race([red.catch(() => copia), new Promise(r => setTimeout(r, 3000, copia))]) : red));
});
