/* Service Worker complementar da Bercali Store:
 * - Nunca faz cache a pedidos Supabase (REST, RPC, Auth, Realtime, Storage), /api/* nem links WhatsApp (wa.me).
 * - Nunca serve index.html nem JS/CSS antigos após um novo deploy (navegação usa sempre cache: 'no-store').
 * - Faz cache apenas à página offline.html para quando o cliente estiver realmente sem ligação.
 * - Ativa imediatamente (skipWaiting + clientsClaim) e limpa caches antigos (bercali-* e workbox-* obsoletos).
 */

const OFFLINE_CACHE_NAME = 'bercali-offline-v3';
const ALLOWED_BERCALI_CACHES = new Set([
  OFFLINE_CACHE_NAME,
  'bercali-static-brand-assets',
  'bercali-google-fonts-stylesheets',
  'bercali-google-fonts-webfonts',
]);

function isBypassedRealtimeOrExternalRequest(url) {
  const host = url.hostname.toLowerCase();
  const path = url.pathname.toLowerCase();

  // Nunca interferir com rotas de API do servidor (ex.: pesquisa por imagem)
  if (url.origin === self.location.origin && path.startsWith('/api/')) {
    return true;
  }

  // Nunca interferir com redirecionamentos WhatsApp nem eventos de marketing
  if (
    host === 'wa.me' ||
    host.endsWith('.wa.me') ||
    host === 'whatsapp.com' ||
    host.endsWith('.whatsapp.com') ||
    host === 'connect.facebook.net' ||
    host.endsWith('.facebook.com')
  ) {
    return true;
  }

  // Nunca fazer cache ao Supabase (produtos, preços, stock, configurações, RPC, storage)
  if (
    host.endsWith('.supabase.co') ||
    host.endsWith('.supabase.in') ||
    path.includes('/rest/v1/') ||
    path.includes('/rpc/') ||
    path.includes('/storage/v1/') ||
    path.includes('/auth/v1/') ||
    path.includes('/realtime/v1/')
  ) {
    return true;
  }

  return false;
}

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches
      .open(OFFLINE_CACHE_NAME)
      .then((cache) => cache.add(new Request('/offline.html', { cache: 'reload' })))
      .catch(() => undefined)
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      try {
        const keys = await caches.keys();
        await Promise.all(
          keys.map((key) => {
            if (key.startsWith('bercali-') && !ALLOWED_BERCALI_CACHES.has(key)) {
              return caches.delete(key);
            }
            // Limpa quaisquer caches antigos de runtime do Vite/Workbox
            if (key.startsWith('bercali-runtime') || key.startsWith('bercali-pages')) {
              return caches.delete(key);
            }
            return Promise.resolve(false);
          })
        );
      } catch {
        // Ignora erro na limpeza de caches
      }
      if (self.clients && typeof self.clients.claim === 'function') {
        await self.clients.claim();
      }
    })()
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') {
    return;
  }

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }

  if (isBypassedRealtimeOrExternalRequest(url)) {
    return;
  }

  // Navegação HTML da própria loja: busca sempre a versão mais recente na rede (no-store).
  // Apenas mostra offline.html se a rede falhar realmente.
  if (
    request.mode === 'navigate' &&
    url.origin === self.location.origin &&
    url.pathname !== '/sw.js' &&
    url.pathname !== '/sw-custom.js' &&
    url.pathname !== '/manifest.webmanifest'
  ) {
    event.respondWith(
      (async () => {
        try {
          return await fetch(request, { cache: 'no-store' });
        } catch {
          const offlinePage =
            (await caches.match('/offline.html', { ignoreSearch: true })) ||
            (await caches.open(OFFLINE_CACHE_NAME).then((c) => c.match('/offline.html')));
          if (offlinePage) {
            return offlinePage;
          }
          return new Response(
            '<!doctype html><html lang="pt"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="color-scheme" content="light"><meta name="theme-color" content="#FFFFFF"><title>Sem ligação à internet</title></head><body style="background:#FAFAF8;color:#171717;font-family:sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;min-height:100dvh;padding:24px;text-align:center"><div><h1>Sem ligação à internet</h1><p style="color:#5B5B57;margin-top:8px">Verifica a tua ligação e tenta novamente.</p><button onclick="location.reload()" style="margin-top:16px;min-height:44px;padding:0 20px;border:0;border-radius:12px;background:#FF8A00;color:#0A0A0A;font-weight:700;cursor:pointer">Recarregar</button></div></body></html>',
            {
              status: 200,
              headers: { 'Content-Type': 'text/html; charset=utf-8' },
            }
          );
        }
      })()
    );
  }
});
