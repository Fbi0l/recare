// Service worker do re:care: deixa o app funcionando offline.
// Ao publicar uma mudança, aumente VERSAO para os aparelhos baixarem os arquivos novos.
const VERSAO = 'recare-v1';

const ARQUIVOS = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/favicon.ico',
  '/css/fontes.css',
  '/css/styles.css',
  '/css/extras.css',
  '/js/app.js',
  '/js/ui.js',
  '/js/icones.js',
  '/js/estado.js',
  '/js/rotas.js',
  '/js/telas.js',
  '/js/dados.js',
  '/js/sons.js',
  '/js/instalar.js',
  '/img/recare-mascot.webp',
  '/img/pause.jpg',
  '/fonts/dm-sans-latin.woff2',
  '/fonts/dm-sans-latin-ext.woff2',
  '/fonts/manrope-latin.woff2',
  '/fonts/manrope-latin-ext.woff2',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/icon-maskable-192.png',
  '/icons/icon-maskable-512.png',
  '/icons/apple-touch-icon.png',
  '/icons/favicon-96.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(VERSAO).then((cache) => cache.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((nomes) => Promise.all(nomes.filter((n) => n !== VERSAO).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return; // links externos (CAPS, CVV) seguem direto

  // Páginas: tenta a rede (versão mais nova) e, sem internet, usa o app guardado.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((resp) => {
          if (resp.ok) caches.open(VERSAO).then((c) => c.put('/index.html', resp.clone()));
          return resp.ok ? resp : caches.match('/index.html');
        })
        .catch(() => caches.match('/index.html')),
    );
    return;
  }

  // Arquivos: responde do cache na hora e atualiza em segundo plano.
  event.respondWith(
    caches.open(VERSAO).then(async (cache) => {
      const guardado = await cache.match(request);
      const daRede = fetch(request)
        .then((resp) => { if (resp.ok) cache.put(request, resp.clone()); return resp; })
        .catch(() => guardado);
      return guardado || daRede;
    }),
  );
});
