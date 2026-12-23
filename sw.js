// Service worker do app completo (Marketing GLP / Expedição GLP): deixa o app instalável
// e guarda a página e as bibliotecas para abrir sem internet. Publicado como /estoquemarketing/sw.js.
// O app dos conferentes (/expedicao/) tem o seu próprio service worker e não passa por este.
const CACHE = 'marketing-glp-v1';
const LOCAIS = ['./', './icones/manifest.webmanifest', './icones/icone-192.png', './icones/icone-512.png', './icones/icone-180.png'];
const LIBS = [
  'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',
  'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js',
  'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE)
    .then((c) => c.addAll(LOCAIS).then(() => Promise.all(LIBS.map((u) => c.add(u).catch(() => {})))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((ks) => Promise.all(ks.filter((k) => k.startsWith('marketing-glp-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Página: rede primeiro (pega sempre a versão publicada) e cache só sem internet.
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then((r) => {
      if (r.ok) { const c = r.clone(); caches.open(CACHE).then((k) => k.put('./', c)); }
      return r;
    }).catch(() => caches.match('./')));
    return;
  }
  // Bibliotecas e fontes com versão fixa: cache primeiro.
  if (/(^|\.)(cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|fonts\.gstatic\.com)$/.test(url.hostname)) {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((r) => {
      if (r.ok || r.type === 'opaque') { const c = r.clone(); caches.open(CACHE).then((k) => k.put(req, c)); }
      return r;
    })));
    return;
  }
  // Demais (ícones, manifesto, CSS das fontes): rede primeiro, cache sem internet.
  if (url.origin === location.origin || url.hostname === 'fonts.googleapis.com') {
    e.respondWith(fetch(req).then((r) => {
      if (r.ok) { const c = r.clone(); caches.open(CACHE).then((k) => k.put(req, c)); }
      return r;
    }).catch(() => caches.match(req)));
  }
});
