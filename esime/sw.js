/* SIAEF_APP_SW_V1 — guarda la app en el teléfono para que abra al instante y sin señal.
   La versión cambia con cada construcción (construir_app.py). */
var VERSION = 'SIAEF_PWA_UI_V35-5721fa34', PREF = 'siaef-app' + '_esime' + '-', CACHE = PREF + VERSION, ARCHIVOS = ['./', './index.html', './manifest.webmanifest', './icono-192.png', './icono-512.png'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ARCHIVOS); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf(PREF) === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;   // las llamadas al script van directo
  if (u.pathname.slice(new URL(self.registration.scope).pathname.length).indexOf('/') >= 0) return;   // otra app (p. ej. esime/) tiene lo suyo
  var clave = u.pathname.endsWith('/') || u.pathname.endsWith('/index.html') ? './index.html' : e.request;
  e.respondWith(caches.open(CACHE).then(function (c) {
    return c.match(clave).then(function (guardado) {
      var red = fetch(e.request).then(function (r) { if (r && r.ok) c.put(clave, r.clone()); return r; }).catch(function () { return guardado; });
      return guardado || red;   // al instante desde el teléfono; se actualiza por detrás para la próxima vez
    });
  }));
});
