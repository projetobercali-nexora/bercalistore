# 1. Visão geral

## Stack e bibliotecas (do `package.json`, sem chaves)

- **Runtime / UI**: React `^19.0.1`, React DOM `^19.0.1`, React Router DOM `^7.18.4`
- **Estilos e Ícones**: Tailwind CSS `^4.3.3` (`@tailwindcss/vite` `^4.3.3`), Autoprefixer `^10.4.21`, Lucide React `^0.546.0`
- **Build, Linguagem e PWA**: Vite `^8.3.0`, `@vitejs/plugin-react` `^6.1.1`, TypeScript `^7.0.2`, `vite-plugin-pwa` `^2.0.0`, esbuild `^0.25.0`, tsx `^4.21.0`
- **Dependências de dados / tipagem**: `@supabase/supabase-js` `^2.118.0`, `@types/node` `^22.14.0`, `@types/react` `^19.3.0`, `@types/react-dom` `^19.3.0`
- **Nota de higienização**: Todos os valores de chaves, tokens, URLs de base de dados, variáveis de ambiente e ligações externas presentes no código foram substituídos por `XXXX`; ficheiros `.env*`, `node_modules`, ficheiros binários e scripts SQL de base de dados não foram incluídos.

## Árvore completa de ficheiros e pastas

```text
.
├── index.html
├── metadata.json
├── package.json
├── tsconfig.json
├── vercel.json
├── vite.config.ts
├── public/
│   ├── apple-touch-icon.png            (binário - omitido)
│   ├── manifest.webmanifest
│   ├── offline.html
│   ├── pwa-192x192.png                 (binário - omitido)
│   ├── pwa-512x512.png                 (binário - omitido)
│   ├── pwa-maskable-512x512.png        (binário - omitido)
│   ├── sw-custom.js
│   ├── assets/
│   │   └── aistudio/                   (binários/documentos originais - omitidos)
│   └── demo-media/                     (média de demonstração - omitida)
└── src/
    ├── App.tsx
    ├── index.css
    ├── main.tsx
    ├── components/
    │   ├── BrandLogo.tsx
    │   ├── CartToast.tsx
    │   ├── CategoryList.tsx
    │   ├── CheckoutForm.tsx
    │   ├── CookieConsentBanner.tsx
    │   ├── Footer.tsx
    │   ├── Header.tsx
    │   ├── InstallPrompt.tsx
    │   ├── MobileNavigation.tsx
    │   ├── OfflineFallback.tsx
    │   ├── OrderSummary.tsx
    │   ├── PWADiagnosticsPanel.tsx
    │   ├── PWAInstallAction.tsx
    │   ├── ProductCard.tsx
    │   ├── ProductGallery.tsx
    │   ├── ProductGrid.tsx
    │   ├── SearchBar.tsx
    │   ├── SpeedLinesDivider.tsx
    │   ├── StoreStatusBanner.tsx
    │   ├── WhatsAppCheckoutButton.tsx
    ├── config/
    │   ├── store.ts
    ├── context/
    │   ├── CartContext.tsx
    │   ├── CatalogContext.tsx
    ├── data/
    │   ├── products.ts
    ├── hooks/
    │   ├── useDebouncedValue.ts
    │   ├── useOnlineStatus.ts
    │   ├── usePWAInstall.ts
    ├── lib/
    │   ├── supabase.ts
    ├── pages/
    │   ├── CartPage.tsx
    │   ├── CatalogPage.tsx
    │   ├── CategoriesPage.tsx
    │   ├── CheckoutPage.tsx
    │   ├── HomePage.tsx
    │   ├── LegalPage.tsx
    │   ├── NotFoundPage.tsx
    │   ├── ProductDetailPage.tsx
    │   ├── StoreInfoPage.tsx
    ├── services/
    │   ├── storefrontApi.ts
    ├── types/
    │   ├── store.ts
    └── utils/
        ├── cart.ts
        ├── catalog.ts
        ├── checkout.ts
        ├── format.ts
        ├── metaPixel.test.ts
        ├── metaPixel.ts
        ├── publicMessages.test.ts
        ├── publicMessages.ts
        ├── pwa.test.ts
        ├── pwa.ts
        ├── store.test.ts
        ├── supabaseMapper.ts
```

# 2. Código completo

## package.json

```json
{
  "name": "react-example",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite --port=3000 --host=0.0.0.0",
    "build": "vite build",
    "preview": "vite preview",
    "clean": "rm -rf dist server.js",
    "lint": "tsc --noEmit"
  },
  "dependencies": {
    "@supabase/supabase-js": "^2.118.0",
    "@tailwindcss/vite": "^4.3.3",
    "@vitejs/plugin-react": "^6.1.1",
    "lucide-react": "^0.546.0",
    "react": "^19.0.1",
    "react-dom": "^19.0.1",
    "react-router-dom": "^7.18.4",
    "vite": "^8.3.0"
  },
  "devDependencies": {
    "@types/node": "^22.14.0",
    "@types/react": "^19.3.0",
    "@types/react-dom": "^19.3.0",
    "autoprefixer": "^10.4.21",
    "esbuild": "^0.25.0",
    "tailwindcss": "^4.3.3",
    "tsx": "^4.21.0",
    "typescript": "^7.0.2",
    "vite-plugin-pwa": "^2.0.0"
  }
}
```

## tsconfig.json

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "experimentalDecorators": true,
    "useDefineForClassFields": false,
    "module": "ESNext",
    "types": ["vite/client", "vite-plugin-pwa/client"],
    "lib": [
      "ES2022",
      "DOM",
      "DOM.Iterable"
    ],
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "isolatedModules": true,
    "moduleDetection": "force",
    "allowJs": true,
    "jsx": "react-jsx",
    "paths": {
      "@/*": [
        "./*"
      ]
    },
    "allowImportingTsExtensions": true,
    "noEmit": true
  },
  "exclude": ["dist"]
}
```

## vite.config.ts

```ts
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';
import {VitePWA} from 'vite-plugin-pwa';

function stripQuotes(value: string): string {
  let current = value.trim();
  while (
    current.length >= 2 &&
    ((current.startsWith('"') && current.endsWith('"')) ||
      (current.startsWith("'") && current.endsWith("'")) ||
      (current.startsWith('`') && current.endsWith('`')))
  ) {
    current = current.slice(1, -1).trim();
  }
  return current;
}

function cleanEnvValue(raw: string | undefined): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const cleaned = stripQuotes(raw.replace(/[\u200B-\u200D\uFEFF]/g, ''));
  if (!cleaned) return undefined;
  const lower = cleaned.toLowerCase();
  if (lower === 'undefined' || lower === 'null') return undefined;
  return cleaned;
}

function normalizeBuildSupabaseUrl(rawUrl: string | undefined): string | undefined {
  const initial = cleanEnvValue(rawUrl);
  if (!initial) return undefined;

  let cleaned = stripQuotes(
    initial.replace(/^(?:XXXX_)?XXXX\s*=\s*/i, '')
  ).replace(/\s+/g, '');

  if (!cleaned) return undefined;

  if (/^[a-z0-9]{20}$/.test(cleaned)) {
    cleaned = `XXXX`;
  } else if (
    !/^https?:\/\//i.test(cleaned) &&
    /^[a-z0-9-]+\.supabase\.(co|in)(\/.*)?$/i.test(cleaned)
  ) {
    cleaned = `XXXX`;
  }

  cleaned = cleaned
    .replace(/\/+$/, '')
    .replace(/\/(?:rest|auth|storage)\/v1$/i, '')
    .replace(/\/+$/, '');

  return cleaned || undefined;
}

function cleanBuildSupabaseKey(rawKey: string | undefined): string | undefined {
  const initial = cleanEnvValue(rawKey);
  if (!initial) return undefined;

  const afterKeyEq = stripQuotes(
    initial.replace(
      /^(?:XXXX_)?XXXX_KEY\s*=\s*/i,
      ''
    )
  );
  const withoutPrefix = stripQuotes(afterKeyEq.replace(/^Bearer\s+/i, '')).replace(/\s+/g, '');

  if (!withoutPrefix) return undefined;
  const lower = withoutPrefix.toLowerCase();
  if (lower === 'undefined' || lower === 'null') return undefined;
  return withoutPrefix;
}

function isSafePublicSupabaseKey(rawKey: string | undefined): boolean {
  const key = cleanBuildSupabaseKey(rawKey);
  if (!key) return false;
  if (key.startsWith('XXXX_')) return false;
  if (key.startsWith('XXXX_')) return key.length > 20;

  const parts = key.split('.');
  if (parts.length === 3 && parts[0] && parts[1] && parts[2]) {
    try {
      const payloadJson = Buffer.from(parts[1], 'base64url').toString('utf-8');
      const payload = JSON.parse(payloadJson) as Record<string, unknown>;
      return payload.role !== 'service_role' && payload.role !== 'supabase_admin';
    } catch {
      return false;
    }
  }
  return false;
}

function resolveBuildTimePublicSupabaseEnv(allEnv: Record<string, string | undefined>) {
  const urlCandidates = [
    'XXXX',
    'XXXX',
    'XXXX',
    'XXXX',
    'XXXX',
  ];
  const keyCandidates = [
    'XXXX',
    'XXXX',
    'XXXX',
    'XXXX',
    'XXXX',
    'XXXX',
    'XXXX',
    'XXXX',
    'XXXX',
    'XXXX',
    'XXXX',
    'XXXX',
  ];

  let url = '';
  for (const name of urlCandidates) {
    const val = normalizeBuildSupabaseUrl(allEnv[name]);
    if (val && /^https:\/\/|^http:\/\/localhost\b/i.test(val)) {
      url = val;
      break;
    }
  }

  let publicKey = '';
  for (const name of keyCandidates) {
    const val = cleanBuildSupabaseKey(allEnv[name]);
    if (val && isSafePublicSupabaseKey(val)) {
      publicKey = val;
      break;
    }
  }

  return {url, publicKey};
}

export default defineConfig(({mode}) => {
  const fileEnv = loadEnv(mode, process.cwd(), '');
  const mergedEnv: Record<string, string | undefined> = {...fileEnv, ...process.env};
  const resolvedSupabase = resolveBuildTimePublicSupabaseEnv(mergedEnv);

  return {
    envPrefix: ['XXXX'],
    define: {
      XXXX: JSON.stringify(resolvedSupabase.url),
      XXXX: JSON.stringify(resolvedSupabase.publicKey),
    },
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'prompt',
        manifest: false,
        workbox: {
          clientsClaim: true,
          cleanupOutdatedCaches: true,
          importScripts: ['/sw-custom.js'],
          maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
          // Precache leve e rápido (~150 KB) apenas para JS/CSS essenciais, ícone 192x192 e offline.html,
          // evitando que imagens pesadas bloqueiem a instalação do Service Worker em redes móveis.
          // Nunca faz cache a pedidos Supabase para garantir produtos, preços, stock e definições em tempo real.
          globPatterns: ['**/*.{js,css,ico,svg,woff,woff2}', 'pwa-192x192.png', 'offline.html'],
          globIgnores: [
            '**/Manual_de_Marca_*',
            '**/Paste_*',
            'assets/aistudio/**',
            'demo-media/**',
            'sw-custom.js',
            'manifest.webmanifest',
          ],
          navigateFallback: null,
          runtimeCaching: [
            {
              urlPattern: ({url, sameOrigin}) =>
                sameOrigin &&
                /^\/(?:pwa-.*\.png|apple-touch-icon\.png|assets\/aistudio\/.*\.png)$/i.test(
                  url.pathname
                ),
              handler: 'CacheFirst',
              options: {
                cacheName: 'bercali-static-brand-assets',
                expiration: {
                  maxEntries: 15,
                  maxAgeSeconds: 60 * 60 * 24 * 30,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'StaleWhileRevalidate',
              options: {
                cacheName: 'bercali-google-fonts-stylesheets',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 30,
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'bercali-google-fonts-webfonts',
                expiration: {
                  maxEntries: 20,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
          ],
        },
        devOptions: {
          enabled: false,
        },
      }),
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via XXXX env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.XXXX !== 'true',
      // Disable file watching when XXXX is true to save CPU during agent edits.
      watch: process.env.XXXX === 'true' ? null : {},
    },
  };
});
```

## vercel.json

```json
{
  "headers": [
    {
      "source": "/sw.js",
      "headers": [
        {
          "key": "Content-Type",
          "value": "application/javascript; charset=utf-8"
        },
        {
          "key": "Cache-Control",
          "value": "no-cache, no-store, must-revalidate"
        },
        {
          "key": "Service-Worker-Allowed",
          "value": "/"
        }
      ]
    },
    {
      "source": "/sw-custom.js",
      "headers": [
        {
          "key": "Content-Type",
          "value": "application/javascript; charset=utf-8"
        },
        {
          "key": "Cache-Control",
          "value": "no-cache, no-store, must-revalidate"
        }
      ]
    },
    {
      "source": "/workbox-(.*)",
      "headers": [
        {
          "key": "Content-Type",
          "value": "application/javascript; charset=utf-8"
        },
        {
          "key": "Cache-Control",
          "value": "public, max-age=31536000, immutable"
        }
      ]
    },
    {
      "source": "/manifest.webmanifest",
      "headers": [
        {
          "key": "Content-Type",
          "value": "application/manifest+json; charset=utf-8"
        },
        {
          "key": "Cache-Control",
          "value": "no-cache"
        }
      ]
    },
    {
      "source": "/pwa-(.*)\\.png",
      "headers": [
        {
          "key": "Content-Type",
          "value": "image/png"
        },
        {
          "key": "Cache-Control",
          "value": "public, max-age=86400"
        }
      ]
    },
    {
      "source": "/apple-touch-icon.png",
      "headers": [
        {
          "key": "Content-Type",
          "value": "image/png"
        },
        {
          "key": "Cache-Control",
          "value": "public, max-age=86400"
        }
      ]
    },
    {
      "source": "/index.html",
      "headers": [
        {
          "key": "Cache-Control",
          "value": "no-cache"
        }
      ]
    },
    {
      "source": "/offline.html",
      "headers": [
        {
          "key": "Cache-Control",
          "value": "no-cache"
        }
      ]
    },
    {
      "source": "/assets/(.*)",
      "headers": [
        {
          "key": "Cache-Control",
          "value": "public, max-age=31536000, immutable"
        }
      ]
    }
  ],
  "rewrites": [
    {
      "source": "/((?!assets/|demo-media/|pwa-.*\\.png|apple-touch-icon\\.png|favicon\\.ico|offline\\.html|manifest\\.webmanifest|sw\\.js|sw-custom\\.js|registerSW\\.js|workbox-.*\\.js).*)",
      "destination": "/index.html"
    }
  ]
}
```

## metadata.json

```json
{
  "name": "Bercali Store",
  "description": "Loja virtual da Bercali Store em Angola. O futuro das compras começa aqui.",
  "requestFramePermissions": [],
  "majorCapabilities": ["MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API"]
}
```

## index.html

```html
<!doctype html>
<html lang="pt-AO">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <title>Bercali Store — O futuro das compras começa aqui.</title>
    <meta name="description" content="Loja virtual da Bercali Store em Angola. O futuro das compras começa aqui." />
    <meta property="og:title" content="Bercali Store — O futuro das compras começa aqui." />
    <meta property="og:description" content="Loja virtual da Bercali Store em Angola. O futuro das compras começa aqui." />
    <meta property="og:type" content="website" />
    <meta property="og:image" content="/assets/aistudio/file_00000000d4ac8243a4a41ff6e2cc5b63_b707e5fc.png" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="application-name" content="Bercali" />
    <meta name="color-scheme" content="light" />
    <meta name="theme-color" content="#FFFFFF" />
    <meta name="mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-status-bar-style" content="default" />
    <meta name="apple-mobile-web-app-title" content="Bercali" />
    <link rel="manifest" href="/manifest.webmanifest" />
    <link rel="icon" type="image/png" sizes="192x192" href="/pwa-192x192.png" />
    <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
    <script>
      (function () {
        var state = (window.__bercaliPwa = window.__bercaliPwa || {
          deferredPrompt: null,
          promptReceived: false,
          promptReceivedAt: null,
          appInstalled: false,
          listenersAttached: false,
        });
        window.__bercaliDeferredInstallPrompt = state.deferredPrompt;
        window.__bercaliAppInstalled = state.appInstalled;

        if (state.listenersAttached) {
          return;
        }
        state.listenersAttached = true;

        window.addEventListener('beforeinstallprompt', function (event) {
          event.preventDefault();
          if (state.deferredPrompt === event) {
            return;
          }
          state.deferredPrompt = event;
          state.promptReceived = true;
          state.promptReceivedAt = Date.now();
          window.__bercaliDeferredInstallPrompt = event;
          window.dispatchEvent(new CustomEvent('bercali:pwa-prompt-captured'));
        });

        window.addEventListener('appinstalled', function () {
          state.appInstalled = true;
          state.deferredPrompt = null;
          window.__bercaliAppInstalled = true;
          window.__bercaliDeferredInstallPrompt = null;
          try {
            window.localStorage.setItem('bercali_pwa_ever_installed', '1');
          } catch (_err) {
            // Ignora restrições de armazenamento privado
          }
          window.dispatchEvent(new CustomEvent('bercali:pwa-installed'));
        });
      })();
    </script>
    <link rel="preconnect" href="XXXX" />
    <link rel="preconnect" href="XXXX" crossorigin />
    <link href="XXXX" rel="stylesheet" />
  </head>
  <body class="bg-[#FAFAF8] text-[#171717] antialiased selection:bg-[#FF8A00] selection:text-[#0A0A0A]">
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

## public/manifest.webmanifest

```json
{
  "id": "/",
  "name": "Bercali Store",
  "short_name": "Bercali",
  "description": "O futuro das compras começa aqui. Loja virtual da Bercali Store em Angola.",
  "lang": "pt-AO",
  "dir": "ltr",
  "start_url": "/",
  "scope": "/",
  "display": "standalone",
  "theme_color": "#FFFFFF",
  "background_color": "#FAFAF8",
  "orientation": "any",
  "categories": ["shopping", "lifestyle"],
  "icons": [
    {
      "src": "/pwa-192x192.png",
      "sizes": "192x192",
      "type": "image/png",
      "purpose": "any"
    },
    {
      "src": "/pwa-512x512.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "any"
    },
    {
      "src": "/pwa-maskable-512x512.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "maskable"
    }
  ]
}
```

## public/offline.html

```html
<!doctype html>
<html lang="pt">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <title>Sem ligação à internet — Bercali Store</title>
    <meta name="color-scheme" content="light" />
    <meta name="theme-color" content="#FFFFFF" />
    <style>
      * { box-sizing: border-box; margin: 0; padding: 0; }
      html { color-scheme: light; }
      body {
        min-height: 100dvh;
        background: #FAFAF8;
        color: #171717;
        font-family: 'Poppins', -apple-system, BlinkMacSystemFont, sans-serif;
        display: flex;
        align-items: center;
        justify-content: center;
        padding:
          max(24px, env(safe-area-inset-top, 0px))
          max(24px, env(safe-area-inset-right, 0px))
          max(24px, env(safe-area-inset-bottom, 0px))
          max(24px, env(safe-area-inset-left, 0px));
      }
      .card {
        max-width: 440px;
        width: 100%;
        background: #FFFFFF;
        border: 1px solid #E7E5E0;
        box-shadow: 0 1px 3px rgba(23, 23, 23, 0.05);
        border-radius: 16px;
        padding: 32px 24px;
        text-align: center;
      }
      .logo-wrap {
        margin-bottom: 18px;
        display: flex;
        justify-content: center;
      }
      .logo-wrap img {
        width: 96px;
        height: 96px;
        padding: 10px;
        background: #0A0A0A;
        border-radius: 16px;
        object-fit: contain;
      }
      h1 {
        font-family: 'Montserrat', sans-serif;
        font-size: 22px;
        font-weight: 800;
        color: #171717;
        margin-bottom: 12px;
      }
      p {
        color: #5B5B57;
        font-size: 15px;
        line-height: 1.55;
        margin-bottom: 24px;
      }
      a, button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 100%;
        min-height: 48px;
        border-radius: 10px;
        border: none;
        background: linear-gradient(135deg, #FF8A00 0%, #FFC400 100%);
        color: #0A0A0A;
        font-family: 'Montserrat', sans-serif;
        font-weight: 700;
        font-size: 14px;
        text-transform: uppercase;
        text-decoration: none;
        cursor: pointer;
      }
    </style>
  </head>
  <body>
    <main class="card">
      <div class="logo-wrap">
        <img src="/pwa-192x192.png" width="120" height="120" alt="Bercali Store — O futuro das compras começa aqui." />
      </div>
      <h1>Sem ligação à internet</h1>
      <p>
        Verifica a tua ligação Wi-Fi ou dados móveis e tenta novamente para ver os produtos e preços atualizados em tempo real.
      </p>
      <button type="button" onclick="window.location.reload()">Tentar novamente</button>
    </main>
  </body>
</html>
```

## public/sw-custom.js

```js
/* Service Worker complementar da Bercali Store:
 * - Nunca faz cache a pedidos Supabase (REST, RPC, Auth, Realtime, Storage) nem a links WhatsApp (wa.me).
 * - Faz cache apenas à estrutura da aplicação (HTML/App Shell + página offline.html).
 * - Limpa caches antigos ao ativar e só assume controlo quando o utilizador aceita atualizar.
 */

const OFFLINE_CACHE_NAME = 'bercali-offline-v2';
const ALLOWED_BERCALI_CACHES = new Set([
  OFFLINE_CACHE_NAME,
  'bercali-static-brand-assets',
  'bercali-google-fonts-stylesheets',
  'bercali-google-fonts-webfonts',
]);

function isBypassedRealtimeOrExternalRequest(url) {
  const host = url.hostname.toLowerCase();
  const path = url.pathname.toLowerCase();

  // Nunca interferir com redirecionamentos WhatsApp nem eventos de marketing
  if (
    host === 'XXXX' ||
    host.endsWith('XXXX') ||
    host === 'XXXX' ||
    host.endsWith('XXXX') ||
    host === 'XXXX' ||
    host.endsWith('XXXX')
  ) {
    return true;
  }

  // Nunca fazer cache ao Supabase (produtos, preços, stock, configurações, RPC, storage)
  if (
    host.endsWith('XXXX') ||
    host.endsWith('XXXX') ||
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
  event.waitUntil(
    caches
      .open(OFFLINE_CACHE_NAME)
      .then((cache) => cache.add(new Request('/offline.html', { cache: 'reload' })))
      .catch(() => undefined)
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.map((key) => {
          if (key.startsWith('bercali-') && !ALLOWED_BERCALI_CACHES.has(key)) {
            return caches.delete(key);
          }
          return Promise.resolve(false);
        })
      )
    )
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

  // Navegação HTML da própria loja: tenta sempre a rede primeiro; sem internet mostra offline.html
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
          return await fetch(request);
        } catch {
          const offlinePage =
            (await caches.match('/offline.html', { ignoreSearch: true })) ||
            (await caches.open(OFFLINE_CACHE_NAME).then((c) => c.match('/offline.html')));
          if (offlinePage) {
            return offlinePage;
          }
          return new Response(
            '<!doctype html><html lang="pt"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="color-scheme" content="light"><meta name="theme-color" content="#FFFFFF"><title>Sem ligação à internet</title></head><body style="background:#FAFAF8;color:#171717;font-family:sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;min-height:100dvh;padding:24px;text-align:center"><div><h1>Sem ligação à internet</h1><p style="color:#5B5B57;margin-top:8px">Verifica a tua ligação e tenta novamente.</p></div></body></html>',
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
```

## src/index.css

```css
@import "tailwindcss";

@theme {
  --font-sans: 'Poppins', -apple-system, BlinkMacSystemFont, sans-serif;
  --font-display: 'Montserrat', -apple-system, BlinkMacSystemFont, sans-serif;

  --color-bercali-black: #0A0A0A;
  --color-bercali-charcoal: #171717;
  --color-bercali-orange: #FF8A00;
  --color-bercali-amber: #FFC400;
  --color-bercali-white: #FFFFFF;
  --color-bercali-gray: #5B5B57;
  --color-bercali-light: #F4F4F2;
  --color-bercali-green: #15803D;
  --color-bercali-red: #B91C1C;
}

:root {
  color-scheme: light;

  --bg-page: #FAFAF8;
  --bg-surface: #FFFFFF;
  --bg-subtle: #F4F4F2;
  --bg-logo-box: #0A0A0A;

  --border-subtle: #E7E5E0;
  --border-input: #D6D3CD;

  --text-primary: #171717;
  --text-secondary: #5B5B57;
  --text-on-accent: #0A0A0A;

  --brand-orange: #FF8A00;
  --brand-yellow: #FFC400;
  --brand-orange-text: #B45309;

  --status-available: #15803D;
  --status-error: #B91C1C;

  --shadow-card: 0 1px 3px rgba(23, 23, 23, 0.05), 0 1px 2px rgba(23, 23, 23, 0.03);
  --shadow-elevated: 0 10px 25px -5px rgba(23, 23, 23, 0.08), 0 4px 10px -4px rgba(23, 23, 23, 0.04);
}

@layer base {
  html {
    color-scheme: light;
    background-color: var(--bg-page);
    color: var(--text-primary);
    font-family: var(--font-sans);
    scroll-behavior: smooth;
    -webkit-text-size-adjust: 100%;
    overflow-x: clip;
  }

  body {
    color-scheme: light;
    background-color: var(--bg-page);
    color: var(--text-primary);
    min-height: 100vh;
    min-height: 100dvh;
    overflow-x: clip;
    line-height: 1.5;
  }

  h1, h2, h3, h4 {
    font-family: var(--font-display);
    text-wrap: balance;
  }

  :focus-visible {
    outline: 2px solid var(--brand-orange);
    outline-offset: 2px;
  }
}

.bg-bercali-gradient {
  background-image: linear-gradient(135deg, #FF8A00 0%, #FFC400 100%);
}

.pb-safe {
  padding-bottom: env(safe-area-inset-bottom, 0px);
}

.pt-safe {
  padding-top: env(safe-area-inset-top, 0px);
}

.px-safe {
  padding-left: env(safe-area-inset-left, 0px);
  padding-right: env(safe-area-inset-right, 0px);
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

## src/main.tsx

```tsx
import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import {registerSW} from 'virtual:pwa-register';
import App from './App.tsx';
import {
  ensurePWAStoreInitialized,
  notifyServiceWorkerStatus,
  notifyServiceWorkerUpdateAvailable,
} from './hooks/usePWAInstall';
import './index.css';

ensurePWAStoreInitialized();

if (typeof window !== 'undefined') {
  window.addEventListener('vite:preloadError', (event) => {
    if (window.location.pathname.startsWith('/finalizar')) return;
    try {
      const reloadKey = 'bercali_chunk_reload_at';
      const lastReload = Number(window.sessionStorage.getItem(reloadKey) || '0');
      if (Date.now() - lastReload < 15_000) return;
      event.preventDefault();
      window.sessionStorage.setItem(reloadKey, String(Date.now()));
      window.location.reload();
    } catch {
      // Ignora em modo restrito de sessionStorage
    }
  });
}

if (import.meta.env.PROD && typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  let userAcceptedUpdate = false;
  let lastUpdateCheckAt = 0;
  const SW_UPDATE_CHECK_THROTTLE_MS = 30_000;

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!userAcceptedUpdate) return;
    if (window.location.pathname.startsWith('/finalizar')) return;
    userAcceptedUpdate = false;
    window.location.reload();
  });

  const updateSW = registerSW({
    immediate: true,
    onNeedRefresh() {
      notifyServiceWorkerUpdateAvailable(async () => {
        if (window.location.pathname.startsWith('/finalizar')) return;
        userAcceptedUpdate = true;
        await updateSW(true);
      });
    },
    onRegisteredSW(_swScriptUrl, registration) {
      notifyServiceWorkerStatus(Boolean(registration));
      if (!registration) return;

      const checkForUpdate = () => {
        const now = Date.now();
        if (now - lastUpdateCheckAt < SW_UPDATE_CHECK_THROTTLE_MS) return;
        lastUpdateCheckAt = now;
        void registration.update().catch(() => {
          // Ignora falhas de rede ao verificar atualização do Service Worker
        });
      };

      checkForUpdate();

      window.addEventListener('focus', checkForUpdate);
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
          checkForUpdate();
        }
      });
    },
    onRegisterError() {
      notifyServiceWorkerStatus(false);
    },
  });
} else if (!import.meta.env.PROD && typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  // No ambiente de pré-visualização/desenvolvimento nunca mantém Service Worker ativo
  void navigator.serviceWorker
    .getRegistrations()
    .then((registrations) => Promise.all(registrations.map((reg) => reg.unregister())))
    .catch(() => undefined);
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
```

## src/App.tsx

```tsx
import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { CartToast } from './components/CartToast';
import { CookieConsentBanner } from './components/CookieConsentBanner';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { InstallPrompt } from './components/InstallPrompt';
import { MobileNavigation } from './components/MobileNavigation';
import { OfflineFallback } from './components/OfflineFallback';
import { PWADiagnosticsPanel } from './components/PWADiagnosticsPanel';
import { StoreStatusBanner } from './components/StoreStatusBanner';
import { CartProvider } from './context/CartContext';
import { CatalogProvider } from './context/CatalogContext';
import { CartPage } from './pages/CartPage';
import { CatalogPage } from './pages/CatalogPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { StoreInfoPage } from './pages/StoreInfoPage';

const ProductDetailPage = lazy(() =>
  import('./pages/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage }))
);
const CheckoutPage = lazy(() =>
  import('./pages/CheckoutPage').then((m) => ({ default: m.CheckoutPage }))
);
const LegalPage = lazy(() =>
  import('./pages/LegalPage').then((m) => ({ default: m.LegalPage }))
);

const ScrollToTopOnNavigate: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const RouteLoadingFallback: React.FC = () => (
  <div
    role="status"
    aria-label="A carregar página"
    className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 min-h-[60dvh] animate-pulse space-y-4"
  >
    <div className="h-7 w-40 rounded-lg bg-[var(--bg-subtle)]" />
    <div className="h-64 w-full rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)]" />
  </div>
);

export function App() {
  return (
    <BrowserRouter>
      <CatalogProvider>
        <CartProvider>
          <ScrollToTopOnNavigate />
          <div className="flex min-h-dvh flex-col bg-[var(--bg-page)] text-[var(--text-primary)] px-safe">
            <a
              href="#conteudo-principal"
              className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-[var(--brand-orange)] focus:px-4 focus:py-2 focus:font-display focus:text-xs focus:font-bold focus:text-[var(--text-on-accent)]"
            >
              Saltar para o conteúdo principal
            </a>

            <OfflineFallback />
            <Header />
            <StoreStatusBanner />

            <main id="conteudo-principal" className="flex-1">
              <Suspense fallback={<RouteLoadingFallback />}>
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/catalogo" element={<CatalogPage />} />
                  <Route path="/categorias" element={<CategoriesPage />} />
                  <Route path="/categoria/:categorySlug" element={<CategoriesPage />} />
                  <Route path="/produto/:slug" element={<ProductDetailPage />} />
                  <Route path="/carrinho" element={<CartPage />} />
                  <Route path="/finalizar" element={<CheckoutPage />} />
                  <Route path="/informacoes" element={<StoreInfoPage />} />
                  <Route path="/privacidade" element={<LegalPage mode="privacy" />} />
                  <Route path="/termos" element={<LegalPage mode="terms" />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </Suspense>
            </main>

            <Footer />
            <CartToast />
            <CookieConsentBanner />
            <InstallPrompt />
            <PWADiagnosticsPanel />
            <MobileNavigation />
          </div>
        </CartProvider>
      </CatalogProvider>
    </BrowserRouter>
  );
}

export default App;
```

## src/types/store.ts

```ts
export type AvailabilityStatus = 'available' | 'out_of_stock' | 'temporarily_unavailable';

export interface ProductVideo {
  webm?: string;
  mp4?: string;
  poster?: string;
  caption?: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  sku?: string;
  description: string;
  category: string;
  categoryId?: string;
  categorySlug?: string;
  price: number;
  oldPrice?: number;
  images: string[];
  video?: ProductVideo;
  features: string[];
  stock?: number;
  manageStock?: boolean;
  lowStockThreshold?: number;
  featured: boolean;
  isNew?: boolean;
  available: boolean;
  availabilityStatus?: AvailabilityStatus;
  isDemo?: boolean;
}

export interface StoreCategory {
  id: string;
  name: string;
  slug: string;
  description?: string;
  count: number;
  availableCount: number;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface ValidatedCartLine {
  product: Product;
  quantity: number;
  lineSubtotal: number;
}

export interface CustomerCheckoutData {
  fullName: string;
  phone: string;
  email?: string;
  deliveryZone?: string;
  deliveryZoneId?: string | null;
  province: string;
  municipality: string;
  neighborhood: string;
  addressReference: string;
  notes: string;
}

export type CheckoutValidationErrors = Partial<Record<keyof CustomerCheckoutData, string>>;

export interface DeliveryFeeRule {
  id?: string;
  province: string;
  municipality?: string;
  neighborhood?: string;
  zoneName?: string;
  estimatedTime?: string;
  feeKz: number;
}

export interface ResolvedDeliveryFee {
  known: boolean;
  amountKz: number;
  label: string;
  estimatedTime?: string;
}

export interface OrderSummaryCalculation {
  lines: ValidatedCartLine[];
  totalItemsCount: number;
  productsSubtotalKz: number;
  delivery: ResolvedDeliveryFee;
  estimatedTotalKz: number | null;
  estimatedTotalLabel: string;
}

export interface StoreSocialLinks {
  instagram?: string;
  facebook?: string;
  tiktok?: string;
  youtube?: string;
  linkedin?: string;
  website?: string;
}

export interface StorePromoBanner {
  text: string;
  linkUrl?: string;
  linkLabel?: string;
}

export interface StoreHeroConfig {
  title?: string;
  highlight?: string;
  subtitle?: string;
  ctaText?: string;
  bannerImageUrl?: string;
}

export interface PublicStoreSettings {
  brandName: string;
  slogan: string;
  description: string | null;
  logoUrl: string | null;
  isStoreActive: boolean;
  closedMessage: string;
  whatsappNumber: string;
  whatsappSource?: string | null;
  whatsappInvalidReason?: string | null;
  whatsappMessageTemplate: string | null;
  whatsappOrderTemplate: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  socialLinks: StoreSocialLinks;
  deliveryInfo: string;
  paymentInfo: string;
  orderDisclaimer: string;
  freeDeliveryThresholdKz: number | null;
  defaultDeliveryFeeKz: number | null;
  deliveryFeeRules: DeliveryFeeRule[];
  promoBanner: StorePromoBanner | null;
  heroConfig: StoreHeroConfig | null;
}

export type AllowedMetaPixelEvent =
  | 'PageView'
  | 'ViewContent'
  | 'Search'
  | 'AddToCart'
  | 'InitiateCheckout'
  | 'Contact';

export type MetaPixelEventsConfig = Record<AllowedMetaPixelEvent, boolean>;

export interface PublicMarketingSettings {
  pixelId: string | null;
  isEnabled: boolean;
  consentRequired: boolean;
  events: MetaPixelEventsConfig;
}

export type OrderPersistenceStatus =
  | 'idle'
  | 'saving'
  | 'saved'
  | 'store_closed'
  | 'stock_conflict'
  | 'rls_blocked'
  | 'unconfigured'
  | 'error';

export interface OrderSubmissionResult {
  ok: boolean;
  status: Exclude<OrderPersistenceStatus, 'idle' | 'saving'>;
  orderNumber: string;
  orderId?: string;
  errorMessage?: string;
  errorCode?: string;
  verifiedSummary?: OrderSummaryCalculation;
  storeSettings?: PublicStoreSettings;
}
```

## src/config/store.ts

```ts
import type { DeliveryFeeRule } from '../types/store';

/**
 * CONFIGURAÇÃO CENTRAL DO WHATSAPP — BERCALI STORE
 *
 * O número oficial e o modelo de mensagem do WhatsApp são lidos dinamicamente de `store_settings`
 * no Supabase (Painel Administrativo). Nunca colocar números fixos no código.
 */
export const WHATSAPP_NUMBER = '';

/**
 * Caminho estático do logotipo oficial original da Bercali Store.
 * REGRA ABSOLUTA: Nunca alterar, recortar, filtrar ou substituir este ficheiro.
 */
export const BRAND_LOGO_PATH = '/assets/aistudio/file_00000000d4ac8243a4a41ff6e2cc5b63_b707e5fc.png';

export const STORE_CONFIG = {
  brandName: 'Bercali Store',
  shortName: 'Bercali',
  slogan: 'O futuro das compras começa aqui.',
  currencySymbol: 'Kz',
  defaultWhatsappGreeting: 'Olá, Bercali Store! Gostaria de receber informações sobre os vossos produtos.',
  deliveryInfo:
    'Entregamos em Luanda e Bengo. A disponibilidade, o prazo e a taxa de entrega são confirmados diretamente pela equipa da Bercali Store no WhatsApp, de acordo com a tua localização.',
  paymentInfo:
    'As opções de pagamento disponíveis são informadas e combinadas diretamente com a loja no momento da confirmação da encomenda pelo WhatsApp.',
  orderDisclaimer:
    'Todas as encomendas enviadas pelo site ficam sujeitas à confirmação de disponibilidade, valor final e condições de entrega por parte da Bercali Store.',
} as const;

/**
 * Regras de zonas de entrega por província (em Kz).
 * Na loja pública são lidas dinamicamente de `store_settings > delivery_zones` no Supabase.
 */
export const DELIVERY_FEE_RULES: DeliveryFeeRule[] = [];
```

## src/data/products.ts

```ts
import type { Product } from '../types/store';

/**
 * Os produtos de demonstração foram removidos.
 * O catálogo real é agora obtido diretamente do Supabase através de `CatalogContext` e `src/services/storefrontApi.ts`,
 * partilhando a base de dados oficial do Painel Administrativo da Bercali Store.
 */
export const PRODUCTS: Product[] = [];
```

## src/context/CatalogContext.tsx

```tsx
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { supabase, SUPABASE_CONFIG_STATUS } from '../lib/supabase';
import { fetchProductMediaGallery, fetchStorefrontCatalog } from '../services/storefrontApi';
import type {
  DeliveryFeeRule,
  Product,
  PublicMarketingSettings,
  PublicStoreSettings,
  StoreCategory,
} from '../types/store';
import { hasConfiguredWhatsApp } from '../utils/checkout';
import {
  createDefaultMarketingSettings,
  readStoredCookieConsent,
  syncMetaPixelRuntime,
} from '../utils/metaPixel';
import {
  resolveCatalogLoadStatus,
  type CatalogErrorKind,
  type CatalogLoadStatus,
} from '../utils/publicMessages';
import { createDefaultPublicStoreSettings } from '../utils/supabaseMapper';

interface RefreshCatalogOptions {
  silent?: boolean;
}

interface CatalogContextValue {
  products: Product[];
  categories: StoreCategory[];
  storeSettings: PublicStoreSettings;
  marketingSettings: PublicMarketingSettings;
  isStoreActive: boolean;
  loading: boolean;
  loadStatus: CatalogLoadStatus;
  error: string | null;
  errorKind: CatalogErrorKind;
  accessNotice: string | null;
  configured: boolean;
  whatsappNumber: string;
  hasWhatsApp: boolean;
  deliveryFeeRules: DeliveryFeeRule[];
  refreshCatalog: (options?: RefreshCatalogOptions) => Promise<void>;
  loadProductGallery: (productId: string, sku?: string) => Promise<void>;
}

const CatalogContext = createContext<CatalogContextValue | undefined>(undefined);

const AUTO_REFRESH_THROTTLE_MS = 4000;

export const CatalogProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<StoreCategory[]>([]);
  const [storeSettings, setStoreSettings] = useState<PublicStoreSettings>(() =>
    createDefaultPublicStoreSettings()
  );
  const [marketingSettings, setMarketingSettings] = useState<PublicMarketingSettings>(() =>
    createDefaultMarketingSettings()
  );
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [errorKind, setErrorKind] = useState<CatalogErrorKind>('none');
  const [accessNotice, setAccessNotice] = useState<string | null>(null);

  const lastFetchAtRef = useRef<number>(0);
  const hasLoadedOnceRef = useRef<boolean>(false);
  const hasProductsRef = useRef<boolean>(false);
  const isFetchingRef = useRef<boolean>(false);
  const hydratedGalleriesRef = useRef<Set<string>>(new Set());

  const loadCatalog = useCallback(async (options?: RefreshCatalogOptions) => {
    const requestedSilent = Boolean(options?.silent);
    if (requestedSilent && isFetchingRef.current) {
      return;
    }

    const silent = Boolean(requestedSilent && hasLoadedOnceRef.current);
    if (!silent) {
      setLoading(true);
      setError(null);
      setErrorKind('none');
    }

    isFetchingRef.current = true;
    try {
      const result = await fetchStorefrontCatalog();
      lastFetchAtRef.current = Date.now();
      hasLoadedOnceRef.current = true;

      // Se uma atualização silenciosa em segundo plano falhar mas já existirem produtos carregados,
      // preserva o catálogo visível ao cliente para não interromper a compra em curso.
      if (silent && result.error && hasProductsRef.current) {
        setLoading(false);
        return;
      }

      hydratedGalleriesRef.current.clear();
      hasProductsRef.current = result.products.length > 0;
      syncMetaPixelRuntime(result.marketingSettings, readStoredCookieConsent());
      setProducts(result.products);
      setCategories(result.categories);
      setStoreSettings(result.storeSettings);
      setMarketingSettings(result.marketingSettings);
      setError(result.error);
      setErrorKind(result.errorKind);
      setAccessNotice(result.accessNotice);
      setLoading(false);
    } finally {
      isFetchingRef.current = false;
    }
  }, []);

  const loadProductGallery = useCallback(async (productId: string, sku?: string) => {
    const cleanId = productId.trim();
    if (!cleanId || hydratedGalleriesRef.current.has(cleanId)) {
      return;
    }
    hydratedGalleriesRef.current.add(cleanId);

    const gallery = await fetchProductMediaGallery(cleanId, sku);
    if (!gallery) {
      hydratedGalleriesRef.current.delete(cleanId);
      return;
    }

    setProducts((prev) => {
      const idx = prev.findIndex((item) => item.id === cleanId);
      if (idx === -1) return prev;
      const current = prev[idx];
      const mergedImages =
        gallery.images.length > 0
          ? Array.from(new Set([...gallery.images, ...current.images]))
          : current.images;
      const mergedVideo = gallery.video ?? current.video;

      const sameImages =
        mergedImages.length === current.images.length &&
        mergedImages.every((src, i) => src === current.images[i]);
      if (sameImages && mergedVideo === current.video) {
        return prev;
      }

      const next = [...prev];
      next[idx] = {
        ...current,
        images: mergedImages,
        video: mergedVideo,
      };
      return next;
    });
  }, []);

  // Carregamento inicial
  useEffect(() => {
    let active = true;
    isFetchingRef.current = true;
    void (async () => {
      try {
        const result = await fetchStorefrontCatalog();
        if (!active) return;
        lastFetchAtRef.current = Date.now();
        hasLoadedOnceRef.current = true;
        hasProductsRef.current = result.products.length > 0;
        syncMetaPixelRuntime(result.marketingSettings, readStoredCookieConsent());
        setProducts(result.products);
        setCategories(result.categories);
        setStoreSettings(result.storeSettings);
        setMarketingSettings(result.marketingSettings);
        setError(result.error);
        setErrorKind(result.errorKind);
        setAccessNotice(result.accessNotice);
        setLoading(false);
      } finally {
        if (active) {
          isFetchingRef.current = false;
        }
      }
    })();
    return () => {
      active = false;
      isFetchingRef.current = false;
    };
  }, []);

  // Sincroniza título do documento com o nome comercial e slogan reais configurados no painel
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const title = storeSettings.slogan
      ? `${storeSettings.brandName} — ${storeSettings.slogan}`
      : storeSettings.brandName;
    if (title.trim()) {
      document.title = title;
    }
  }, [storeSettings.brandName, storeSettings.slogan]);

  // Revalidação silenciosa ao regressar ao separador + subscrição Realtime do Supabase
  useEffect(() => {
    const triggerThrottledSilentRefresh = () => {
      if (Date.now() - lastFetchAtRef.current < AUTO_REFRESH_THROTTLE_MS) {
        return;
      }
      void loadCatalog({ silent: true });
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        triggerThrottledSilentRefresh();
      }
    };

    window.addEventListener('focus', triggerThrottledSilentRefresh);
    document.addEventListener('visibilitychange', onVisibilityChange);

    let debounceTimer: number | null = null;
    const scheduleRealtimeRefresh = () => {
      if (debounceTimer !== null) {
        window.clearTimeout(debounceTimer);
      }
      debounceTimer = window.setTimeout(() => {
        void loadCatalog({ silent: true });
      }, 350);
    };

    const channel = supabase
      ? supabase
          .channel('bercali-storefront-live-sync')
          .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, scheduleRealtimeRefresh)
          .on('postgres_changes', { event: '*', schema: 'public', table: 'categories' }, scheduleRealtimeRefresh)
          .on('postgres_changes', { event: '*', schema: 'public', table: 'product_media' }, scheduleRealtimeRefresh)
          .on('postgres_changes', { event: '*', schema: 'public', table: 'store_settings' }, scheduleRealtimeRefresh)
          .on('postgres_changes', { event: '*', schema: 'public', table: 'marketing_settings' }, scheduleRealtimeRefresh)
          .subscribe()
      : null;

    return () => {
      window.removeEventListener('focus', triggerThrottledSilentRefresh);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (debounceTimer !== null) {
        window.clearTimeout(debounceTimer);
      }
      if (channel && supabase) {
        void supabase.removeChannel(channel);
      }
    };
  }, [loadCatalog]);

  const loadStatus = useMemo(
    () =>
      resolveCatalogLoadStatus({
        loading,
        errorKind,
        productCount: products.length,
      }),
    [loading, errorKind, products.length]
  );

  const hasWhatsApp = useMemo(
    () => hasConfiguredWhatsApp(storeSettings.whatsappNumber),
    [storeSettings.whatsappNumber]
  );

  const value = useMemo<CatalogContextValue>(
    () => ({
      products,
      categories,
      storeSettings,
      marketingSettings,
      isStoreActive: storeSettings.isStoreActive,
      loading,
      loadStatus,
      error,
      errorKind,
      accessNotice,
      configured: SUPABASE_CONFIG_STATUS.configured,
      whatsappNumber: storeSettings.whatsappNumber,
      hasWhatsApp,
      deliveryFeeRules: storeSettings.deliveryFeeRules,
      refreshCatalog: loadCatalog,
      loadProductGallery,
    }),
    [
      products,
      categories,
      storeSettings,
      marketingSettings,
      loading,
      loadStatus,
      error,
      errorKind,
      accessNotice,
      hasWhatsApp,
      loadCatalog,
      loadProductGallery,
    ]
  );

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
};

export function useCatalog(): CatalogContextValue {
  const ctx = useContext(CatalogContext);
  if (!ctx) {
    throw new Error('useCatalog deve ser usado dentro de CatalogProvider');
  }
  return ctx;
}
```

## src/context/CartContext.tsx

```tsx
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { useCatalog } from './CatalogContext';
import type { CartItem, Product, ValidatedCartLine } from '../types/store';
import {
  addOrIncrementCartItem,
  CART_STORAGE_KEY,
  removeCartItemById,
  resolveValidatedCartLines,
  sanitizeStoredCart,
  updateCartItemQuantity,
} from '../utils/cart';
import { trackMetaAddToCart } from '../utils/metaPixel';

interface CartFeedback {
  productName: string;
  quantityAdded: number;
  timestamp: number;
}

interface CartContextValue {
  items: CartItem[];
  lines: ValidatedCartLine[];
  totalItemsCount: number;
  subtotalKz: number;
  storageAvailable: boolean;
  feedback: CartFeedback | null;
  dismissFeedback: () => void;
  addItem: (product: Product, quantity?: number) => boolean;
  setItemQuantity: (product: Product, nextQuantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
  getQuantityInCart: (productId: string) => number;
}

interface CartActionsValue {
  dismissFeedback: () => void;
  addItem: (product: Product, quantity?: number) => boolean;
  setItemQuantity: (product: Product, nextQuantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
}

interface CartExternalStore {
  subscribe: (listener: () => void) => () => void;
  getItemQuantity: (productId: string) => number;
  getTotalItemsCount: () => number;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);
const CartActionsContext = createContext<CartActionsValue | undefined>(undefined);
const CartExternalStoreContext = createContext<CartExternalStore | undefined>(undefined);

/**
 * Lê o formato base do carrinho no arranque antes de o catálogo assíncrono do Supabase terminar,
 * descartando automaticamente eventuais itens antigos de demonstração (`demo-*`).
 */
function parseStoredCartShape(rawValue: unknown): CartItem[] {
  if (!Array.isArray(rawValue)) {
    return [];
  }
  const merged = new Map<string, number>();
  for (const entry of rawValue) {
    if (typeof entry !== 'object' || entry === null) continue;
    const record = entry as Record<string, unknown>;
    const productId = typeof record.productId === 'string' ? record.productId.trim() : '';
    const quantity = typeof record.quantity === 'number' ? record.quantity : Number.NaN;
    if (!productId || productId.startsWith('demo-') || !Number.isFinite(quantity) || quantity < 1) {
      continue;
    }
    const accumulated = (merged.get(productId) ?? 0) + Math.floor(quantity);
    merged.set(productId, Math.min(99, accumulated));
  }
  return Array.from(merged.entries()).map(([productId, quantity]) => ({
    productId,
    quantity,
  }));
}

function readInitialCart(): { items: CartItem[]; storageAvailable: boolean } {
  if (typeof window === 'undefined') {
    return { items: [], storageAvailable: true };
  }
  try {
    const testKey = '__bercali_storage_check__';
    window.localStorage.setItem(testKey, '1');
    window.localStorage.removeItem(testKey);

    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) {
      return { items: [], storageAvailable: true };
    }
    const parsed: unknown = JSON.parse(raw);
    return {
      items: parseStoredCartShape(parsed),
      storageAvailable: true,
    };
  } catch {
    return { items: [], storageAvailable: false };
  }
}

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { products, isStoreActive, loading: catalogLoading, error: catalogError } = useCatalog();
  const initialState = useMemo(() => readInitialCart(), []);
  const [items, setItems] = useState<CartItem[]>(initialState.items);
  const [storageAvailable, setStorageAvailable] = useState<boolean>(initialState.storageAvailable);
  const [feedback, setFeedback] = useState<CartFeedback | null>(null);
  const timerRef = useRef<number | null>(null);

  const listenersRef = useRef<Set<() => void>>(new Set());
  const qtyByProductIdRef = useRef<Map<string, number>>(
    new Map(initialState.items.map((item) => [item.productId, item.quantity]))
  );
  const totalCountRef = useRef<number>(
    initialState.items.reduce((sum, item) => sum + item.quantity, 0)
  );

  // Sincroniza e higieniza o carrinho com os produtos reais e stocks do Supabase assim que o catálogo carrega sem erro
  useEffect(() => {
    if (catalogLoading || catalogError) return;
    setItems((prev) => {
      if (prev.length === 0) return prev;
      const sanitized = sanitizeStoredCart(prev, products);
      if (
        sanitized.length === prev.length &&
        sanitized.every(
          (item, idx) =>
            item.productId === prev[idx].productId && item.quantity === prev[idx].quantity
        )
      ) {
        return prev;
      }
      return sanitized;
    });
  }, [catalogLoading, catalogError, products]);

  useEffect(() => {
    if (!storageAvailable) return;
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      setStorageAvailable(false);
    }
  }, [items, storageAvailable]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const dismissFeedback = useCallback(() => {
    setFeedback(null);
  }, []);

  const persistItemsSync = useCallback(
    (next: CartItem[]) => {
      if (!storageAvailable) return;
      try {
        window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(next));
      } catch {
        setStorageAvailable(false);
      }
    },
    [storageAvailable]
  );

  const addItem = useCallback(
    (product: Product, quantity = 1): boolean => {
      if (!isStoreActive) {
        return false;
      }
      let added = false;
      let addedQty = 0;
      setItems((prev) => {
        const prevQty = prev.find((i) => i.productId === product.id)?.quantity ?? 0;
        const next = addOrIncrementCartItem(prev, product, quantity);
        const nextQty = next.find((i) => i.productId === product.id)?.quantity ?? 0;
        if (nextQty > prevQty) {
          added = true;
          addedQty = nextQty - prevQty;
          persistItemsSync(next);
        }
        return next;
      });

      if (added) {
        trackMetaAddToCart(product, addedQty || quantity);
        setFeedback({
          productName: product.name,
          quantityAdded: addedQty || quantity,
          timestamp: Date.now(),
        });
        if (timerRef.current !== null) {
          window.clearTimeout(timerRef.current);
        }
        timerRef.current = window.setTimeout(() => {
          setFeedback(null);
        }, 2800);
      }
      return added;
    },
    [isStoreActive, persistItemsSync]
  );

  const setItemQuantity = useCallback(
    (product: Product, nextQuantity: number) => {
      setItems((prev) => {
        const next = updateCartItemQuantity(prev, product, nextQuantity);
        persistItemsSync(next);
        return next;
      });
    },
    [persistItemsSync]
  );

  const removeItem = useCallback(
    (productId: string) => {
      setItems((prev) => {
        const next = removeCartItemById(prev, productId);
        persistItemsSync(next);
        return next;
      });
    },
    [persistItemsSync]
  );

  const clearCart = useCallback(() => {
    setItems([]);
    persistItemsSync([]);
  }, [persistItemsSync]);

  const getQuantityInCart = useCallback(
    (productId: string): number => {
      return items.find((i) => i.productId === productId)?.quantity ?? 0;
    },
    [items]
  );

  const lines = useMemo(() => resolveValidatedCartLines(items, products), [items, products]);
  const totalItemsCount = useMemo(
    () => lines.reduce((sum, line) => sum + line.quantity, 0),
    [lines]
  );
  const subtotalKz = useMemo(
    () => lines.reduce((sum, line) => sum + line.lineSubtotal, 0),
    [lines]
  );

  // Atualiza store externa para seletores granulares (evita re-renders nos cartões de outros produtos)
  useEffect(() => {
    qtyByProductIdRef.current = new Map(items.map((item) => [item.productId, item.quantity]));
    totalCountRef.current = totalItemsCount;
    for (const listener of listenersRef.current) {
      listener();
    }
  }, [items, totalItemsCount]);

  const externalStore = useMemo<CartExternalStore>(
    () => ({
      subscribe: (listener) => {
        listenersRef.current.add(listener);
        return () => {
          listenersRef.current.delete(listener);
        };
      },
      getItemQuantity: (productId) => qtyByProductIdRef.current.get(productId) ?? 0,
      getTotalItemsCount: () => totalCountRef.current,
    }),
    []
  );

  const actionsValue = useMemo<CartActionsValue>(
    () => ({
      dismissFeedback,
      addItem,
      setItemQuantity,
      removeItem,
      clearCart,
    }),
    [dismissFeedback, addItem, setItemQuantity, removeItem, clearCart]
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      lines,
      totalItemsCount,
      subtotalKz,
      storageAvailable,
      feedback,
      dismissFeedback,
      addItem,
      setItemQuantity,
      removeItem,
      clearCart,
      getQuantityInCart,
    }),
    [
      items,
      lines,
      totalItemsCount,
      subtotalKz,
      storageAvailable,
      feedback,
      dismissFeedback,
      addItem,
      setItemQuantity,
      removeItem,
      clearCart,
      getQuantityInCart,
    ]
  );

  return (
    <CartExternalStoreContext.Provider value={externalStore}>
      <CartActionsContext.Provider value={actionsValue}>
        <CartContext.Provider value={value}>{children}</CartContext.Provider>
      </CartActionsContext.Provider>
    </CartExternalStoreContext.Provider>
  );
};

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart deve ser usado dentro de CartProvider');
  }
  return ctx;
}

export function useCartActions(): CartActionsValue {
  const ctx = useContext(CartActionsContext);
  if (!ctx) {
    throw new Error('useCartActions deve ser usado dentro de CartProvider');
  }
  return ctx;
}

export function useProductCartQuantity(productId: string): number {
  const store = useContext(CartExternalStoreContext);
  if (!store) {
    throw new Error('useProductCartQuantity deve ser usado dentro de CartProvider');
  }
  const getQty = useCallback(() => store.getItemQuantity(productId), [store, productId]);
  return useSyncExternalStore(store.subscribe, getQty, getQty);
}

export function useCartCount(): number {
  const store = useContext(CartExternalStoreContext);
  if (!store) {
    throw new Error('useCartCount deve ser usado dentro de CartProvider');
  }
  return useSyncExternalStore(
    store.subscribe,
    store.getTotalItemsCount,
    store.getTotalItemsCount
  );
}
```

## src/hooks/useDebouncedValue.ts

```ts
import { useEffect, useState } from 'react';

/**
 * Atrasa valores de pesquisa (ex.: 300ms) para evitar re-filtragens pesadas a cada tecla,
 * mas limpa imediatamente quando o texto fica vazio.
 */
export function useDebouncedValue<T>(value: T, delayMs = 300): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    if (typeof value === 'string' && value.trim() === '') {
      setDebouncedValue(value);
      return;
    }

    const timer = window.setTimeout(() => {
      setDebouncedValue(value);
    }, delayMs);

    return () => {
      window.clearTimeout(timer);
    };
  }, [value, delayMs]);

  return debouncedValue;
}
```

## src/hooks/useOnlineStatus.ts

```ts
import { useEffect, useState } from 'react';

export function useOnlineStatus(): boolean {
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
}
```

## src/hooks/usePWAInstall.ts

```ts
import { useCallback, useSyncExternalStore } from 'react';
import {
  detectInstallEnvironment,
  isStandaloneDisplayMode,
  type BeforeInstallPromptEvent,
  type InstallEnvironmentInfo,
  type InstallPromptOutcome,
} from '../utils/pwa';

export interface BercaliEarlyPWAWindowState {
  deferredPrompt: BeforeInstallPromptEvent | null;
  promptReceived: boolean;
  promptReceivedAt: number | null;
  appInstalled: boolean;
  listenersAttached?: boolean;
}

declare global {
  interface Window {
    __bercaliPwa?: BercaliEarlyPWAWindowState;
    __bercaliDeferredInstallPrompt?: BeforeInstallPromptEvent | null;
    __bercaliAppInstalled?: boolean;
  }
}

interface RelatedApplication {
  platform?: string;
  url?: string;
  id?: string;
}

interface NavigatorWithInstalledApps extends Navigator {
  standalone?: boolean;
  getInstalledRelatedApps?: () => Promise<RelatedApplication[]>;
}

interface PWASharedState {
  deferredPrompt: BeforeInstallPromptEvent | null;
  promptEverReceived: boolean;
  promptReceivedAt: number | null;
  isInstalled: boolean;
  isPrompting: boolean;
  wasPreviouslyInstalled: boolean;
  lastOutcome: InstallPromptOutcome | null;
  serviceWorkerReady: boolean;
  updateAvailable: boolean;
  environment: InstallEnvironmentInfo;
}

const EVER_INSTALLED_STORAGE_KEY = 'bercali_pwa_ever_installed';
const NATIVE_PROMPT_OPEN_TIMEOUT_MS = 8_000;

function readPreviouslyInstalledFlag(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(EVER_INSTALLED_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function persistPreviouslyInstalledFlag() {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(EVER_INSTALLED_STORAGE_KEY, '1');
  } catch {
    // Ignora restrições de armazenamento privado
  }
}

function readEarlyGlobalPrompt(): {
  deferredPrompt: BeforeInstallPromptEvent | null;
  promptReceived: boolean;
  promptReceivedAt: number | null;
  appInstalled: boolean;
  listenersAttached: boolean;
} {
  if (typeof window === 'undefined') {
    return {
      deferredPrompt: null,
      promptReceived: false,
      promptReceivedAt: null,
      appInstalled: false,
      listenersAttached: false,
    };
  }
  const early = window.__bercaliPwa;
  const deferredPrompt =
    early?.deferredPrompt ?? window.__bercaliDeferredInstallPrompt ?? null;
  const promptReceived = Boolean(early?.promptReceived || deferredPrompt);
  const promptReceivedAt = early?.promptReceivedAt ?? (deferredPrompt ? Date.now() : null);
  const appInstalled = Boolean(early?.appInstalled || window.__bercaliAppInstalled);
  const listenersAttached = Boolean(early?.listenersAttached);
  return {
    deferredPrompt,
    promptReceived,
    promptReceivedAt,
    appInstalled,
    listenersAttached,
  };
}

function syncWindowGlobalPrompt(
  deferredPrompt: BeforeInstallPromptEvent | null,
  appInstalled?: boolean
) {
  if (typeof window === 'undefined') return;
  window.__bercaliDeferredInstallPrompt = deferredPrompt;
  if (typeof appInstalled === 'boolean') {
    window.__bercaliAppInstalled = appInstalled;
  }
  if (window.__bercaliPwa) {
    window.__bercaliPwa.deferredPrompt = deferredPrompt;
    if (deferredPrompt) {
      window.__bercaliPwa.promptReceived = true;
      if (!window.__bercaliPwa.promptReceivedAt) {
        window.__bercaliPwa.promptReceivedAt = Date.now();
      }
    }
    if (typeof appInstalled === 'boolean') {
      window.__bercaliPwa.appInstalled = appInstalled;
    }
  }
}

function computeEnvironment(): InstallEnvironmentInfo {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return {
      os: 'other',
      browser: 'other',
      isIOS: false,
      isAndroid: false,
      isMobile: false,
      isInAppBrowser: false,
      inAppName: null,
      isSecureContext: true,
      isInIframe: false,
    };
  }

  let inIframe = false;
  try {
    inIframe = window.self !== window.top;
  } catch {
    inIframe = true;
  }

  return detectInstallEnvironment({
    userAgent: window.navigator.userAgent ?? '',
    platform: window.navigator.platform ?? '',
    maxTouchPoints: window.navigator.maxTouchPoints ?? 0,
    isSecureContext: Boolean(window.isSecureContext),
    isInIframe: inIframe,
  });
}

function computeCurrentStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  const early = readEarlyGlobalPrompt();
  if (early.appInstalled) return true;

  const nav = window.navigator as NavigatorWithInstalledApps;
  const match = (q: string) =>
    typeof window.matchMedia === 'function' ? window.matchMedia(q).matches : false;

  return isStandaloneDisplayMode({
    standaloneMediaMatches: match('(display-mode: standalone)'),
    fullscreenMediaMatches: match('(display-mode: fullscreen)'),
    windowControlsOverlayMediaMatches: match('(display-mode: window-controls-overlay)'),
    navigatorStandalone: nav.standalone === true,
    referrer: typeof document !== 'undefined' ? document.referrer : '',
  });
}

const subscribers = new Set<() => void>();
let initialized = false;
let pendingUpdateHandler: (() => Promise<void> | void) | null = null;

const initialEarly = readEarlyGlobalPrompt();

let sharedState: PWASharedState = {
  deferredPrompt: initialEarly.deferredPrompt,
  promptEverReceived: initialEarly.promptReceived,
  promptReceivedAt: initialEarly.promptReceivedAt,
  isInstalled: computeCurrentStandalone(),
  isPrompting: false,
  wasPreviouslyInstalled: readPreviouslyInstalledFlag(),
  lastOutcome: null,
  serviceWorkerReady: false,
  updateAvailable: false,
  environment: computeEnvironment(),
};

function emitChange() {
  for (const listener of subscribers) {
    listener();
  }
}

function updateSharedState(patch: Partial<PWASharedState>) {
  sharedState = { ...sharedState, ...patch };
  emitChange();
}

export function ensurePWAStoreInitialized() {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  const early = readEarlyGlobalPrompt();
  const standaloneNow = computeCurrentStandalone();
  if (standaloneNow) {
    persistPreviouslyInstalledFlag();
  }

  sharedState = {
    ...sharedState,
    deferredPrompt: standaloneNow ? null : early.deferredPrompt,
    promptEverReceived: early.promptReceived,
    promptReceivedAt: early.promptReceivedAt,
    isInstalled: standaloneNow,
    wasPreviouslyInstalled: standaloneNow || readPreviouslyInstalledFlag(),
    environment: computeEnvironment(),
  };

  const applyCapturedPrompt = (promptEvent: BeforeInstallPromptEvent | null, receivedAt?: number | null) => {
    if (!promptEvent || promptEvent === sharedState.deferredPrompt) {
      return;
    }
    if (computeCurrentStandalone()) {
      return;
    }
    const now = receivedAt ?? Date.now();
    syncWindowGlobalPrompt(promptEvent);
    updateSharedState({
      deferredPrompt: promptEvent,
      promptEverReceived: true,
      promptReceivedAt: sharedState.promptReceivedAt ?? now,
      isInstalled: false,
      lastOutcome: null,
    });
  };

  const handleEarlyPromptCaptured = () => {
    const captured = readEarlyGlobalPrompt();
    applyCapturedPrompt(captured.deferredPrompt, captured.promptReceivedAt);
  };

  const handleBeforeInstallPromptFallback = (event: Event) => {
    event.preventDefault();
    applyCapturedPrompt(event as BeforeInstallPromptEvent, Date.now());
  };

  const handleInstalled = () => {
    if (sharedState.isInstalled && sharedState.deferredPrompt === null && sharedState.lastOutcome === 'accepted') {
      return;
    }
    syncWindowGlobalPrompt(null, true);
    persistPreviouslyInstalledFlag();
    updateSharedState({
      isInstalled: true,
      wasPreviouslyInstalled: true,
      deferredPrompt: null,
      isPrompting: false,
      lastOutcome: 'accepted',
    });
  };

  // Se index.html já registou os listeners nativos globais, escuta apenas os eventos internos
  // para impedir duplicação de listeners em beforeinstallprompt e appinstalled.
  if (early.listenersAttached) {
    window.addEventListener('bercali:pwa-prompt-captured', handleEarlyPromptCaptured);
    window.addEventListener('bercali:pwa-installed', handleInstalled);
  } else {
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPromptFallback);
    window.addEventListener('appinstalled', handleInstalled);
  }

  if (typeof window.matchMedia === 'function') {
    const standaloneMql = window.matchMedia('(display-mode: standalone)');
    const handleDisplayModeChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        persistPreviouslyInstalledFlag();
        syncWindowGlobalPrompt(null, true);
        updateSharedState({
          isInstalled: true,
          wasPreviouslyInstalled: true,
          deferredPrompt: null,
          isPrompting: false,
        });
      } else {
        updateSharedState({ isInstalled: computeCurrentStandalone() });
      }
    };
    if (typeof standaloneMql.addEventListener === 'function') {
      standaloneMql.addEventListener('change', handleDisplayModeChange);
    }
  }

  if ('serviceWorker' in window.navigator) {
    window.navigator.serviceWorker
      .getRegistration()
      .then((reg) => {
        if (reg) {
          updateSharedState({ serviceWorkerReady: true });
        }
      })
      .catch(() => {
        // Ignora silenciosamente
      });
  }

  const nav = window.navigator as NavigatorWithInstalledApps;
  if (!sharedState.environment.isInIframe && typeof nav.getInstalledRelatedApps === 'function') {
    nav
      .getInstalledRelatedApps()
      .then((apps) => {
        if (Array.isArray(apps) && apps.length > 0) {
          persistPreviouslyInstalledFlag();
          updateSharedState({
            wasPreviouslyInstalled: true,
            isInstalled: true,
            deferredPrompt: null,
          });
        }
      })
      .catch(() => {
        // Alguns navegadores restringem esta consulta; ignorar sem erro
      });
  }
}

export function notifyServiceWorkerStatus(ready: boolean) {
  ensurePWAStoreInitialized();
  if (sharedState.serviceWorkerReady !== ready) {
    updateSharedState({ serviceWorkerReady: ready });
  }
}

export function notifyServiceWorkerUpdateAvailable(applyFn: () => Promise<void> | void) {
  ensurePWAStoreInitialized();
  pendingUpdateHandler = applyFn;
  if (!sharedState.updateAvailable) {
    updateSharedState({ updateAvailable: true });
  }
}

export async function applyServiceWorkerUpdate(): Promise<void> {
  if (typeof window !== 'undefined' && window.location.pathname.startsWith('/finalizar')) {
    return;
  }
  const handler = pendingUpdateHandler;
  pendingUpdateHandler = null;
  updateSharedState({ updateAvailable: false });
  if (handler) {
    await handler();
  }
}

function subscribe(listener: () => void) {
  ensurePWAStoreInitialized();
  subscribers.add(listener);
  return () => {
    subscribers.delete(listener);
  };
}

function getSnapshot(): PWASharedState {
  ensurePWAStoreInitialized();
  return sharedState;
}

export function clearPWAInstallOutcome() {
  if (sharedState.lastOutcome !== null) {
    updateSharedState({ lastOutcome: null });
  }
}

export async function triggerNativePWAInstall(): Promise<InstallPromptOutcome> {
  ensurePWAStoreInitialized();

  if (sharedState.isInstalled || sharedState.isPrompting) {
    return 'unavailable';
  }

  if (sharedState.environment.isIOS) {
    return 'unavailable';
  }

  const early = readEarlyGlobalPrompt();
  const promptEvent = sharedState.deferredPrompt ?? early.deferredPrompt;

  if (!promptEvent || typeof promptEvent.prompt !== 'function') {
    return 'unavailable';
  }

  updateSharedState({ isPrompting: true, lastOutcome: null });

  try {
    await Promise.race([
      promptEvent.prompt(),
      new Promise<never>((_, reject) => {
        window.setTimeout(
          () => reject(new Error('prompt_open_timeout')),
          NATIVE_PROMPT_OPEN_TIMEOUT_MS
        );
      }),
    ]);

    const choiceResult = await promptEvent.userChoice;
    const outcome: InstallPromptOutcome =
      choiceResult?.outcome === 'accepted' ? 'accepted' : 'dismissed';

    // Limpa sempre a referência ao evento depois de utilizada (instância única)
    syncWindowGlobalPrompt(null, outcome === 'accepted' ? true : undefined);

    if (outcome === 'accepted') {
      persistPreviouslyInstalledFlag();
      updateSharedState({
        deferredPrompt: null,
        isPrompting: false,
        isInstalled: true,
        wasPreviouslyInstalled: true,
        lastOutcome: 'accepted',
      });
      return 'accepted';
    }

    updateSharedState({
      deferredPrompt: null,
      isPrompting: false,
      lastOutcome: 'dismissed',
    });
    return 'dismissed';
  } catch {
    syncWindowGlobalPrompt(null);
    updateSharedState({
      deferredPrompt: null,
      isPrompting: false,
      lastOutcome: 'failed',
    });
    return 'failed';
  }
}

export function usePWAInstall(currentPathname: string) {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  const triggerNativeInstall = useCallback(() => triggerNativePWAInstall(), []);
  const clearOutcome = useCallback(() => clearPWAInstallOutcome(), []);
  const applyUpdate = useCallback(() => applyServiceWorkerUpdate(), []);

  const isCheckoutRoute = currentPathname.startsWith('/finalizar');
  const isInstallableNatively = Boolean(snapshot.deferredPrompt) && !snapshot.environment.isIOS && !snapshot.isInstalled;

  return {
    isInstalled: snapshot.isInstalled,
    isInstallableNatively,
    promptEverReceived: snapshot.promptEverReceived,
    promptReceivedAt: snapshot.promptReceivedAt,
    wasPreviouslyInstalled: snapshot.wasPreviouslyInstalled,
    isPrompting: snapshot.isPrompting,
    isIOS: snapshot.environment.isIOS,
    isAndroid: snapshot.environment.isAndroid,
    environment: snapshot.environment,
    serviceWorkerReady: snapshot.serviceWorkerReady,
    updateAvailable: snapshot.updateAvailable,
    isCheckoutRoute,
    lastOutcome: snapshot.lastOutcome,
    triggerNativeInstall,
    clearOutcome,
    applyUpdate,
  };
}
```

## src/components/BrandLogo.tsx

```tsx
import React, { useEffect, useState } from 'react';
import { BRAND_LOGO_PATH, STORE_CONFIG } from '../config/store';
import { useCatalog } from '../context/CatalogContext';

interface BrandLogoProps {
  size?: 'compact' | 'header' | 'hero' | 'footer';
  className?: string;
}

const SIZE_CLASSES: Record<
  NonNullable<BrandLogoProps['size']>,
  { box: string; px: number; pad: string; radius: string }
> = {
  compact: {
    box: 'h-9 w-9',
    px: 36,
    pad: 'p-1.5',
    radius: 'rounded-xl',
  },
  header: {
    box: 'h-9 w-9 md:h-12 md:w-12',
    px: 48,
    pad: 'p-1 md:p-1.5',
    radius: 'rounded-xl',
  },
  hero: {
    box: 'h-24 w-24 sm:h-32 sm:w-32',
    px: 128,
    pad: 'p-3',
    radius: 'rounded-2xl',
  },
  footer: {
    box: 'h-20 w-20 sm:h-24 sm:w-24',
    px: 96,
    pad: 'p-2.5',
    radius: 'rounded-2xl',
  },
};

/**
 * Preserva o ficheiro oficial original do logótipo da Bercali Store por predefinição,
 * colocando-o numa caixa preta arredondada (#0A0A0A) para garantir leitura nítida
 * das letras brancas sobre o tema claro, sem alterar a imagem original.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 'header', className = '' }) => {
  const { storeSettings } = useCatalog();
  const [customLogoFailed, setCustomLogoFailed] = useState(false);

  useEffect(() => {
    setCustomLogoFailed(false);
  }, [storeSettings.logoUrl]);

  const spec = SIZE_CLASSES[size];
  const effectiveLogoSrc =
    storeSettings.logoUrl && !customLogoFailed ? storeSettings.logoUrl : BRAND_LOGO_PATH;
  const brandName = storeSettings.brandName || STORE_CONFIG.brandName;
  const slogan = storeSettings.slogan || STORE_CONFIG.slogan;

  return (
    <span
      className={`inline-flex w-fit items-center justify-center shrink-0 bg-[var(--bg-logo-box)] shadow-xs ${spec.radius} ${spec.pad} ${className}`}
    >
      <img
        src={effectiveLogoSrc}
        alt={`${brandName} — ${slogan}`}
        width={spec.px}
        height={spec.px}
        referrerPolicy="no-referrer"
        onError={() => {
          if (effectiveLogoSrc !== BRAND_LOGO_PATH) {
            setCustomLogoFailed(true);
          }
        }}
        className={`${spec.box} aspect-square object-contain select-none`}
      />
    </span>
  );
};
```

## src/components/Header.tsx

```tsx
import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Info, Menu, MessageCircle, Search, ShoppingBag, X } from 'lucide-react';
import { STORE_CONFIG } from '../config/store';
import { useCartCount } from '../context/CartContext';
import { useCatalog } from '../context/CatalogContext';
import { buildWhatsAppContactMessage, buildWhatsAppUrl } from '../utils/checkout';
import { trackMetaContact } from '../utils/metaPixel';
import { BrandLogo } from './BrandLogo';
import { PWAInstallAction } from './PWAInstallAction';

export const Header: React.FC = () => {
  const totalItemsCount = useCartCount();
  const { whatsappNumber, hasWhatsApp, storeSettings } = useCatalog();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname, location.search]);

  const brandName = storeSettings.brandName || STORE_CONFIG.brandName;
  const directWhatsappHref = hasWhatsApp
    ? buildWhatsAppUrl(
        whatsappNumber,
        buildWhatsAppContactMessage(brandName, storeSettings.whatsappMessageTemplate)
      )
    : '';

  const handleSearchAction = () => {
    if (location.pathname === '/' || location.pathname === '/catalogo') {
      const input = document.getElementById('bercali-main-search');
      if (input) {
        input.scrollIntoView({ behavior: 'smooth', block: 'center' });
        (input as HTMLInputElement).focus();
        return;
      }
    }
    navigate('/catalogo?foco=pesquisa');
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `whitespace-nowrap shrink-0 text-sm font-medium transition-colors py-1 border-b-2 ${
      isActive
        ? 'text-[var(--brand-orange-text)] border-[var(--brand-orange)] font-semibold'
        : 'text-[var(--text-primary)] border-transparent hover:text-[var(--brand-orange-text)] hover:border-[var(--border-input)]'
    }`;

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-[var(--bg-surface)]/95 backdrop-blur-md border-b border-[var(--border-subtle)] pt-safe">
        <div className="mx-auto flex h-[60px] md:h-20 max-w-7xl items-center justify-between gap-4 md:gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zona 1: Logotipo original protegido em caixa preta arredondada */}
          <Link
            to="/"
            aria-label="Bercali Store — Ir para a página inicial"
            className="inline-flex items-center shrink-0 rounded-xl"
          >
            <BrandLogo size="header" />
          </Link>

          {/* Zona 2: Navegação horizontal limpa (Tablet & Desktop) */}
          <nav
            aria-label="Navegação principal"
            className="hidden md:flex items-center gap-7"
          >
            <NavLink to="/" end className={navLinkClass}>
              Início
            </NavLink>
            <NavLink to="/catalogo" className={navLinkClass}>
              Catálogo
            </NavLink>
            <NavLink to="/categorias" className={navLinkClass}>
              Categorias
            </NavLink>
            <NavLink to="/informacoes" className={navLinkClass}>
              Informações
            </NavLink>
            {directWhatsappHref && (
              <a
                href={directWhatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  trackMetaContact('Cabeçalho WhatsApp');
                }}
                className="whitespace-nowrap shrink-0 text-sm font-medium text-[var(--text-primary)] hover:text-[var(--brand-orange-text)] transition-colors py-1"
              >
                WhatsApp
              </a>
            )}
          </nav>

          {/* Zona 3: Ações rápidas (Pesquisa nas páginas internas, Carrinho e Menu móvel) */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {location.pathname !== '/' && (
              <button
                type="button"
                onClick={handleSearchAction}
                aria-label="Pesquisar produtos"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--brand-orange-text)] transition-colors cursor-pointer"
              >
                <Search className="h-5 w-5" />
              </button>
            )}

            <Link
              to="/carrinho"
              aria-label={`Ver carrinho de compras (${totalItemsCount} ${
                totalItemsCount === 1 ? 'artigo' : 'artigos'
              })`}
              className="relative inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-subtle)] px-3 md:px-4 py-2 font-display text-xs md:text-sm font-bold text-[var(--text-primary)] hover:border-[var(--brand-orange)] transition-colors whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="h-5 w-5 text-[var(--text-primary)]" />
              <span className="hidden sm:inline">Carrinho</span>
              <span
                aria-live="polite"
                className="inline-flex min-w-[22px] h-[22px] items-center justify-center rounded-md bg-[var(--brand-orange)] px-1.5 font-display text-xs font-extrabold text-[var(--text-on-accent)] tabular-nums"
              >
                {totalItemsCount}
              </span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="bercali-mobile-drawer"
              aria-label={mobileMenuOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação'}
              className="inline-flex md:hidden min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="h-6 w-6 text-[var(--text-primary)]" /> : <Menu className="h-6 w-6 text-[var(--text-primary)]" />}
            </button>
          </div>
        </div>
      </header>

      {/* Menu móvel intuitivo com abertura e fecho funcionais */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden bg-black/45 backdrop-blur-xs"
          onClick={() => setMobileMenuOpen(false)}
        >
          <aside
            id="bercali-mobile-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Menu de navegação móvel"
            className="ml-auto flex h-full w-full max-w-xs flex-col bg-[var(--bg-surface)] border-l border-[var(--border-subtle)] p-5 shadow-2xl overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-[var(--border-subtle)]">
              <BrandLogo size="compact" />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Fechar menu"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav aria-label="Links do menu móvel" className="mt-5 flex flex-col gap-1">
              <Link
                to="/"
                className="flex min-h-[46px] items-center rounded-lg px-3.5 text-base font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
              >
                Início
              </Link>
              <Link
                to="/catalogo"
                className="flex min-h-[46px] items-center rounded-lg px-3.5 text-base font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
              >
                Catálogo completo
              </Link>
              <Link
                to="/categorias"
                className="flex min-h-[46px] items-center rounded-lg px-3.5 text-base font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
              >
                Categorias
              </Link>
              <Link
                to="/carrinho"
                className="flex min-h-[46px] items-center justify-between rounded-lg px-3.5 text-base font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
              >
                <span>Carrinho de compras</span>
                <span className="font-display text-sm font-bold text-[var(--brand-orange-text)] tabular-nums">
                  {totalItemsCount} {totalItemsCount === 1 ? 'item' : 'itens'}
                </span>
              </Link>
              <Link
                to="/informacoes"
                className="flex min-h-[46px] items-center gap-2.5 rounded-lg px-3.5 text-base font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
              >
                <Info className="h-5 w-5 shrink-0 text-[var(--brand-orange-text)]" aria-hidden="true" />
                <span>Informações da loja</span>
              </Link>
              <Link
                to="/privacidade"
                className="flex min-h-[44px] items-center rounded-lg px-3.5 text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
              >
                Política de privacidade
              </Link>
              <Link
                to="/termos"
                className="flex min-h-[44px] items-center rounded-lg px-3.5 text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
              >
                Termos de utilização
              </Link>
            </nav>

            <div className="mt-auto pt-5 border-t border-[var(--border-subtle)] space-y-2.5">
              <PWAInstallAction pathname={location.pathname} variant="drawer" />

              {directWhatsappHref && (
                <a
                  href={directWhatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    trackMetaContact('Menu Móvel WhatsApp');
                  }}
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-bercali-gradient px-4 font-display text-sm font-bold uppercase text-[var(--text-on-accent)]"
                >
                  <MessageCircle className="h-5 w-5" />
                  Falar no WhatsApp
                </a>
              )}
              <p className="pt-0.5 text-center text-xs text-[var(--text-secondary)]">
                {storeSettings.slogan || STORE_CONFIG.slogan}
              </p>
            </div>
          </aside>
        </div>
      )}
    </>
  );
};
```

## src/components/MobileNavigation.tsx

```tsx
import React from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Home, LayoutGrid, MessageCircle, Search, ShoppingBag } from 'lucide-react';
import { STORE_CONFIG } from '../config/store';
import { useCartCount } from '../context/CartContext';
import { useCatalog } from '../context/CatalogContext';
import { buildWhatsAppContactMessage, buildWhatsAppUrl } from '../utils/checkout';
import { trackMetaContact } from '../utils/metaPixel';

export const MobileNavigation: React.FC = () => {
  const totalItemsCount = useCartCount();
  const { whatsappNumber, hasWhatsApp, storeSettings } = useCatalog();
  const location = useLocation();
  const navigate = useNavigate();

  const brandName = storeSettings.brandName || STORE_CONFIG.brandName;
  const whatsappHref = hasWhatsApp
    ? buildWhatsAppUrl(
        whatsappNumber,
        buildWhatsAppContactMessage(brandName, storeSettings.whatsappMessageTemplate)
      )
    : '';

  const handleMobileSearch = () => {
    if (location.pathname === '/' || location.pathname === '/catalogo') {
      const input = document.getElementById('bercali-main-search');
      if (input) {
        input.scrollIntoView({ behavior: 'smooth', block: 'center' });
        (input as HTMLInputElement).focus();
        return;
      }
    }
    navigate('/catalogo?foco=pesquisa');
  };

  const tabClass = ({ isActive }: { isActive: boolean }) =>
    `flex min-h-[48px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
      isActive
        ? 'text-[var(--brand-orange-text)] font-semibold'
        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
    }`;

  return (
    <nav
      aria-label="Navegação rápida móvel"
      className="fixed bottom-0 left-0 right-0 z-40 md:hidden bg-[var(--bg-surface)]/95 backdrop-blur-md border-t border-[var(--border-subtle)] pb-safe"
    >
      <div
        className={`grid h-[60px] ${
          whatsappHref ? 'grid-cols-5' : 'grid-cols-4'
        } items-center px-1`}
      >
        <NavLink to="/" end className={tabClass}>
          <Home className="h-5 w-5" />
          <span className="truncate max-w-full">Início</span>
        </NavLink>

        <NavLink to="/categorias" className={tabClass}>
          <LayoutGrid className="h-5 w-5" />
          <span className="truncate max-w-full">Categorias</span>
        </NavLink>

        <button
          type="button"
          onClick={handleMobileSearch}
          aria-label="Ir para a pesquisa"
          className="flex min-h-[48px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
        >
          <Search className="h-5 w-5" />
          <span className="truncate max-w-full">Pesquisa</span>
        </button>

        <NavLink to="/carrinho" className={tabClass}>
          <span className="relative inline-flex">
            <ShoppingBag className="h-5 w-5" />
            {totalItemsCount > 0 && (
              <span className="absolute -top-1.5 -right-2.5 inline-flex min-w-[18px] h-[18px] items-center justify-center rounded-full bg-[var(--brand-orange)] px-1 font-display text-[10px] font-extrabold text-[var(--text-on-accent)] tabular-nums">
                {totalItemsCount}
              </span>
            )}
          </span>
          <span className="truncate max-w-full">Carrinho</span>
        </NavLink>

        {whatsappHref && (
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              trackMetaContact('Navegação Inferior WhatsApp');
            }}
            aria-label={`Contactar ${brandName} pelo WhatsApp`}
            className="flex min-h-[48px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--status-available)] transition-colors"
          >
            <MessageCircle className="h-5 w-5" />
            <span className="truncate max-w-full">WhatsApp</span>
          </a>
        )}
      </div>
    </nav>
  );
};
```

## src/components/SearchBar.tsx

```tsx
import React from 'react';
import { Search, X } from 'lucide-react';

interface SearchBarProps {
  value: string;
  onChange: (nextValue: string) => void;
  placeholder?: string;
  inputId?: string;
  autoFocus?: boolean;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChange,
  placeholder = 'Procurar por nome, categoria ou característica...',
  inputId = 'bercali-main-search',
  autoFocus = false,
}) => {
  return (
    <div className="relative w-full">
      <label htmlFor={inputId} className="sr-only">
        Pesquisar produtos na Bercali Store
      </label>
      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-[var(--text-secondary)]">
        <Search className="h-5 w-5" />
      </div>
      <input
        id={inputId}
        type="search"
        value={value}
        autoFocus={autoFocus}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete="off"
        className="w-full min-h-[48px] rounded-xl bg-[var(--bg-surface)] border border-[var(--border-input)] pl-11 pr-12 py-3 text-base text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[var(--brand-orange)] focus:ring-2 focus:ring-[#FF8A00]/20 focus:outline-none shadow-[var(--shadow-card)] transition-colors"
      />
      {value.trim().length > 0 && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Limpar pesquisa"
          className="absolute inset-y-0 right-1 my-auto inline-flex h-10 w-10 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
};
```

## src/components/CategoryList.tsx

```tsx
import React from 'react';
import type { CategorySummary } from '../utils/catalog';
import { slugifyCategory } from '../utils/format';

interface CategoryListProps {
  categories: readonly CategorySummary[];
  selectedCategory: string;
  onSelectCategory: (categorySlugOrAll: string) => void;
  totalCount?: number;
}

export const CategoryList: React.FC<CategoryListProps> = ({
  categories,
  selectedCategory,
  onSelectCategory,
  totalCount,
}) => {
  const normalizedSelected =
    selectedCategory === 'all' || !selectedCategory ? 'all' : slugifyCategory(selectedCategory);

  return (
    <div
      role="group"
      aria-label="Filtrar por categoria"
      className="flex items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1"
    >
      <button
        type="button"
        onClick={() => onSelectCategory('all')}
        aria-pressed={normalizedSelected === 'all'}
        className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
          normalizedSelected === 'all'
            ? 'bg-[var(--brand-orange)] font-display font-bold text-[var(--text-on-accent)]'
            : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--brand-orange)] hover:text-[var(--brand-orange-text)]'
        }`}
      >
        <span>Todas</span>
        {typeof totalCount === 'number' && (
          <span
            className={`text-xs tabular-nums ${
              normalizedSelected === 'all'
                ? 'text-[var(--text-on-accent)]/80'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            ({totalCount})
          </span>
        )}
      </button>

      {categories.map((cat) => {
        const isActive = normalizedSelected === cat.slug;
        return (
          <button
            key={cat.slug}
            type="button"
            onClick={() => onSelectCategory(cat.slug)}
            aria-pressed={isActive}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              isActive
                ? 'bg-[var(--brand-orange)] font-display font-bold text-[var(--text-on-accent)]'
                : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--brand-orange)] hover:text-[var(--brand-orange-text)]'
            }`}
          >
            <span>{cat.name}</span>
            <span
              className={`text-xs tabular-nums ${
                isActive ? 'text-[var(--text-on-accent)]/80' : 'text-[var(--text-secondary)]'
              }`}
            >
              ({cat.count})
            </span>
          </button>
        );
      })}
    </div>
  );
};
```

## src/components/ProductCard.tsx

```tsx
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, ImageOff, ShoppingBag } from 'lucide-react';
import { useCartActions, useProductCartQuantity } from '../context/CartContext';
import { useCatalog } from '../context/CatalogContext';
import type { Product } from '../types/store';
import { getMaxAllowedQuantity } from '../utils/cart';
import {
  calculateDiscountPercent,
  formatKz,
  getAvailabilityLabel,
  getProductAvailability,
  isProductPurchasable,
} from '../utils/format';

interface ProductCardProps {
  product: Product;
  priority?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = React.memo(({ product, priority = false }) => {
  const { addItem } = useCartActions();
  const qtyInCart = useProductCartQuantity(product.id);
  const { isStoreActive } = useCatalog();
  const [imageError, setImageError] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const status = getProductAvailability(product);
  const statusLabel = getAvailabilityLabel(status);
  const purchasable = isProductPurchasable(product);
  const canAddNow = isStoreActive && purchasable;
  const discountPct = calculateDiscountPercent(product.price, product.oldPrice);
  const maxAllowed = getMaxAllowedQuantity(product);
  const stockLimitReached = canAddNow && qtyInCart >= maxAllowed;

  const mainImage = product.images.length > 0 && !imageError ? product.images[0] : null;

  const handleAdd = () => {
    if (!canAddNow || stockLimitReached) return;
    const ok = addItem(product, 1);
    if (ok) {
      setJustAdded(true);
      window.setTimeout(() => setJustAdded(false), 1400);
    }
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)] transition-transform duration-150 hover:-translate-y-0.5 hover:border-[var(--border-input)]">
      {/* Fotografia principal / espaço reservado discreto */}
      <Link
        to={`/produto/${product.slug}`}
        aria-label={`Ver detalhes de ${product.name}`}
        className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden bg-[var(--bg-subtle)] p-2"
      >
        {mainImage ? (
          <img
            src={mainImage}
            alt={product.name}
            width={800}
            height={600}
            loading={priority ? 'eager' : 'lazy'}
            fetchPriority={priority ? 'high' : 'auto'}
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            className="h-full w-full object-contain transition-transform duration-200 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-center bg-[var(--bg-subtle)]">
            <ImageOff className="h-7 w-7 text-[var(--text-secondary)]" aria-hidden="true" />
            <span className="text-xs font-medium text-[var(--text-secondary)]">
              Fotografia ainda não adicionada
            </span>
          </div>
        )}

        {discountPct !== null && (
          <span className="absolute top-2.5 left-2.5 rounded-md bg-[var(--brand-yellow)] px-2 py-0.5 font-display text-[11px] font-extrabold text-[var(--text-on-accent)] tabular-nums">
            -{discountPct}%
          </span>
        )}
      </Link>

      {/* Corpo do cartão */}
      <div className="flex flex-1 flex-col p-3.5 sm:p-4">
        {/* Metadados limpos sem cápsulas estáticas */}
        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs">
          <span className="text-[var(--text-secondary)] truncate max-w-[140px]">
            {product.category}
          </span>
          <span aria-hidden="true" className="text-[var(--text-secondary)]">
            ·
          </span>
          <span
            className={
              status === 'available'
                ? 'font-medium text-[var(--status-available)]'
                : status === 'temporarily_unavailable'
                ? 'font-medium text-[var(--brand-orange-text)]'
                : 'font-medium text-[var(--status-error)]'
            }
          >
            {statusLabel}
          </span>
        </div>

        {/* Nome do produto */}
        <h3 className="mt-1.5 font-display text-sm sm:text-base font-bold leading-snug text-[var(--text-primary)] line-clamp-2">
          <Link
            to={`/produto/${product.slug}`}
            className="hover:text-[var(--brand-orange-text)] transition-colors"
          >
            {product.name}
          </Link>
        </h3>

        {/* Preço em Kz */}
        <div className="mt-auto pt-3 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <span className="font-display text-base sm:text-lg font-extrabold text-[var(--text-primary)] tabular-nums">
            {formatKz(product.price)}
          </span>
          {discountPct !== null && typeof product.oldPrice === 'number' && (
            <span className="font-display text-xs font-semibold text-[var(--text-secondary)] line-through tabular-nums">
              {formatKz(product.oldPrice)}
            </span>
          )}
        </div>

        {/* Ações: Adicionar ao carrinho + Ver detalhes */}
        <div className="mt-3 flex flex-col gap-2">
          <button
            type="button"
            onClick={handleAdd}
            disabled={!canAddNow || stockLimitReached}
            aria-label={
              !isStoreActive
                ? `${product.name} — Loja temporariamente encerrada para novas encomendas`
                : !purchasable
                ? `${product.name} — ${statusLabel}`
                : stockLimitReached
                ? `Limite de stock atingido no carrinho para ${product.name}`
                : `Adicionar ${product.name} ao carrinho`
            }
            className={`inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-lg px-3 py-2 font-display text-xs font-bold uppercase tracking-wide whitespace-nowrap transition-colors ${
              !canAddNow || stockLimitReached
                ? 'bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[var(--text-secondary)] cursor-not-allowed'
                : justAdded
                ? 'bg-[var(--status-available)] text-white cursor-pointer'
                : 'bg-[var(--brand-orange)] text-[var(--text-on-accent)] hover:bg-[var(--brand-yellow)] cursor-pointer'
            }`}
          >
            {!isStoreActive ? (
              <span>Loja encerrada</span>
            ) : !purchasable ? (
              <span>{status === 'out_of_stock' ? 'Esgotado' : 'Indisponível'}</span>
            ) : stockLimitReached ? (
              <span>Máx. no carrinho</span>
            ) : justAdded ? (
              <>
                <Check className="h-4 w-4 shrink-0" />
                <span>Adicionado</span>
              </>
            ) : (
              <>
                <ShoppingBag className="h-4 w-4 shrink-0" />
                <span>Adicionar</span>
              </>
            )}
          </button>

          <Link
            to={`/produto/${product.slug}`}
            className="inline-flex min-h-[42px] w-full items-center justify-center rounded-lg border border-[var(--border-input)] bg-[var(--bg-surface)] px-3 py-2 font-display text-xs font-bold uppercase tracking-wide text-[var(--text-primary)] hover:border-[var(--brand-orange)] hover:text-[var(--brand-orange-text)] transition-colors whitespace-nowrap"
          >
            Ver detalhes
          </Link>
        </div>
      </div>
    </article>
  );
});
```

## src/components/ProductGrid.tsx

```tsx
import React from 'react';
import { AlertCircle, PackageSearch, RefreshCw } from 'lucide-react';
import type { Product } from '../types/store';
import { ProductCard } from './ProductCard';

interface ProductGridProps {
  products: readonly Product[];
  loading?: boolean;
  error?: string | null;
  emptyTitle?: string;
  emptyDescription?: string;
  onResetFilters?: () => void;
  onRefresh?: () => void;
  onRetry?: () => void;
}

export const ProductGrid: React.FC<ProductGridProps> = ({
  products,
  loading = false,
  error = null,
  emptyTitle = 'Nenhum produto encontrado',
  emptyDescription = 'Não encontrámos produtos para esta pesquisa. Tenta usar outras palavras ou limpa os filtros.',
  onResetFilters,
  onRefresh,
  onRetry,
}) => {
  if (loading) {
    return (
      <div
        role="status"
        aria-label="A carregar catálogo de produtos"
        className="grid grid-cols-1 min-[360px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5 sm:gap-5 lg:gap-6"
      >
        {[0, 1, 2, 3].map((idx) => (
          <div
            key={`skeleton-${idx}`}
            className="flex flex-col overflow-hidden rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)] animate-pulse"
          >
            <div className="aspect-[4/3] w-full bg-[var(--bg-subtle)]" />
            <div className="flex flex-1 flex-col p-3.5 sm:p-4 space-y-3">
              <div className="h-3 w-28 rounded bg-[var(--bg-subtle)]" />
              <div className="h-4 w-4/5 rounded bg-[#E7E5E0]" />
              <div className="h-5 w-24 rounded bg-[#E7E5E0] mt-2" />
              <div className="mt-2 space-y-2">
                <div className="h-11 w-full rounded-lg bg-[#FF8A00]/20" />
                <div className="h-10 w-full rounded-lg bg-[var(--bg-subtle)]" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error && products.length === 0) {
    const retryAction = onRetry ?? onRefresh;
    return (
      <div
        role="alert"
        className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)] p-8 sm:p-12 text-center"
      >
        <AlertCircle className="mx-auto h-10 w-10 text-[var(--brand-orange-text)]" aria-hidden="true" />
        <h3 className="mt-4 font-display text-lg font-bold text-[var(--text-primary)]">
          Não foi possível carregar os produtos
        </h3>
        <p className="mx-auto mt-2 max-w-md text-sm text-[var(--text-secondary)] leading-relaxed">
          {error}
        </p>
        {retryAction && (
          <div className="mt-5 flex justify-center">
            <button
              type="button"
              onClick={retryAction}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-bercali-gradient px-6 py-2.5 font-display text-xs font-extrabold uppercase text-[var(--text-on-accent)] shadow-sm transition-transform active:scale-[0.99] cursor-pointer"
            >
              <RefreshCw className="h-4 w-4 shrink-0" />
              <span>Tentar novamente</span>
            </button>
          </div>
        )}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)] p-8 sm:p-12 text-center">
        <PackageSearch className="mx-auto h-10 w-10 text-[var(--brand-orange-text)]" aria-hidden="true" />
        <h3 className="mt-4 font-display text-lg font-bold text-[var(--text-primary)]">
          {emptyTitle}
        </h3>
        <p className="mx-auto mt-2 max-w-md text-sm text-[var(--text-secondary)] leading-relaxed">
          {emptyDescription}
        </p>
        {(onResetFilters || onRefresh) && (
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            {onResetFilters && (
              <button
                type="button"
                onClick={onResetFilters}
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg border-2 border-[var(--brand-orange)] bg-[var(--bg-surface)] px-5 py-2.5 font-display text-xs font-bold uppercase text-[var(--text-primary)] hover:bg-[var(--brand-orange)] hover:text-[var(--text-on-accent)] transition-colors cursor-pointer"
              >
                Limpar pesquisa e filtros
              </button>
            )}
            {onRefresh && (
              <button
                type="button"
                onClick={onRefresh}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[var(--border-input)] bg-[var(--bg-subtle)] px-5 py-2.5 font-display text-xs font-bold uppercase text-[var(--text-primary)] hover:border-[var(--brand-orange)] hover:text-[var(--brand-orange-text)] transition-colors cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5 text-[var(--brand-orange-text)]" />
                <span>Atualizar catálogo</span>
              </button>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 min-[360px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5 sm:gap-5 lg:gap-6">
      {products.map((product, idx) => (
        <ProductCard key={product.id} product={product} priority={idx === 0} />
      ))}
    </div>
  );
};
```

## src/components/ProductGallery.tsx

```tsx
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ChevronLeft,
  ChevronRight,
  Film,
  ImageOff,
  Images,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { Product } from '../types/store';

interface ProductGalleryProps {
  product: Product;
}

export const ProductGallery: React.FC<ProductGalleryProps> = ({ product }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [mediaMode, setMediaMode] = useState<'photos' | 'video'>('photos');
  const [zoomOpen, setZoomOpen] = useState(false);
  const [brokenIndices, setBrokenIndices] = useState<Record<number, boolean>>({});
  const [zoomScale, setZoomScale] = useState(1);
  const [panOffset, setPanOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const carouselRef = useRef<HTMLDivElement | null>(null);
  const thumbsContainerRef = useRef<HTMLDivElement | null>(null);
  const thumbButtonRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const gestureRef = useRef<{
    mode: 'none' | 'swipe_or_pan' | 'pinch';
    startX: number;
    startY: number;
    lastX: number;
    lastY: number;
    panStartX: number;
    panStartY: number;
    startPinchDist: number;
    startScale: number;
    lastTapAt: number;
    moved: boolean;
  }>({
    mode: 'none',
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    panStartX: 0,
    panStartY: 0,
    startPinchDist: 0,
    startScale: 1,
    lastTapAt: 0,
    moved: false,
  });

  const scrollCarouselTo = useCallback((index: number, behavior: ScrollBehavior = 'smooth') => {
    const el = carouselRef.current;
    if (!el || el.clientWidth <= 0) return;
    el.scrollTo({ left: index * el.clientWidth, behavior });
  }, []);

  const selectSlide = useCallback(
    (nextIndex: number, behavior: ScrollBehavior = 'smooth') => {
      if (product.images.length === 0) return;
      const normalized =
        ((nextIndex % product.images.length) + product.images.length) % product.images.length;
      setActiveIndex(normalized);
      setZoomScale(1);
      setPanOffset({ x: 0, y: 0 });
      scrollCarouselTo(normalized, behavior);
    },
    [product.images.length, scrollCarouselTo]
  );

  useEffect(() => {
    setActiveIndex(0);
    setMediaMode('photos');
    setZoomOpen(false);
    setBrokenIndices({});
    setZoomScale(1);
    setPanOffset({ x: 0, y: 0 });
    if (carouselRef.current) {
      carouselRef.current.scrollTo({ left: 0, behavior: 'auto' });
    }
  }, [product.id]);

  // Centrar miniatura ativa horizontalmente sem fazer scroll vertical na página
  useEffect(() => {
    const container = thumbsContainerRef.current;
    const activeBtn = thumbButtonRefs.current[activeIndex];
    if (!container || !activeBtn) return;
    const targetLeft =
      activeBtn.offsetLeft - container.clientWidth / 2 + activeBtn.clientWidth / 2;
    container.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
  }, [activeIndex]);

  // Bloquear scroll da página por trás quando o visualizador em ecrã inteiro está aberto
  useEffect(() => {
    if (!zoomOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [zoomOpen]);

  const goPrev = useCallback(() => {
    if (product.images.length <= 1) return;
    selectSlide(activeIndex - 1, zoomOpen ? 'auto' : 'smooth');
  }, [activeIndex, product.images.length, selectSlide, zoomOpen]);

  const goNext = useCallback(() => {
    if (product.images.length <= 1) return;
    selectSlide(activeIndex + 1, zoomOpen ? 'auto' : 'smooth');
  }, [activeIndex, product.images.length, selectSlide, zoomOpen]);

  useEffect(() => {
    if (!zoomOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setZoomOpen(false);
        setZoomScale(1);
        setPanOffset({ x: 0, y: 0 });
      } else if (e.key === 'ArrowRight' && product.images.length > 1) {
        goNext();
      } else if (e.key === 'ArrowLeft' && product.images.length > 1) {
        goPrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [zoomOpen, product.images.length, goNext, goPrev]);

  const hasPhotos = product.images.length > 0;
  const hasVideo = Boolean(product.video && (product.video.webm || product.video.mp4));
  const currentImage =
    hasPhotos && !brokenIndices[activeIndex] ? product.images[activeIndex] : null;

  const handleCarouselScroll = () => {
    const el = carouselRef.current;
    if (!el || el.clientWidth <= 0 || product.images.length <= 1) return;
    const idx = Math.round(el.scrollLeft / el.clientWidth);
    const clamped = Math.max(0, Math.min(product.images.length - 1, idx));
    if (clamped !== activeIndex) {
      setActiveIndex(clamped);
    }
  };

  const openFullscreen = (index: number) => {
    setActiveIndex(index);
    setZoomScale(1);
    setPanOffset({ x: 0, y: 0 });
    setZoomOpen(true);
  };

  const closeFullscreen = () => {
    setZoomOpen(false);
    setZoomScale(1);
    setPanOffset({ x: 0, y: 0 });
  };

  const toggleZoom = () => {
    if (zoomScale > 1.05) {
      setZoomScale(1);
      setPanOffset({ x: 0, y: 0 });
    } else {
      setZoomScale(2.2);
      setPanOffset({ x: 0, y: 0 });
    }
  };

  const handleViewerTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      gestureRef.current.mode = 'pinch';
      gestureRef.current.startPinchDist = Math.hypot(dx, dy) || 1;
      gestureRef.current.startScale = zoomScale;
      gestureRef.current.moved = true;
      return;
    }

    if (e.touches.length === 1) {
      const touch = e.touches[0];
      gestureRef.current.mode = 'swipe_or_pan';
      gestureRef.current.startX = touch.clientX;
      gestureRef.current.startY = touch.clientY;
      gestureRef.current.lastX = touch.clientX;
      gestureRef.current.lastY = touch.clientY;
      gestureRef.current.panStartX = panOffset.x;
      gestureRef.current.panStartY = panOffset.y;
      gestureRef.current.moved = false;
    }
  };

  const handleViewerTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (gestureRef.current.mode === 'pinch' && e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy) || 1;
      const nextScale = Math.min(
        3,
        Math.max(1, gestureRef.current.startScale * (dist / gestureRef.current.startPinchDist))
      );
      setZoomScale(nextScale);
      if (nextScale <= 1.05) {
        setPanOffset({ x: 0, y: 0 });
      }
      return;
    }

    if (gestureRef.current.mode === 'swipe_or_pan' && e.touches.length === 1) {
      const touch = e.touches[0];
      const dx = touch.clientX - gestureRef.current.startX;
      const dy = touch.clientY - gestureRef.current.startY;
      gestureRef.current.lastX = touch.clientX;
      gestureRef.current.lastY = touch.clientY;

      if (Math.abs(dx) > 8 || Math.abs(dy) > 8) {
        gestureRef.current.moved = true;
      }

      if (zoomScale > 1.05) {
        const maxPan = 180 * (zoomScale - 1);
        setPanOffset({
          x: Math.max(-maxPan, Math.min(maxPan, gestureRef.current.panStartX + dx)),
          y: Math.max(-maxPan, Math.min(maxPan, gestureRef.current.panStartY + dy)),
        });
      }
    }
  };

  const handleViewerTouchEnd = () => {
    const g = gestureRef.current;

    if (g.mode === 'pinch') {
      if (zoomScale <= 1.08) {
        setZoomScale(1);
        setPanOffset({ x: 0, y: 0 });
      }
      g.mode = 'none';
      return;
    }

    if (g.mode === 'swipe_or_pan') {
      const dx = g.lastX - g.startX;
      const dy = g.lastY - g.startY;

      if (!g.moved) {
        const now = Date.now();
        if (now - g.lastTapAt < 280) {
          toggleZoom();
          g.lastTapAt = 0;
        } else {
          g.lastTapAt = now;
        }
      } else if (zoomScale <= 1.05 && Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        if (dx < 0) {
          goNext();
        } else {
          goPrev();
        }
      }

      g.mode = 'none';
    }
  };

  return (
    <div className="flex flex-col">
      {/* Alternador Fotografias / Vídeo demonstrativo (mantido quando existir vídeo) */}
      {hasVideo && (
        <div className="px-3.5 sm:px-6 lg:px-0 pb-2.5">
          <div
            role="tablist"
            aria-label="Selecionar tipo de multimédia"
            className="inline-flex rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-subtle)] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mediaMode === 'photos'}
              onClick={() => setMediaMode('photos')}
              className={`inline-flex min-h-[38px] items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                mediaMode === 'photos'
                  ? 'bg-[var(--brand-orange)] font-display font-bold text-[var(--text-on-accent)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Images className="h-4 w-4" />
              <span>Fotografias ({product.images.length})</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={mediaMode === 'video'}
              onClick={() => setMediaMode('video')}
              className={`inline-flex min-h-[38px] items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                mediaMode === 'video'
                  ? 'bg-[var(--brand-orange)] font-display font-bold text-[var(--text-on-accent)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Film className="h-4 w-4" />
              <span>Vídeo demonstrativo</span>
            </button>
          </div>
        </div>
      )}

      {/* Área principal da galeria — largura total no telemóvel, foto inteira sem cortes */}
      {mediaMode === 'video' && product.video ? (
        <div className="w-full overflow-hidden bg-[var(--bg-subtle)] lg:rounded-2xl lg:border lg:border-[var(--border-subtle)]">
          <div className="aspect-video w-full bg-[#0A0A0A]">
            <video
              controls
              playsInline
              preload="metadata"
              poster={product.video.poster}
              aria-label={`Vídeo demonstrativo de ${product.name}`}
              className="h-full w-full object-contain"
            >
              {product.video.webm && <source src={product.video.webm} type="video/webm" />}
              {product.video.mp4 && <source src={product.video.mp4} type="video/mp4" />}
              O teu navegador não suporta a reprodução nativa de vídeo.
            </video>
          </div>
          {product.video.caption && (
            <p className="px-4 py-2.5 text-xs text-[var(--text-secondary)] border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]">
              {product.video.caption}
            </p>
          )}
        </div>
      ) : (
        <>
          <div className="relative w-full overflow-hidden bg-[var(--bg-subtle)] border-y border-[var(--border-subtle)] lg:border lg:rounded-2xl">
            {hasPhotos ? (
              <>
                <div
                  ref={carouselRef}
                  onScroll={handleCarouselScroll}
                  className="flex w-full overflow-x-auto snap-x snap-mandatory scroll-smooth [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
                >
                  {product.images.map((imgSrc, idx) => {
                    const isBroken = Boolean(brokenIndices[idx]);
                    return (
                      <div
                        key={`${product.id}-slide-${idx}`}
                        className="flex h-[310px] sm:h-[400px] lg:h-[460px] w-full shrink-0 snap-center items-center justify-center bg-[var(--bg-subtle)] p-2"
                      >
                        {!isBroken ? (
                          <button
                            type="button"
                            onClick={() => openFullscreen(idx)}
                            aria-label={`Ampliar fotografia ${idx + 1} de ${product.images.length} de ${product.name}`}
                            className="flex h-full w-full items-center justify-center cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#FF8A00]"
                          >
                            <img
                              src={imgSrc}
                              alt={`${product.name} — fotografia ${idx + 1} de ${product.images.length}`}
                              width={900}
                              height={900}
                              loading={idx === 0 ? 'eager' : 'lazy'}
                              fetchPriority={idx === 0 ? 'high' : 'auto'}
                              decoding="async"
                              referrerPolicy="no-referrer"
                              onError={() =>
                                setBrokenIndices((prev) => ({ ...prev, [idx]: true }))
                              }
                              className="h-full w-full object-contain select-none"
                            />
                          </button>
                        ) : (
                          <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-6 text-center">
                            <ImageOff
                              className="h-10 w-10 text-[var(--text-secondary)]"
                              aria-hidden="true"
                            />
                            <p className="font-display text-sm font-bold text-[var(--text-primary)]">
                              Fotografia indisponível
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Setas laterais opcionais */}
                {product.images.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => selectSlide(activeIndex - 1)}
                      aria-label="Fotografia anterior"
                      className="absolute left-2.5 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/90 border border-[var(--border-subtle)] text-[var(--text-primary)] shadow-sm hover:bg-white hover:border-[var(--brand-orange)] hover:text-[var(--brand-orange-text)] transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => selectSlide(activeIndex + 1)}
                      aria-label="Fotografia seguinte"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/90 border border-[var(--border-subtle)] text-[var(--text-primary)] shadow-sm hover:bg-white hover:border-[var(--brand-orange)] hover:text-[var(--brand-orange-text)] transition-colors cursor-pointer"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </>
                )}

                {/* Contador estilo Alibaba sobre a imagem */}
                <div className="pointer-events-none absolute bottom-3 right-3 rounded-full bg-[#171717]/80 backdrop-blur-sm px-3 py-1 text-xs font-medium text-white tabular-nums">
                  Fotos {activeIndex + 1}/{product.images.length}
                </div>
              </>
            ) : (
              <div className="flex h-[280px] sm:h-[360px] w-full flex-col items-center justify-center gap-2.5 p-6 text-center bg-[var(--bg-subtle)]">
                <ImageOff className="h-10 w-10 text-[var(--text-secondary)]" aria-hidden="true" />
                <p className="font-display text-sm font-bold text-[var(--text-primary)]">
                  Espaço reservado para fotografia oficial
                </p>
                <p className="max-w-xs text-xs text-[var(--text-secondary)]">
                  Este artigo ainda não possui fotografias reais associadas no catálogo.
                </p>
              </div>
            )}
          </div>

          {/* Miniaturas clicáveis por baixo com destaque laranja */}
          {product.images.length > 1 && (
            <div
              ref={thumbsContainerRef}
              className="flex items-center gap-2 overflow-x-auto px-3.5 sm:px-6 lg:px-0 pt-2.5 pb-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
            >
              {product.images.map((imgSrc, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <button
                    key={`${product.id}-thumb-${idx}`}
                    ref={(el) => {
                      thumbButtonRefs.current[idx] = el;
                    }}
                    type="button"
                    onClick={() => selectSlide(idx)}
                    aria-label={`Ver fotografia ${idx + 1} de ${product.images.length}`}
                    aria-current={isSelected ? 'true' : undefined}
                    className={`relative h-16 w-16 sm:h-[68px] sm:w-[68px] shrink-0 overflow-hidden rounded-xl bg-[var(--bg-subtle)] p-1 transition-all cursor-pointer ${
                      isSelected
                        ? 'border-2 border-[var(--brand-orange)] ring-2 ring-[#FF8A00]/25 opacity-100'
                        : 'border border-[var(--border-subtle)] opacity-75 hover:opacity-100 hover:border-[var(--border-input)]'
                    }`}
                  >
                    <img
                      src={imgSrc}
                      alt=""
                      width={136}
                      height={136}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-contain"
                    />
                  </button>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Visualizador em Ecrã Inteiro — fundo 100% preto opaco via Portal */}
      {zoomOpen &&
        currentImage &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Fotografia ampliada de ${product.name}`}
            className="fixed inset-0 z-[100] flex flex-col bg-[#000000] text-white select-none"
          >
            {/* Topo dedicado: contador "1 de N" e botão "Fechar" sempre visíveis sem tapar a foto */}
            <div className="shrink-0 flex h-14 items-center justify-between border-b border-white/10 bg-[#000000] px-4">
              <span className="font-display text-sm font-semibold text-white tabular-nums">
                {activeIndex + 1} de {product.images.length}
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={toggleZoom}
                  aria-label={zoomScale > 1.05 ? 'Reduzir zoom' : 'Ampliar zoom'}
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg bg-[#1A1A1A] border border-white/15 text-white hover:border-[#FF8A00] hover:text-[#FF8A00] transition-colors cursor-pointer"
                >
                  {zoomScale > 1.05 ? (
                    <ZoomOut className="h-4 w-4" />
                  ) : (
                    <ZoomIn className="h-4 w-4" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={closeFullscreen}
                  aria-label="Fechar imagem ampliada"
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#1A1A1A] border border-white/20 px-3.5 py-2 text-xs font-semibold text-white hover:border-[#FF8A00] transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4 text-[#FF8A00]" />
                  <span>Fechar</span>
                </button>
              </div>
            </div>

            {/* Palco central 100% preto opaco com foto inteira centrada, swipe e zoom */}
            <div className="relative flex flex-1 min-h-0 w-full bg-[#000000]">
              <div
                onTouchStart={handleViewerTouchStart}
                onTouchMove={handleViewerTouchMove}
                onTouchEnd={handleViewerTouchEnd}
                onDoubleClick={toggleZoom}
                className={`flex h-full w-full items-center justify-center bg-[#000000] ${
                  zoomScale > 1.05 ? 'overflow-auto p-4' : 'overflow-hidden px-2 py-2 touch-none'
                }`}
              >
                <img
                  src={currentImage}
                  alt={`${product.name} — fotografia ${activeIndex + 1} de ${product.images.length}`}
                  width={1400}
                  height={1400}
                  decoding="async"
                  referrerPolicy="no-referrer"
                  draggable={false}
                  className={
                    zoomScale > 1.05
                      ? 'max-h-none max-w-none w-[190%] sm:w-[150%] h-auto object-contain select-none transition-all duration-200 cursor-zoom-out'
                      : 'max-h-full max-w-full object-contain select-none transition-all duration-200 cursor-zoom-in'
                  }
                />
              </div>

              {product.images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Fotografia anterior na vista ampliada"
                    className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-full bg-black/80 border border-white/20 text-white hover:border-[#FF8A00] hover:text-[#FF8A00] transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Fotografia seguinte na vista ampliada"
                    className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-full bg-black/80 border border-white/20 text-white hover:border-[#FF8A00] hover:text-[#FF8A00] transition-colors cursor-pointer"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            {/* Indicador inferior discreto quando há várias fotos */}
            {product.images.length > 1 && (
              <div className="shrink-0 flex items-center justify-center gap-2 bg-[#000000] py-3 px-4">
                {product.images.map((_, idx) => (
                  <button
                    key={`${product.id}-fs-dot-${idx}`}
                    type="button"
                    onClick={() => selectSlide(idx, 'auto')}
                    aria-label={`Ir para fotografia ${idx + 1}`}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      idx === activeIndex ? 'w-6 bg-[#FF8A00]' : 'w-2 bg-white/30 hover:bg-white/60'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>,
          document.body
        )}
    </div>
  );
};
```

## src/components/OrderSummary.tsx

```tsx
import React from 'react';
import { useCatalog } from '../context/CatalogContext';
import type { CustomerCheckoutData, OrderSummaryCalculation } from '../types/store';
import { formatKz } from '../utils/format';

interface OrderSummaryProps {
  summary: OrderSummaryCalculation;
  customer: CustomerCheckoutData;
}

export const OrderSummary: React.FC<OrderSummaryProps> = ({ summary, customer }) => {
  const { storeSettings } = useCatalog();
  const hasDeliveryAddress =
    Boolean(customer.fullName.trim()) ||
    Boolean((customer.deliveryZone ?? '').trim()) ||
    Boolean(customer.province.trim()) ||
    Boolean(customer.municipality.trim());

  const freeThreshold = storeSettings.freeDeliveryThresholdKz;

  return (
    <div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)] p-5 sm:p-6">
      <h2 className="font-display text-lg sm:text-xl font-bold text-[var(--text-primary)]">
        Resumo da encomenda
      </h2>

      {/* Lista de produtos */}
      <ul className="mt-4 divide-y divide-[var(--border-subtle)]">
        {summary.lines.map((line) => (
          <li key={line.product.id} className="py-3 flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-[var(--text-primary)] leading-snug">
                {line.product.name}
              </p>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)] tabular-nums">
                {line.quantity} × {formatKz(line.product.price)}
              </p>
            </div>
            <span className="font-display text-sm font-bold text-[var(--text-primary)] tabular-nums shrink-0">
              {formatKz(line.lineSubtotal)}
            </span>
          </li>
        ))}
      </ul>

      {/* Totais */}
      <dl className="mt-4 space-y-2.5 border-t border-[var(--border-subtle)] pt-4 text-sm">
        <div className="flex items-center justify-between gap-2">
          <dt className="text-[var(--text-secondary)]">
            Subtotal ({summary.totalItemsCount}{' '}
            {summary.totalItemsCount === 1 ? 'artigo' : 'artigos'})
          </dt>
          <dd className="font-display font-bold text-[var(--text-primary)] tabular-nums">
            {formatKz(summary.productsSubtotalKz)}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-2">
          <dt className="text-[var(--text-secondary)]">Taxa de entrega</dt>
          <dd className="font-medium text-[var(--text-primary)] tabular-nums text-right">
            {summary.delivery.label}
          </dd>
        </div>

        {summary.delivery.estimatedTime && (
          <div className="flex items-center justify-between gap-2">
            <dt className="text-[var(--text-secondary)]">Prazo de entrega</dt>
            <dd className="font-medium text-[var(--text-primary)] text-right">
              {summary.delivery.estimatedTime}
            </dd>
          </div>
        )}

        {freeThreshold !== null &&
          freeThreshold > 0 &&
          summary.productsSubtotalKz < freeThreshold && (
            <p className="text-xs font-medium text-[var(--brand-orange-text)] tabular-nums">
              Faltam {formatKz(freeThreshold - summary.productsSubtotalKz)} para usufruíres de
              entrega gratuita.
            </p>
          )}

        <div className="flex items-baseline justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
          <dt className="font-display text-base font-bold text-[var(--text-primary)]">
            Total estimado
          </dt>
          <dd className="font-display text-lg font-extrabold text-[var(--text-primary)] tabular-nums text-right">
            {summary.estimatedTotalKz !== null
              ? formatKz(summary.estimatedTotalKz)
              : formatKz(summary.productsSubtotalKz)}
          </dd>
        </div>
        {summary.estimatedTotalKz === null && (
          <p className="text-xs text-[var(--text-secondary)] text-right">
            Acresce taxa de entrega a confirmar pela loja conforme a localização.
          </p>
        )}
      </dl>

      {/* Dados de entrega preenchidos pelo cliente */}
      {hasDeliveryAddress && (
        <div className="mt-5 border-t border-[var(--border-subtle)] pt-4">
          <h3 className="font-display text-xs font-bold uppercase tracking-wider text-[var(--brand-orange-text)]">
            Dados de entrega indicados
          </h3>
          <div className="mt-2 space-y-1 text-xs text-[var(--text-primary)]">
            {customer.fullName.trim() && (
              <p>
                <span className="text-[var(--text-secondary)]">Cliente:</span>{' '}
                {customer.fullName.trim()}
                {customer.phone.trim() ? ` · ${customer.phone.trim()}` : ''}
              </p>
            )}
            {(customer.email ?? '').trim() && (
              <p>
                <span className="text-[var(--text-secondary)]">E-mail:</span>{' '}
                {(customer.email ?? '').trim()}
              </p>
            )}
            {((customer.deliveryZone ?? '').trim() ||
              customer.province.trim() ||
              customer.municipality.trim() ||
              customer.neighborhood.trim()) && (
              <p>
                <span className="text-[var(--text-secondary)]">Zona:</span>{' '}
                {[
                  customer.neighborhood.trim(),
                  customer.municipality.trim(),
                  customer.province.trim() || (customer.deliveryZone ?? '').trim(),
                ]
                  .filter(Boolean)
                  .join(', ')}
              </p>
            )}
            {customer.addressReference.trim() && (
              <p>
                <span className="text-[var(--text-secondary)]">Referência:</span>{' '}
                {customer.addressReference.trim()}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
```

## src/components/CheckoutForm.tsx

```tsx
import React from 'react';
import type {
  CheckoutValidationErrors,
  CustomerCheckoutData,
  DeliveryFeeRule,
} from '../types/store';
import {
  findMatchingDeliveryZone,
  getDeliveryRuleLabel,
  getMunicipalityPlaceholder,
  NO_ACTIVE_DELIVERY_ZONES_MESSAGE,
} from '../utils/checkout';
import { formatKz } from '../utils/format';

interface CheckoutFormProps {
  values: CustomerCheckoutData;
  errors: CheckoutValidationErrors;
  onChange: (field: keyof CustomerCheckoutData, value: string) => void;
  deliveryZones?: readonly DeliveryFeeRule[];
  onSelectDeliveryZone?: (zoneLabel: string, matchedRule?: DeliveryFeeRule) => void;
  loadingZones?: boolean;
  disabled?: boolean;
}

export const CheckoutForm: React.FC<CheckoutFormProps> = ({
  values,
  errors,
  onChange,
  deliveryZones = [],
  onSelectDeliveryZone,
  loadingZones = false,
  disabled = false,
}) => {
  const inputBase =
    'w-full min-h-[48px] rounded-xl bg-[var(--bg-surface)] border px-4 py-3 text-base text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none transition-colors disabled:bg-[var(--bg-subtle)] disabled:opacity-65 disabled:cursor-not-allowed';

  const borderClass = (hasError: boolean) =>
    hasError
      ? 'border-[var(--status-error)] focus:border-[var(--status-error)] focus:ring-2 focus:ring-[#B91C1C]/15'
      : 'border-[var(--border-input)] focus:border-[var(--brand-orange)] focus:ring-2 focus:ring-[#FF8A00]/20';

  const hasConfiguredZones = deliveryZones.length > 0;
  const selectedRule = findMatchingDeliveryZone(deliveryZones, {
    deliveryZoneId: values.deliveryZoneId,
    deliveryZone: values.deliveryZone,
    province: values.province,
  });
  const selectedProvinceOption = selectedRule ? getDeliveryRuleLabel(selectedRule) : '';
  const provinceError = errors.province ?? errors.deliveryZone;
  const municipalityPlaceholder = getMunicipalityPlaceholder(values.province);

  return (
    <div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)] p-5 sm:p-6">
      <div className="mb-5">
        <h2 className="font-display text-lg sm:text-xl font-bold text-[var(--text-primary)]">
          Dados para entrega
        </h2>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Indica o teu nome, telefone e província de entrega para registarmos a tua encomenda. Os
          campos com <span className="text-[var(--brand-orange-text)] font-semibold">*</span> são
          obrigatórios.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Nome completo */}
        <div className="sm:col-span-2">
          <label
            htmlFor="checkout-fullName"
            className="block text-sm font-medium text-[var(--text-primary)] mb-1.5"
          >
            Nome completo <span className="text-[var(--brand-orange-text)]">*</span>
          </label>
          <input
            id="checkout-fullName"
            name="fullName"
            type="text"
            autoComplete="name"
            disabled={disabled}
            value={values.fullName}
            onChange={(e) => onChange('fullName', e.target.value)}
            placeholder="Ex.: João Manuel Baptista"
            aria-required="true"
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={errors.fullName ? 'error-fullName' : undefined}
            className={`${inputBase} ${borderClass(Boolean(errors.fullName))}`}
          />
          {errors.fullName && (
            <p
              id="error-fullName"
              role="alert"
              className="mt-1.5 text-xs font-medium text-[var(--status-error)]"
            >
              {errors.fullName}
            </p>
          )}
        </div>

        {/* Telefone */}
        <div>
          <label
            htmlFor="checkout-phone"
            className="block text-sm font-medium text-[var(--text-primary)] mb-1.5"
          >
            Número de telefone <span className="text-[var(--brand-orange-text)]">*</span>
          </label>
          <input
            id="checkout-phone"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            disabled={disabled}
            value={values.phone}
            onChange={(e) => onChange('phone', e.target.value)}
            placeholder="Ex.: 923 000 000"
            aria-required="true"
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? 'error-phone' : undefined}
            className={`${inputBase} ${borderClass(Boolean(errors.phone))}`}
          />
          {errors.phone && (
            <p
              id="error-phone"
              role="alert"
              className="mt-1.5 text-xs font-medium text-[var(--status-error)]"
            >
              {errors.phone}
            </p>
          )}
        </div>

        {/* E-mail opcional */}
        <div>
          <label
            htmlFor="checkout-email"
            className="block text-sm font-medium text-[var(--text-primary)] mb-1.5"
          >
            E-mail <span className="text-xs font-normal text-[var(--text-secondary)]">(opcional)</span>
          </label>
          <input
            id="checkout-email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            disabled={disabled}
            value={values.email ?? ''}
            onChange={(e) => onChange('email', e.target.value)}
            placeholder="Ex.: cliente@exemplo.com"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'error-email' : undefined}
            className={`${inputBase} ${borderClass(Boolean(errors.email))}`}
          />
          {errors.email && (
            <p
              id="error-email"
              role="alert"
              className="mt-1.5 text-xs font-medium text-[var(--status-error)]"
            >
              {errors.email}
            </p>
          )}
        </div>

        {/* Província de entrega * (apenas zonas ativas da base de dados) */}
        <div>
          <label
            htmlFor="checkout-province"
            className="block text-sm font-medium text-[var(--text-primary)] mb-1.5"
          >
            Província de entrega <span className="text-[var(--brand-orange-text)]">*</span>
          </label>
          <select
            id="checkout-province"
            name="province"
            disabled={disabled || loadingZones || !hasConfiguredZones}
            value={selectedProvinceOption}
            onChange={(e) => {
              const chosen = e.target.value;
              if (!chosen) {
                if (onSelectDeliveryZone) {
                  onSelectDeliveryZone('', undefined);
                } else {
                  onChange('province', '');
                }
                return;
              }
              const matched = deliveryZones.find(
                (rule) => getDeliveryRuleLabel(rule) === chosen
              );
              if (onSelectDeliveryZone) {
                onSelectDeliveryZone(chosen, matched);
              } else {
                onChange('province', matched?.province || chosen);
              }
            }}
            aria-required="true"
            aria-invalid={Boolean(provinceError) || (!loadingZones && !hasConfiguredZones)}
            aria-describedby={
              provinceError || (!loadingZones && !hasConfiguredZones)
                ? 'error-province'
                : undefined
            }
            className={`${inputBase} ${borderClass(
              Boolean(provinceError) || (!loadingZones && !hasConfiguredZones)
            )}`}
          >
            <option value="" className="bg-white text-[#171717]">
              {loadingZones
                ? 'A carregar províncias...'
                : hasConfiguredZones
                ? 'Seleciona a província de entrega'
                : NO_ACTIVE_DELIVERY_ZONES_MESSAGE}
            </option>
            {deliveryZones.map((rule, idx) => {
              const label = getDeliveryRuleLabel(rule);
              const feeText = rule.feeKz === 0 ? 'Grátis' : formatKz(rule.feeKz);
              const etaText = rule.estimatedTime ? ` (${rule.estimatedTime})` : '';
              return (
                <option
                  key={`prov-opt-${rule.id ?? idx}-${label}`}
                  value={label}
                  className="bg-white text-[#171717]"
                >
                  {label} — {feeText}
                  {etaText}
                </option>
              );
            })}
          </select>
          {(provinceError || (!loadingZones && !hasConfiguredZones)) && (
            <p
              id="error-province"
              role="alert"
              className="mt-1.5 text-xs font-medium text-[var(--status-error)]"
            >
              {provinceError ?? NO_ACTIVE_DELIVERY_ZONES_MESSAGE}
            </p>
          )}
        </div>

        {/* Município (opcional) */}
        <div>
          <label
            htmlFor="checkout-municipality"
            className="block text-sm font-medium text-[var(--text-primary)] mb-1.5"
          >
            Município{' '}
            <span className="text-xs font-normal text-[var(--text-secondary)]">(opcional)</span>
          </label>
          <input
            id="checkout-municipality"
            name="municipality"
            type="text"
            disabled={disabled}
            value={values.municipality}
            onChange={(e) => onChange('municipality', e.target.value)}
            placeholder={municipalityPlaceholder}
            aria-invalid={Boolean(errors.municipality)}
            aria-describedby={errors.municipality ? 'error-municipality' : undefined}
            className={`${inputBase} ${borderClass(Boolean(errors.municipality))}`}
          />
          {errors.municipality && (
            <p
              id="error-municipality"
              role="alert"
              className="mt-1.5 text-xs font-medium text-[var(--status-error)]"
            >
              {errors.municipality}
            </p>
          )}
        </div>

        {/* Bairro (opcional) */}
        <div className="sm:col-span-2">
          <label
            htmlFor="checkout-neighborhood"
            className="block text-sm font-medium text-[var(--text-primary)] mb-1.5"
          >
            Bairro{' '}
            <span className="text-xs font-normal text-[var(--text-secondary)]">(opcional)</span>
          </label>
          <input
            id="checkout-neighborhood"
            name="neighborhood"
            type="text"
            disabled={disabled}
            value={values.neighborhood}
            onChange={(e) => onChange('neighborhood', e.target.value)}
            placeholder="Ex.: Talatona, Alvalade, Benfica..."
            aria-invalid={Boolean(errors.neighborhood)}
            aria-describedby={errors.neighborhood ? 'error-neighborhood' : undefined}
            className={`${inputBase} ${borderClass(Boolean(errors.neighborhood))}`}
          />
          {errors.neighborhood && (
            <p
              id="error-neighborhood"
              role="alert"
              className="mt-1.5 text-xs font-medium text-[var(--status-error)]"
            >
              {errors.neighborhood}
            </p>
          )}
        </div>

        {/* Endereço ou referência (opcional) */}
        <div className="sm:col-span-2">
          <label
            htmlFor="checkout-addressReference"
            className="block text-sm font-medium text-[var(--text-primary)] mb-1.5"
          >
            Endereço ou referência de entrega{' '}
            <span className="text-xs font-normal text-[var(--text-secondary)]">(opcional)</span>
          </label>
          <input
            id="checkout-addressReference"
            name="addressReference"
            type="text"
            disabled={disabled}
            value={values.addressReference}
            onChange={(e) => onChange('addressReference', e.target.value)}
            placeholder="Ex.: Rua principal, perto da farmácia / bombas de combustível..."
            aria-invalid={Boolean(errors.addressReference)}
            aria-describedby={errors.addressReference ? 'error-addressReference' : undefined}
            className={`${inputBase} ${borderClass(Boolean(errors.addressReference))}`}
          />
          {errors.addressReference && (
            <p
              id="error-addressReference"
              role="alert"
              className="mt-1.5 text-xs font-medium text-[var(--status-error)]"
            >
              {errors.addressReference}
            </p>
          )}
        </div>

        {/* Observações opcionais */}
        <div className="sm:col-span-2">
          <label
            htmlFor="checkout-notes"
            className="block text-sm font-medium text-[var(--text-primary)] mb-1.5"
          >
            Observações{' '}
            <span className="text-xs font-normal text-[var(--text-secondary)]">(opcional)</span>
          </label>
          <textarea
            id="checkout-notes"
            name="notes"
            rows={3}
            disabled={disabled}
            value={values.notes}
            onChange={(e) => onChange('notes', e.target.value)}
            placeholder="Horário preferencial de entrega ou outras indicações úteis..."
            className="w-full rounded-xl bg-[var(--bg-surface)] border border-[var(--border-input)] px-4 py-3 text-base text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[var(--brand-orange)] focus:ring-2 focus:ring-[#FF8A00]/20 focus:outline-none transition-colors resize-y disabled:bg-[var(--bg-subtle)] disabled:opacity-65 disabled:cursor-not-allowed"
          />
        </div>
      </div>
    </div>
  );
};
```

## src/components/WhatsAppCheckoutButton.tsx

```tsx
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Loader2,
  Lock,
  RefreshCw,
  ShoppingBag,
} from 'lucide-react';
import { STORE_CONFIG } from '../config/store';
import { useCatalog } from '../context/CatalogContext';
import { submitOrderToSupabase } from '../services/storefrontApi';
import type {
  CustomerCheckoutData,
  OrderPersistenceStatus,
  OrderSummaryCalculation,
} from '../types/store';
import {
  buildWhatsAppOrderMessage,
  buildWhatsAppUrl,
  findMatchingDeliveryZone,
  hasValidationErrors,
  NO_ACTIVE_DELIVERY_ZONES_MESSAGE,
  validateCheckoutForm,
} from '../utils/checkout';
import { PUBLIC_MESSAGES } from '../utils/publicMessages';
import { generateOrderNumber } from '../utils/supabaseMapper';

export interface ConfirmedOrderResult {
  orderNumber: string;
  whatsappUrl: string;
  whatsappMessage: string;
  summary: OrderSummaryCalculation;
  whatsappInvalidReason?: string | null;
}

interface WhatsAppCheckoutButtonProps {
  customer: CustomerCheckoutData;
  summary: OrderSummaryCalculation;
  onValidationFail: () => void;
  onConfirmClearCart?: (orderNumber?: string) => void;
  onOrderConfirmed?: (result: ConfirmedOrderResult) => void;
  onSubmittingChange?: (submitting: boolean) => void;
}

export const WhatsAppCheckoutButton: React.FC<WhatsAppCheckoutButtonProps> = ({
  customer,
  summary,
  onValidationFail,
  onConfirmClearCart,
  onOrderConfirmed,
  onSubmittingChange,
}) => {
  const {
    whatsappNumber,
    deliveryFeeRules,
    storeSettings,
    isStoreActive,
    loading: catalogLoading,
    refreshCatalog,
  } = useCatalog();
  const [orderNumber, setOrderNumber] = useState<string>(() => generateOrderNumber());
  const [persistenceStatus, setPersistenceStatus] = useState<OrderPersistenceStatus>('idle');
  const [persistenceMessage, setPersistenceMessage] = useState<string | null>(null);
  const [verifiedSummary, setVerifiedSummary] = useState<OrderSummaryCalculation | null>(null);

  const inFlightRef = useRef(false);
  const savedSignatureRef = useRef<string | null>(null);

  const payloadSignature = useMemo(() => {
    const itemsKey = summary.lines
      .map((l) => `${l.product.id}:${l.quantity}:${l.product.price}`)
      .join('|');
    return [
      customer.fullName.trim(),
      customer.phone.trim(),
      (customer.email ?? '').trim(),
      (customer.deliveryZoneId ?? '').trim(),
      (customer.deliveryZone ?? '').trim(),
      customer.province.trim(),
      customer.municipality.trim(),
      customer.neighborhood.trim(),
      customer.addressReference.trim(),
      customer.notes.trim(),
      itemsKey,
    ].join('::');
  }, [customer, summary.lines]);

  // Se o cliente alterar os dados ou os artigos após uma tentativa, limpa o estado anterior
  useEffect(() => {
    setVerifiedSummary(null);
    if (savedSignatureRef.current && savedSignatureRef.current !== payloadSignature) {
      savedSignatureRef.current = null;
      setOrderNumber(generateOrderNumber());
      setPersistenceStatus('idle');
      setPersistenceMessage(null);
    } else if (persistenceStatus !== 'idle' && persistenceStatus !== 'saving') {
      setPersistenceStatus('idle');
      setPersistenceMessage(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [payloadSignature]);

  const brandName = storeSettings.brandName || STORE_CONFIG.brandName;
  const orderTemplate =
    storeSettings.whatsappOrderTemplate ?? storeSettings.whatsappMessageTemplate;
  const effectiveSummary = verifiedSummary ?? summary;
  const noActiveZones = !catalogLoading && deliveryFeeRules.length === 0;
  const matchedActiveZone = findMatchingDeliveryZone(deliveryFeeRules, {
    deliveryZoneId: customer.deliveryZoneId,
    deliveryZone: customer.deliveryZone,
    province: customer.province,
  });
  const hasSelectedProvince = Boolean(customer.province.trim()) && Boolean(matchedActiveZone);
  const errors = validateCheckoutForm(customer, {
    mode: 'storefront',
    deliveryZones: deliveryFeeRules,
  });
  const isFormValid = !hasValidationErrors(errors) && effectiveSummary.lines.length > 0;
  const isSubmitting = persistenceStatus === 'saving';

  const handleConfirmOrder = useCallback(async () => {
    if (!isStoreActive) {
      setPersistenceStatus('store_closed');
      setPersistenceMessage(storeSettings.closedMessage);
      return;
    }

    if (!isFormValid) {
      onValidationFail();
      return;
    }

    if (inFlightRef.current || savedSignatureRef.current === payloadSignature) {
      return;
    }

    inFlightRef.current = true;
    setPersistenceStatus('saving');
    setPersistenceMessage(null);
    onSubmittingChange?.(true);

    try {
      const res = await submitOrderToSupabase(customer, summary, orderNumber);

      if (res.verifiedSummary) {
        setVerifiedSummary(res.verifiedSummary);
      }

      if (!res.ok) {
        setPersistenceStatus(res.status);
        setPersistenceMessage(res.errorMessage ?? PUBLIC_MESSAGES.orderRegistrationTemporaryError);

        if (res.status === 'store_closed' || res.status === 'stock_conflict') {
          void refreshCatalog({ silent: true });
        }
        return;
      }

      const activeSettings = res.storeSettings ?? storeSettings;
      const finalBrandName = activeSettings.brandName || brandName;
      const finalOrderTemplate =
        activeSettings.whatsappOrderTemplate ??
        activeSettings.whatsappMessageTemplate ??
        orderTemplate;
      const resolvedWhatsappNumber = res.storeSettings
        ? res.storeSettings.whatsappNumber
        : whatsappNumber;

      const finalOrderNumber = res.orderNumber || orderNumber;
      const finalSummary = res.verifiedSummary ?? summary;
      const finalMessage = buildWhatsAppOrderMessage(
        customer,
        finalSummary,
        finalOrderNumber,
        finalBrandName,
        finalOrderTemplate
      );
      const finalWhatsappUrl = buildWhatsAppUrl(resolvedWhatsappNumber, finalMessage);
      const invalidReason = !finalWhatsappUrl
        ? activeSettings.whatsappInvalidReason ||
          'Número de WhatsApp da loja vazio ou inválido nas definições.'
        : null;

      savedSignatureRef.current = payloadSignature;
      setOrderNumber(finalOrderNumber);
      setPersistenceStatus('saved');

      if (onOrderConfirmed) {
        onOrderConfirmed({
          orderNumber: finalOrderNumber,
          whatsappUrl: finalWhatsappUrl,
          whatsappMessage: finalMessage,
          summary: finalSummary,
          whatsappInvalidReason: invalidReason,
        });
      } else {
        onConfirmClearCart?.(finalOrderNumber);
      }
    } finally {
      inFlightRef.current = false;
      onSubmittingChange?.(false);
    }
  }, [
    brandName,
    customer,
    isFormValid,
    isStoreActive,
    onConfirmClearCart,
    onOrderConfirmed,
    onSubmittingChange,
    onValidationFail,
    orderNumber,
    orderTemplate,
    payloadSignature,
    refreshCatalog,
    storeSettings,
    summary,
    whatsappNumber,
  ]);

  if (!isStoreActive) {
    return (
      <div className="space-y-3">
        <button
          type="button"
          disabled
          className="flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] px-5 py-3.5 font-display text-sm font-extrabold uppercase tracking-wide text-[var(--text-secondary)] cursor-not-allowed"
        >
          <Lock className="h-5 w-5 shrink-0" />
          <span>Loja encerrada para encomendas</span>
        </button>
        <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
          {storeSettings.closedMessage}
        </p>
      </div>
    );
  }

  if (noActiveZones) {
    return (
      <div className="space-y-3">
        <button
          type="button"
          disabled
          className="flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] px-5 py-3.5 font-display text-sm font-extrabold uppercase tracking-wide text-[var(--text-secondary)] cursor-not-allowed"
        >
          <Lock className="h-5 w-5 shrink-0" />
          <span>Confirmar pedido</span>
        </button>
        <p role="alert" className="text-xs font-medium text-[var(--status-error)] leading-relaxed">
          {NO_ACTIVE_DELIVERY_ZONES_MESSAGE}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <button
        type="button"
        disabled={isSubmitting || catalogLoading || !hasSelectedProvince}
        onClick={() => void handleConfirmOrder()}
        className={`flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-xl bg-bercali-gradient px-5 py-3.5 font-display text-sm sm:text-base font-extrabold uppercase tracking-wide text-[var(--text-on-accent)] shadow-md transition-transform active:scale-[0.99] cursor-pointer disabled:opacity-55 ${
          isSubmitting ? 'disabled:cursor-wait' : 'disabled:cursor-not-allowed'
        }`}
      >
        {isSubmitting ? (
          <>
            <Loader2 className="h-5 w-5 shrink-0 animate-spin" />
            <span>A registar encomenda...</span>
          </>
        ) : (
          <>
            <ShoppingBag className="h-5 w-5 shrink-0" />
            <span>Confirmar pedido</span>
          </>
        )}
      </button>

      {(persistenceStatus === 'store_closed' ||
        persistenceStatus === 'stock_conflict' ||
        persistenceStatus === 'rls_blocked' ||
        persistenceStatus === 'error' ||
        persistenceStatus === 'unconfigured') &&
        persistenceMessage && (
          <div
            role="alert"
            className="rounded-xl bg-[#FEF2F2] border border-[#B91C1C]/35 p-4 space-y-3 text-xs text-[var(--text-primary)]"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="h-4 w-4 shrink-0 text-[var(--status-error)] mt-0.5" />
              <div className="space-y-1">
                <p className="font-display text-xs font-bold uppercase text-[var(--status-error)]">
                  Não foi possível confirmar o pedido
                </p>
                <p className="leading-relaxed">{persistenceMessage}</p>
              </div>
            </div>
            {persistenceStatus !== 'store_closed' && persistenceStatus !== 'stock_conflict' && (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => void handleConfirmOrder()}
                className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border border-[var(--border-input)] bg-[var(--bg-surface)] px-3.5 py-1.5 font-display text-[11px] font-bold uppercase text-[var(--text-primary)] hover:border-[var(--brand-orange)] hover:text-[var(--brand-orange-text)] transition-colors cursor-pointer disabled:opacity-60"
              >
                <RefreshCw className="h-3.5 w-3.5 text-[var(--brand-orange-text)]" />
                <span>Tentar novamente</span>
              </button>
            )}
          </div>
        )}

      <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
        {storeSettings.orderDisclaimer}
      </p>
    </div>
  );
};
```

## src/components/CartToast.tsx

```tsx
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CheckCircle2, X } from 'lucide-react';
import { useCart } from '../context/CartContext';

export const CartToast: React.FC = () => {
  const { feedback, dismissFeedback } = useCart();
  const location = useLocation();

  if (!feedback) return null;

  const isProductDetail = location.pathname.startsWith('/produto/');

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed ${
        isProductDetail
          ? 'bottom-[calc(136px+env(safe-area-inset-bottom,0px))] md:bottom-24'
          : 'bottom-[calc(72px+env(safe-area-inset-bottom,0px))] md:bottom-6'
      } right-4 left-4 max-w-sm mx-auto sm:mx-0 sm:left-auto sm:w-96 z-40 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-3.5 shadow-[var(--shadow-elevated)]`}
    >
      <div className="flex items-start gap-3">
        <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--status-available)] mt-0.5" aria-hidden="true" />
        <div className="flex-1 min-w-0">
          <p className="font-display text-xs font-bold uppercase tracking-wide text-[var(--status-available)]">
            Adicionado ao carrinho
          </p>
          <p className="mt-0.5 text-sm font-medium text-[var(--text-primary)] truncate">{feedback.productName}</p>
          <div className="mt-2 flex items-center gap-3">
            <Link
              to="/carrinho"
              onClick={dismissFeedback}
              className="font-display text-xs font-bold uppercase text-[var(--brand-orange-text)] hover:underline"
            >
              Ver carrinho
            </Link>
            <Link
              to="/finalizar"
              onClick={dismissFeedback}
              className="font-display text-xs font-bold uppercase text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              Finalizar pedido
            </Link>
          </div>
        </div>
        <button
          type="button"
          onClick={dismissFeedback}
          aria-label="Fechar aviso do carrinho"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
```

## src/components/Footer.tsx

```tsx
import React from 'react';
import { useLocation } from 'react-router-dom';

export const Footer: React.FC = () => {
  const location = useLocation();
  const isProductDetail = location.pathname.startsWith('/produto/');

  return (
    <footer
      className={`mt-10 border-t border-[var(--border-subtle)] bg-[var(--bg-page)] ${
        isProductDetail
          ? 'pb-[calc(132px+env(safe-area-inset-bottom,0px))] md:pb-20'
          : 'pb-[calc(76px+env(safe-area-inset-bottom,0px))] md:pb-6'
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-5 text-center sm:text-left">
        <p className="text-xs text-[var(--text-secondary)]">© 2026 Bercali Store.</p>
      </div>
    </footer>
  );
};
```

## src/components/StoreStatusBanner.tsx

```tsx
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock, X } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';

export const StoreStatusBanner: React.FC = () => {
  const { isStoreActive, storeSettings } = useCatalog();
  const [dismissedPromoText, setDismissedPromoText] = useState<string | null>(null);

  useEffect(() => {
    setDismissedPromoText(null);
  }, [storeSettings.promoBanner?.text]);

  if (!isStoreActive) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="w-full border-b border-[#F59E0B]/35 bg-[#FFFBEB] px-4 py-3"
      >
        <div className="mx-auto flex max-w-7xl flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-sm">
          <div className="flex items-start sm:items-center gap-2.5">
            <Lock className="mt-0.5 sm:mt-0 h-4 w-4 shrink-0 text-[var(--brand-orange-text)]" aria-hidden="true" />
            <p className="text-[var(--text-primary)] leading-snug">
              <strong className="font-display font-bold uppercase text-[var(--brand-orange-text)]">
                Loja temporariamente encerrada:
              </strong>{' '}
              {storeSettings.closedMessage}
            </p>
          </div>
          <span className="text-xs text-[var(--text-secondary)] shrink-0">
            Novas encomendas temporariamente suspensas
          </span>
        </div>
      </div>
    );
  }

  const promo = storeSettings.promoBanner;
  if (!promo || !promo.text.trim() || dismissedPromoText === promo.text) {
    return null;
  }

  const isInternalLink = Boolean(promo.linkUrl && promo.linkUrl.startsWith('/'));

  return (
    <div className="w-full border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4">
      <div className="mx-auto flex min-h-[38px] max-w-7xl items-center justify-between gap-3 py-1.5 text-xs text-[var(--text-primary)]">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 min-w-0">
          <span className="truncate">{promo.text}</span>
          {promo.linkUrl &&
            (isInternalLink ? (
              <Link
                to={promo.linkUrl}
                className="font-display font-bold uppercase text-[var(--brand-orange-text)] hover:underline whitespace-nowrap shrink-0"
              >
                {promo.linkLabel || 'Ver mais'}
              </Link>
            ) : (
              <a
                href={promo.linkUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-display font-bold uppercase text-[var(--brand-orange-text)] hover:underline whitespace-nowrap shrink-0"
              >
                {promo.linkLabel || 'Ver mais'}
              </a>
            ))}
        </div>
        <button
          type="button"
          onClick={() => setDismissedPromoText(promo.text)}
          aria-label="Fechar aviso promocional"
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[var(--text-secondary)] hover:bg-black/5 hover:text-[var(--text-primary)] cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};
```

## src/components/SpeedLinesDivider.tsx

```tsx
import React from 'react';

interface SpeedLinesDividerProps {
  className?: string;
}

/**
 * Elemento gráfico oficial (Manual de Marca, secção 05):
 * Três linhas de velocidade horizontais em laranja/âmbar com pontas arredondadas.
 */
export const SpeedLinesDivider: React.FC<SpeedLinesDividerProps> = ({ className = '' }) => {
  return (
    <div aria-hidden="true" className={`flex items-center gap-1.5 ${className}`}>
      <span className="h-1 w-10 rounded-full bg-[#FF8A00]" />
      <span className="h-1 w-5 rounded-full bg-[#FFC400]" />
      <span className="h-1 w-2.5 rounded-full bg-[#FF8A00]/80" />
    </div>
  );
};
```

## src/components/OfflineFallback.tsx

```tsx
import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineFallback: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="assertive"
      className="bg-[#FFFBEB] border-b border-[#F59E0B]/35 px-4 py-2.5 text-xs text-[var(--text-primary)]"
    >
      <div className="mx-auto flex max-w-7xl items-center gap-2.5">
        <WifiOff className="h-4 w-4 shrink-0 text-[var(--brand-orange-text)]" aria-hidden="true" />
        <p className="leading-snug">
          <strong className="text-[var(--brand-orange-text)]">Modo sem internet:</strong> Podes consultar o catálogo já carregado e guardar artigos no carrinho deste dispositivo, mas precisas de ligação à internet para enviar a encomenda pelo WhatsApp.
        </p>
      </div>
    </div>
  );
};
```

## src/components/InstallPrompt.tsx

```tsx
import React from 'react';
import { useLocation } from 'react-router-dom';
import { RefreshCw } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const InstallPrompt: React.FC = () => {
  const location = useLocation();
  const { updateAvailable, isCheckoutRoute, applyUpdate } = usePWAInstall(location.pathname);

  if (!updateAvailable || isCheckoutRoute) {
    return null;
  }

  const isProductDetail = location.pathname.startsWith('/produto/');
  const floatingBottomClass = isProductDetail
    ? 'bottom-[calc(136px+env(safe-area-inset-bottom,0px))] md:bottom-24'
    : 'bottom-[calc(72px+env(safe-area-inset-bottom,0px))] md:bottom-6';

  return (
    <aside
      role="status"
      aria-live="polite"
      aria-label="Nova versão disponível"
      className={`fixed ${floatingBottomClass} left-4 right-4 max-w-sm mx-auto sm:mx-0 sm:left-6 sm:right-auto z-40 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 shadow-[var(--shadow-elevated)]`}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="font-display text-sm font-bold text-[var(--text-primary)]">
            Nova versão disponível
          </p>
          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
            Atualiza para veres as melhorias mais recentes da loja.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void applyUpdate()}
          className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[var(--brand-orange)] px-3.5 py-2 font-display text-xs font-bold uppercase text-[var(--text-on-accent)] hover:bg-[var(--brand-yellow)] transition-colors cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5 shrink-0" />
          <span>Atualizar</span>
        </button>
      </div>
    </aside>
  );
};
```

## src/components/PWAInstallAction.tsx

```tsx
import React, { useEffect, useRef, useState } from 'react';
import { Check, Download, Loader2 } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { getUnavailableInstallMessage } from '../utils/pwa';

interface PWAInstallActionProps {
  pathname: string;
  variant?: 'page' | 'drawer';
}

export const PWAInstallAction: React.FC<PWAInstallActionProps> = ({
  pathname,
  variant = 'page',
}) => {
  const {
    isInstalled,
    isInstallableNatively,
    isPrompting,
    environment,
    lastOutcome,
    triggerNativeInstall,
  } = usePWAInstall(pathname);

  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const statusRef = useRef<HTMLParagraphElement | null>(null);

  useEffect(() => {
    setStatusMessage(null);
  }, [pathname]);

  useEffect(() => {
    if (isInstallableNatively || isInstalled) {
      setStatusMessage(null);
    }
  }, [isInstallableNatively, isInstalled]);

  useEffect(() => {
    if (!statusMessage || variant !== 'page' || typeof window === 'undefined') {
      return;
    }
    const el = statusRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const safeVisibleBottom = window.innerHeight - 76;
    if (rect.bottom > safeVisibleBottom) {
      window.scrollBy({
        top: rect.bottom - safeVisibleBottom + 12,
        behavior: 'smooth',
      });
    }
  }, [statusMessage, variant]);

  // Quando a aplicação já está instalada, não apresenta convites de instalação.
  // Apenas se acabou de ser instalada nesta sessão mostra confirmação discreta e proporcional.
  if (isInstalled) {
    if (lastOutcome === 'accepted') {
      return (
        <p
          role="status"
          aria-live="polite"
          className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 py-2 text-xs font-medium text-[var(--text-secondary)] ${
            variant === 'drawer' ? 'w-full justify-center' : ''
          }`}
        >
          <Check className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
          <span>Aplicação instalada neste dispositivo.</span>
        </p>
      );
    }
    return null;
  }

  const isUnavailableConfirmed = !isInstallableNatively && Boolean(statusMessage);
  const isButtonDisabled = isPrompting || isUnavailableConfirmed;

  const handleClick = async () => {
    if (isButtonDisabled) {
      return;
    }

    if (environment.isIOS || !isInstallableNatively) {
      setStatusMessage(getUnavailableInstallMessage(environment));
      return;
    }

    setStatusMessage(null);
    const outcome = await triggerNativeInstall();

    if (outcome === 'unavailable' || outcome === 'failed') {
      setStatusMessage(getUnavailableInstallMessage(environment));
    }
  };

  const baseSizeClass =
    variant === 'drawer'
      ? 'flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg px-4 font-display text-xs font-bold uppercase'
      : 'inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl px-4 py-2.5 font-display text-xs sm:text-sm font-bold uppercase whitespace-nowrap';

  const interactiveStateClass = isPrompting
    ? 'border border-[var(--border-input)] bg-[var(--bg-subtle)] text-[var(--text-primary)] opacity-70 cursor-wait'
    : isUnavailableConfirmed
    ? 'border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/60 text-[var(--text-secondary)] opacity-60 cursor-not-allowed'
    : isInstallableNatively
    ? 'border border-[var(--border-input)] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:border-[var(--brand-orange)] hover:text-[var(--brand-orange-text)] transition-colors cursor-pointer'
    : 'border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/80 text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer';

  return (
    <div className={variant === 'drawer' ? 'w-full space-y-2' : 'inline-flex flex-col items-start gap-2'}>
      <button
        type="button"
        disabled={isButtonDisabled}
        onClick={() => void handleClick()}
        className={`${baseSizeClass} ${interactiveStateClass}`}
      >
        {isPrompting ? (
          <>
            <Loader2
              className="h-4 w-4 shrink-0 animate-spin text-[var(--brand-orange-text)]"
              aria-hidden="true"
            />
            <span>A instalar...</span>
          </>
        ) : (
          <>
            <Download
              className={`h-4 w-4 shrink-0 ${
                isInstallableNatively
                  ? 'text-[var(--brand-orange-text)]'
                  : 'text-[var(--text-secondary)]'
              }`}
              aria-hidden="true"
            />
            <span>Instalar App</span>
          </>
        )}
      </button>

      {statusMessage && (
        <p
          ref={statusRef}
          role="status"
          aria-live="polite"
          className={`text-xs text-[var(--text-secondary)] leading-relaxed ${
            variant === 'drawer' ? 'text-center px-1' : 'max-w-sm'
          }`}
        >
          {statusMessage}
        </p>
      )}
    </div>
  );
};
```

## src/components/PWADiagnosticsPanel.tsx

```tsx
import React, { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { RefreshCw, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { isPWADebugQueryEnabled } from '../utils/pwa';

interface ServiceWorkerDiagnosticState {
  supported: boolean;
  registered: boolean;
  stateLabel: string;
  scriptUrl: string | null;
  scope: string | null;
  controllingPage: boolean;
}

interface ManifestDiagnosticState {
  linkPresentInDom: boolean;
  linkHref: string | null;
  loaded: boolean;
  httpStatus: number | null;
  contentType: string | null;
  name: string | null;
  shortName: string | null;
  lang: string | null;
  display: string | null;
  iconsSummary: string | null;
  error: string | null;
}

export const PWADiagnosticsPanel: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const isDebugActive = isPWADebugQueryEnabled(location.search);

  const {
    isInstalled,
    isInstallableNatively,
    promptEverReceived,
    promptReceivedAt,
    wasPreviouslyInstalled,
    environment,
  } = usePWAInstall(location.pathname);

  const [dismissedLocally, setDismissedLocally] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [swDiag, setSwDiag] = useState<ServiceWorkerDiagnosticState>({
    supported: typeof navigator !== 'undefined' && 'serviceWorker' in navigator,
    registered: false,
    stateLabel: 'A verificar...',
    scriptUrl: null,
    scope: null,
    controllingPage: false,
  });
  const [manifestDiag, setManifestDiag] = useState<ManifestDiagnosticState>({
    linkPresentInDom: false,
    linkHref: null,
    loaded: false,
    httpStatus: null,
    contentType: null,
    name: null,
    shortName: null,
    lang: null,
    display: null,
    iconsSummary: null,
    error: null,
  });

  useEffect(() => {
    if (isDebugActive) {
      setDismissedLocally(false);
    }
  }, [isDebugActive, location.search]);

  const runDiagnostics = useCallback(async () => {
    if (typeof window === 'undefined') return;
    setRefreshing(true);

    // 1. Verificar Service Worker
    if (!('serviceWorker' in navigator)) {
      setSwDiag({
        supported: false,
        registered: false,
        stateLabel: 'Não suportado neste navegador',
        scriptUrl: null,
        scope: null,
        controllingPage: false,
      });
    } else {
      try {
        const reg = await navigator.serviceWorker.getRegistration('/');
        const worker = reg?.active || reg?.waiting || reg?.installing || null;
        let stateLabel = 'Não registado';
        if (reg) {
          if (reg.active) stateLabel = `Ativo (${reg.active.state})`;
          else if (reg.waiting) stateLabel = `Em espera (${reg.waiting.state})`;
          else if (reg.installing) stateLabel = `A instalar (${reg.installing.state})`;
          else stateLabel = 'Registado';
        } else if (!import.meta.env.PROD) {
          stateLabel = 'Não registado (modo desenvolvimento; ativo em produção)';
        }
        setSwDiag({
          supported: true,
          registered: Boolean(reg),
          stateLabel,
          scriptUrl: worker?.scriptURL ?? null,
          scope: reg?.scope ?? null,
          controllingPage: Boolean(navigator.serviceWorker.controller),
        });
      } catch (err) {
        setSwDiag({
          supported: true,
          registered: false,
          stateLabel: `Erro ao consultar (${err instanceof Error ? err.message : 'desconhecido'})`,
          scriptUrl: null,
          scope: null,
          controllingPage: false,
        });
      }
    }

    // 2. Verificar Manifest no DOM e via rede
    const linkEl = document.querySelector<HTMLLinkElement>('link[rel="manifest"]');
    const linkHref = linkEl?.getAttribute('href') || null;
    const fetchTarget = linkHref || '/manifest.webmanifest';

    try {
      const response = await fetch(fetchTarget, { cache: 'no-store' });
      const contentType = response.headers.get('content-type');
      if (!response.ok) {
        setManifestDiag({
          linkPresentInDom: Boolean(linkEl),
          linkHref,
          loaded: false,
          httpStatus: response.status,
          contentType,
          name: null,
          shortName: null,
          lang: null,
          display: null,
          iconsSummary: null,
          error: `HTTP ${response.status}`,
        });
      } else {
        const data = (await response.json()) as Record<string, unknown>;
        const icons = Array.isArray(data.icons) ? data.icons : [];
        const iconsSummary = icons
          .map((icon) => {
            if (!icon || typeof icon !== 'object') return '';
            const rec = icon as Record<string, unknown>;
            return `${String(rec.sizes || '?')} (${String(rec.purpose || 'any')})`;
          })
          .filter(Boolean)
          .join(', ');

        setManifestDiag({
          linkPresentInDom: Boolean(linkEl),
          linkHref,
          loaded: true,
          httpStatus: response.status,
          contentType,
          name: typeof data.name === 'string' ? data.name : null,
          shortName: typeof data.short_name === 'string' ? data.short_name : null,
          lang: typeof data.lang === 'string' ? data.lang : null,
          display: typeof data.display === 'string' ? data.display : null,
          iconsSummary: iconsSummary || `${icons.length} ícones`,
          error: null,
        });
      }
    } catch (err) {
      setManifestDiag({
        linkPresentInDom: Boolean(linkEl),
        linkHref,
        loaded: false,
        httpStatus: null,
        contentType: null,
        name: null,
        shortName: null,
        lang: null,
        display: null,
        iconsSummary: null,
        error: err instanceof Error ? err.message : 'Falha ao carregar manifest',
      });
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (!isDebugActive || dismissedLocally) return;
    void runDiagnostics();
  }, [isDebugActive, dismissedLocally, runDiagnostics]);

  if (!isDebugActive || dismissedLocally) {
    return null;
  }

  const handleClose = () => {
    setDismissedLocally(true);
    try {
      const params = new URLSearchParams(location.search);
      params.delete('debug');
      const nextSearch = params.toString();
      navigate(
        {
          pathname: location.pathname,
          search: nextSearch ? `?${nextSearch}` : '',
          hash: location.hash,
        },
        { replace: true }
      );
    } catch {
      // Mantém oculto pelo estado local
    }
  };

  const userAgent = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  const protocol = typeof window !== 'undefined' ? window.location.protocol : '';
  const promptTimeFormatted = promptReceivedAt
    ? new Date(promptReceivedAt).toLocaleTimeString('pt-AO')
    : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pwa-diagnostics-title"
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/55 p-3 sm:p-4"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 sm:p-5 shadow-[var(--shadow-elevated)] space-y-3 max-h-[calc(100dvh-24px)] overflow-y-auto text-xs text-[var(--text-primary)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--border-subtle)]">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--brand-orange-text)]">
              Diagnóstico Técnico
            </p>
            <h2 id="pwa-diagnostics-title" className="font-display text-sm sm:text-base font-bold text-[var(--text-primary)]">
              Estado de Instalação PWA
            </h2>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => void runDiagnostics()}
              aria-label="Atualizar diagnóstico PWA"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-input)] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:border-[var(--brand-orange)] hover:text-[var(--brand-orange-text)] cursor-pointer"
            >
              <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Fechar diagnóstico PWA"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <dl className="space-y-2">
          <div className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] p-2.5 flex items-center justify-between gap-3">
            <dt className="text-[var(--text-secondary)] font-medium">Contexto seguro (HTTPS)</dt>
            <dd className={environment.isSecureContext ? 'font-bold text-[var(--status-available)]' : 'font-bold text-[var(--status-error)]'}>
              {environment.isSecureContext ? `Sim (${protocol})` : `Não (${protocol})`}
            </dd>
          </div>

          <div className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] p-2.5 space-y-1">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-[var(--text-secondary)] font-medium">Service Worker registado</dt>
              <dd className={swDiag.registered ? 'font-bold text-[var(--status-available)]' : 'font-bold text-[var(--brand-orange-text)]'}>
                {swDiag.registered ? 'Sim' : 'Não'}
              </dd>
            </div>
            <p className="text-[11px] text-[var(--text-primary)]">
              Estado: {swDiag.stateLabel}
              {swDiag.controllingPage ? ' · A controlar página' : ''}
            </p>
            {swDiag.scriptUrl && (
              <p className="text-[11px] text-[var(--text-secondary)] break-all">Script: {swDiag.scriptUrl}</p>
            )}
          </div>

          <div className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] p-2.5 space-y-1">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-[var(--text-secondary)] font-medium">Manifest carregado</dt>
              <dd className={manifestDiag.loaded ? 'font-bold text-[var(--status-available)]' : 'font-bold text-[var(--status-error)]'}>
                {manifestDiag.loaded ? `Sim (HTTP ${manifestDiag.httpStatus})` : `Não (${manifestDiag.error || 'erro'})`}
              </dd>
            </div>
            <p className="text-[11px] text-[var(--text-primary)]">
              Link HTML: {manifestDiag.linkPresentInDom ? manifestDiag.linkHref : 'Em falta'} · Content-Type:{' '}
              {manifestDiag.contentType || 'n/d'}
            </p>
            {manifestDiag.loaded && (
              <p className="text-[11px] text-[var(--text-secondary)]">
                {manifestDiag.name} ({manifestDiag.shortName}) · lang={manifestDiag.lang} ·{' '}
                {manifestDiag.display} · Ícones: {manifestDiag.iconsSummary}
              </p>
            )}
          </div>

          <div className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] p-2.5 space-y-1">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-[var(--text-secondary)] font-medium">Evento beforeinstallprompt</dt>
              <dd
                className={
                  isInstallableNatively
                    ? 'font-bold text-[var(--status-available)]'
                    : promptEverReceived
                    ? 'font-bold text-[var(--brand-orange-text)]'
                    : 'font-bold text-[var(--text-primary)]'
                }
              >
                {isInstallableNatively
                  ? 'Recebido (pronto)'
                  : promptEverReceived
                  ? 'Recebido (já utilizado)'
                  : 'Não recebido'}
              </dd>
            </div>
            <p className="text-[11px] text-[var(--text-secondary)]">
              {promptTimeFormatted ? `Capturado às ${promptTimeFormatted} · ` : ''}
              Já instalada antes: {wasPreviouslyInstalled ? 'Sim' : 'Não'}
            </p>
          </div>

          <div className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] p-2.5 flex items-center justify-between gap-3">
            <dt className="text-[var(--text-secondary)] font-medium">Modo atual</dt>
            <dd className={isInstalled ? 'font-bold text-[var(--status-available)]' : 'font-bold text-[var(--text-primary)]'}>
              {isInstalled ? 'Instalada (standalone)' : 'Navegador'}
            </dd>
          </div>

          <div className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] p-2.5 space-y-1">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-[var(--text-secondary)] font-medium">Navegador interno</dt>
              <dd className={environment.isInAppBrowser ? 'font-bold text-[var(--brand-orange-text)]' : 'font-bold text-[var(--status-available)]'}>
                {environment.isInAppBrowser
                  ? `Sim (${environment.inAppName || 'WebView'})`
                  : 'Não'}
              </dd>
            </div>
            <p className="text-[11px] text-[var(--text-secondary)]">
              Detetado: SO={environment.os} · Navegador={environment.browser}
              {environment.isInIframe ? ' · Em iframe' : ''}
            </p>
          </div>

          <div className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] p-2.5 space-y-1">
            <dt className="text-[var(--text-secondary)] font-medium">User-Agent</dt>
            <dd className="text-[11px] text-[var(--text-primary)] break-all font-mono leading-relaxed">
              {userAgent}
            </dd>
          </div>
        </dl>

        <button
          type="button"
          onClick={handleClose}
          className="inline-flex min-h-[42px] w-full items-center justify-center rounded-xl bg-[var(--brand-orange)] px-4 py-2 font-display text-xs font-bold uppercase text-[var(--text-on-accent)] hover:bg-[var(--brand-yellow)] transition-colors cursor-pointer"
        >
          Fechar
        </button>
      </div>
    </div>
  );
};
```

## src/components/CookieConsentBanner.tsx

```tsx
import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useCatalog } from '../context/CatalogContext';
import {
  readStoredCookieConsent,
  shouldShowCookieConsentBanner,
  syncMetaPixelRuntime,
  trackMetaPageView,
  writeStoredCookieConsent,
  type CookieConsentStatus,
} from '../utils/metaPixel';

export const CookieConsentBanner: React.FC = () => {
  const { marketingSettings } = useCatalog();
  const location = useLocation();
  const [consent, setConsent] = useState<CookieConsentStatus>(() => readStoredCookieConsent());
  const lastTrackedRouteRef = useRef<string | null>(null);

  const routeKey = `${location.pathname}${location.search}`;

  useEffect(() => {
    const pixelReady = syncMetaPixelRuntime(marketingSettings, consent);
    if (!pixelReady) {
      lastTrackedRouteRef.current = null;
      return;
    }

    if (lastTrackedRouteRef.current !== routeKey) {
      if (trackMetaPageView()) {
        lastTrackedRouteRef.current = routeKey;
      }
    }
  }, [marketingSettings, consent, routeKey]);

  const handleChoice = (choice: 'accepted' | 'declined') => {
    writeStoredCookieConsent(choice);
    setConsent(choice);
  };

  if (!shouldShowCookieConsentBanner(marketingSettings, consent)) {
    return null;
  }

  return (
    <section
      role="region"
      aria-label="Preferências de cookies"
      className="fixed inset-x-3 bottom-[calc(68px+env(safe-area-inset-bottom,0px))] md:inset-x-auto md:right-5 md:bottom-5 md:max-w-md z-40 rounded-2xl bg-[var(--bg-surface)]/95 backdrop-blur-md border border-[var(--border-subtle)] p-3.5 sm:p-4 shadow-[var(--shadow-elevated)]"
    >
      <div className="flex flex-col gap-3">
        <p className="text-xs text-[var(--text-primary)] leading-relaxed">
          Usamos cookies de medição para melhorar a tua experiência na loja. Podes aceitar ou
          recusar a qualquer momento.{' '}
          <Link to="/privacidade" className="text-[var(--brand-orange-text)] hover:underline font-medium">
            Saber mais
          </Link>
        </p>

        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => handleChoice('declined')}
            className="inline-flex min-h-[38px] items-center justify-center rounded-xl border border-[var(--border-input)] bg-[var(--bg-subtle)] px-3.5 py-1.5 font-display text-xs font-bold text-[var(--text-primary)] hover:border-[var(--brand-orange)] hover:text-[var(--brand-orange-text)] transition-colors cursor-pointer"
          >
            Recusar
          </button>
          <button
            type="button"
            onClick={() => handleChoice('accepted')}
            className="inline-flex min-h-[38px] items-center justify-center rounded-xl bg-bercali-gradient px-4 py-1.5 font-display text-xs font-extrabold text-[var(--text-on-accent)] shadow-sm transition-transform active:scale-95 cursor-pointer"
          >
            Aceitar
          </button>
        </div>
      </div>
    </section>
  );
};
```

## src/pages/HomePage.tsx

```tsx
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  CreditCard,
  Flame,
  ImageOff,
  LayoutGrid,
  MessageCircle,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Truck,
  X,
} from 'lucide-react';
import { ProductGrid } from '../components/ProductGrid';
import { STORE_CONFIG } from '../config/store';
import { useCartActions, useProductCartQuantity } from '../context/CartContext';
import { useCatalog } from '../context/CatalogContext';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import type { Product } from '../types/store';
import { getMaxAllowedQuantity } from '../utils/cart';
import {
  filterProducts,
  getFeaturedProducts,
  getNewProducts,
  getPromotionalProducts,
} from '../utils/catalog';
import { buildWhatsAppContactMessage, buildWhatsAppUrl } from '../utils/checkout';
import {
  calculateDiscountPercent,
  formatKz,
  getAvailabilityLabel,
  getProductAvailability,
  isProductPurchasable,
  slugifyCategory,
} from '../utils/format';
import { trackMetaContact, trackMetaSearch } from '../utils/metaPixel';
import { PUBLIC_MESSAGES } from '../utils/publicMessages';

type CatalogTab = 'all' | 'new' | 'promos';

interface HomeProductCardProps {
  product: Product;
  isStoreActive: boolean;
  priority?: boolean;
}

const HomeProductCard: React.FC<HomeProductCardProps> = React.memo(
  ({ product, isStoreActive, priority = false }) => {
    const { addItem } = useCartActions();
    const qtyInCart = useProductCartQuantity(product.id);
    const [imageError, setImageError] = useState(false);
    const [justAdded, setJustAdded] = useState(false);

    const status = getProductAvailability(product);
    const statusLabel = getAvailabilityLabel(status);
    const purchasable = isProductPurchasable(product);
    const canAddNow = isStoreActive && purchasable;
    const discountPct = calculateDiscountPercent(product.price, product.oldPrice);
    const maxAllowed = getMaxAllowedQuantity(product);
    const stockLimitReached = canAddNow && qtyInCart >= maxAllowed;

    const mainImage = product.images.length > 0 && !imageError ? product.images[0] : null;

    const handleAdd = () => {
      if (!canAddNow || stockLimitReached) return;
      const ok = addItem(product, 1);
      if (ok) {
        setJustAdded(true);
        window.setTimeout(() => setJustAdded(false), 1400);
      }
    };

    return (
      <article className="group flex h-full flex-col overflow-hidden rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)] transition-transform duration-150 hover:-translate-y-0.5 hover:border-[var(--brand-orange)]/60">
        <Link
          to={`/produto/${product.slug}`}
          aria-label={`Ver detalhes de ${product.name}`}
          className="relative flex h-44 sm:h-52 w-full shrink-0 items-center justify-center overflow-hidden bg-[var(--bg-subtle)] p-2"
        >
          {mainImage ? (
            <img
              src={mainImage}
              alt={product.name}
              width={640}
              height={480}
              loading={priority ? 'eager' : 'lazy'}
              fetchPriority={priority ? 'high' : 'auto'}
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setImageError(true)}
              className="h-full w-full object-contain transition-transform duration-200 group-hover:scale-[1.02]"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 p-3 text-center">
              <ImageOff className="h-6 w-6 text-[var(--text-secondary)]" aria-hidden="true" />
              <span className="text-[11px] font-medium text-[var(--text-secondary)]">Sem fotografia</span>
            </div>
          )}

          {discountPct !== null && (
            <span className="absolute top-2 left-2 rounded-lg bg-[var(--brand-yellow)] px-2 py-0.5 font-display text-[11px] font-extrabold text-[var(--text-on-accent)] shadow-sm tabular-nums">
              -{discountPct}%
            </span>
          )}
        </Link>

        <div className="flex flex-1 flex-col justify-between p-2.5 sm:p-3.5">
          <h3 className="font-display text-[13px] sm:text-sm font-semibold leading-snug text-[var(--text-primary)] line-clamp-2 min-h-[2.6em]">
            <Link to={`/produto/${product.slug}`} className="hover:text-[var(--brand-orange-text)] transition-colors">
              {product.name}
            </Link>
          </h3>

          <div className="mt-2.5 flex items-end justify-between gap-2">
            <div className="min-w-0 flex flex-col">
              {discountPct !== null && typeof product.oldPrice === 'number' && (
                <span className="font-display text-[11px] font-medium text-[var(--text-secondary)] line-through tabular-nums truncate">
                  {formatKz(product.oldPrice)}
                </span>
              )}
              <span className="font-display text-[15px] sm:text-lg font-extrabold text-[var(--text-primary)] leading-tight tabular-nums truncate">
                {formatKz(product.price)}
              </span>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              disabled={!canAddNow || stockLimitReached}
              aria-label={
                !isStoreActive
                  ? `${product.name} — Loja temporariamente encerrada para novas encomendas`
                  : !purchasable
                  ? `${product.name} — ${statusLabel}`
                  : stockLimitReached
                  ? `Limite de stock atingido no carrinho para ${product.name}`
                  : `Adicionar ${product.name} ao carrinho`
              }
              className={`inline-flex h-10 min-w-[44px] shrink-0 items-center justify-center gap-1 rounded-xl px-2.5 sm:px-3 font-display text-[11px] font-extrabold uppercase tracking-wide whitespace-nowrap transition-all ${
                !canAddNow || stockLimitReached
                  ? 'bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[var(--text-secondary)] cursor-not-allowed'
                  : justAdded
                  ? 'bg-[var(--status-available)] text-white shadow-sm cursor-pointer'
                  : 'bg-bercali-gradient text-[var(--text-on-accent)] shadow-sm shadow-[#FF8A00]/20 hover:brightness-105 active:scale-95 cursor-pointer'
              }`}
            >
              {!isStoreActive ? (
                <span className="text-[10px]">Fechado</span>
              ) : !purchasable ? (
                <span className="text-[10px]">
                  {status === 'out_of_stock' ? 'Esgotado' : 'Indisp.'}
                </span>
              ) : stockLimitReached ? (
                <span className="text-[10px]">Máx.</span>
              ) : justAdded ? (
                <>
                  <Check className="h-4 w-4 shrink-0" />
                  <span className="hidden sm:inline">Adicionado</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="h-4 w-4 shrink-0" />
                  <Plus className="h-3.5 w-3.5 -ml-0.5 shrink-0 sm:hidden" />
                  <span className="hidden sm:inline">Adicionar</span>
                </>
              )}
            </button>
          </div>
        </div>
      </article>
    );
  }
);

export const HomePage: React.FC = () => {
  const {
    products,
    categories,
    storeSettings,
    isStoreActive,
    loading,
    error,
    whatsappNumber,
    hasWhatsApp,
    refreshCatalog,
  } = useCatalog();
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearchQuery = useDebouncedValue(searchQuery, 300);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [activeTab, setActiveTab] = useState<CatalogTab>('all');
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const lastTrackedSearchRef = useRef<string>('');

  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (trimmed.length < 2) {
      if (!trimmed) {
        lastTrackedSearchRef.current = '';
      }
      return;
    }
    const timer = window.setTimeout(() => {
      if (lastTrackedSearchRef.current !== trimmed) {
        lastTrackedSearchRef.current = trimmed;
        trackMetaSearch(trimmed);
      }
    }, 600);
    return () => window.clearTimeout(timer);
  }, [searchQuery]);

  const featuredProducts = useMemo(() => getFeaturedProducts(products), [products]);
  const promotionalProducts = useMemo(() => getPromotionalProducts(products), [products]);
  const newProducts = useMemo(() => getNewProducts(products), [products]);

  const isFiltering = debouncedSearchQuery.trim().length > 0 || selectedCategory !== 'all';

  const baseTabProducts = useMemo(() => {
    if (isFiltering) {
      return products;
    }
    if (activeTab === 'new') return newProducts;
    if (activeTab === 'promos') return promotionalProducts;
    return products;
  }, [activeTab, isFiltering, newProducts, products, promotionalProducts]);

  const displayedCatalogProducts = useMemo(
    () =>
      filterProducts(baseTabProducts, {
        query: debouncedSearchQuery,
        category: selectedCategory,
      }),
    [baseTabProducts, debouncedSearchQuery, selectedCategory]
  );

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setActiveTab('all');
  };

  const scrollToCatalog = () => {
    const el = document.getElementById('sec-catalogo');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleToggleShortcutTab = (targetTab: Exclude<CatalogTab, 'all'>) => {
    setSelectedCategory('all');
    setSearchQuery('');
    setActiveTab((prev) => (prev === targetTab && !isFiltering ? 'all' : targetTab));
  };

  const handleSelectCategoryChip = (categorySlugOrAll: string) => {
    setSelectedCategory(categorySlugOrAll);
    if (categorySlugOrAll === 'all') {
      setActiveTab('all');
    }
  };

  const brandName = storeSettings.brandName || STORE_CONFIG.brandName;
  const whatsappDirectUrl = hasWhatsApp
    ? buildWhatsAppUrl(
        whatsappNumber,
        buildWhatsAppContactMessage(brandName, storeSettings.whatsappMessageTemplate)
      )
    : '';

  const heroConfig = storeSettings.heroConfig;
  const customHeroBannerUrl =
    heroConfig?.bannerImageUrl && !heroImgFailed ? heroConfig.bannerImageUrl : null;

  const normalizedSelectedCategory =
    selectedCategory === 'all' || !selectedCategory ? 'all' : slugifyCategory(selectedCategory);

  const hasActiveShortcutOrFilter = isFiltering || activeTab !== 'all';

  return (
    <div className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8 pt-3 pb-8 sm:pt-5 sm:pb-12 space-y-3 sm:space-y-4">
      <h1 className="sr-only">{brandName} — Início</h1>

      {/* 2. Barra de pesquisa grande e sempre visível logo abaixo do cabeçalho */}
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          const trimmed = searchQuery.trim();
          if (trimmed && lastTrackedSearchRef.current !== trimmed) {
            lastTrackedSearchRef.current = trimmed;
            trackMetaSearch(trimmed);
          }
          scrollToCatalog();
        }}
        className="relative flex w-full items-center rounded-2xl bg-[var(--bg-surface)] border-2 border-[var(--brand-orange)] focus-within:border-[var(--brand-orange-text)] shadow-[var(--shadow-card)] transition-colors"
      >
        <label htmlFor="bercali-main-search" className="sr-only">
          Pesquisar produtos na Bercali Store
        </label>
        <div className="pointer-events-none pl-3.5 pr-2 text-[var(--brand-orange-text)] shrink-0">
          <Search className="h-5 w-5" />
        </div>
        <input
          id="bercali-main-search"
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="O que procuras hoje?"
          autoComplete="off"
          className="min-h-[48px] w-full flex-1 bg-transparent py-2.5 pr-2 text-sm sm:text-base text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none"
        />
        {searchQuery.trim().length > 0 && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            aria-label="Limpar pesquisa"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        )}
        <button
          type="submit"
          className="mr-1.5 inline-flex h-9 shrink-0 items-center justify-center rounded-xl bg-bercali-gradient px-3.5 sm:px-4 font-display text-xs font-extrabold text-[var(--text-on-accent)] whitespace-nowrap transition-transform active:scale-95 cursor-pointer"
        >
          Procurar
        </button>
      </form>

      {/* Banner pequeno e discreto apenas quando existir imagem de campanha configurada no painel */}
      {customHeroBannerUrl && (
        <div className="overflow-hidden rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)]">
          <img
            src={customHeroBannerUrl}
            alt={heroConfig?.title || brandName}
            width={1200}
            height={240}
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setHeroImgFailed(true)}
            className="h-20 sm:h-28 w-full object-cover"
          />
        </div>
      )}

      {/* 3. Atalhos em cartões pequenos numa linha com scroll horizontal */}
      <nav
        aria-label="Atalhos rápidos da loja"
        className={`flex items-center gap-2.5 overflow-x-auto pb-0.5 -mx-3.5 px-3.5 sm:mx-0 sm:px-0 sm:grid ${
          whatsappDirectUrl ? 'sm:grid-cols-4' : 'sm:grid-cols-3'
        } sm:gap-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden`}
      >
        <Link
          to="/categorias"
          className="flex min-h-[48px] shrink-0 items-center gap-2.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-3.5 py-2 shadow-[var(--shadow-card)] hover:border-[var(--brand-orange)] transition-colors whitespace-nowrap"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#FFF7ED] text-[var(--brand-orange-text)]">
            <LayoutGrid className="h-4 w-4" />
          </span>
          <span className="font-display text-xs sm:text-sm font-bold text-[var(--text-primary)]">Categorias</span>
        </Link>

        <button
          type="button"
          onClick={() => handleToggleShortcutTab('promos')}
          aria-pressed={!isFiltering && activeTab === 'promos'}
          className={`flex min-h-[48px] shrink-0 items-center gap-2.5 rounded-2xl border px-3.5 py-2 shadow-[var(--shadow-card)] transition-colors whitespace-nowrap cursor-pointer ${
            !isFiltering && activeTab === 'promos'
              ? 'bg-[#FFFBEB] border-[#F59E0B] text-[var(--brand-orange-text)]'
              : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--brand-orange)]'
          }`}
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#FEF3C7] text-[var(--brand-orange-text)]">
            <Tag className="h-4 w-4" />
          </span>
          <span className="font-display text-xs sm:text-sm font-bold">Promoções</span>
        </button>

        <button
          type="button"
          onClick={() => handleToggleShortcutTab('new')}
          aria-pressed={!isFiltering && activeTab === 'new'}
          className={`flex min-h-[48px] shrink-0 items-center gap-2.5 rounded-2xl border px-3.5 py-2 shadow-[var(--shadow-card)] transition-colors whitespace-nowrap cursor-pointer ${
            !isFiltering && activeTab === 'new'
              ? 'bg-[#FFF7ED] border-[var(--brand-orange)] text-[var(--brand-orange-text)]'
              : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--brand-orange)]'
          }`}
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#FFF7ED] text-[var(--brand-orange-text)]">
            <Flame className="h-4 w-4" />
          </span>
          <span className="font-display text-xs sm:text-sm font-bold">Novidades</span>
        </button>

        {whatsappDirectUrl && (
          <a
            href={whatsappDirectUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              trackMetaContact('Atalho Início WhatsApp');
            }}
            className="flex min-h-[48px] shrink-0 items-center gap-2.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-3.5 py-2 shadow-[var(--shadow-card)] hover:border-[var(--status-available)] transition-colors whitespace-nowrap"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#F0FDF4] text-[var(--status-available)]">
              <MessageCircle className="h-4 w-4" />
            </span>
            <span className="font-display text-xs sm:text-sm font-bold text-[var(--text-primary)]">WhatsApp</span>
          </a>
        )}
      </nav>

      {/* 4. Faixa de benefícios compacta */}
      <div
        aria-label="Benefícios Bercali Store"
        className="flex items-center justify-around sm:justify-start sm:gap-6 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] px-3.5 py-2 text-xs text-[var(--text-primary)] whitespace-nowrap"
      >
        <div className="inline-flex items-center gap-1.5 shrink-0">
          <Truck className="h-3.5 w-3.5 text-[var(--brand-orange-text)] shrink-0" aria-hidden="true" />
          <span>Entrega rápida</span>
        </div>
        <span aria-hidden="true" className="text-[var(--border-input)]">
          ·
        </span>
        <div className="inline-flex items-center gap-1.5 shrink-0">
          <ShieldCheck className="h-3.5 w-3.5 text-[var(--status-available)] shrink-0" aria-hidden="true" />
          <span>Pagamento seguro</span>
        </div>
        <span aria-hidden="true" className="hidden sm:inline text-[var(--border-input)]">
          ·
        </span>
        <div className="hidden sm:inline-flex items-center gap-1.5 shrink-0 text-[var(--text-secondary)]">
          <CreditCard className="h-3.5 w-3.5 text-[var(--brand-orange-text)] shrink-0" aria-hidden="true" />
          <span>Multicaixa Express e pagamento na entrega</span>
        </div>
      </div>

      {/* 5. Chips de filtro em scroll horizontal (Todas + categorias existentes) */}
      {(categories.length > 0 || (!loading && !error)) && (
        <div
          role="group"
          aria-label="Filtrar por categoria"
          className="flex items-center gap-2 overflow-x-auto pb-0.5 -mx-3.5 px-3.5 sm:mx-0 sm:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <button
            type="button"
            onClick={() => handleSelectCategoryChip('all')}
            aria-pressed={normalizedSelectedCategory === 'all' && activeTab === 'all'}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-4 py-1.5 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              normalizedSelectedCategory === 'all' && activeTab === 'all'
                ? 'bg-[var(--brand-orange)] font-display font-bold text-[var(--text-on-accent)] shadow-sm'
                : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--brand-orange)] hover:text-[var(--brand-orange-text)]'
            }`}
          >
            <span>Todas</span>
            {!loading && !(error && products.length === 0) && (
              <span
                className={`text-[11px] tabular-nums ${
                  normalizedSelectedCategory === 'all' && activeTab === 'all'
                    ? 'text-[var(--text-on-accent)]/80'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                ({products.length})
              </span>
            )}
          </button>

          {categories.map((cat) => {
            const isActive = normalizedSelectedCategory === cat.slug;
            return (
              <button
                key={cat.slug}
                type="button"
                onClick={() => handleSelectCategoryChip(cat.slug)}
                aria-pressed={isActive}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-4 py-1.5 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[var(--brand-orange)] font-display font-bold text-[var(--text-on-accent)] shadow-sm'
                    : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--brand-orange)] hover:text-[var(--brand-orange-text)]'
                }`}
              >
                <span>{cat.name}</span>
                <span
                  className={`text-[11px] tabular-nums ${
                    isActive ? 'text-[var(--text-on-accent)]/80' : 'text-[var(--text-secondary)]'
                  }`}
                >
                  ({cat.count})
                </span>
              </button>
            );
          })}
        </div>
      )}

      {error && !loading && products.length > 0 && (
        <div
          role="alert"
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)] px-4 py-3 text-xs text-[var(--text-primary)]"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void refreshCatalog()}
            className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border border-[var(--border-input)] bg-[var(--bg-subtle)] px-3.5 py-1.5 font-display text-xs font-bold uppercase text-[var(--text-primary)] hover:border-[var(--brand-orange)] hover:text-[var(--brand-orange-text)] transition-colors cursor-pointer shrink-0"
          >
            <RefreshCw className="h-3.5 w-3.5 text-[var(--brand-orange-text)]" />
            <span>Tentar novamente</span>
          </button>
        </div>
      )}

      {/* 6. Grelha de produtos em 2 colunas logo a seguir */}
      <section
        id="sec-catalogo"
        aria-label={
          isFiltering
            ? 'Resultados da pesquisa'
            : activeTab === 'promos'
            ? 'Produtos em promoção'
            : activeTab === 'new'
            ? 'Novidades'
            : featuredProducts.length > 0
            ? 'Produtos disponíveis'
            : 'Catálogo de produtos'
        }
        className="scroll-mt-20 pt-0.5 space-y-2.5"
      >
        {hasActiveShortcutOrFilter && !loading && !(error && products.length === 0) && (
          <div className="flex items-center justify-between gap-2 px-0.5 text-xs text-[var(--text-secondary)]">
            <span className="tabular-nums">
              {!isFiltering && activeTab === 'promos'
                ? `Promoções (${displayedCatalogProducts.length})`
                : !isFiltering && activeTab === 'new'
                ? `Novidades (${displayedCatalogProducts.length})`
                : `${displayedCatalogProducts.length} ${
                    displayedCatalogProducts.length === 1
                      ? 'produto encontrado'
                      : 'produtos encontrados'
                  }`}
            </span>
            <button
              type="button"
              onClick={handleResetFilters}
              className="font-display text-xs font-bold text-[var(--brand-orange-text)] hover:underline whitespace-nowrap cursor-pointer"
            >
              Limpar filtros
            </button>
          </div>
        )}

        {loading ? (
          <div
            role="status"
            aria-label="A carregar catálogo de produtos"
            className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-5"
          >
            {[0, 1, 2, 3].map((idx) => (
              <div
                key={`home-skeleton-${idx}`}
                className="flex flex-col overflow-hidden rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)] animate-pulse"
              >
                <div className="h-44 sm:h-52 w-full bg-[var(--bg-subtle)]" />
                <div className="p-2.5 sm:p-3.5 space-y-2.5">
                  <div className="h-3.5 w-4/5 rounded bg-[#E7E5E0]" />
                  <div className="h-3.5 w-3/5 rounded bg-[var(--bg-subtle)]" />
                  <div className="pt-1 flex items-center justify-between gap-2">
                    <div className="h-5 w-16 rounded bg-[#E7E5E0]" />
                    <div className="h-10 w-11 rounded-xl bg-[#FFEDD5]" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (error && products.length === 0) || displayedCatalogProducts.length === 0 ? (
          <ProductGrid
            products={[]}
            loading={false}
            error={error}
            emptyTitle={
              debouncedSearchQuery.trim().length > 0
                ? 'Nenhum produto encontrado'
                : selectedCategory !== 'all'
                ? 'Sem produtos nesta categoria'
                : activeTab === 'promos'
                ? 'Sem promoções de momento'
                : 'Sem produtos disponíveis de momento'
            }
            emptyDescription={
              debouncedSearchQuery.trim().length > 0
                ? PUBLIC_MESSAGES.emptySearch
                : selectedCategory !== 'all'
                ? PUBLIC_MESSAGES.emptyCategory
                : activeTab === 'promos'
                ? PUBLIC_MESSAGES.emptyPromotions
                : PUBLIC_MESSAGES.emptyCatalog
            }
            onResetFilters={hasActiveShortcutOrFilter ? handleResetFilters : undefined}
            onRefresh={!hasActiveShortcutOrFilter ? () => void refreshCatalog() : undefined}
            onRetry={() => void refreshCatalog()}
          />
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-5">
            {displayedCatalogProducts.map((product, idx) => (
              <HomeProductCard
                key={product.id}
                product={product}
                isStoreActive={isStoreActive}
                priority={idx === 0}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
```

## src/pages/CatalogPage.tsx

```tsx
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { RefreshCw } from 'lucide-react';
import { CategoryList } from '../components/CategoryList';
import { ProductGrid } from '../components/ProductGrid';
import { SearchBar } from '../components/SearchBar';
import { SpeedLinesDivider } from '../components/SpeedLinesDivider';
import { useCatalog } from '../context/CatalogContext';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { filterProducts } from '../utils/catalog';
import { trackMetaSearch } from '../utils/metaPixel';
import { PUBLIC_MESSAGES } from '../utils/publicMessages';

export const CatalogPage: React.FC = () => {
  const { products, categories, loading, error, refreshCatalog } = useCatalog();
  const [searchParams, setSearchParams] = useSearchParams();
  const lastTrackedQueryRef = useRef<string>('');

  const urlQuery = searchParams.get('q') ?? '';
  const [searchInput, setSearchInput] = useState(urlQuery);
  const debouncedQuery = useDebouncedValue(searchInput, 300);

  const selectedCategory = searchParams.get('categoria') ?? 'all';
  const onlyAvailable = searchParams.get('disponiveis') === '1';
  const onlyPromos = searchParams.get('promocoes') === '1';
  const shouldFocusSearch = searchParams.get('foco') === 'pesquisa';

  useEffect(() => {
    setSearchInput(urlQuery);
  }, [urlQuery]);

  useEffect(() => {
    if (debouncedQuery === urlQuery) return;
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.delete('foco');
        if (!debouncedQuery.trim()) {
          next.delete('q');
        } else {
          next.set('q', debouncedQuery);
        }
        return next;
      },
      { replace: true }
    );
  }, [debouncedQuery, urlQuery, setSearchParams]);

  useEffect(() => {
    const trimmed = debouncedQuery.trim();
    if (trimmed.length < 2) {
      if (!trimmed) {
        lastTrackedQueryRef.current = '';
      }
      return;
    }
    const timer = window.setTimeout(() => {
      if (lastTrackedQueryRef.current !== trimmed) {
        lastTrackedQueryRef.current = trimmed;
        trackMetaSearch(trimmed);
      }
    }, 300);
    return () => window.clearTimeout(timer);
  }, [debouncedQuery]);

  const filteredProducts = useMemo(
    () =>
      filterProducts(products, {
        query: debouncedQuery,
        category: selectedCategory,
        onlyAvailable,
        onlyPromotions: onlyPromos,
      }),
    [products, debouncedQuery, selectedCategory, onlyAvailable, onlyPromos]
  );

  const updateParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(searchParams);
    next.delete('foco');
    if (!value || value === 'all' || value === '0') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next, { replace: true });
  };

  const resetAllFilters = () => {
    setSearchInput('');
    setSearchParams({}, { replace: true });
  };

  const hasAnyFilter =
    debouncedQuery.trim().length > 0 ||
    selectedCategory !== 'all' ||
    onlyAvailable ||
    onlyPromos;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      <div>
        <SpeedLinesDivider className="mb-2.5" />
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]">
          Catálogo de produtos
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Encontra rapidamente o que procuras por nome, categoria ou estado de disponibilidade.
        </p>
      </div>

      {error && !loading && products.length > 0 && (
        <div
          role="alert"
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)] px-4 py-3 text-xs text-[var(--text-primary)]"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void refreshCatalog()}
            className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border border-[var(--border-input)] bg-[var(--bg-subtle)] px-3.5 py-1.5 font-display text-xs font-bold uppercase text-[var(--text-primary)] hover:border-[var(--brand-orange)] hover:text-[var(--brand-orange-text)] transition-colors cursor-pointer shrink-0"
          >
            <RefreshCw className="h-3.5 w-3.5 text-[var(--brand-orange-text)]" />
            <span>Tentar novamente</span>
          </button>
        </div>
      )}

      <div className="space-y-3.5">
        <SearchBar
          value={searchInput}
          onChange={(val) => {
            setSearchInput(val);
            if (!val.trim()) {
              updateParam('q', null);
            }
          }}
          autoFocus={shouldFocusSearch}
        />

        <CategoryList
          categories={categories}
          selectedCategory={selectedCategory}
          onSelectCategory={(cat) => updateParam('categoria', cat)}
          totalCount={loading || (error && products.length === 0) ? undefined : products.length}
        />

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => updateParam('disponiveis', onlyAvailable ? null : '1')}
              aria-pressed={onlyAvailable}
              className={`inline-flex min-h-[40px] items-center rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                onlyAvailable
                  ? 'bg-[var(--status-available)] font-display font-bold text-white shadow-sm'
                  : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--brand-orange)]'
              }`}
            >
              Apenas disponíveis
            </button>

            <button
              type="button"
              onClick={() => updateParam('promocoes', onlyPromos ? null : '1')}
              aria-pressed={onlyPromos}
              className={`inline-flex min-h-[40px] items-center rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                onlyPromos
                  ? 'bg-[var(--brand-yellow)] font-display font-bold text-[var(--text-on-accent)] shadow-sm'
                  : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--brand-orange)]'
              }`}
            >
              Em promoção
            </button>
          </div>

          {!loading && !(error && products.length === 0) && (
            <div className="flex items-center gap-3 text-xs text-[var(--text-secondary)]">
              <span className="tabular-nums">
                {filteredProducts.length}{' '}
                {filteredProducts.length === 1 ? 'produto' : 'produtos'}
              </span>
              {hasAnyFilter && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="font-display font-bold uppercase text-[var(--brand-orange-text)] hover:underline cursor-pointer"
                >
                  Limpar filtros
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      <ProductGrid
        products={filteredProducts}
        loading={loading}
        error={error}
        emptyTitle={
          debouncedQuery.trim().length > 0 || onlyAvailable
            ? 'Nenhum produto encontrado'
            : selectedCategory !== 'all'
            ? 'Sem produtos nesta categoria'
            : onlyPromos
            ? 'Sem promoções de momento'
            : 'Sem produtos disponíveis de momento'
        }
        emptyDescription={
          debouncedQuery.trim().length > 0 || onlyAvailable
            ? PUBLIC_MESSAGES.emptySearch
            : selectedCategory !== 'all'
            ? PUBLIC_MESSAGES.emptyCategory
            : onlyPromos
            ? PUBLIC_MESSAGES.emptyPromotions
            : PUBLIC_MESSAGES.emptyCatalog
        }
        onResetFilters={hasAnyFilter ? resetAllFilters : undefined}
        onRefresh={!hasAnyFilter ? () => void refreshCatalog() : undefined}
        onRetry={() => void refreshCatalog()}
      />
    </div>
  );
};
```

## src/pages/CategoriesPage.tsx

```tsx
import React, { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, ChevronRight, FolderOpen, RefreshCw } from 'lucide-react';
import { ProductGrid } from '../components/ProductGrid';
import { SpeedLinesDivider } from '../components/SpeedLinesDivider';
import { useCatalog } from '../context/CatalogContext';
import { filterProducts } from '../utils/catalog';
import { PUBLIC_MESSAGES } from '../utils/publicMessages';

export const CategoriesPage: React.FC = () => {
  const { categorySlug } = useParams<{ categorySlug?: string }>();
  const { products, categories, loading, error, refreshCatalog } = useCatalog();

  const activeCategory = useMemo(
    () => (categorySlug ? categories.find((c) => c.slug === categorySlug) : undefined),
    [categories, categorySlug]
  );

  const categoryProducts = useMemo(
    () => (categorySlug ? filterProducts(products, { category: categorySlug }) : []),
    [categorySlug, products]
  );

  if (categorySlug) {
    return (
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
        <div className="flex items-center justify-between gap-4">
          <Link
            to="/categorias"
            className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--brand-orange-text)] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Todas as categorias</span>
          </Link>
        </div>

        <div>
          <SpeedLinesDivider className="mb-2.5" />
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]">
            {loading
              ? 'A carregar categoria...'
              : activeCategory
              ? activeCategory.name
              : error
              ? 'Categorias'
              : 'Categoria não encontrada'}
          </h1>
          {!loading && activeCategory && (
            <p className="mt-1 text-sm text-[var(--text-secondary)] tabular-nums">
              {categoryProducts.length}{' '}
              {categoryProducts.length === 1
                ? 'produto nesta categoria'
                : 'produtos nesta categoria'}
            </p>
          )}
        </div>

        <ProductGrid
          products={categoryProducts}
          loading={loading}
          error={error}
          emptyTitle="Sem produtos nesta categoria"
          emptyDescription={PUBLIC_MESSAGES.emptyCategory}
          onRefresh={() => void refreshCatalog()}
          onRetry={() => void refreshCatalog()}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      <div>
        <SpeedLinesDivider className="mb-2.5" />
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]">
          Categorias
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Explora os produtos organizados dinamicamente conforme o catálogo atual da Bercali Store.
        </p>
      </div>

      {error && !loading && categories.length > 0 && (
        <div
          role="alert"
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)] px-4 py-3 text-xs text-[var(--text-primary)]"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void refreshCatalog()}
            className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border border-[var(--border-input)] bg-[var(--bg-subtle)] px-3.5 py-1.5 font-display text-xs font-bold uppercase text-[var(--text-primary)] hover:border-[var(--brand-orange)] hover:text-[var(--brand-orange-text)] transition-colors cursor-pointer shrink-0"
          >
            <RefreshCw className="h-3.5 w-3.5 text-[var(--brand-orange-text)]" />
            <span>Tentar novamente</span>
          </button>
        </div>
      )}

      {loading ? (
        <div
          role="status"
          aria-label="A carregar categorias"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          {[0, 1, 2].map((idx) => (
            <div
              key={`cat-skeleton-${idx}`}
              className="flex min-h-[88px] items-center justify-between gap-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)] p-5 animate-pulse"
            >
              <div className="flex items-center gap-3.5">
                <div className="h-11 w-11 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-subtle)]" />
                <div className="space-y-2">
                  <div className="h-4 w-32 rounded bg-[#E7E5E0]" />
                  <div className="h-3 w-24 rounded bg-[var(--bg-subtle)]" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : error && categories.length === 0 ? (
        <div
          role="alert"
          className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)] p-8 sm:p-12 text-center"
        >
          <AlertCircle className="mx-auto h-10 w-10 text-[var(--brand-orange-text)]" aria-hidden="true" />
          <h2 className="mt-4 font-display text-lg font-bold text-[var(--text-primary)]">
            Não foi possível carregar as categorias
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[var(--text-secondary)] leading-relaxed">{error}</p>
          <button
            type="button"
            onClick={() => void refreshCatalog()}
            className="mt-5 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-bercali-gradient px-6 py-2.5 font-display text-xs font-extrabold uppercase text-[var(--text-on-accent)] shadow-md transition-transform active:scale-[0.99] cursor-pointer"
          >
            <RefreshCw className="h-4 w-4 shrink-0" />
            <span>Tentar novamente</span>
          </button>
        </div>
      ) : categories.length === 0 ? (
        <div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)] p-8 sm:p-12 text-center">
          <FolderOpen className="mx-auto h-10 w-10 text-[var(--brand-orange-text)]" aria-hidden="true" />
          <h2 className="mt-4 font-display text-lg font-bold text-[var(--text-primary)]">
            Sem categorias disponíveis de momento
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[var(--text-secondary)] leading-relaxed">
            {PUBLIC_MESSAGES.emptyCategoriesList}
          </p>
          <button
            type="button"
            onClick={() => void refreshCatalog()}
            className="mt-5 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[var(--border-input)] bg-[var(--bg-subtle)] px-5 py-2.5 font-display text-xs font-bold uppercase text-[var(--text-primary)] hover:border-[var(--brand-orange)] hover:text-[var(--brand-orange-text)] transition-colors cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5 text-[var(--brand-orange-text)]" />
            <span>Atualizar categorias</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((cat) => (
            <Link
              key={cat.slug}
              to={`/categoria/${cat.slug}`}
              className="group flex min-h-[88px] items-center justify-between gap-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)] p-5 hover:border-[var(--brand-orange)] transition-colors"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[var(--brand-orange-text)]">
                  <FolderOpen className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <h2 className="font-display text-base font-bold text-[var(--text-primary)] group-hover:text-[var(--brand-orange-text)] transition-colors truncate">
                    {cat.name}
                  </h2>
                  <p className="mt-0.5 text-xs text-[var(--text-secondary)] tabular-nums">
                    {cat.count} {cat.count === 1 ? 'artigo' : 'artigos'} · {cat.availableCount}{' '}
                    {cat.availableCount === 1 ? 'disponível' : 'disponíveis'}
                  </p>
                </div>
              </div>
              <ChevronRight className="h-5 w-5 shrink-0 text-[var(--text-secondary)] group-hover:text-[var(--brand-orange-text)] transition-colors" />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};
```

## src/pages/ProductDetailPage.tsx

```tsx
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Lock,
  MessageCircle,
  Minus,
  Plus,
  RefreshCw,
  ShoppingBag,
  Zap,
} from 'lucide-react';
import { ProductGallery } from '../components/ProductGallery';
import { ProductGrid } from '../components/ProductGrid';
import { SpeedLinesDivider } from '../components/SpeedLinesDivider';
import { STORE_CONFIG } from '../config/store';
import { useCart } from '../context/CartContext';
import { useCatalog } from '../context/CatalogContext';
import { clampQuantityForProduct, getMaxAllowedQuantity } from '../utils/cart';
import { getProductBySlug, getRelatedProducts } from '../utils/catalog';
import { buildWhatsAppProductInquiryMessage, buildWhatsAppUrl } from '../utils/checkout';
import {
  calculateDiscountPercent,
  formatKz,
  getAvailabilityLabel,
  getProductAvailability,
  isProductPurchasable,
  slugifyCategory,
} from '../utils/format';
import {
  META_PIXEL_READY_EVENT,
  trackMetaContact,
  trackMetaViewContent,
} from '../utils/metaPixel';
import { PUBLIC_MESSAGES } from '../utils/publicMessages';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const {
    products,
    loading,
    error,
    isStoreActive,
    storeSettings,
    whatsappNumber,
    hasWhatsApp,
    refreshCatalog,
    loadProductGallery,
  } = useCatalog();
  const { addItem, getQuantityInCart } = useCart();

  const product = useMemo(
    () => (slug ? getProductBySlug(products, slug) : undefined),
    [products, slug]
  );
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const lastViewedProductIdRef = useRef<string | null>(null);

  useEffect(() => {
    setQuantity(1);
    setAddedFeedback(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [slug]);

  useEffect(() => {
    if (!product) return;
    const tryTrackViewContent = () => {
      if (lastViewedProductIdRef.current !== product.id) {
        if (trackMetaViewContent(product)) {
          lastViewedProductIdRef.current = product.id;
        }
      }
    };
    tryTrackViewContent();
    window.addEventListener(META_PIXEL_READY_EVENT, tryTrackViewContent);
    return () => {
      window.removeEventListener(META_PIXEL_READY_EVENT, tryTrackViewContent);
    };
  }, [product]);

  useEffect(() => {
    if (!product?.id) return;
    void loadProductGallery(product.id, product.sku);
  }, [product?.id, product?.sku, loadProductGallery]);

  const relatedProducts = useMemo(
    () => (product ? getRelatedProducts(products, product, 4) : []),
    [product, products]
  );

  if (loading && !product) {
    return (
      <div
        role="status"
        aria-label="A carregar detalhes do produto"
        className="mx-auto max-w-7xl lg:px-8 lg:py-6 pb-24 animate-pulse"
      >
        <div className="px-3.5 sm:px-6 lg:px-0 py-2">
          <div className="h-7 w-24 rounded-lg bg-[#E7E5E0]" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-10 items-start">
          <div className="lg:col-span-6 h-[310px] sm:h-[400px] lg:h-[460px] w-full bg-[var(--bg-subtle)] lg:rounded-2xl lg:border lg:border-[var(--border-subtle)]" />
          <div className="lg:col-span-6 px-3.5 sm:px-6 lg:p-7 lg:rounded-2xl lg:bg-[var(--bg-surface)] lg:border lg:border-[var(--border-subtle)] lg:shadow-[var(--shadow-card)] space-y-3">
            <div className="h-7 w-3/4 rounded bg-[#E7E5E0]" />
            <div className="h-8 w-36 rounded bg-[#E7E5E0]" />
            <div className="h-4 w-48 rounded bg-[var(--bg-subtle)]" />
            <div className="space-y-2 pt-2">
              <div className="h-4 w-full rounded bg-[var(--bg-subtle)]" />
              <div className="h-4 w-5/6 rounded bg-[var(--bg-subtle)]" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product && error) {
    return (
      <div className="mx-auto max-w-2xl px-4 sm:px-6 py-16">
        <div
          role="alert"
          className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)] p-8 sm:p-10 text-center space-y-4"
        >
          <AlertCircle className="mx-auto h-10 w-10 text-[var(--brand-orange-text)]" aria-hidden="true" />
          <h1 className="font-display text-2xl font-extrabold text-[var(--text-primary)]">
            Não foi possível carregar este produto
          </h1>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{error}</p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => void refreshCatalog()}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-bercali-gradient px-6 py-2.5 font-display text-xs font-extrabold uppercase text-[var(--text-on-accent)] shadow-md transition-transform active:scale-[0.99] cursor-pointer"
            >
              <RefreshCw className="h-4 w-4 shrink-0" />
              <span>Tentar novamente</span>
            </button>
            <Link
              to="/catalogo"
              className="inline-flex min-h-[46px] items-center justify-center rounded-xl border border-[var(--border-input)] bg-[var(--bg-subtle)] px-5 py-2.5 font-display text-xs font-bold uppercase text-[var(--text-primary)] hover:border-[var(--brand-orange)] hover:text-[var(--brand-orange-text)] transition-colors"
            >
              Voltar ao catálogo
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]">
          Produto não encontrado
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">{PUBLIC_MESSAGES.productNotFound}</p>
        <Link
          to="/catalogo"
          className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-bercali-gradient px-6 py-3 font-display text-sm font-bold uppercase text-[var(--text-on-accent)] shadow-sm"
        >
          Voltar ao catálogo
        </Link>
      </div>
    );
  }

  const status = getProductAvailability(product);
  const statusLabel = getAvailabilityLabel(status);
  const purchasable = isProductPurchasable(product);
  const canOrderNow = isStoreActive && purchasable;
  const discountPct = calculateDiscountPercent(product.price, product.oldPrice);
  const qtyInCart = getQuantityInCart(product.id);
  const maxAllowed = getMaxAllowedQuantity(product);
  const remainingAddable = Math.max(0, maxAllowed - qtyInCart);

  const effectiveMaxSelectable = canOrderNow ? Math.max(1, remainingAddable || maxAllowed) : 1;
  const categoryTargetSlug = product.categorySlug?.trim() || slugifyCategory(product.category);

  const brandName = storeSettings.brandName || STORE_CONFIG.brandName;
  const whatsappProductMessage = buildWhatsAppProductInquiryMessage(
    product,
    quantity,
    brandName,
    storeSettings.whatsappMessageTemplate
  );
  const whatsappProductHref = hasWhatsApp
    ? buildWhatsAppUrl(whatsappNumber, whatsappProductMessage)
    : '';

  const isLowStock =
    purchasable &&
    product.manageStock !== false &&
    typeof product.stock === 'number' &&
    typeof product.lowStockThreshold === 'number' &&
    product.stock > 0 &&
    product.stock <= product.lowStockThreshold;

  const handleDecrease = () => {
    setQuantity((prev) => Math.max(1, prev - 1));
  };

  const handleIncrease = () => {
    setQuantity((prev) =>
      clampQuantityForProduct(product, Math.min(effectiveMaxSelectable, prev + 1))
    );
  };

  const handleAddToCart = () => {
    if (!canOrderNow || remainingAddable <= 0) return;
    const toAdd = Math.min(quantity, remainingAddable);
    if (addItem(product, toAdd)) {
      setAddedFeedback(true);
      window.setTimeout(() => setAddedFeedback(false), 1800);
    }
  };

  const handleBuyNow = () => {
    if (!canOrderNow) return;
    if (remainingAddable > 0) {
      addItem(product, Math.min(quantity, remainingAddable));
    }
    navigate('/finalizar');
  };

  return (
    <div className="mx-auto max-w-7xl pb-24 md:pb-24 lg:px-8 lg:pt-5">
      {/* Navegação compacta de retorno colada à galeria */}
      <div className="flex items-center justify-between gap-4 px-3.5 sm:px-6 lg:px-0 py-1.5 lg:pb-3">
        <button
          type="button"
          onClick={() => {
            if (window.history.length > 1) {
              navigate(-1);
            } else {
              navigate('/catalogo');
            }
          }}
          className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-[var(--text-primary)] hover:text-[var(--brand-orange-text)] transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Voltar</span>
        </button>

        <Link
          to={`/categoria/${categoryTargetSlug}`}
          className="text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--brand-orange-text)] transition-colors truncate"
        >
          {product.category}
        </Link>
      </div>

      {/* Módulo principal: Galeria largura total + Informação essencial imediata */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 lg:gap-10 items-start">
        <div className="lg:col-span-6">
          <ProductGallery product={product} />
        </div>

        <div className="lg:col-span-6 px-3.5 sm:px-6 lg:p-7 lg:rounded-2xl lg:bg-[var(--bg-surface)] lg:border lg:border-[var(--border-subtle)] lg:shadow-[var(--shadow-card)] space-y-4">
          {/* Bloco essencial imediato logo abaixo da galeria: Nome, Preço, Disponibilidade e Stock */}
          <div className="space-y-1.5">
            <h1 className="font-display text-xl sm:text-2xl lg:text-3xl font-extrabold leading-snug text-[var(--text-primary)]">
              {product.name}
            </h1>

            <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
              <span className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)] tabular-nums">
                {formatKz(product.price)}
              </span>
              {discountPct !== null && typeof product.oldPrice === 'number' && (
                <>
                  <span className="font-display text-sm sm:text-base font-semibold text-[var(--text-secondary)] line-through tabular-nums">
                    {formatKz(product.oldPrice)}
                  </span>
                  <span className="rounded-md bg-[var(--brand-yellow)] px-2 py-0.5 font-display text-xs font-extrabold text-[var(--text-on-accent)] tabular-nums">
                    -{discountPct}%
                  </span>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 pt-0.5 text-xs">
              <span
                className={
                  status === 'available'
                    ? 'font-semibold text-[var(--status-available)]'
                    : status === 'temporarily_unavailable'
                    ? 'font-semibold text-[var(--brand-orange-text)]'
                    : 'font-semibold text-[var(--status-error)]'
                }
              >
                {statusLabel}
              </span>

              {purchasable && product.manageStock !== false && typeof product.stock === 'number' && (
                <>
                  <span aria-hidden="true" className="text-[var(--text-secondary)]">·</span>
                  <span
                    className={`tabular-nums ${
                      isLowStock ? 'font-medium text-[var(--brand-orange-text)]' : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    {isLowStock
                      ? `Últimas ${product.stock} un. em stock`
                      : `Stock disponível: ${product.stock} un.`}
                  </span>
                </>
              )}

              <span aria-hidden="true" className="text-[var(--text-secondary)]">·</span>
              <span className="text-[var(--text-secondary)]">{product.category}</span>

              {product.sku && (
                <>
                  <span aria-hidden="true" className="text-[var(--text-secondary)]">·</span>
                  <span className="text-[var(--text-secondary)] tabular-nums">SKU: {product.sku}</span>
                </>
              )}
            </div>
          </div>

          {/* Descrição */}
          {product.description && (
            <p className="border-t border-[var(--border-subtle)] pt-3.5 text-sm sm:text-base text-[var(--text-primary)] leading-relaxed whitespace-pre-line">
              {product.description}
            </p>
          )}

          {/* Seletor de quantidade + Botões de compra / aviso de loja encerrada */}
          {!isStoreActive ? (
            <div className="space-y-3 border-t border-[var(--border-subtle)] pt-4">
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl bg-[#FFFBEB] border border-[#F59E0B]/40 p-4 text-sm text-[var(--text-primary)]"
              >
                <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-orange-text)]" aria-hidden="true" />
                <div>
                  <p className="font-display text-xs font-bold uppercase text-[var(--brand-orange-text)]">
                    Loja temporariamente encerrada
                  </p>
                  <p className="mt-1 text-xs sm:text-sm text-[var(--text-secondary)]">
                    {storeSettings.closedMessage}
                  </p>
                </div>
              </div>

              {whatsappProductHref && (
                <a
                  href={whatsappProductHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    trackMetaContact(product.name);
                  }}
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-[var(--border-input)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs sm:text-sm font-medium text-[var(--text-primary)] hover:border-[var(--status-available)] hover:text-[var(--status-available)] transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="h-4 w-4 text-[var(--status-available)]" />
                  <span>Falar no WhatsApp sobre este produto</span>
                </a>
              )}
            </div>
          ) : purchasable ? (
            <div className="space-y-3.5 border-t border-[var(--border-subtle)] pt-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <span className="text-sm font-medium text-[var(--text-primary)]">Quantidade pretendida</span>
                <div className="inline-flex items-center rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-input)]">
                  <button
                    type="button"
                    onClick={handleDecrease}
                    disabled={quantity <= 1}
                    aria-label="Diminuir quantidade"
                    className="inline-flex h-11 w-11 items-center justify-center text-[var(--text-primary)] disabled:opacity-40 hover:text-[var(--brand-orange-text)] cursor-pointer disabled:cursor-not-allowed"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span
                    aria-live="polite"
                    className="min-w-[44px] text-center font-display text-base font-bold text-[var(--text-primary)] tabular-nums"
                  >
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={handleIncrease}
                    disabled={quantity >= effectiveMaxSelectable || remainingAddable <= 0}
                    aria-label="Aumentar quantidade"
                    className="inline-flex h-11 w-11 items-center justify-center text-[var(--text-primary)] disabled:opacity-40 hover:text-[var(--brand-orange-text)] cursor-pointer disabled:cursor-not-allowed"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {qtyInCart > 0 && (
                <p className="text-xs text-[var(--text-secondary)] tabular-nums">
                  Já tens <strong className="font-semibold text-[var(--text-primary)]">{qtyInCart}</strong>{' '}
                  {qtyInCart === 1 ? 'unidade' : 'unidades'} deste artigo no carrinho.
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={remainingAddable <= 0}
                  className={`group inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border px-4 py-3 font-display text-xs sm:text-sm font-extrabold uppercase tracking-wide whitespace-nowrap transition-colors ${
                    remainingAddable <= 0
                      ? 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] cursor-not-allowed'
                      : addedFeedback
                      ? 'border-[var(--status-available)] bg-[var(--status-available)] text-white cursor-pointer'
                      : 'border-2 border-[var(--brand-orange)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--brand-orange)] hover:text-[var(--text-on-accent)] cursor-pointer'
                  }`}
                >
                  {remainingAddable <= 0 ? (
                    <span>Stock máx. no carrinho</span>
                  ) : addedFeedback ? (
                    <>
                      <Check className="h-4 w-4 shrink-0" />
                      <span>ADICIONADO</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="h-4 w-4 shrink-0 text-[var(--brand-orange-text)] group-hover:text-[var(--text-on-accent)] transition-colors" />
                      <span>ADICIONAR AO CARRINHO</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleBuyNow}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-bercali-gradient px-4 py-3 font-display text-xs sm:text-sm font-extrabold uppercase tracking-wide text-[var(--text-on-accent)] shadow-md transition-transform active:scale-[0.99] cursor-pointer whitespace-nowrap"
                >
                  <Zap className="h-4 w-4 shrink-0" />
                  <span>COMPRAR AGORA</span>
                </button>
              </div>

              {whatsappProductHref && (
                <a
                  href={whatsappProductHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    trackMetaContact(product.name);
                  }}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[var(--border-input)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs sm:text-sm font-medium text-[var(--text-primary)] hover:border-[var(--status-available)] hover:text-[var(--status-available)] transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="h-4 w-4 text-[var(--status-available)]" />
                  <span>Perguntar sobre este produto no WhatsApp</span>
                </a>
              )}
            </div>
          ) : (
            <div className="space-y-3 border-t border-[var(--border-subtle)] pt-4">
              <div className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] p-4 text-sm text-[var(--text-secondary)]">
                Este artigo encontra-se{' '}
                <strong className="font-semibold text-[var(--text-primary)]">{statusLabel.toLowerCase()}</strong> de momento e não
                pode ser adicionado ao carrinho.
              </div>
              {whatsappProductHref && (
                <a
                  href={whatsappProductHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    trackMetaContact(product.name);
                  }}
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-[var(--border-input)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs sm:text-sm font-medium text-[var(--text-primary)] hover:border-[var(--status-available)] hover:text-[var(--status-available)] transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="h-4 w-4 text-[var(--status-available)]" />
                  <span>Pedir informação de reposição no WhatsApp</span>
                </a>
              )}
            </div>
          )}

          {/* Características técnicas (se preenchidas) */}
          {product.features.length > 0 && (
            <div className="border-t border-[var(--border-subtle)] pt-4">
              <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[var(--text-primary)]">
                Características técnicas
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-[var(--text-secondary)]">
                {product.features.map((feat, idx) => (
                  <li key={`${product.id}-feat-${idx}`} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--brand-orange)]"
                    />
                    <span>{feat.trim()}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Produtos relacionados */}
      {relatedProducts.length > 0 && (
        <section
          aria-labelledby="heading-related"
          className="mt-8 space-y-5 border-t border-[var(--border-subtle)] px-3.5 sm:px-6 lg:px-0 pt-6"
        >
          <div>
            <SpeedLinesDivider className="mb-2.5" />
            <h2 id="heading-related" className="font-display text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
              Produtos relacionados
            </h2>
          </div>
          <ProductGrid products={relatedProducts} />
        </section>
      )}

      {/* Barra fixa no fundo (acima da navegação inferior no telemóvel) sempre visível ao fazer scroll */}
      <div
        aria-label="Barra rápida de compra"
        className="fixed left-0 right-0 bottom-[calc(60px+env(safe-area-inset-bottom,0px))] md:bottom-0 z-30 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-md shadow-[0_-4px_16px_rgba(23,23,23,0.06)]"
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-3.5 sm:px-6 lg:px-8 py-2.5">
          <div className="min-w-0 flex flex-col">
            {discountPct !== null && typeof product.oldPrice === 'number' ? (
              <span className="font-display text-[11px] font-medium text-[var(--text-secondary)] line-through tabular-nums truncate">
                {formatKz(product.oldPrice)}
              </span>
            ) : (
              <span className="text-[11px] text-[var(--text-secondary)] leading-tight">Preço</span>
            )}
            <span className="font-display text-lg sm:text-xl font-extrabold text-[var(--text-primary)] leading-tight tabular-nums truncate">
              {formatKz(product.price)}
            </span>
          </div>

          <button
            type="button"
            onClick={handleAddToCart}
            disabled={!canOrderNow || remainingAddable <= 0}
            className={`inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl px-4 sm:px-6 py-2.5 font-display text-xs sm:text-sm font-extrabold uppercase tracking-wide whitespace-nowrap transition-all ${
              !canOrderNow || remainingAddable <= 0
                ? 'bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[var(--text-secondary)] cursor-not-allowed'
                : addedFeedback
                ? 'bg-[var(--status-available)] text-white shadow-sm cursor-pointer'
                : 'bg-bercali-gradient text-[var(--text-on-accent)] shadow-sm shadow-[#FF8A00]/20 hover:brightness-105 active:scale-[0.98] cursor-pointer'
            }`}
          >
            {!isStoreActive ? (
              <span>Loja encerrada</span>
            ) : !purchasable ? (
              <span>{status === 'out_of_stock' ? 'Sem stock' : 'Indisponível'}</span>
            ) : remainingAddable <= 0 ? (
              <span>Stock máx. no carrinho</span>
            ) : addedFeedback ? (
              <>
                <Check className="h-4 w-4 shrink-0" />
                <span>Adicionado</span>
              </>
            ) : (
              <>
                <ShoppingBag className="h-4 w-4 shrink-0" />
                <span>Adicionar ao carrinho</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
```

## src/pages/CartPage.tsx

```tsx
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ImageOff, Lock, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { SpeedLinesDivider } from '../components/SpeedLinesDivider';
import { useCart } from '../context/CartContext';
import { useCatalog } from '../context/CatalogContext';
import { getMaxAllowedQuantity } from '../utils/cart';
import { formatKz } from '../utils/format';

export const CartPage: React.FC = () => {
  const {
    lines,
    totalItemsCount,
    subtotalKz,
    storageAvailable,
    setItemQuantity,
    removeItem,
  } = useCart();
  const { isStoreActive, storeSettings } = useCatalog();

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      <div>
        <SpeedLinesDivider className="mb-2.5" />
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]">
          Carrinho de compras
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Revê os artigos e quantidades antes de avançares para os dados de entrega.
        </p>
      </div>

      {!storageAvailable && (
        <div className="rounded-xl bg-[#FFFBEB] border border-[#F59E0B]/40 p-4 text-xs text-[var(--text-primary)]">
          <strong className="text-[var(--brand-orange-text)]">Aviso de armazenamento:</strong> O teu navegador não permite guardar o carrinho entre visitas. Os artigos permanecem ativos durante esta sessão.
        </div>
      )}

      {lines.length === 0 ? (
        <div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)] p-10 text-center space-y-4">
          <ShoppingBag className="mx-auto h-11 w-11 text-[var(--brand-orange-text)]" aria-hidden="true" />
          <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
            O teu carrinho está vazio
          </h2>
          <p className="mx-auto max-w-md text-sm text-[var(--text-secondary)]">
            Explora o catálogo da Bercali Store e adiciona os produtos que pretendes encomendar.
          </p>
          <Link
            to="/catalogo"
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-bercali-gradient px-6 py-3 font-display text-sm font-extrabold uppercase text-[var(--text-on-accent)] shadow-sm"
          >
            <span>Explorar produtos</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Lista de artigos no carrinho */}
          <div className="lg:col-span-8 space-y-3.5">
            {lines.map((line) => {
              const maxQty = getMaxAllowedQuantity(line.product);
              const thumb = line.product.images[0] ?? null;

              return (
                <article
                  key={line.product.id}
                  className="flex flex-col sm:flex-row sm:items-center gap-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)] p-4"
                >
                  <div className="flex items-start gap-3.5 flex-1 min-w-0">
                    <Link
                      to={`/produto/${line.product.slug}`}
                      className="h-20 w-24 shrink-0 overflow-hidden rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-subtle)] p-1 flex items-center justify-center"
                    >
                      {thumb ? (
                        <img
                          src={thumb}
                          alt={line.product.name}
                          width={160}
                          height={120}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-contain"
                        />
                      ) : (
                        <ImageOff className="h-5 w-5 text-[var(--text-secondary)]" />
                      )}
                    </Link>

                    <div className="min-w-0 flex-1">
                      <Link
                        to={`/produto/${line.product.slug}`}
                        className="font-display text-sm sm:text-base font-bold text-[var(--text-primary)] hover:text-[var(--brand-orange-text)] transition-colors line-clamp-2"
                      >
                        {line.product.name}
                      </Link>
                      <p className="mt-1 text-xs text-[var(--text-secondary)] tabular-nums">
                        Preço unitário: <strong className="font-semibold text-[var(--text-primary)]">{formatKz(line.product.price)}</strong>
                      </p>
                      <p className="mt-1 font-display text-sm font-extrabold text-[var(--text-primary)] tabular-nums">
                        Subtotal: {formatKz(line.lineSubtotal)}
                      </p>
                    </div>
                  </div>

                  {/* Controlos de quantidade e remoção */}
                  <div className="flex items-center justify-between sm:justify-end gap-3 border-t sm:border-t-0 border-[var(--border-subtle)] pt-3 sm:pt-0">
                    <div className="inline-flex items-center rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-input)]">
                      <button
                        type="button"
                        onClick={() => setItemQuantity(line.product, line.quantity - 1)}
                        disabled={line.quantity <= 1}
                        aria-label={`Diminuir quantidade de ${line.product.name}`}
                        className="inline-flex h-11 w-11 items-center justify-center text-[var(--text-primary)] disabled:opacity-40 hover:text-[var(--brand-orange-text)] cursor-pointer disabled:cursor-not-allowed"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span
                        aria-live="polite"
                        className="min-w-[38px] text-center font-display text-sm font-bold text-[var(--text-primary)] tabular-nums"
                      >
                        {line.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => setItemQuantity(line.product, line.quantity + 1)}
                        disabled={line.quantity >= maxQty}
                        aria-label={`Aumentar quantidade de ${line.product.name}`}
                        className="inline-flex h-11 w-11 items-center justify-center text-[var(--text-primary)] disabled:opacity-40 hover:text-[var(--brand-orange-text)] cursor-pointer disabled:cursor-not-allowed"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(line.product.id)}
                      aria-label={`Remover ${line.product.name} do carrinho`}
                      className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-input)] text-[var(--text-secondary)] hover:border-[var(--status-error)] hover:text-[var(--status-error)] transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Resumo lateral do carrinho */}
          <aside className="lg:col-span-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)] p-5 sm:p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">Resumo do carrinho</h2>

            <dl className="space-y-2.5 text-sm border-t border-[var(--border-subtle)] pt-4">
              <div className="flex items-center justify-between">
                <dt className="text-[var(--text-secondary)]">Total de artigos</dt>
                <dd className="font-display font-bold text-[var(--text-primary)] tabular-nums">
                  {totalItemsCount}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-[var(--text-secondary)]">Entrega</dt>
                <dd className="text-xs text-[var(--text-secondary)] text-right">
                  {storeSettings.freeDeliveryThresholdKz &&
                  subtotalKz >= storeSettings.freeDeliveryThresholdKz
                    ? 'Grátis (atingiu o valor mínimo)'
                    : 'Calculada / confirmada no passo seguinte'}
                </dd>
              </div>
              <div className="flex items-baseline justify-between border-t border-[var(--border-subtle)] pt-3">
                <dt className="font-display text-base font-bold text-[var(--text-primary)]">Subtotal</dt>
                <dd className="font-display text-xl font-extrabold text-[var(--text-primary)] tabular-nums">
                  {formatKz(subtotalKz)}
                </dd>
              </div>
            </dl>

            {!isStoreActive && (
              <div
                role="status"
                className="rounded-xl bg-[#FFFBEB] border border-[#F59E0B]/40 p-3.5 text-xs text-[var(--text-primary)] leading-relaxed"
              >
                <p className="font-display font-bold text-[var(--brand-orange-text)] uppercase tracking-wide mb-1">
                  Loja temporariamente encerrada
                </p>
                <p className="text-[var(--text-secondary)]">{storeSettings.closedMessage}</p>
              </div>
            )}

            <div className="space-y-2.5 pt-2">
              {isStoreActive ? (
                <Link
                  to="/finalizar"
                  className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-bercali-gradient px-5 py-3 font-display text-sm font-extrabold uppercase text-[var(--text-on-accent)] shadow-md"
                >
                  <span>Finalizar pedido</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              ) : (
                <button
                  type="button"
                  disabled
                  className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] px-5 py-3 font-display text-sm font-bold uppercase text-[var(--text-secondary)] cursor-not-allowed"
                >
                  <Lock className="h-4 w-4" />
                  <span>Encomendas temporariamente suspensas</span>
                </button>
              )}

              <Link
                to="/catalogo"
                className="flex min-h-[46px] w-full items-center justify-center rounded-xl border border-[var(--border-input)] bg-[var(--bg-subtle)] px-5 py-2.5 font-display text-xs font-bold uppercase text-[var(--text-primary)] hover:border-[var(--brand-orange)] hover:text-[var(--brand-orange-text)] transition-colors"
              >
                Continuar a comprar
              </Link>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};
```

## src/pages/CheckoutPage.tsx

```tsx
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Lock,
  ShoppingBag,
} from 'lucide-react';
import { CheckoutForm } from '../components/CheckoutForm';
import { OrderSummary } from '../components/OrderSummary';
import { SpeedLinesDivider } from '../components/SpeedLinesDivider';
import {
  WhatsAppCheckoutButton,
  type ConfirmedOrderResult,
} from '../components/WhatsAppCheckoutButton';
import { STORE_CONFIG } from '../config/store';
import { useCart } from '../context/CartContext';
import { useCatalog } from '../context/CatalogContext';
import type {
  CheckoutValidationErrors,
  CustomerCheckoutData,
  DeliveryFeeRule,
} from '../types/store';
import {
  calculateOrderSummary,
  clearConfirmedOrderFromSession,
  findMatchingDeliveryZone,
  readConfirmedOrderFromSession,
  saveConfirmedOrderToSession,
  validateCheckoutForm,
  type StoredConfirmedOrderSession,
} from '../utils/checkout';
import {
  META_PIXEL_READY_EVENT,
  trackMetaContact,
  trackMetaInitiateCheckout,
} from '../utils/metaPixel';

const INITIAL_CUSTOMER: CustomerCheckoutData = {
  fullName: '',
  phone: '',
  email: '',
  deliveryZone: '',
  deliveryZoneId: null,
  province: '',
  municipality: '',
  neighborhood: '',
  addressReference: '',
  notes: '',
};

const FIELD_ORDER: (keyof CustomerCheckoutData)[] = [
  'fullName',
  'phone',
  'email',
  'province',
  'municipality',
  'neighborhood',
  'addressReference',
];

export const CheckoutPage: React.FC = () => {
  const { items, lines, clearCart } = useCart();
  const {
    deliveryFeeRules,
    storeSettings,
    hasWhatsApp,
    isStoreActive,
    loading: catalogLoading,
  } = useCatalog();
  const [customer, setCustomer] = useState<CustomerCheckoutData>(INITIAL_CUSTOMER);
  const [touchedSubmit, setTouchedSubmit] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<StoredConfirmedOrderSession | null>(() =>
    items.length === 0 ? readConfirmedOrderFromSession() : null
  );
  const trackedInitiateCheckoutRef = useRef(false);

  const brandName = storeSettings.brandName || STORE_CONFIG.brandName;

  useEffect(() => {
    if (items.length > 0 && !confirmedOrder) {
      clearConfirmedOrderFromSession();
    }
  }, [confirmedOrder, items.length]);

  const errors: CheckoutValidationErrors = useMemo(
    () =>
      touchedSubmit
        ? validateCheckoutForm(customer, {
            mode: 'storefront',
            deliveryZones: deliveryFeeRules,
          })
        : {},
    [customer, deliveryFeeRules, touchedSubmit]
  );

  const summary = useMemo(
    () =>
      calculateOrderSummary(
        lines,
        customer.province,
        customer.municipality,
        deliveryFeeRules,
        {
          freeDeliveryThresholdKz: storeSettings.freeDeliveryThresholdKz,
          defaultDeliveryFeeKz: storeSettings.defaultDeliveryFeeKz,
          neighborhood: customer.neighborhood,
          deliveryZone: customer.deliveryZone,
          deliveryZoneId: customer.deliveryZoneId,
        }
      ),
    [
      lines,
      customer.province,
      customer.municipality,
      customer.neighborhood,
      customer.deliveryZone,
      customer.deliveryZoneId,
      deliveryFeeRules,
      storeSettings.freeDeliveryThresholdKz,
      storeSettings.defaultDeliveryFeeKz,
    ]
  );

  // Se uma zona for desativada em tempo real no painel enquanto o checkout está aberto, limpa a seleção antiga
  useEffect(() => {
    if (catalogLoading) return;
    if (!customer.province.trim() && !(customer.deliveryZone ?? '').trim()) return;
    const stillActive = findMatchingDeliveryZone(deliveryFeeRules, {
      deliveryZoneId: customer.deliveryZoneId,
      deliveryZone: customer.deliveryZone,
      province: customer.province,
    });
    if (!stillActive) {
      setCustomer((prev) => ({
        ...prev,
        province: '',
        deliveryZone: '',
        deliveryZoneId: null,
      }));
    }
  }, [
    catalogLoading,
    customer.deliveryZone,
    customer.deliveryZoneId,
    customer.province,
    deliveryFeeRules,
  ]);

  useEffect(() => {
    if (lines.length === 0 || confirmedOrder) return;
    const tryTrackInitiateCheckout = () => {
      if (!trackedInitiateCheckoutRef.current) {
        if (trackMetaInitiateCheckout(summary)) {
          trackedInitiateCheckoutRef.current = true;
        }
      }
    };
    tryTrackInitiateCheckout();
    window.addEventListener(META_PIXEL_READY_EVENT, tryTrackInitiateCheckout);
    return () => {
      window.removeEventListener(META_PIXEL_READY_EVENT, tryTrackInitiateCheckout);
    };
  }, [confirmedOrder, lines.length, summary]);

  const handleFieldChange = (field: keyof CustomerCheckoutData, value: string) => {
    setCustomer((prev) => ({ ...prev, [field]: value }));
  };

  const handleSelectDeliveryZone = (zoneLabel: string, matchedRule?: DeliveryFeeRule) => {
    if (!zoneLabel) {
      setCustomer((prev) => ({
        ...prev,
        deliveryZone: '',
        deliveryZoneId: null,
        province: '',
      }));
      return;
    }
    setCustomer((prev) => ({
      ...prev,
      deliveryZone: zoneLabel,
      deliveryZoneId: matchedRule?.id ?? null,
      province: matchedRule?.province || zoneLabel,
    }));
  };

  const handleValidationFail = () => {
    setTouchedSubmit(true);
    const currentErrors = validateCheckoutForm(customer, {
      mode: 'storefront',
      deliveryZones: deliveryFeeRules,
    });
    const firstField = FIELD_ORDER.find((field) => Boolean(currentErrors[field]));
    if (firstField) {
      const el = document.getElementById(`checkout-${firstField}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.focus();
      }
    }
  };

  const handleOrderConfirmed = (result: ConfirmedOrderResult) => {
    const sessionOrder: StoredConfirmedOrderSession = {
      orderNumber: result.orderNumber,
      whatsappUrl: result.whatsappUrl,
    };

    saveConfirmedOrderToSession(sessionOrder);

    if (result.whatsappUrl) {
      trackMetaContact('Confirmar pedido');
      clearCart();
      setConfirmedOrder(sessionOrder);
      window.location.href = result.whatsappUrl;
      return;
    }

    if (typeof console !== 'undefined') {
      console.error(
        '[Bercali Store · Checkout WhatsApp] Número de WhatsApp vazio ou inválido; redirecionamento cancelado:',
        {
          orderNumber: result.orderNumber,
          reason:
            result.whatsappInvalidReason ||
            'Número de WhatsApp da loja vazio ou inválido nas definições.',
        }
      );
    }

    clearCart();
    setConfirmedOrder(sessionOrder);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  if (confirmedOrder) {
    return (
      <div className="mx-auto max-w-2xl px-4 sm:px-6 py-10 sm:py-16">
        <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 sm:p-8 text-center space-y-5 shadow-[var(--shadow-elevated)]">
          <CheckCircle2 className="mx-auto h-12 w-12 text-[var(--status-available)]" aria-hidden="true" />
          <div className="space-y-1.5">
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]">
              Encomenda registada com sucesso
            </h1>
            <p className="text-sm text-[var(--text-secondary)]">
              Guarda o código abaixo para acompanhares o teu pedido junto da {brandName}.
            </p>
          </div>

          <div className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] px-4 py-3.5">
            <p className="text-[11px] font-medium uppercase tracking-wider text-[var(--text-secondary)]">
              Código do pedido
            </p>
            <p
              data-testid="confirmed-order-code"
              className="mt-1 font-display text-xl sm:text-2xl font-extrabold text-[var(--text-primary)] tabular-nums"
            >
              {confirmedOrder.orderNumber}
            </p>
          </div>

          {confirmedOrder.whatsappUrl ? (
            <p className="pt-1 text-xs text-[var(--text-secondary)]">
              Não abriu o WhatsApp?{' '}
              <a
                href={confirmedOrder.whatsappUrl}
                onClick={() => {
                  trackMetaContact('Confirmar pedido');
                }}
                className="font-semibold underline underline-offset-4 text-[var(--brand-orange-text)] hover:text-[var(--text-primary)] transition-colors"
              >
                Toca aqui
              </a>
            </p>
          ) : (
            <p role="status" className="text-sm text-[var(--text-secondary)] leading-relaxed">
              Pedido registado. A equipa vai contactar-te no número indicado
            </p>
          )}
        </div>
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 sm:px-6 py-12 sm:py-16 text-center space-y-4">
        <ShoppingBag className="mx-auto h-11 w-11 text-[var(--brand-orange-text)]" aria-hidden="true" />
        <h1 className="font-display text-2xl font-extrabold text-[var(--text-primary)]">
          Não tens artigos para finalizar
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Adiciona pelo menos um produto disponível ao carrinho antes de preencheres os dados de
          entrega.
        </p>
        <Link
          to="/catalogo"
          className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-bercali-gradient px-6 py-3 font-display text-sm font-extrabold uppercase text-[var(--text-on-accent)] shadow-sm"
        >
          Ir para o catálogo
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6">
      <div className="flex items-center justify-between gap-4">
        <Link
          to="/carrinho"
          className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--brand-orange-text)] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Voltar ao carrinho</span>
        </Link>
      </div>

      <div>
        <SpeedLinesDivider className="mb-2.5" />
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]">
          {hasWhatsApp ? 'Finalizar encomenda pelo WhatsApp' : 'Finalizar encomenda'}
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          {hasWhatsApp
            ? 'Confirma os teus dados e revê o resumo. A encomenda é registada antes de abrir o WhatsApp.'
            : 'Confirma os teus dados e revê o resumo para registares a tua encomenda.'}
        </p>
      </div>

      {!isStoreActive && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl bg-[#FFFBEB] border border-[#F59E0B]/45 px-4 py-3.5 text-xs sm:text-sm text-[var(--text-primary)]"
        >
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-orange-text)]" aria-hidden="true" />
          <div>
            <p className="font-display text-xs font-bold uppercase text-[var(--brand-orange-text)]">
              Loja temporariamente encerrada
            </p>
            <p className="mt-1 text-[var(--text-secondary)]">{storeSettings.closedMessage}</p>
          </div>
        </div>
      )}

      {isStoreActive && touchedSubmit && Object.keys(errors).length > 0 && (
        <div
          role="alert"
          className="rounded-xl bg-[#FEF2F2] border border-[var(--status-error)]/35 px-4 py-3 text-xs sm:text-sm font-medium text-[var(--status-error)]"
        >
          Preenche corretamente todos os campos obrigatórios assinalados antes de confirmar o
          pedido.
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        <div className="lg:col-span-7">
          <CheckoutForm
            values={customer}
            errors={errors}
            onChange={handleFieldChange}
            deliveryZones={deliveryFeeRules}
            onSelectDeliveryZone={handleSelectDeliveryZone}
            loadingZones={catalogLoading}
            disabled={!isStoreActive || isSubmitting}
          />
        </div>

        <div className="lg:col-span-5 space-y-5">
          <OrderSummary summary={summary} customer={customer} />
          <WhatsAppCheckoutButton
            customer={customer}
            summary={summary}
            onValidationFail={handleValidationFail}
            onOrderConfirmed={handleOrderConfirmed}
            onSubmittingChange={setIsSubmitting}
          />
        </div>
      </div>
    </div>
  );
};
```

## src/pages/StoreInfoPage.tsx

```tsx
import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ChevronRight,
  CreditCard,
  ExternalLink,
  Globe,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { PWAInstallAction } from '../components/PWAInstallAction';
import { SpeedLinesDivider } from '../components/SpeedLinesDivider';
import { STORE_CONFIG } from '../config/store';
import { useCatalog } from '../context/CatalogContext';
import {
  buildWhatsAppContactMessage,
  buildWhatsAppUrl,
  getDeliveryRuleLabel,
} from '../utils/checkout';
import { formatKz } from '../utils/format';
import { trackMetaContact } from '../utils/metaPixel';

export const StoreInfoPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { storeSettings, whatsappNumber, hasWhatsApp, loading } = useCatalog();

  const brandName = storeSettings.brandName || STORE_CONFIG.brandName;
  const slogan = storeSettings.slogan || STORE_CONFIG.slogan;
  const description =
    storeSettings.description ??
    'Loja virtual focada numa experiência de compra rápida, simples e próxima para o mercado angolano.';

  const deliveryInfoText = /luanda\s+e\s+bengo/i.test(storeSettings.deliveryInfo)
    ? storeSettings.deliveryInfo
    : `Entregamos em Luanda e Bengo. ${storeSettings.deliveryInfo}`;

  const greeting = buildWhatsAppContactMessage(brandName, storeSettings.whatsappMessageTemplate);
  const whatsappHref = hasWhatsApp ? buildWhatsAppUrl(whatsappNumber, greeting) : '';

  const socialEntries = [
    { key: 'facebook', label: 'Facebook', url: storeSettings.socialLinks.facebook },
    { key: 'instagram', label: 'Instagram', url: storeSettings.socialLinks.instagram },
    { key: 'tiktok', label: 'TikTok', url: storeSettings.socialLinks.tiktok },
    { key: 'youtube', label: 'YouTube', url: storeSettings.socialLinks.youtube },
    { key: 'linkedin', label: 'LinkedIn', url: storeSettings.socialLinks.linkedin },
    { key: 'website', label: 'Website', url: storeSettings.socialLinks.website },
  ].filter((item): item is { key: string; label: string; url: string } => Boolean(item.url));

  const storeLinks = [
    { to: '/', label: 'Início' },
    { to: '/catalogo', label: 'Catálogo' },
    { to: '/catalogo?promocoes=1', label: 'Promoções' },
    { to: '/categorias', label: 'Categorias' },
    { to: '/carrinho', label: 'Carrinho' },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6">
      {/* Botão Voltar no topo */}
      <div>
        <button
          type="button"
          onClick={() => {
            if (window.history.length > 1) {
              navigate(-1);
            } else {
              navigate('/');
            }
          }}
          className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--brand-orange-text)] transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Voltar</span>
        </button>
      </div>

      {/* Cabeçalho da página */}
      <div>
        <SpeedLinesDivider className="mb-2.5" />
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]">
          Informações da loja
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Conhece a {brandName}, consulta as zonas e taxas de entrega em vigor, métodos de pagamento
          e canais oficiais de atendimento.
        </p>
      </div>

      {/* Identidade da marca, contactos e redes sociais */}
      <section
        aria-labelledby="store-info-identity"
        className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)] p-5 sm:p-7 space-y-5"
      >
        <div className="flex flex-col items-start sm:flex-row sm:items-center gap-4 sm:gap-5">
          <BrandLogo size="footer" />
          <div className="space-y-1.5 min-w-0">
            <h2
              id="store-info-identity"
              className="font-display text-lg sm:text-xl font-extrabold text-[var(--text-primary)]"
            >
              {brandName}
            </h2>
            <p className="font-display text-sm sm:text-base font-bold text-[var(--brand-orange-text)]">
              {slogan}
            </p>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{description}</p>
          </div>
        </div>

        {(storeSettings.phone || storeSettings.email || storeSettings.address) && (
          <div className="pt-4 border-t border-[var(--border-subtle)] grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-[var(--text-secondary)]">
            {storeSettings.phone && (
              <p className="flex items-center gap-2.5">
                <Phone
                  className="h-4 w-4 shrink-0 text-[var(--brand-orange-text)]"
                  aria-hidden="true"
                />
                <a
                  href={`tel:${storeSettings.phone.replace(/\s+/g, '')}`}
                  className="text-[var(--text-primary)] hover:text-[var(--brand-orange-text)] transition-colors tabular-nums font-medium"
                >
                  {storeSettings.phone}
                </a>
              </p>
            )}
            {storeSettings.email && (
              <p className="flex items-center gap-2.5">
                <Mail
                  className="h-4 w-4 shrink-0 text-[var(--brand-orange-text)]"
                  aria-hidden="true"
                />
                <a
                  href={`mailto:${storeSettings.email}`}
                  className="text-[var(--text-primary)] hover:text-[var(--brand-orange-text)] transition-colors break-all font-medium"
                >
                  {storeSettings.email}
                </a>
              </p>
            )}
            {storeSettings.address && (
              <p className="sm:col-span-2 flex items-start gap-2.5">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-orange-text)]"
                  aria-hidden="true"
                />
                <span>{storeSettings.address}</span>
              </p>
            )}
          </div>
        )}

        {socialEntries.length > 0 && (
          <div className="pt-4 border-t border-[var(--border-subtle)] space-y-2.5">
            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
              Redes sociais e canais oficiais
            </h3>
            <div className="flex flex-wrap items-center gap-2.5">
              {socialEntries.map((social) => (
                <a
                  key={social.key}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] px-3.5 py-2 text-xs sm:text-sm font-semibold text-[var(--text-primary)] hover:border-[var(--brand-orange)] hover:text-[var(--brand-orange-text)] transition-colors whitespace-nowrap"
                >
                  <Globe className="h-4 w-4 text-[var(--brand-orange-text)]" aria-hidden="true" />
                  <span>{social.label}</span>
                  <ExternalLink className="h-3.5 w-3.5 text-[var(--text-secondary)]" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Botões principais: WhatsApp e Instalar App */}
        <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-wrap items-start gap-3">
          {whatsappHref && (
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                trackMetaContact('Informações da Loja WhatsApp');
              }}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[var(--brand-orange)] px-4 py-2.5 font-display text-xs sm:text-sm font-extrabold uppercase text-[var(--text-on-accent)] hover:bg-[var(--brand-yellow)] transition-colors whitespace-nowrap"
            >
              <MessageCircle className="h-4 w-4 shrink-0" />
              <span>Falar no WhatsApp</span>
            </a>
          )}

          <PWAInstallAction pathname={location.pathname} variant="page" />
        </div>
      </section>

      {/* Atendimento e encomendas: Entrega em Luanda e Bengo + TODAS as zonas ativas + Pagamento */}
      <section
        aria-labelledby="store-info-delivery"
        className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)] p-5 sm:p-7 space-y-5"
      >
        <div>
          <h2
            id="store-info-delivery"
            className="font-display text-lg sm:text-xl font-extrabold text-[var(--text-primary)]"
          >
            Atendimento e encomendas
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Condições de entrega, taxas por zona ativa e modalidades de pagamento.
          </p>
        </div>

        <div className="space-y-2.5">
          <div className="flex items-start gap-2.5">
            <Truck
              className="mt-0.5 h-5 w-5 shrink-0 text-[var(--brand-orange-text)]"
              aria-hidden="true"
            />
            <div className="space-y-1.5 text-sm leading-relaxed">
              <p className="text-[var(--text-secondary)]">
                <strong className="font-semibold text-[var(--text-primary)]">Entrega:</strong>{' '}
                {deliveryInfoText}
              </p>
              {storeSettings.freeDeliveryThresholdKz !== null &&
                storeSettings.freeDeliveryThresholdKz > 0 && (
                  <p className="font-medium text-[var(--brand-orange-text)] tabular-nums">
                    Entrega gratuita em compras a partir de{' '}
                    <strong>{formatKz(storeSettings.freeDeliveryThresholdKz)}</strong>.
                  </p>
                )}
            </div>
          </div>
        </div>

        {/* Lista de taxas de TODAS as zonas ativas lidas de store_settings > delivery_zones */}
        <div className="pt-4 border-t border-[var(--border-subtle)] space-y-3">
          <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
            Taxas de entrega por zona ativa
          </h3>

          {loading && storeSettings.deliveryFeeRules.length === 0 ? (
            <p className="text-sm text-[var(--text-secondary)]">
              A carregar zonas de entrega configuradas...
            </p>
          ) : storeSettings.deliveryFeeRules.length > 0 ? (
            <ul className="divide-y divide-[var(--border-subtle)] rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] px-4">
              {storeSettings.deliveryFeeRules.map((rule, idx) => {
                const label = getDeliveryRuleLabel(rule);
                return (
                  <li
                    key={`info-zone-${rule.id ?? idx}-${label}`}
                    className="flex items-center justify-between gap-3 py-3 text-sm tabular-nums"
                  >
                    <div className="min-w-0">
                      <span className="font-medium text-[var(--text-primary)]">{label}</span>
                      {rule.estimatedTime && (
                        <span className="ml-2 text-xs text-[var(--text-secondary)]">
                          · {rule.estimatedTime}
                        </span>
                      )}
                    </div>
                    <span className="font-display font-bold text-[var(--text-primary)] shrink-0">
                      {rule.feeKz === 0 ? 'Grátis' : formatKz(rule.feeKz)}
                    </span>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-sm text-[var(--text-secondary)]">
              As taxas de entrega são confirmadas diretamente pela equipa da loja no momento do
              pedido.
            </p>
          )}
        </div>

        {/* Formas de pagamento */}
        <div className="pt-4 border-t border-[var(--border-subtle)] flex items-start gap-2.5 text-sm leading-relaxed">
          <CreditCard
            className="mt-0.5 h-5 w-5 shrink-0 text-[var(--brand-orange-text)]"
            aria-hidden="true"
          />
          <p className="text-[var(--text-secondary)]">
            <strong className="font-semibold text-[var(--text-primary)]">
              Formas de pagamento:
            </strong>{' '}
            {storeSettings.paymentInfo}
          </p>
        </div>
      </section>

      {/* Navegação rápida e Políticas legais */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <section
          aria-labelledby="store-info-navigation"
          className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)] p-5 sm:p-6 space-y-3.5"
        >
          <h2
            id="store-info-navigation"
            className="font-display text-base font-extrabold text-[var(--text-primary)]"
          >
            Navegação da loja
          </h2>
          <ul className="divide-y divide-[var(--border-subtle)]">
            {storeLinks.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className="flex min-h-[44px] items-center justify-between gap-2 py-2 text-sm font-medium text-[var(--text-primary)] hover:text-[var(--brand-orange-text)] transition-colors"
                >
                  <span>{item.label}</span>
                  <ChevronRight className="h-4 w-4 text-[var(--text-secondary)]" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section
          aria-labelledby="store-info-legal"
          className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)] p-5 sm:p-6 flex flex-col justify-between space-y-4"
        >
          <div className="space-y-3.5">
            <h2
              id="store-info-legal"
              className="font-display text-base font-extrabold text-[var(--text-primary)]"
            >
              Políticas e termos
            </h2>
            <ul className="divide-y divide-[var(--border-subtle)]">
              <li>
                <Link
                  to="/privacidade"
                  className="flex min-h-[44px] items-center justify-between gap-2 py-2 text-sm font-medium text-[var(--text-primary)] hover:text-[var(--brand-orange-text)] transition-colors"
                >
                  <span>Política de privacidade</span>
                  <ChevronRight className="h-4 w-4 text-[var(--text-secondary)]" aria-hidden="true" />
                </Link>
              </li>
              <li>
                <Link
                  to="/termos"
                  className="flex min-h-[44px] items-center justify-between gap-2 py-2 text-sm font-medium text-[var(--text-primary)] hover:text-[var(--brand-orange-text)] transition-colors"
                >
                  <span>Termos de utilização</span>
                  <ChevronRight className="h-4 w-4 text-[var(--text-secondary)]" aria-hidden="true" />
                </Link>
              </li>
            </ul>
          </div>

          <div className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] p-4 flex items-start gap-2.5 text-xs text-[var(--text-secondary)] leading-relaxed">
            <ShieldCheck
              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-orange-text)]"
              aria-hidden="true"
            />
            <p>{storeSettings.orderDisclaimer || STORE_CONFIG.orderDisclaimer}</p>
          </div>
        </section>
      </div>
    </div>
  );
};
```

## src/pages/LegalPage.tsx

```tsx
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { SpeedLinesDivider } from '../components/SpeedLinesDivider';
import { STORE_CONFIG } from '../config/store';
import { useCatalog } from '../context/CatalogContext';

interface LegalPageProps {
  mode: 'privacy' | 'terms';
}

export const LegalPage: React.FC<LegalPageProps> = ({ mode }) => {
  const { storeSettings } = useCatalog();
  const brandName = storeSettings.brandName || STORE_CONFIG.brandName;
  const deliveryTermsText = /luanda\s+e\s+bengo/i.test(storeSettings.deliveryInfo)
    ? storeSettings.deliveryInfo
    : `Entregamos em Luanda e Bengo. ${storeSettings.deliveryInfo}`;

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6">
      <Link
        to="/"
        className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--brand-orange-text)] transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Voltar ao início</span>
      </Link>

      <div>
        <SpeedLinesDivider className="mb-2.5" />
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]">
          {mode === 'privacy' ? 'Política de Privacidade' : 'Termos de Utilização'}
        </h1>
      </div>

      {mode === 'privacy' ? (
        <div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)] p-6 sm:p-8 space-y-4 text-sm text-[var(--text-secondary)] leading-relaxed">
          <p>
            A <strong className="font-semibold text-[var(--text-primary)]">{brandName}</strong> respeita a tua privacidade e
            recolhe apenas os dados estritamente necessários para processar, preparar e entregar a
            tua encomenda.
          </p>
          <h2 className="font-display text-base font-bold text-[var(--text-primary)] pt-2">
            1. Carrinho de compras local
          </h2>
          <p>
            Os artigos selecionados antes da finalização são guardados no armazenamento local (
            <code className="rounded bg-[var(--bg-subtle)] px-1 py-0.5 text-[var(--text-primary)]">localStorage</code>) do teu próprio dispositivo para tua
            comodidade e podem ser removidos a qualquer momento limpando o carrinho ou os dados do
            navegador.
          </p>
          <h2 className="font-display text-base font-bold text-[var(--text-primary)] pt-2">
            2. Registo e proteção dos dados de encomenda
          </h2>
          <p>
            Quando submetes uma encomenda, o teu nome, contacto, morada de entrega e artigos
            selecionados são registados de forma segura no sistema de gestão de encomendas da{' '}
            <strong className="font-semibold text-[var(--text-primary)]">{brandName}</strong> exclusivamente para processamento e
            entrega do pedido, além de formatarem a mensagem de confirmação pelo WhatsApp. As
            encomendas e os dados pessoais nunca ficam acessíveis a outros visitantes da loja.
          </p>
          <h2 className="font-display text-base font-bold text-[var(--text-primary)] pt-2">
            3. Segurança e informações sensíveis
          </h2>
          <p>
            Nunca solicitamos palavras-passe bancárias nem dados de cartões de crédito através deste
            site.
          </p>
          {(storeSettings.email || storeSettings.phone) && (
            <p className="pt-2 border-t border-[var(--border-subtle)] text-xs">
              Contacto oficial:{' '}
              {storeSettings.email && (
                <a
                  href={`mailto:${storeSettings.email}`}
                  className="font-medium text-[var(--brand-orange-text)] hover:underline transition-colors"
                >
                  {storeSettings.email}
                </a>
              )}
              {storeSettings.email && storeSettings.phone ? ' · ' : ''}
              {storeSettings.phone && <span className="font-medium text-[var(--text-primary)]">{storeSettings.phone}</span>}
            </p>
          )}
        </div>
      ) : (
        <div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)] p-6 sm:p-8 space-y-4 text-sm text-[var(--text-secondary)] leading-relaxed">
          <p>
            Ao navegares e realizares encomendas na loja virtual da{' '}
            <strong className="font-semibold text-[var(--text-primary)]">{brandName}</strong>, concordas com os seguintes termos
            transparentes de funcionamento:
          </p>
          <h2 className="font-display text-base font-bold text-[var(--text-primary)] pt-2">
            1. Confirmação das encomendas
          </h2>
          <p>{storeSettings.orderDisclaimer}</p>
          <h2 className="font-display text-base font-bold text-[var(--text-primary)] pt-2">
            2. Preços em Kwanzas (Kz), stock e entrega
          </h2>
          <p>
            Os preços apresentados encontram-se expressos em Kwanzas angolanos (Kz) e são validados
            no momento do registo da encomenda de acordo com o catálogo oficial em vigor.{' '}
            {deliveryTermsText}
          </p>
          <h2 className="font-display text-base font-bold text-[var(--text-primary)] pt-2">
            3. Modalidades de pagamento
          </h2>
          <p>{storeSettings.paymentInfo}</p>
        </div>
      )}
    </div>
  );
};
```

## src/pages/NotFoundPage.tsx

```tsx
import React from 'react';
import { Link } from 'react-router-dom';
import { SpeedLinesDivider } from '../components/SpeedLinesDivider';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6 py-16 sm:py-24 text-center space-y-5">
      <div className="flex justify-center">
        <SpeedLinesDivider />
      </div>
      <p className="font-display text-4xl sm:text-5xl font-extrabold text-[var(--brand-orange-text)] tabular-nums">
        404
      </p>
      <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]">
        Página não encontrada
      </h1>
      <p className="mx-auto max-w-md text-sm sm:text-base text-[var(--text-secondary)]">
        O endereço que procuras não existe ou foi alterado. Podes regressar ao início ou explorar o nosso catálogo.
      </p>
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
        <Link
          to="/"
          className="inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center rounded-xl bg-bercali-gradient px-6 py-3 font-display text-sm font-extrabold uppercase text-[var(--text-on-accent)] shadow-sm"
        >
          Ir para o início
        </Link>
        <Link
          to="/catalogo"
          className="inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center rounded-xl border-2 border-[var(--brand-orange)] bg-[var(--bg-surface)] px-6 py-3 font-display text-sm font-bold uppercase text-[var(--text-primary)] hover:bg-[var(--brand-orange)] hover:text-[var(--text-on-accent)] transition-colors"
        >
          Ver catálogo
        </Link>
      </div>
    </div>
  );
};
```

## src/lib/supabase.ts

```ts
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export type SupabasePublicKeyKind =
  | 'jwt_anon'
  | 'jwt_public'
  | 'sb_publishable'
  | 'missing'
  | 'forbidden_secret_key'
  | 'invalid';

export type SupabaseKeyValidationResult =
  | { valid: true }
  | { valid: false; reason: 'missing' | 'forbidden_secret_key' | 'invalid_format' };

function stripWrappingQuotes(value: string): string {
  let current = value.trim();
  while (
    current.length >= 2 &&
    ((current.startsWith('"') && current.endsWith('"')) ||
      (current.startsWith("'") && current.endsWith("'")) ||
      (current.startsWith('`') && current.endsWith('`')))
  ) {
    current = current.slice(1, -1).trim();
  }
  return current;
}

export function sanitizeEnvValue(raw: string | undefined): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const withoutZeroWidth = raw.replace(/[\u200B-\u200D\uFEFF]/g, '');
  const cleaned = stripWrappingQuotes(withoutZeroWidth);
  if (!cleaned) return undefined;
  const lower = cleaned.toLowerCase();
  if (lower === 'undefined' || lower === 'null') return undefined;
  return cleaned;
}

export function normalizeSupabaseUrl(rawUrl: string | undefined): string | undefined {
  const initial = sanitizeEnvValue(rawUrl);
  if (!initial) return undefined;

  // Remove prefixo acidental KEY=VALUE caso tenha sido colado no campo Value da Vercel
  let cleaned = stripWrappingQuotes(
    initial.replace(/^(?:XXXX_)?XXXX\s*=\s*/i, '')
  ).replace(/\s+/g, '');

  if (!cleaned) return undefined;

  // Suporta ID de projeto isolado (ex.: "XXXX") ou domínio sem protocolo
  if (/^[a-z0-9]{20}$/.test(cleaned)) {
    cleaned = `XXXX`;
  } else if (!/^https?:\/\//i.test(cleaned) && /^[a-z0-9-]+\.supabase\.(co|in)(\/.*)?$/i.test(cleaned)) {
    cleaned = `XXXX`;
  }

  cleaned = cleaned
    .replace(/\/+$/, '')
    .replace(/\/(?:rest|auth|storage)\/v1$/i, '')
    .replace(/\/+$/, '');

  return cleaned || undefined;
}

export function sanitizeSupabaseKey(rawKey: string | undefined): string | undefined {
  const initial = sanitizeEnvValue(rawKey);
  if (!initial) return undefined;

  // Remove prefixos acidentais KEY=VALUE, aspas internas, "Bearer " e quebras de linha ao colar JWT longo na Vercel
  const afterKeyEq = stripWrappingQuotes(
    initial.replace(
      /^(?:XXXX_)?XXXX_KEY\s*=\s*/i,
      ''
    )
  );
  const withoutBearer = stripWrappingQuotes(afterKeyEq.replace(/^Bearer\s+/i, ''));

  const compact = withoutBearer.replace(/\s+/g, '');
  if (!compact) return undefined;
  const lower = compact.toLowerCase();
  if (lower === 'undefined' || lower === 'null') return undefined;
  return compact;
}

export function extractSupabaseHost(rawUrl: string | undefined): string | null {
  const normalized = normalizeSupabaseUrl(rawUrl);
  if (!normalized) return null;
  try {
    return new URL(normalized).host || null;
  } catch {
    return null;
  }
}

export function isValidSupabaseUrl(rawUrl: string | undefined): boolean {
  const normalized = normalizeSupabaseUrl(rawUrl);
  if (!normalized) return false;
  try {
    const parsed = new URL(normalized);
    return (
      Boolean(parsed.hostname) &&
      (parsed.protocol === 'https:' ||
        (parsed.protocol === 'http:' && parsed.hostname === 'localhost'))
    );
  } catch {
    return false;
  }
}

function decodeBase64UrlJson(segment: string): Record<string, unknown> | null {
  try {
    const base64 = segment.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const jsonStr =
      typeof atob === 'function'
        ? atob(padded)
        : Buffer.from(padded, 'base64').toString('utf-8');
    const parsed: unknown = JSON.parse(jsonStr);
    return typeof parsed === 'object' && parsed !== null ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

export function classifyPublicSupabaseKeyKind(
  rawKey: string | undefined
): SupabasePublicKeyKind {
  const key = sanitizeSupabaseKey(rawKey);
  if (!key) return 'missing';
  if (key.startsWith('XXXX_')) return 'forbidden_secret_key';
  if (key.startsWith('XXXX_')) {
    return key.length > 20 ? 'sb_publishable' : 'invalid';
  }
  const parts = key.split('.');
  if (parts.length === 3 && parts[0] && parts[1] && parts[2]) {
    const payload = decodeBase64UrlJson(parts[1]);
    if (!payload) return 'invalid';
    if (payload.role === 'service_role' || payload.role === 'supabase_admin') {
      return 'forbidden_secret_key';
    }
    return payload.role === 'anon' ? 'jwt_anon' : 'jwt_public';
  }
  return 'invalid';
}

/**
 * Garante que apenas chaves públicas (anon JWT ou XXXX_*) são aceites no frontend,
 * bloqueando explicitamente chaves secretas (service_role ou XXXX_*).
 */
export function validatePublicSupabaseKey(rawKey: string | undefined): SupabaseKeyValidationResult {
  const kind = classifyPublicSupabaseKeyKind(rawKey);
  if (kind === 'missing') {
    return { valid: false, reason: 'missing' };
  }
  if (kind === 'forbidden_secret_key') {
    return { valid: false, reason: 'forbidden_secret_key' };
  }
  if (kind === 'invalid') {
    return { valid: false, reason: 'invalid_format' };
  }
  return { valid: true };
}

export interface ResolvedSupabasePublicEnv {
  url: string | undefined;
  anonKey: string | undefined;
  urlHost: string | null;
  urlSource: string | null;
  keySource: string | null;
  urlValid: boolean;
  keyKind: SupabasePublicKeyKind;
  keyLength: number;
  keyValidation: SupabaseKeyValidationResult;
  configured: boolean;
}

declare const XXXX: string | undefined;
declare const XXXX: string | undefined;

const URL_ENV_CANDIDATES = [
  'XXXX',
  'XXXX',
  'XXXX',
  'XXXX',
  'XXXX',
] as const;

const KEY_ENV_CANDIDATES = [
  'XXXX',
  'XXXX',
  'XXXX',
  'XXXX',
  'XXXX',
  'XXXX',
  'XXXX',
  'XXXX',
  'XXXX',
  'XXXX',
  'XXXX',
  'XXXX',
] as const;

export function resolveSupabasePublicEnv(
  envRecord: Record<string, string | undefined>
): ResolvedSupabasePublicEnv {
  let resolvedUrl: string | undefined;
  let urlSource: string | null = null;

  for (const name of URL_ENV_CANDIDATES) {
    const candidate = normalizeSupabaseUrl(envRecord[name]);
    if (candidate) {
      resolvedUrl = candidate;
      urlSource = name;
      break;
    }
  }

  let resolvedKey: string | undefined;
  let keySource: string | null = null;

  for (const name of KEY_ENV_CANDIDATES) {
    const candidate = sanitizeSupabaseKey(envRecord[name]);
    if (candidate) {
      resolvedKey = candidate;
      keySource = name;
      break;
    }
  }

  const urlOk = isValidSupabaseUrl(resolvedUrl);
  const keyCheck = validatePublicSupabaseKey(resolvedKey);
  const keyKind = classifyPublicSupabaseKeyKind(resolvedKey);

  return {
    url: urlOk && resolvedUrl ? resolvedUrl : undefined,
    anonKey: keyCheck.valid && resolvedKey ? resolvedKey : undefined,
    urlHost: urlOk ? extractSupabaseHost(resolvedUrl) : null,
    urlSource,
    keySource,
    urlValid: urlOk,
    keyKind,
    keyLength: resolvedKey ? resolvedKey.length : 0,
    keyValidation: keyCheck,
    configured: Boolean(urlOk && keyCheck.valid && resolvedUrl && resolvedKey),
  };
}

const rawMetaEnv =
  (import.meta as unknown as { env?: Record<string, string | undefined> }).env ?? {};

// Referências estáticas diretas (sem optional chaining em import.meta.env) garantem substituição literal pelo Vite/Rollup no build da Vercel
const directViteSupabaseUrl =
  typeof import.meta !== 'undefined' && import.meta.env
    ? import.meta.env.XXXX
    : undefined;
const directViteSupabaseAnonKey =
  typeof import.meta !== 'undefined' && import.meta.env
    ? import.meta.env.XXXX
    : undefined;
const directVitePublishableKey =
  typeof import.meta !== 'undefined' && import.meta.env
    ? import.meta.env.XXXX
    : undefined;
const directVitePublishableDefaultKey =
  typeof import.meta !== 'undefined' && import.meta.env
    ? import.meta.env.XXXX
    : undefined;
const directNextPublicUrl =
  typeof import.meta !== 'undefined' && import.meta.env
    ? import.meta.env.XXXX
    : undefined;
const directNextPublicAnonKey =
  typeof import.meta !== 'undefined' && import.meta.env
    ? import.meta.env.XXXX
    : undefined;
const directNextPublicPublishableKey =
  typeof import.meta !== 'undefined' && import.meta.env
    ? import.meta.env.XXXX
    : undefined;

const buildTimeUrlFallback =
  typeof XXXX !== 'undefined' ? XXXX : undefined;
const buildTimeKeyFallback =
  typeof XXXX !== 'undefined'
    ? XXXX
    : undefined;

const mergedClientEnv: Record<string, string | undefined> = {
  ...rawMetaEnv,
  XXXX: directViteSupabaseUrl ?? rawMetaEnv.XXXX,
  XXXX: directViteSupabaseAnonKey ?? rawMetaEnv.XXXX,
  XXXX:
    directVitePublishableKey ?? rawMetaEnv.XXXX,
  XXXX:
    directVitePublishableDefaultKey ?? rawMetaEnv.XXXX,
  XXXX: directNextPublicUrl ?? rawMetaEnv.XXXX,
  XXXX:
    directNextPublicAnonKey ?? rawMetaEnv.XXXX,
  XXXX:
    directNextPublicPublishableKey ?? rawMetaEnv.XXXX,
  XXXX: rawMetaEnv.XXXX ?? buildTimeUrlFallback,
  XXXX: rawMetaEnv.XXXX ?? buildTimeKeyFallback,
};

const resolvedEnv = resolveSupabasePublicEnv(mergedClientEnv);
const runtimeMode =
  typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.MODE
    ? import.meta.env.MODE
    : 'production';

if (!resolvedEnv.configured && typeof console !== 'undefined') {
  const issues: string[] = [];
  if (!resolvedEnv.urlValid) {
    issues.push(
      resolvedEnv.urlSource
        ? `Variável ${resolvedEnv.urlSource} tem formato de URL inválido (esperado XXXX>XXXX).`
        : 'Variável XXXX ausente no build atual.'
    );
  }
  if (!resolvedEnv.keyValidation.valid) {
    if (resolvedEnv.keyValidation.reason === 'missing') {
      issues.push('Variável XXXX ausente no build atual.');
    } else if (resolvedEnv.keyValidation.reason === 'forbidden_secret_key') {
      issues.push(
        `Chave em ${resolvedEnv.keySource ?? 'XXXX'} bloqueada por segurança: nunca uses service_role ou XXXX_ no frontend.`
      );
    } else {
      issues.push(
        `Variável ${resolvedEnv.keySource ?? 'XXXX'} tem formato inválido (comprimento lido: ${resolvedEnv.keyLength}).`
      );
    }
  }
  console.error('[Bercali Store · Diagnóstico Supabase]', {
    category: 'CONFIGURATION',
    mode: runtimeMode,
    configured: false,
    urlSource: resolvedEnv.urlSource,
    urlValid: resolvedEnv.urlValid,
    keySource: resolvedEnv.keySource,
    keyKind: resolvedEnv.keyKind,
    keyLength: resolvedEnv.keyLength,
    summary: issues.join(' '),
    action:
      'Na Vercel -> Settings -> Environment Variables, confirma XXXX e XXXX marcados para Production e Preview, e faz Redeploy desmarcando "Use existing Build Cache".',
  });
}

export const SUPABASE_PUBLIC_URL: string | undefined = resolvedEnv.url;

export const SUPABASE_CONFIG_STATUS = {
  configured: resolvedEnv.configured,
  mode: runtimeMode,
  urlHost: resolvedEnv.urlHost,
  urlValid: resolvedEnv.urlValid,
  keyKind: resolvedEnv.keyKind,
  keyLength: resolvedEnv.keyLength,
  keyValidation: resolvedEnv.keyValidation,
  urlSource: resolvedEnv.urlSource,
  keySource: resolvedEnv.keySource,
} as const;

/**
 * Cliente público do Supabase partilhado com o projeto da base de dados do Painel Administrativo.
 * Mantém persistSession: false na loja pública para não criar sessões desnecessárias para visitantes.
 */
export const supabase: SupabaseClient | null =
  resolvedEnv.configured && resolvedEnv.url && resolvedEnv.anonKey
    ? createClient(resolvedEnv.url, resolvedEnv.anonKey, {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
          detectSessionInUrl: false,
        },
      })
    : null;
```

## src/services/storefrontApi.ts

```ts
import { supabase, SUPABASE_CONFIG_STATUS, SUPABASE_PUBLIC_URL } from '../lib/supabase';
import type {
  CartItem,
  CustomerCheckoutData,
  DeliveryFeeRule,
  OrderSubmissionResult,
  OrderSummaryCalculation,
  Product,
  ProductVideo,
  PublicMarketingSettings,
  PublicStoreSettings,
  StoreCategory,
} from '../types/store';
import { hasValidationErrors, validateCheckoutForm } from '../utils/checkout';
import {
  createDefaultMarketingSettings,
  extractMarketingSettings,
} from '../utils/metaPixel';
import {
  buildCatalogTechnicalDiagnostic,
  classifyCatalogError,
  isMissingColumnOrSchemaCacheError,
  PUBLIC_MESSAGES,
  type CatalogErrorKind,
  type PostgrestLikeError,
} from '../utils/publicMessages';
import {
  applyFeaturedSelection,
  attachRelationsToProducts,
  buildCreateStorefrontOrderRpcArgs,
  buildStoreCategories,
  classifyCheckoutRpcError,
  createDefaultPublicStoreSettings,
  extractPublicStoreSettings,
  generateOrderNumber,
  generateUuid,
  mapSupabaseProductToStoreProduct,
  PRODUCT_MEDIA_BUCKET,
  resolveProductMediaUrl,
  verifyAndRecalculateOrder,
  type SupabaseCategoryRow,
  type SupabaseProductMediaRow,
  type SupabaseProductRow,
  type SupabaseStoreSettingRow,
} from '../utils/supabaseMapper';

export interface StorefrontCatalogResponse {
  products: Product[];
  categories: StoreCategory[];
  storeSettings: PublicStoreSettings;
  marketingSettings: PublicMarketingSettings;
  whatsappNumber: string;
  deliveryFeeRules: DeliveryFeeRule[];
  error: string | null;
  errorKind: CatalogErrorKind;
  accessNotice: string | null;
}

const PRODUCTS_GRID_COLUMNS =
  'id, name, slug, sku, description, category_id, price, sale_price, stock_quantity, low_stock_threshold, manage_stock, status, is_available, created_at';

const PRODUCTS_COLUMNS =
  'id, name, slug, sku, description, category_id, price, sale_price, stock_quantity, low_stock_threshold, manage_stock, status, is_available, visual_preset, created_at, updated_at';

const CATEGORIES_GRID_COLUMNS = 'id, name, slug, description, is_active';

const PRODUCT_MEDIA_GRID_COLUMNS =
  'id, product_id, media_url, storage_path, media_type, sort_order';

const PRODUCT_MEDIA_COLUMNS =
  'id, product_id, media_url, storage_path, media_type, alt_text, sort_order, created_at';

// Controlos em memória contra cliques repetidos / submissões concorrentes da mesma encomenda
const inFlightOrderSubmissions = new Map<string, Promise<OrderSubmissionResult>>();
const completedOrderSubmissions = new Map<string, OrderSubmissionResult>();
const activeOrderIdempotencyKeys = new Map<string, string>();

async function recoverStorageMediaForProduct(sku: string, maxFiles = 1): Promise<string[]> {
  if (!supabase || !SUPABASE_PUBLIC_URL || !sku.trim()) {
    return [];
  }

  const candidateFolders = Array.from(
    new Set([`products/${sku.trim().toLowerCase()}`, `products/${sku.trim()}`])
  );

  for (const folder of candidateFolders) {
    const listRes = await supabase.storage
      .from(PRODUCT_MEDIA_BUCKET)
      .list(folder, { limit: maxFiles, sortBy: { column: 'name', order: 'asc' } });

    if (listRes.error || !listRes.data || listRes.data.length === 0) {
      continue;
    }

    const urls: string[] = [];
    for (const file of listRes.data) {
      if (!file.name || file.name.startsWith('.')) continue;
      const lower = file.name.toLowerCase();
      if (
        lower.endsWith('.jpg') ||
        lower.endsWith('.jpeg') ||
        lower.endsWith('.png') ||
        lower.endsWith('.webp') ||
        lower.endsWith('.avif')
      ) {
        const resolved = resolveProductMediaUrl(
          { storage_path: `${folder}/${file.name}`, media_url: null },
          SUPABASE_PUBLIC_URL
        );
        if (resolved) {
          urls.push(resolved);
          if (urls.length >= maxFiles) {
            break;
          }
        }
      }
    }

    if (urls.length > 0) {
      return urls;
    }
  }

  return [];
}

export interface ProductMediaGalleryResult {
  images: string[];
  video?: ProductVideo;
}

export async function fetchProductMediaGallery(
  productId: string,
  sku?: string
): Promise<ProductMediaGalleryResult | null> {
  const cleanId = productId.trim();
  if (!cleanId || !supabase || !SUPABASE_CONFIG_STATUS.configured) {
    return null;
  }

  try {
    let mediaRes = await supabase
      .from('product_media')
      .select(PRODUCT_MEDIA_COLUMNS)
      .eq('product_id', cleanId)
      .order('sort_order', { ascending: true });

    if (mediaRes.error && isMissingColumnOrSchemaCacheError(mediaRes.error)) {
      const fallbackMedia = await supabase
        .from('product_media')
        .select('*')
        .eq('product_id', cleanId);
      mediaRes = fallbackMedia as typeof mediaRes;
    }

    if (mediaRes.error) {
      return null;
    }

    const rawMedia = Array.isArray(mediaRes.data)
      ? (mediaRes.data as unknown as SupabaseProductMediaRow[])
      : [];

    const mapped = mapSupabaseProductToStoreProduct(
      {
        id: cleanId,
        name: 'Galeria',
        price: 0,
        status: 'active',
        is_available: true,
        product_media: rawMedia,
      },
      SUPABASE_PUBLIC_URL
    );

    let images = mapped?.images ?? [];
    const video = mapped?.video;

    if (images.length === 0 && sku?.trim()) {
      images = await recoverStorageMediaForProduct(sku, 10);
    }

    return { images, video };
  } catch {
    return null;
  }
}

function toPostgrestLikeError(
  error: { code?: string; message?: string; details?: string | null; hint?: string | null } | null,
  status?: number
): PostgrestLikeError | null {
  if (!error) return null;
  return {
    code: error.code,
    message: error.message,
    details: error.details,
    hint: error.hint,
    status,
  };
}

export async function fetchStorefrontCatalog(): Promise<StorefrontCatalogResponse> {
  const defaultSettings = createDefaultPublicStoreSettings();
  const defaultMarketingSettings = createDefaultMarketingSettings();
  const browserOffline = typeof navigator !== 'undefined' && navigator.onLine === false;

  if (!supabase || !SUPABASE_CONFIG_STATUS.configured) {
    if (typeof console !== 'undefined') {
      console.error(
        '[Bercali Store · Diagnóstico Catálogo]',
        buildCatalogTechnicalDiagnostic({
          configured: false,
          isOffline: browserOffline,
          table: 'public.products',
          supabaseHost: SUPABASE_CONFIG_STATUS.urlHost,
          urlSource: SUPABASE_CONFIG_STATUS.urlSource,
          keySource: SUPABASE_CONFIG_STATUS.keySource,
          keyKind: SUPABASE_CONFIG_STATUS.keyKind,
          keyLength: SUPABASE_CONFIG_STATUS.keyLength,
        })
      );
    }
    const classified = classifyCatalogError({
      configured: false,
      isOffline: browserOffline,
    });
    return {
      products: [],
      categories: [],
      storeSettings: defaultSettings,
      marketingSettings: defaultMarketingSettings,
      whatsappNumber: defaultSettings.whatsappNumber,
      deliveryFeeRules: defaultSettings.deliveryFeeRules,
      error: classified.userMessage,
      errorKind: classified.kind,
      accessNotice: null,
    };
  }

  try {
    const safeSettingsQuery = Promise.resolve(
      supabase.from('store_settings').select('*')
    ).catch(() => ({
      data: null,
      error: { code: 'SETTINGS_FETCH_FAILED', message: 'Falha ao ler store_settings' },
      status: 0,
    }));

    const safeMarketingQuery = Promise.resolve(
      supabase.from('marketing_settings').select('*')
    ).catch(() => ({
      data: null,
      error: { code: 'MARKETING_FETCH_FAILED', message: 'Falha ao ler marketing_settings' },
      status: 0,
    }));

    let [categoriesRes, productsRes, mediaRes, settingsRes, marketingRes] = await Promise.all([
      supabase
        .from('categories')
        .select(CATEGORIES_GRID_COLUMNS)
        .order('name', { ascending: true }),
      supabase
        .from('products')
        .select(PRODUCTS_GRID_COLUMNS)
        .order('created_at', { ascending: false }),
      supabase
        .from('product_media')
        .select(PRODUCT_MEDIA_GRID_COLUMNS)
        .order('sort_order', { ascending: true }),
      safeSettingsQuery,
      safeMarketingQuery,
    ]);

    // Fallback resiliente: se alguma coluna opcional não existir no esquema atual, repete com select('*')
    if (productsRes.error && isMissingColumnOrSchemaCacheError(productsRes.error)) {
      if (typeof console !== 'undefined') {
        console.warn('[Bercali Store · Diagnóstico Catálogo]', {
          category: 'SQL_QUERY_SCHEMA',
          table: 'public.products',
          supabaseHost: SUPABASE_CONFIG_STATUS.urlHost,
          code: productsRes.error.code,
          message: productsRes.error.message,
          fallback: 'A repetir consulta a public.products com select("*") por diferença de colunas.',
        });
      }
      const fallbackProducts = await supabase.from('products').select('*');
      productsRes = fallbackProducts as typeof productsRes;
    }

    if (categoriesRes.error && isMissingColumnOrSchemaCacheError(categoriesRes.error)) {
      const fallbackCategories = await supabase.from('categories').select('*');
      categoriesRes = fallbackCategories as typeof categoriesRes;
    }

    if (mediaRes.error && isMissingColumnOrSchemaCacheError(mediaRes.error)) {
      const fallbackMedia = await supabase.from('product_media').select('*');
      mediaRes = fallbackMedia as typeof mediaRes;
    }

    if (categoriesRes.error && typeof console !== 'undefined') {
      console.warn(
        '[Bercali Store · Diagnóstico Catálogo]',
        buildCatalogTechnicalDiagnostic({
          configured: true,
          table: 'public.categories',
          supabaseHost: SUPABASE_CONFIG_STATUS.urlHost,
          postgrestError: toPostgrestLikeError(categoriesRes.error, categoriesRes.status),
        })
      );
    }
    if (mediaRes.error && typeof console !== 'undefined') {
      console.warn(
        '[Bercali Store · Diagnóstico Catálogo]',
        buildCatalogTechnicalDiagnostic({
          configured: true,
          table: 'public.product_media',
          supabaseHost: SUPABASE_CONFIG_STATUS.urlHost,
          postgrestError: toPostgrestLikeError(mediaRes.error, mediaRes.status),
        })
      );
    }
    if (settingsRes.error && typeof console !== 'undefined') {
      console.warn(
        '[Bercali Store · Diagnóstico Catálogo]',
        buildCatalogTechnicalDiagnostic({
          configured: true,
          table: 'public.store_settings',
          supabaseHost: SUPABASE_CONFIG_STATUS.urlHost,
          postgrestError: toPostgrestLikeError(settingsRes.error, settingsRes.status),
        })
      );
    }
    if (marketingRes.error && typeof console !== 'undefined') {
      console.warn(
        '[Bercali Store · Diagnóstico Catálogo]',
        buildCatalogTechnicalDiagnostic({
          configured: true,
          table: 'public.marketing_settings',
          supabaseHost: SUPABASE_CONFIG_STATUS.urlHost,
          postgrestError: toPostgrestLikeError(marketingRes.error, marketingRes.status),
        })
      );
    }

    let storeSettings = defaultSettings;
    try {
      const rawSettings =
        !settingsRes.error && Array.isArray(settingsRes.data)
          ? (settingsRes.data as unknown as SupabaseStoreSettingRow[])
          : [];
      storeSettings = extractPublicStoreSettings(rawSettings, SUPABASE_PUBLIC_URL);
    } catch {
      storeSettings = defaultSettings;
    }

    let marketingSettings = defaultMarketingSettings;
    try {
      const rawMarketing =
        !marketingRes.error && Array.isArray(marketingRes.data)
          ? (marketingRes.data as unknown as Record<string, unknown>[])
          : [];
      marketingSettings = extractMarketingSettings(rawMarketing);
    } catch {
      marketingSettings = defaultMarketingSettings;
    }

    if (productsRes.error) {
      const pgError = toPostgrestLikeError(productsRes.error, productsRes.status);
      if (typeof console !== 'undefined') {
        console.error(
          '[Bercali Store · Diagnóstico Catálogo]',
          buildCatalogTechnicalDiagnostic({
            configured: true,
            isOffline: browserOffline,
            table: 'public.products',
            supabaseHost: SUPABASE_CONFIG_STATUS.urlHost,
            postgrestError: pgError,
          })
        );
      }
      const classified = classifyCatalogError({
        configured: true,
        isOffline: browserOffline,
        postgrestError: pgError,
      });
      return {
        products: [],
        categories: [],
        storeSettings,
        marketingSettings,
        whatsappNumber: storeSettings.whatsappNumber,
        deliveryFeeRules: storeSettings.deliveryFeeRules,
        error: classified.userMessage,
        errorKind: classified.kind,
        accessNotice: null,
      };
    }

    if (productsRes.data !== null && !Array.isArray(productsRes.data)) {
      const issue = `Resposta de public.products não é uma lista (tipo recebido: ${typeof productsRes.data}).`;
      if (typeof console !== 'undefined') {
        console.error(
          '[Bercali Store · Diagnóstico Catálogo]',
          buildCatalogTechnicalDiagnostic({
            configured: true,
            table: 'public.products',
            supabaseHost: SUPABASE_CONFIG_STATUS.urlHost,
            dataStructureIssue: issue,
          })
        );
      }
      return {
        products: [],
        categories: [],
        storeSettings,
        marketingSettings,
        whatsappNumber: storeSettings.whatsappNumber,
        deliveryFeeRules: storeSettings.deliveryFeeRules,
        error: PUBLIC_MESSAGES.catalogTemporaryError,
        errorKind: 'unavailable',
        accessNotice: null,
      };
    }

    const rawProducts = (productsRes.data ?? []) as unknown as SupabaseProductRow[];
    const rawCategories =
      !categoriesRes.error && Array.isArray(categoriesRes.data)
        ? (categoriesRes.data as unknown as SupabaseCategoryRow[])
        : [];
    const rawMedia =
      !mediaRes.error && Array.isArray(mediaRes.data)
        ? (mediaRes.data as unknown as SupabaseProductMediaRow[])
        : [];

    // Para a grelha inicial, hidrata apenas a imagem principal de capa de cada produto;
    // a galeria completa e eventual vídeo carregam sob pedido ao abrir a página do produto.
    const seenCoverProductIds = new Set<string>();
    const gridCoverMedia: SupabaseProductMediaRow[] = [];
    for (const media of rawMedia) {
      if (!media.product_id || seenCoverProductIds.has(media.product_id)) continue;
      const mType = (media.media_type ?? '').trim().toLowerCase();
      if (mType.startsWith('video')) continue;
      const resolvedUrl = resolveProductMediaUrl(media, SUPABASE_PUBLIC_URL);
      if (!resolvedUrl) continue;
      const cleanPath = resolvedUrl.split('?')[0].toLowerCase();
      if (cleanPath.endsWith('.mp4') || cleanPath.endsWith('.webm') || cleanPath.endsWith('.mov')) {
        continue;
      }
      seenCoverProductIds.add(media.product_id);
      gridCoverMedia.push(media);
    }

    const hydratedRows = attachRelationsToProducts(rawProducts, rawCategories, gridCoverMedia);

    const mappedProducts: Product[] = [];
    let malformedRowsCount = 0;

    for (const row of hydratedRows) {
      try {
        if (!row || typeof row !== 'object' || !row.id || !row.name) {
          malformedRowsCount += 1;
          continue;
        }
        const mapped = mapSupabaseProductToStoreProduct(row, SUPABASE_PUBLIC_URL);
        if (mapped) {
          mappedProducts.push(mapped);
        }
      } catch (rowError) {
        malformedRowsCount += 1;
        if (typeof console !== 'undefined') {
          console.warn(
            '[Bercali Store · Diagnóstico Catálogo]',
            buildCatalogTechnicalDiagnostic({
              configured: true,
              table: 'public.products',
              supabaseHost: SUPABASE_CONFIG_STATUS.urlHost,
              dataStructureIssue:
                rowError instanceof Error
                  ? rowError.message
                  : 'Erro ao converter registo individual de produto.',
            })
          );
        }
      }
    }

    if (malformedRowsCount > 0 && typeof console !== 'undefined') {
      console.warn(
        '[Bercali Store · Diagnóstico Catálogo]',
        buildCatalogTechnicalDiagnostic({
          configured: true,
          table: 'public.products',
          supabaseHost: SUPABASE_CONFIG_STATUS.urlHost,
          dataStructureIssue: `${malformedRowsCount} registo(s) ignorado(s) por campos obrigatórios em falta (id ou name).`,
        })
      );
    }

    const productsWithMedia = await Promise.all(
      mappedProducts.map(async (product) => {
        if (product.images.length > 0 || !product.sku) {
          return product;
        }
        const recoveredImages = await recoverStorageMediaForProduct(product.sku, 1);
        if (recoveredImages.length === 0) {
          return product;
        }
        return {
          ...product,
          images: recoveredImages,
        };
      })
    );

    const finalProducts = applyFeaturedSelection(productsWithMedia);
    const finalCategories = buildStoreCategories(rawCategories, finalProducts);

    if (rawProducts.length === 0) {
      const storageProbe = await supabase.storage
        .from(PRODUCT_MEDIA_BUCKET)
        .list('products', { limit: 1 });
      const hasUploadedProductAssets =
        !storageProbe.error && Array.isArray(storageProbe.data) && storageProbe.data.length > 0;

      if (typeof console !== 'undefined') {
        console.warn('[Bercali Store · Diagnóstico Catálogo]', {
          category: hasUploadedProductAssets ? 'RLS_PERMISSION' : 'SQL_QUERY_SCHEMA',
          supabaseHost: SUPABASE_CONFIG_STATUS.urlHost,
          rawProductsCount: 0,
          hasUploadedProductAssets,
          summary: hasUploadedProductAssets
            ? 'A consulta pública a public.products devolveu 0 linhas apesar de existirem imagens no bucket product-media. Verifica políticas SELECT RLS para o papel anon ou se os produtos estão publicados.'
            : 'A consulta pública a public.products devolveu 0 linhas neste projeto Supabase. Confirma se XXXX aponta para o mesmo projeto do Painel Administrativo e se existem produtos ativos.',
        });
      }
    } else if (finalProducts.length === 0 && rawProducts.length > 0 && typeof console !== 'undefined') {
      console.info('[Bercali Store · Diagnóstico Catálogo]', {
        category: 'DATA_STRUCTURE',
        supabaseHost: SUPABASE_CONFIG_STATUS.urlHost,
        rawProductsCount: rawProducts.length,
        publishedProductsCount: 0,
        summary:
          'Foram lidos registos em public.products, mas todos se encontram não publicados (ex.: rascunho, inativo ou arquivado).',
      });
    }

    return {
      products: finalProducts,
      categories: finalCategories,
      storeSettings,
      marketingSettings,
      whatsappNumber: storeSettings.whatsappNumber,
      deliveryFeeRules: storeSettings.deliveryFeeRules,
      error: null,
      errorKind: 'none',
      accessNotice: null,
    };
  } catch (thrownError) {
    const offlineNow = typeof navigator !== 'undefined' && navigator.onLine === false;
    if (typeof console !== 'undefined') {
      console.error(
        '[Bercali Store · Diagnóstico Catálogo]',
        buildCatalogTechnicalDiagnostic({
          configured: true,
          isOffline: offlineNow,
          table: 'public.products',
          supabaseHost: SUPABASE_CONFIG_STATUS.urlHost,
          thrownError,
        })
      );
    }
    const classified = classifyCatalogError({
      configured: true,
      isOffline: offlineNow,
      thrownError,
    });
    return {
      products: [],
      categories: [],
      storeSettings: defaultSettings,
      marketingSettings: defaultMarketingSettings,
      whatsappNumber: defaultSettings.whatsappNumber,
      deliveryFeeRules: defaultSettings.deliveryFeeRules,
      error: classified.userMessage,
      errorKind: classified.kind,
      accessNotice: null,
    };
  }
}

function buildSubmissionIdempotencyKey(
  orderNumber: string,
  customer: CustomerCheckoutData,
  requestedItems: readonly CartItem[]
): string {
  const itemsSignature = requestedItems
    .map((item) => `${item.productId}:${Math.floor(item.quantity)}`)
    .sort()
    .join('|');
  return [
    orderNumber.trim(),
    customer.fullName.trim().toLowerCase(),
    customer.phone.replace(/\D/g, ''),
    (customer.deliveryZoneId ?? '').trim(),
    (customer.deliveryZone ?? '').trim().toLowerCase(),
    customer.province.trim().toLowerCase(),
    customer.municipality.trim().toLowerCase(),
    customer.neighborhood.trim().toLowerCase(),
    customer.addressReference.trim().toLowerCase(),
    itemsSignature,
  ].join('::');
}

function getOrCreateRpcIdempotencyKey(submissionSignature: string, orderNumber: string): string {
  const existing = activeOrderIdempotencyKeys.get(submissionSignature);
  if (existing) {
    return existing;
  }
  const uniqueKey = `${orderNumber.trim()}-${generateUuid()}`;
  activeOrderIdempotencyKeys.set(submissionSignature, uniqueKey);
  return uniqueKey;
}

function extractRpcResultDetails(
  rpcData: unknown,
  fallbackOrderNumber: string,
  fallbackOrderId: string
): { orderNumber: string; orderId: string } {
  if (typeof rpcData === 'string' && rpcData.trim()) {
    const trimmed = rpcData.trim();
    if (/^[A-Z]{2,5}-/i.test(trimmed)) {
      return { orderNumber: trimmed, orderId: fallbackOrderId };
    }
    return { orderNumber: fallbackOrderNumber, orderId: trimmed };
  }

  const topCandidate = Array.isArray(rpcData) && rpcData.length > 0 ? rpcData[0] : rpcData;
  if (typeof topCandidate === 'object' && topCandidate !== null) {
    const outer = topCandidate as Record<string, unknown>;
    const nested =
      typeof outer.order === 'object' && outer.order !== null
        ? (outer.order as Record<string, unknown>)
        : typeof outer.data === 'object' && outer.data !== null
        ? (outer.data as Record<string, unknown>)
        : null;
    const rec = nested ?? outer;

    const codeCandidates = [
      rec.order_number,
      rec.orderNumber,
      rec.order_code,
      rec.orderCode,
      rec.code,
      rec.number,
      outer.order_number,
      outer.orderNumber,
      outer.code,
    ];
    let returnedCode = fallbackOrderNumber;
    for (const c of codeCandidates) {
      if (typeof c === 'string' && c.trim()) {
        returnedCode = c.trim();
        break;
      }
    }

    const idCandidates = [
      rec.order_id,
      rec.orderId,
      rec.id,
      outer.order_id,
      outer.orderId,
      outer.id,
    ];
    let returnedId = fallbackOrderId;
    for (const idVal of idCandidates) {
      if (typeof idVal === 'string' && idVal.trim()) {
        returnedId = idVal.trim();
        break;
      }
    }

    return { orderNumber: returnedCode, orderId: returnedId };
  }

  return { orderNumber: fallbackOrderNumber, orderId: fallbackOrderId };
}

/**
 * Grava a encomenda na base de dados usando a função RPC `create_storefront_order`:
 * 1. Bloqueia duplicações por cliques repetidos (idempotência em voo e concluída).
 * 2. Revalida em tempo real o estado ativo/inativo da loja em `store_settings` e o stock/preço oficial.
 * 3. Executa `supabase.rpc('create_storefront_order', {...})` com os nomes e formatos exatos da função.
 */
export async function submitOrderToSupabase(
  customer: CustomerCheckoutData,
  summary: OrderSummaryCalculation,
  pregeneratedOrderNumber?: string
): Promise<OrderSubmissionResult> {
  const orderNumber = pregeneratedOrderNumber?.trim() || generateOrderNumber();

  const initialValidationErrors = validateCheckoutForm(customer, { mode: 'storefront' });
  if (hasValidationErrors(initialValidationErrors) || summary.lines.length === 0) {
    return {
      ok: false,
      status: 'error',
      orderNumber,
      errorMessage: 'Verifica o teu nome, número de telefone e os artigos do carrinho.',
    };
  }

  if (!supabase || !SUPABASE_CONFIG_STATUS.configured) {
    if (typeof console !== 'undefined') {
      console.error(
        '[Bercali Store · Diagnóstico Encomenda] Cliente público não inicializado ao submeter encomenda.'
      );
    }
    return {
      ok: false,
      status: 'unconfigured',
      orderNumber,
      errorMessage: PUBLIC_MESSAGES.orderRegistrationTemporaryError,
    };
  }

  const requestedItems: CartItem[] = summary.lines.map((line) => ({
    productId: line.product.id,
    quantity: line.quantity,
  }));

  const submissionSignature = buildSubmissionIdempotencyKey(orderNumber, customer, requestedItems);

  const alreadySaved = completedOrderSubmissions.get(submissionSignature);
  if (alreadySaved) {
    return alreadySaved;
  }

  const existingInFlight = inFlightOrderSubmissions.get(submissionSignature);
  if (existingInFlight) {
    return existingInFlight;
  }

  const rpcIdempotencyKey = getOrCreateRpcIdempotencyKey(submissionSignature, orderNumber);

  const executionPromise = (async (): Promise<OrderSubmissionResult> => {
    try {
      const productIds = Array.from(new Set(requestedItems.map((i) => i.productId)));

      const safeSettingsQuery = Promise.resolve(
        supabase.from('store_settings').select('*')
      ).catch(() => ({
        data: null,
        error: { code: 'SETTINGS_FETCH_FAILED', message: 'Falha ao ler store_settings' },
        status: 0,
      }));

      // 1. Revalidação do estado da loja, stock e preços reais no Supabase quando acessível
      let [liveProductsRes, liveSettingsRes] = await Promise.all([
        supabase.from('products').select(PRODUCTS_COLUMNS).in('id', productIds),
        safeSettingsQuery,
      ]);

      if (liveProductsRes.error && isMissingColumnOrSchemaCacheError(liveProductsRes.error)) {
        const fallbackLiveProducts = await supabase
          .from('products')
          .select('*')
          .in('id', productIds);
        liveProductsRes = fallbackLiveProducts as typeof liveProductsRes;
      }

      const liveSettingsRows =
        !liveSettingsRes.error && Array.isArray(liveSettingsRes.data)
          ? (liveSettingsRes.data as unknown as SupabaseStoreSettingRow[])
          : [];

      let effectiveSummary = summary;
      let effectiveStoreSettings = extractPublicStoreSettings(
        liveSettingsRows,
        SUPABASE_PUBLIC_URL
      );

      if (liveProductsRes.error) {
        if (typeof console !== 'undefined') {
          console.warn(
            '[Bercali Store · Diagnóstico Encomenda] Aviso na pré-verificação de produtos (a prosseguir para create_storefront_order):',
            {
              code: liveProductsRes.error.code ?? null,
              message: liveProductsRes.error.message ?? null,
              details: liveProductsRes.error.details ?? null,
            }
          );
        }
      } else {
        const liveProducts = (liveProductsRes.data ?? []) as unknown as SupabaseProductRow[];
        const verification = verifyAndRecalculateOrder({
          requestedItems,
          customer,
          liveProductRows: liveProducts,
          liveSettingsRows,
          supabaseUrl: SUPABASE_PUBLIC_URL,
        });

        effectiveStoreSettings = verification.storeSettings;

        if (!verification.ok) {
          activeOrderIdempotencyKeys.delete(submissionSignature);
          return {
            ok: false,
            status: verification.reason,
            orderNumber,
            errorMessage: verification.message,
          };
        }

        effectiveSummary = verification.verifiedSummary;
      }

      const zoneErrors = validateCheckoutForm(customer, {
        mode: 'storefront',
        deliveryZones: effectiveStoreSettings.deliveryFeeRules,
      });
      if (hasValidationErrors(zoneErrors)) {
        activeOrderIdempotencyKeys.delete(submissionSignature);
        return {
          ok: false,
          status: 'error',
          orderNumber,
          errorMessage:
            zoneErrors.province ??
            zoneErrors.deliveryZone ??
            'Seleciona a província de entrega antes de confirmar.',
        };
      }

      const fallbackOrderId = generateUuid();
      const rpcArgs = buildCreateStorefrontOrderRpcArgs({
        customer,
        summary: effectiveSummary,
        idempotencyKey: rpcIdempotencyKey,
        deliveryZones: effectiveStoreSettings.deliveryFeeRules,
      });

      // 2. Chamada RPC exata a `create_storefront_order`
      const rpcRes = await supabase.rpc('create_storefront_order', rpcArgs);

      if (rpcRes.error) {
        activeOrderIdempotencyKeys.delete(submissionSignature);

        if (typeof console !== 'undefined') {
          console.error('[Bercali Store · Checkout RPC Error]', {
            code: rpcRes.error.code ?? null,
            message: rpcRes.error.message ?? null,
            details: rpcRes.error.details ?? null,
          });
        }

        const classified = classifyCheckoutRpcError(
          rpcRes.error,
          effectiveStoreSettings.closedMessage
        );

        return {
          ok: false,
          status: classified.status,
          orderNumber,
          errorCode: rpcRes.error.code,
          errorMessage:
            classified.isBusinessRule && classified.serverMessage
              ? classified.serverMessage
              : PUBLIC_MESSAGES.orderRegistrationTemporaryError,
          verifiedSummary: effectiveSummary,
        };
      }

      // Caso a função devolva erro de negócio estruturado em JSON com HTTP 200
      if (
        typeof rpcRes.data === 'object' &&
        rpcRes.data !== null &&
        !Array.isArray(rpcRes.data) &&
        ((rpcRes.data as Record<string, unknown>).ok === false ||
          (rpcRes.data as Record<string, unknown>).success === false)
      ) {
        activeOrderIdempotencyKeys.delete(submissionSignature);
        const errPayload = rpcRes.data as Record<string, unknown>;
        const payloadCode =
          typeof errPayload.code === 'string' ? errPayload.code : 'BUSINESS_RULE_ERROR';
        const payloadMsg =
          typeof errPayload.message === 'string'
            ? errPayload.message
            : typeof errPayload.error === 'string'
            ? errPayload.error
            : '';
        const payloadDetails =
          typeof errPayload.details === 'string' ? errPayload.details : null;

        if (typeof console !== 'undefined') {
          console.error('[Bercali Store · Checkout RPC Error]', {
            code: payloadCode,
            message: payloadMsg || null,
            details: payloadDetails,
          });
        }

        const classified = classifyCheckoutRpcError(
          { code: payloadCode, message: payloadMsg, details: payloadDetails },
          effectiveStoreSettings.closedMessage
        );

        return {
          ok: false,
          status: classified.status,
          orderNumber,
          errorCode: payloadCode,
          errorMessage:
            classified.isBusinessRule && classified.serverMessage
              ? classified.serverMessage
              : PUBLIC_MESSAGES.orderRegistrationTemporaryError,
          verifiedSummary: effectiveSummary,
        };
      }

      const resolved = extractRpcResultDetails(rpcRes.data, orderNumber, fallbackOrderId);

      const successResult: OrderSubmissionResult = {
        ok: true,
        status: 'saved',
        orderNumber: resolved.orderNumber,
        orderId: resolved.orderId,
        verifiedSummary: effectiveSummary,
        storeSettings:
          !liveSettingsRes.error && Array.isArray(liveSettingsRes.data)
            ? effectiveStoreSettings
            : undefined,
      };
      completedOrderSubmissions.set(submissionSignature, successResult);
      return successResult;
    } catch (thrownError) {
      const thrownMessage =
        thrownError instanceof Error
          ? thrownError.message
          : typeof thrownError === 'string'
          ? thrownError
          : 'Erro de ligação desconhecido';
      if (typeof console !== 'undefined') {
        console.error('[Bercali Store · Checkout RPC Error]', {
          code: 'NETWORK_ERROR',
          message: thrownMessage,
          details: null,
        });
      }
      return {
        ok: false,
        status: 'error',
        orderNumber,
        errorMessage: PUBLIC_MESSAGES.orderRegistrationNetworkError,
      };
    } finally {
      inFlightOrderSubmissions.delete(submissionSignature);
    }
  })();

  inFlightOrderSubmissions.set(submissionSignature, executionPromise);
  return executionPromise;
}
```

## src/utils/cart.ts

```ts
import type { CartItem, Product, ValidatedCartLine } from '../types/store';
import { isProductPurchasable } from './format';

export const CART_STORAGE_KEY = 'bercali_store_cart_v1';

export function getMaxAllowedQuantity(product: Product): number {
  if (!isProductPurchasable(product)) {
    return 0;
  }
  if (product.manageStock === false) {
    return 99;
  }
  if (typeof product.stock === 'number' && Number.isFinite(product.stock)) {
    return Math.max(0, Math.floor(product.stock));
  }
  return 99;
}

export function clampQuantityForProduct(product: Product, requestedQuantity: number): number {
  const max = getMaxAllowedQuantity(product);
  if (max <= 0) return 0;
  if (!Number.isFinite(requestedQuantity)) return 1;
  return Math.min(max, Math.max(1, Math.floor(requestedQuantity)));
}

/**
 * Valida e higieniza dados recuperados do localStorage sem confiar cegamente no conteúdo guardado.
 */
export function sanitizeStoredCart(
  rawValue: unknown,
  catalog: readonly Product[]
): CartItem[] {
  if (!Array.isArray(rawValue)) {
    return [];
  }

  const productById = new Map<string, Product>(catalog.map((p) => [p.id, p]));
  const merged = new Map<string, number>();

  for (const entry of rawValue) {
    if (typeof entry !== 'object' || entry === null) continue;
    const record = entry as Record<string, unknown>;
    const productId = typeof record.productId === 'string' ? record.productId.trim() : '';
    const quantity = typeof record.quantity === 'number' ? record.quantity : Number.NaN;

    if (!productId || !Number.isFinite(quantity) || quantity < 1) continue;

    const product = productById.get(productId);
    if (!product || !isProductPurchasable(product)) continue;

    const accumulated = (merged.get(productId) ?? 0) + Math.floor(quantity);
    const clamped = clampQuantityForProduct(product, accumulated);
    if (clamped >= 1) {
      merged.set(productId, clamped);
    }
  }

  return Array.from(merged.entries()).map(([productId, quantity]) => ({
    productId,
    quantity,
  }));
}

export function addOrIncrementCartItem(
  items: readonly CartItem[],
  product: Product,
  quantityToAdd = 1
): CartItem[] {
  if (!isProductPurchasable(product) || quantityToAdd < 1) {
    return [...items];
  }

  const existing = items.find((item) => item.productId === product.id);
  const desired = (existing ? existing.quantity : 0) + Math.floor(quantityToAdd);
  const nextQuantity = clampQuantityForProduct(product, desired);

  if (nextQuantity < 1) {
    return [...items];
  }

  if (existing) {
    return items.map((item) =>
      item.productId === product.id ? { ...item, quantity: nextQuantity } : item
    );
  }

  return [...items, { productId: product.id, quantity: nextQuantity }];
}

export function updateCartItemQuantity(
  items: readonly CartItem[],
  product: Product,
  nextQuantity: number
): CartItem[] {
  if (!Number.isFinite(nextQuantity) || nextQuantity < 1) {
    return [...items];
  }
  const clamped = clampQuantityForProduct(product, nextQuantity);
  if (clamped < 1) {
    return items.filter((item) => item.productId !== product.id);
  }
  return items.map((item) =>
    item.productId === product.id ? { ...item, quantity: clamped } : item
  );
}

export function removeCartItemById(items: readonly CartItem[], productId: string): CartItem[] {
  return items.filter((item) => item.productId !== productId);
}

/**
 * Calcula linhas validadas e subtotais sempre a partir do catálogo oficial de produtos.
 */
export function resolveValidatedCartLines(
  items: readonly CartItem[],
  catalog: readonly Product[]
): ValidatedCartLine[] {
  const productById = new Map<string, Product>(catalog.map((p) => [p.id, p]));
  const lines: ValidatedCartLine[] = [];

  for (const item of items) {
    const product = productById.get(item.productId);
    if (!product || !isProductPurchasable(product)) continue;
    const quantity = clampQuantityForProduct(product, item.quantity);
    if (quantity < 1) continue;
    lines.push({
      product,
      quantity,
      lineSubtotal: product.price * quantity,
    });
  }

  return lines;
}
```

## src/utils/catalog.ts

```ts
import type { Product } from '../types/store';
import {
  calculateDiscountPercent,
  isProductPurchasable,
  normalizeSearchText,
  slugifyCategory,
} from './format';

export interface CategorySummary {
  name: string;
  slug: string;
  count: number;
}

export function getDynamicCategories(products: readonly Product[]): CategorySummary[] {
  const map = new Map<string, CategorySummary>();

  for (const product of products) {
    const cleanName = product.category.trim();
    if (!cleanName) continue;
    const slug = product.categorySlug?.trim() || slugifyCategory(cleanName);
    const existing = map.get(slug);
    if (existing) {
      existing.count += 1;
    } else {
      map.set(slug, { name: cleanName, slug, count: 1 });
    }
  }

  return Array.from(map.values());
}

export interface ProductFilterCriteria {
  query?: string;
  category?: string;
  onlyAvailable?: boolean;
  onlyPromotions?: boolean;
}

export function filterProducts(
  products: readonly Product[],
  criteria: ProductFilterCriteria
): Product[] {
  const normalizedQuery = criteria.query ? normalizeSearchText(criteria.query) : '';
  const targetCategorySlug =
    criteria.category && criteria.category !== 'all' ? slugifyCategory(criteria.category) : '';

  return products.filter((product) => {
    const productCatSlug = product.categorySlug?.trim() || slugifyCategory(product.category);
    if (
      targetCategorySlug &&
      productCatSlug !== targetCategorySlug &&
      slugifyCategory(product.category) !== targetCategorySlug
    ) {
      return false;
    }

    if (criteria.onlyAvailable && !isProductPurchasable(product)) {
      return false;
    }

    if (
      criteria.onlyPromotions &&
      calculateDiscountPercent(product.price, product.oldPrice) === null
    ) {
      return false;
    }

    if (normalizedQuery) {
      const searchable = normalizeSearchText(
        `${product.name} ${product.sku ?? ''} ${product.description} ${product.category} ${product.features.join(' ')}`
      );
      if (!searchable.includes(normalizedQuery)) {
        return false;
      }
    }

    return true;
  });
}

export function getProductBySlug(
  products: readonly Product[],
  slug: string
): Product | undefined {
  return products.find((p) => p.slug === slug);
}

export function getFeaturedProducts(products: readonly Product[]): Product[] {
  return products.filter((p) => p.featured);
}

export function getNewProducts(products: readonly Product[]): Product[] {
  return products.filter((p) => Boolean(p.isNew));
}

export function getPromotionalProducts(products: readonly Product[]): Product[] {
  return products.filter((p) => calculateDiscountPercent(p.price, p.oldPrice) !== null);
}

export function getRelatedProducts(
  products: readonly Product[],
  currentProduct: Product,
  limit = 4
): Product[] {
  const currentCatSlug =
    currentProduct.categorySlug?.trim() || slugifyCategory(currentProduct.category);
  const sameCategory = products.filter(
    (p) =>
      p.id !== currentProduct.id &&
      (p.categorySlug?.trim() || slugifyCategory(p.category)) === currentCatSlug
  );
  if (sameCategory.length >= limit) {
    return sameCategory.slice(0, limit);
  }
  const others = products.filter(
    (p) =>
      p.id !== currentProduct.id &&
      (p.categorySlug?.trim() || slugifyCategory(p.category)) !== currentCatSlug &&
      isProductPurchasable(p)
  );
  return [...sameCategory, ...others].slice(0, limit);
}
```

## src/utils/checkout.ts

```ts
import type {
  CheckoutValidationErrors,
  CustomerCheckoutData,
  DeliveryFeeRule,
  OrderSummaryCalculation,
  Product,
  ResolvedDeliveryFee,
  ValidatedCartLine,
} from '../types/store';
import { formatKz, isProductPurchasable, normalizeSearchText } from './format';

export const DELIVERY_PENDING_LABEL = 'A confirmar pela loja';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isValidWhatsAppNumber(phoneConfig: string): boolean {
  const trimmed = phoneConfig.trim();
  if (!trimmed || trimmed === 'SUBSTITUIR_PELO_NUMERO_OFICIAL') {
    return false;
  }
  return /^\d{8,15}$/.test(trimmed) && !/^0+$/.test(trimmed);
}

/**
 * Normaliza qualquer número de WhatsApp vindo de `store_settings` para os dígitos internacionais
 * usados em links `XXXX>` (ex.: "+244 923 000 000" ou "923000000" -> "244923000000").
 * Devolve string vazia ('') se estiver em branco ou for inválido.
 */
export function normalizeWhatsAppNumber(raw: unknown): string {
  if (typeof raw === 'number' && Number.isFinite(raw) && raw > 0) {
    return normalizeWhatsAppNumber(String(Math.trunc(raw)));
  }
  if (typeof raw !== 'string') {
    return '';
  }
  const trimmed = raw.trim();
  if (!trimmed || trimmed === 'SUBSTITUIR_PELO_NUMERO_OFICIAL') {
    return '';
  }

  let digits = trimmed.replace(/\D/g, '');
  if (!digits || /^0+$/.test(digits)) {
    return '';
  }

  if (digits.startsWith('00')) {
    digits = digits.slice(2);
  }

  // Número angolano de 9 dígitos (9xx... / 2xx...) ou 10 dígitos com zero inicial (09xx...) -> prefixo internacional 244
  if (digits.length === 9 && (digits.startsWith('9') || digits.startsWith('2'))) {
    digits = `244${digits}`;
  } else if (digits.length === 10 && (digits.startsWith('09') || digits.startsWith('02'))) {
    digits = `244${digits.slice(1)}`;
  } else if (digits.length === 13 && digits.startsWith('2440')) {
    digits = `244${digits.slice(4)}`;
  }

  return /^\d{8,15}$/.test(digits) && !/^0+$/.test(digits) ? digits : '';
}

export function formatInternationalWhatsApp(raw: unknown): string {
  const digits = normalizeWhatsAppNumber(raw);
  return digits ? `+${digits}` : '';
}

export function hasConfiguredWhatsApp(raw: unknown): boolean {
  return normalizeWhatsAppNumber(raw).length > 0;
}

export interface OfficialWhatsAppResolution {
  hasOfficialFields: boolean;
  digits: string;
  source: 'officialWhatsAppNormalized' | 'officialWhatsApp' | null;
  invalidReason: string | null;
}

function toRawPhoneString(val: unknown): string {
  if (typeof val === 'string') return val.trim();
  if (typeof val === 'number' && Number.isFinite(val) && val > 0) {
    return String(Math.trunc(val));
  }
  return '';
}

function parseDigitsForOfficialWhatsApp(raw: string): string {
  if (!raw || raw === 'SUBSTITUIR_PELO_NUMERO_OFICIAL') {
    return '';
  }
  let digits = raw.replace(/\D/g, '');
  if (!digits || /^0+$/.test(digits)) {
    return '';
  }
  if (digits.startsWith('00')) {
    digits = digits.slice(2);
  }
  if (digits.length === 9 && digits.startsWith('9')) {
    digits = `244${digits}`;
  }
  return /^\d{8,15}$/.test(digits) && !/^0+$/.test(digits) ? digits : '';
}

/**
 * Lê de `store_settings > company_profile` primeiro `officialWhatsAppNormalized` (ex.: "+244958427080")
 * e, se estiver vazio, usa `officialWhatsApp` (apenas dígitos; se tiver 9 dígitos e começar por 9, junta "244").
 */
export function resolveOfficialWhatsAppFromCompanyProfile(
  companyProfile: Record<string, unknown> | null | undefined
): OfficialWhatsAppResolution {
  if (!companyProfile || typeof companyProfile !== 'object') {
    return {
      hasOfficialFields: false,
      digits: '',
      source: null,
      invalidReason: 'Objeto company_profile ausente em store_settings.',
    };
  }

  const hasNormalizedProp = Object.prototype.hasOwnProperty.call(
    companyProfile,
    'officialWhatsAppNormalized'
  );
  const hasFallbackProp = Object.prototype.hasOwnProperty.call(
    companyProfile,
    'officialWhatsApp'
  );
  const hasOfficialFields = hasNormalizedProp || hasFallbackProp;

  const rawNormalized = toRawPhoneString(companyProfile.officialWhatsAppNormalized);
  if (rawNormalized) {
    const parsedNormalized = parseDigitsForOfficialWhatsApp(rawNormalized);
    if (parsedNormalized) {
      return {
        hasOfficialFields: true,
        digits: parsedNormalized,
        source: 'officialWhatsAppNormalized',
        invalidReason: null,
      };
    }
  }

  const rawFallback = toRawPhoneString(companyProfile.officialWhatsApp);
  if (rawFallback) {
    const parsedFallback = parseDigitsForOfficialWhatsApp(rawFallback);
    if (parsedFallback) {
      return {
        hasOfficialFields: true,
        digits: parsedFallback,
        source: 'officialWhatsApp',
        invalidReason: null,
      };
    }
  }

  let invalidReason =
    'Campos officialWhatsAppNormalized e officialWhatsApp estão vazios em store_settings > company_profile.';
  if (rawNormalized && rawFallback) {
    invalidReason =
      'Campos officialWhatsAppNormalized e officialWhatsApp contêm valores inválidos em store_settings > company_profile.';
  } else if (rawNormalized) {
    invalidReason =
      'Campo officialWhatsAppNormalized contém um número inválido e officialWhatsApp está vazio em store_settings > company_profile.';
  } else if (rawFallback) {
    invalidReason =
      'Campo officialWhatsApp contém um número inválido em store_settings > company_profile.';
  }

  return {
    hasOfficialFields,
    digits: '',
    source: null,
    invalidReason,
  };
}

export const NO_ACTIVE_DELIVERY_ZONES_MESSAGE = 'De momento não estamos a aceitar entregas';

export function getDeliveryRuleLabel(rule: DeliveryFeeRule): string {
  if (rule.zoneName && rule.zoneName.trim()) {
    return rule.zoneName.trim();
  }
  return [rule.province, rule.municipality, rule.neighborhood]
    .map((p) => (p ?? '').trim())
    .filter(Boolean)
    .join(' · ');
}

export function getMunicipalityPlaceholder(province: string): string {
  const norm = normalizeSearchText(province);
  if (norm.includes('bengo') && !norm.includes('icolo')) {
    return 'Ex.: Caxito, Dande, Dembos...';
  }
  if (norm.includes('luanda')) {
    return 'Ex.: Belas, Viana, Cazenga...';
  }
  return 'Ex.: Belas, Viana, Caxito...';
}

export function findMatchingDeliveryZone(
  rules: readonly DeliveryFeeRule[],
  params: {
    deliveryZoneId?: string | null;
    deliveryZone?: string;
    province?: string;
  }
): DeliveryFeeRule | undefined {
  if (rules.length === 0) return undefined;

  const cleanId = (params.deliveryZoneId ?? '').trim();
  if (cleanId) {
    const byId = rules.find((r) => (r.id ?? '').trim() === cleanId && r.feeKz >= 0);
    if (byId) return byId;
  }

  const normZone = normalizeSearchText(params.deliveryZone ?? '');
  if (normZone) {
    const byZone = rules.find((r) => {
      if (r.feeKz < 0) return false;
      const labelNorm = normalizeSearchText(getDeliveryRuleLabel(r));
      const zoneNameNorm = normalizeSearchText(r.zoneName ?? '');
      const provNorm = normalizeSearchText(r.province);
      return (
        (labelNorm && labelNorm === normZone) ||
        (zoneNameNorm && zoneNameNorm === normZone) ||
        (provNorm && provNorm === normZone)
      );
    });
    if (byZone) return byZone;
  }

  const normProv = normalizeSearchText(params.province ?? '');
  if (normProv) {
    const byProv = rules.find((r) => {
      if (r.feeKz < 0) return false;
      const provNorm = normalizeSearchText(r.province);
      const labelNorm = normalizeSearchText(getDeliveryRuleLabel(r));
      const zoneNameNorm = normalizeSearchText(r.zoneName ?? '');
      return (
        (provNorm && provNorm === normProv) ||
        (labelNorm && labelNorm === normProv) ||
        (zoneNameNorm && zoneNameNorm === normProv)
      );
    });
    if (byProv) return byProv;
  }

  return undefined;
}

export function isValidEmailAddress(rawEmail: string): boolean {
  const trimmed = rawEmail.trim();
  if (!trimmed) return false;
  return EMAIL_PATTERN.test(trimmed);
}

export interface CheckoutValidationOptions {
  mode?: 'legacy' | 'storefront';
  deliveryZones?: readonly DeliveryFeeRule[];
}

export function validateCheckoutForm(
  data: CustomerCheckoutData,
  options?: CheckoutValidationOptions
): CheckoutValidationErrors {
  const errors: CheckoutValidationErrors = {};
  const mode = options?.mode ?? 'legacy';
  const deliveryZones = options?.deliveryZones ?? [];

  const fullName = data.fullName.trim();
  if (!fullName) {
    errors.fullName = 'Indica o teu nome completo.';
  } else if (fullName.length < 3) {
    errors.fullName = 'O nome deve ter pelo menos 3 caracteres.';
  }

  const phoneDigits = data.phone.replace(/\D/g, '');
  if (!data.phone.trim()) {
    errors.phone = 'Indica o teu número de telefone para contacto.';
  } else if (phoneDigits.length < 9 || phoneDigits.length > 15) {
    errors.phone = 'Introduz um número de telefone válido (ex.: 923 000 000).';
  }

  const emailTrimmed = (data.email ?? '').trim();
  if (emailTrimmed && !isValidEmailAddress(emailTrimmed)) {
    errors.email = 'Introduz um endereço de e-mail válido ou deixa em branco.';
  }

  if (mode === 'storefront') {
    const hasProvidedZonesList = options?.deliveryZones !== undefined;
    if (hasProvidedZonesList && deliveryZones.length === 0) {
      errors.province = NO_ACTIVE_DELIVERY_ZONES_MESSAGE;
      return errors;
    }

    const selectedProvince = data.province.trim();
    const selectedZone = (data.deliveryZone ?? '').trim();

    if (!selectedProvince && !selectedZone) {
      errors.province = 'Seleciona a província de entrega.';
      return errors;
    }

    if (deliveryZones.length > 0) {
      const matched = findMatchingDeliveryZone(deliveryZones, {
        deliveryZoneId: data.deliveryZoneId,
        deliveryZone: selectedZone,
        province: selectedProvince,
      });
      if (!matched) {
        errors.province = 'Seleciona uma província de entrega válida.';
      }
    }

    return errors;
  }

  if (!data.province.trim()) {
    errors.province = 'Seleciona ou indica a província de entrega.';
  }

  if (!data.municipality.trim()) {
    errors.municipality = 'Indica o município de entrega.';
  }

  if (!data.neighborhood.trim()) {
    errors.neighborhood = 'Indica o bairro de entrega.';
  }

  if (!data.addressReference.trim()) {
    errors.addressReference = 'Indica o endereço ou um ponto de referência claro.';
  } else if (data.addressReference.trim().length < 5) {
    errors.addressReference = 'Detalha melhor o endereço ou ponto de referência.';
  }

  return errors;
}

export function hasValidationErrors(errors: CheckoutValidationErrors): boolean {
  return Object.keys(errors).length > 0;
}

export interface DeliveryCalculationOptions {
  freeDeliveryThresholdKz?: number | null;
  defaultDeliveryFeeKz?: number | null;
  neighborhood?: string;
  deliveryZone?: string;
  deliveryZoneId?: string | null;
}

export function resolveDeliveryFee(
  province: string,
  municipality: string,
  rules: readonly DeliveryFeeRule[],
  productsSubtotalKz = 0,
  options?: DeliveryCalculationOptions
): ResolvedDeliveryFee {
  const normProvince = normalizeSearchText(province);
  const normMunicipality = normalizeSearchText(municipality);
  const normNeighborhood = normalizeSearchText(options?.neighborhood ?? '');
  const normDeliveryZone = normalizeSearchText(options?.deliveryZone ?? '');
  const cleanDeliveryZoneId = (options?.deliveryZoneId ?? '').trim();

  if (!normProvince && !normDeliveryZone && !cleanDeliveryZoneId) {
    return {
      known: false,
      amountKz: 0,
      label: DELIVERY_PENDING_LABEL,
    };
  }

  const directSelectedZone = findMatchingDeliveryZone(rules, {
    deliveryZoneId: cleanDeliveryZoneId,
    deliveryZone: options?.deliveryZone,
    province,
  });

  const freeThreshold = options?.freeDeliveryThresholdKz ?? null;
  if (
    typeof freeThreshold === 'number' &&
    Number.isFinite(freeThreshold) &&
    freeThreshold > 0 &&
    productsSubtotalKz >= freeThreshold
  ) {
    return {
      known: true,
      amountKz: 0,
      label: 'Grátis',
      estimatedTime: directSelectedZone?.estimatedTime,
    };
  }

  if (rules.length > 0) {
    // 0. Correspondência direta pelo ID da zona selecionada
    if (cleanDeliveryZoneId) {
      const idMatch = rules.find(
        (r) => (r.id ?? '').trim() === cleanDeliveryZoneId && r.feeKz >= 0
      );
      if (idMatch) {
        return {
          known: true,
          amountKz: idMatch.feeKz,
          label: idMatch.feeKz === 0 ? 'Grátis' : formatKz(idMatch.feeKz),
          estimatedTime: idMatch.estimatedTime,
        };
      }
    }

    // 1. Correspondência direta pela zona selecionada
    if (normDeliveryZone) {
      const zoneMatch = rules.find((r) => {
        const labelNorm = normalizeSearchText(getDeliveryRuleLabel(r));
        const zoneNameNorm = normalizeSearchText(r.zoneName ?? '');
        return (
          r.feeKz >= 0 &&
          ((labelNorm && labelNorm === normDeliveryZone) ||
            (zoneNameNorm && zoneNameNorm === normDeliveryZone))
        );
      });
      if (zoneMatch) {
        return {
          known: true,
          amountKz: zoneMatch.feeKz,
          label: zoneMatch.feeKz === 0 ? 'Grátis' : formatKz(zoneMatch.feeKz),
          estimatedTime: zoneMatch.estimatedTime,
        };
      }
    }

    // 2. Correspondência específica por bairro / zona nomeada dentro da província (ou zona global)
    if (normNeighborhood) {
      const neighborhoodMatch = rules.find((r) => {
        const rProv = normalizeSearchText(r.province);
        const rNeigh = normalizeSearchText(r.neighborhood ?? r.zoneName ?? '');
        const provMatches = !rProv || rProv === 'todas' || rProv === normProvince;
        return provMatches && rNeigh && rNeigh === normNeighborhood && r.feeKz >= 0;
      });
      if (neighborhoodMatch) {
        return {
          known: true,
          amountKz: neighborhoodMatch.feeKz,
          label:
            neighborhoodMatch.feeKz === 0 ? 'Grátis' : formatKz(neighborhoodMatch.feeKz),
          estimatedTime: neighborhoodMatch.estimatedTime,
        };
      }
    }

    // 3. Correspondência exata por província + município (ou zoneName igual ao município)
    if (normMunicipality) {
      const municipalityMatch = rules.find((r) => {
        const rProv = normalizeSearchText(r.province);
        const rMun = normalizeSearchText(r.municipality ?? r.zoneName ?? '');
        const provMatches = !rProv || rProv === 'todas' || rProv === normProvince;
        return provMatches && rMun && rMun === normMunicipality && r.feeKz >= 0;
      });

      if (municipalityMatch) {
        return {
          known: true,
          amountKz: municipalityMatch.feeKz,
          label: municipalityMatch.feeKz === 0 ? 'Grátis' : formatKz(municipalityMatch.feeKz),
          estimatedTime: municipalityMatch.estimatedTime,
        };
      }
    }

    // 4. Correspondência geral da província / zona ativa (ex.: Luanda ou Bengo)
    if (normProvince) {
      const provinceFallbackMatch =
        rules.find(
          (r) =>
            normalizeSearchText(r.province) === normProvince &&
            !r.municipality &&
            !r.neighborhood &&
            r.feeKz >= 0
        ) ?? directSelectedZone;

      if (provinceFallbackMatch) {
        return {
          known: true,
          amountKz: provinceFallbackMatch.feeKz,
          label:
            provinceFallbackMatch.feeKz === 0 ? 'Grátis' : formatKz(provinceFallbackMatch.feeKz),
          estimatedTime: provinceFallbackMatch.estimatedTime,
        };
      }
    }
  }

  const defaultFee = options?.defaultDeliveryFeeKz ?? null;
  if (typeof defaultFee === 'number' && Number.isFinite(defaultFee) && defaultFee >= 0) {
    return {
      known: true,
      amountKz: defaultFee,
      label: defaultFee === 0 ? 'Grátis' : formatKz(defaultFee),
    };
  }

  return {
    known: false,
    amountKz: 0,
    label: DELIVERY_PENDING_LABEL,
  };
}

export function calculateOrderSummary(
  lines: readonly ValidatedCartLine[],
  province: string,
  municipality: string,
  rules: readonly DeliveryFeeRule[],
  options?: DeliveryCalculationOptions
): OrderSummaryCalculation {
  const totalItemsCount = lines.reduce((acc, line) => acc + line.quantity, 0);
  const productsSubtotalKz = lines.reduce((acc, line) => acc + line.lineSubtotal, 0);
  const delivery = resolveDeliveryFee(
    province,
    municipality,
    rules,
    productsSubtotalKz,
    options
  );

  const estimatedTotalKz = delivery.known ? productsSubtotalKz + delivery.amountKz : null;
  const estimatedTotalLabel =
    estimatedTotalKz !== null
      ? formatKz(estimatedTotalKz)
      : `${formatKz(productsSubtotalKz)} + entrega (${DELIVERY_PENDING_LABEL.toLowerCase()})`;

  return {
    lines: [...lines],
    totalItemsCount,
    productsSubtotalKz,
    delivery,
    estimatedTotalKz,
    estimatedTotalLabel,
  };
}

function interpolateTemplateTokens(template: string, variables: Record<string, string>): string {
  return template.replace(/\{\{?\s*([a-zA-Z0-9_]+)\s*\}?\}/g, (fullMatch, rawKey: string) => {
    const lowerKey = rawKey.toLowerCase();
    return Object.prototype.hasOwnProperty.call(variables, lowerKey)
      ? variables[lowerKey]
      : fullMatch;
  });
}

function hasOrderSpecificTokens(template: string): boolean {
  return /\{\{?\s*(itens|items|produtos|products|codigo|order_number|order_code|pedido|total)\s*\}?\}/i.test(
    template
  );
}

export function buildWhatsAppContactMessage(
  brandName = 'Bercali Store',
  customTemplate?: string | null
): string {
  const cleanBrand = brandName.trim() || 'Bercali Store';
  const trimmedTemplate = customTemplate?.trim() ?? '';

  if (trimmedTemplate && !hasOrderSpecificTokens(trimmedTemplate)) {
    const hasProductTokens = /\{\{?\s*(produto|product|product_name|preco|price|sku)\s*\}?\}/i.test(
      trimmedTemplate
    );
    if (!hasProductTokens) {
      return interpolateTemplateTokens(trimmedTemplate, {
        loja: cleanBrand,
        store: cleanBrand,
        store_name: cleanBrand,
        brand: cleanBrand,
      });
    }
  }

  return `Olá, ${cleanBrand}! Gostaria de receber informações sobre os vossos produtos.`;
}

export function buildWhatsAppProductInquiryMessage(
  product: Product,
  quantity = 1,
  brandName = 'Bercali Store',
  customTemplate?: string | null
): string {
  const cleanBrand = brandName.trim() || 'Bercali Store';
  const skuPart = product.sku ? ` (Ref./SKU: ${product.sku})` : '';
  const purchasable = isProductPurchasable(product);
  const safeQty = Math.max(1, Math.floor(quantity || 1));

  if (!purchasable) {
    return [
      `Olá, ${cleanBrand}! Gostaria de saber informações sobre a reposição deste produto:`,
      `• Produto: ${product.name}${skuPart}`,
      `• Preço indicado: ${formatKz(product.price)}`,
    ].join('\n');
  }

  const trimmedTemplate = customTemplate?.trim() ?? '';
  if (trimmedTemplate && !hasOrderSpecificTokens(trimmedTemplate)) {
    const interpolated = interpolateTemplateTokens(trimmedTemplate, {
      loja: cleanBrand,
      store: cleanBrand,
      store_name: cleanBrand,
      produto: product.name,
      product: product.name,
      product_name: product.name,
      sku: product.sku ?? '',
      preco: formatKz(product.price),
      price: formatKz(product.price),
      quantidade: String(safeQty),
      quantity: String(safeQty),
    });

    if (/\{\{?\s*(produto|product|product_name)\s*\}?\}/i.test(trimmedTemplate)) {
      return interpolated;
    }

    return [
      interpolated,
      `• Produto: ${product.name}${skuPart}`,
      `• Preço unitário: ${formatKz(product.price)}`,
      `• Quantidade pretendida: ${safeQty}`,
      '',
      'Podem confirmar a disponibilidade e as condições de entrega?',
    ].join('\n');
  }

  return [
    `Olá, ${cleanBrand}! Tenho interesse neste produto:`,
    `• Produto: ${product.name}${skuPart}`,
    `• Preço unitário: ${formatKz(product.price)}`,
    `• Quantidade pretendida: ${safeQty}`,
    '',
    'Podem confirmar a disponibilidade e as condições de entrega?',
  ].join('\n');
}

export function buildWhatsAppOrderMessage(
  customer: CustomerCheckoutData,
  summary: OrderSummaryCalculation,
  orderNumber?: string,
  brandName = 'Bercali Store',
  customTemplate?: string | null
): string {
  const cleanBrand = brandName.trim() || 'Bercali Store';
  const cleanName = customer.fullName.trim();
  const cleanPhone = customer.phone.trim();
  const cleanEmail = (customer.email ?? '').trim();
  const cleanZone = (customer.deliveryZone ?? '').trim();
  const cleanProvince = customer.province.trim();
  const cleanMunicipality = customer.municipality.trim();
  const cleanNeighborhood = customer.neighborhood.trim();
  const cleanAddress = customer.addressReference.trim();
  const cleanNotes = customer.notes.trim() || 'Sem observações adicionais.';
  const cleanOrderNumber = orderNumber?.trim();

  const productBlocks = summary.lines
    .map((line, index) => {
      const skuSuffix = line.product.sku ? ` (SKU: ${line.product.sku})` : '';
      return [
        `${index + 1}. ${line.product.name}${skuSuffix}`,
        `   Quantidade: ${line.quantity}`,
        `   Preço unitário: ${formatKz(line.product.price)}`,
        `   Subtotal: ${formatKz(line.lineSubtotal)}`,
      ].join('\n');
    })
    .join('\n\n');

  const totalLine =
    summary.estimatedTotalKz !== null
      ? formatKz(summary.estimatedTotalKz)
      : `${formatKz(summary.productsSubtotalKz)} (entrega a confirmar)`;

  const locationSegments: string[] = [];
  const pushUniqueSegment = (seg: string) => {
    const clean = seg.trim();
    if (!clean) return;
    const norm = normalizeSearchText(clean);
    if (!locationSegments.some((existing) => normalizeSearchText(existing) === norm)) {
      locationSegments.push(clean);
    }
  };
  pushUniqueSegment(cleanNeighborhood);
  pushUniqueSegment(cleanMunicipality);
  pushUniqueSegment(cleanProvince);
  pushUniqueSegment(cleanZone);

  const resolvedZoneSummary =
    locationSegments.length > 0 ? locationSegments.join(', ') : DELIVERY_PENDING_LABEL;

  const resolvedReferenceSummary = cleanAddress || 'A confirmar pelo WhatsApp';
  const deliverySummaryText = summary.delivery.estimatedTime
    ? `${summary.delivery.label} (${summary.delivery.estimatedTime})`
    : summary.delivery.label;

  const trimmedTemplate = customTemplate?.trim() ?? '';
  let introGreeting = `Olá, ${cleanBrand}! Quero fazer uma encomenda.`;

  if (trimmedTemplate) {
    const interpolated = interpolateTemplateTokens(trimmedTemplate, {
      loja: cleanBrand,
      store: cleanBrand,
      store_name: cleanBrand,
      brand: cleanBrand,
      codigo: cleanOrderNumber ?? '',
      encomenda: cleanOrderNumber ?? '',
      order_number: cleanOrderNumber ?? '',
      order_code: cleanOrderNumber ?? '',
      pedido: cleanOrderNumber ?? '',
      order_id: cleanOrderNumber ?? '',
      cliente: cleanName,
      nome: cleanName,
      customer_name: cleanName,
      name: cleanName,
      telefone: cleanPhone,
      telemovel: cleanPhone,
      phone: cleanPhone,
      customer_phone: cleanPhone,
      provincia: cleanProvince,
      province: cleanProvince,
      municipio: cleanMunicipality,
      municipality: cleanMunicipality,
      bairro: cleanNeighborhood,
      neighborhood: cleanNeighborhood,
      zona: resolvedZoneSummary,
      zona_entrega: resolvedZoneSummary,
      delivery_zone: resolvedZoneSummary,
      zone: resolvedZoneSummary,
      referencia: resolvedReferenceSummary,
      referencia_entrega: resolvedReferenceSummary,
      endereco: cleanAddress || resolvedZoneSummary,
      morada: cleanAddress || resolvedZoneSummary,
      address: cleanAddress || resolvedZoneSummary,
      delivery_address: cleanAddress || resolvedZoneSummary,
      address_reference: resolvedReferenceSummary,
      itens: productBlocks,
      items: productBlocks,
      produtos: productBlocks,
      products: productBlocks,
      lista_produtos: productBlocks,
      subtotal: formatKz(summary.productsSubtotalKz),
      entrega: deliverySummaryText,
      taxa_entrega: deliverySummaryText,
      delivery_fee: deliverySummaryText,
      shipping_fee: deliverySummaryText,
      prazo: summary.delivery.estimatedTime ?? '',
      estimated_time: summary.delivery.estimatedTime ?? '',
      total: totalLine,
      valor_total: totalLine,
      total_amount: totalLine,
      observacoes: cleanNotes,
      notas: cleanNotes,
      notes: cleanNotes,
      customer_notes: cleanNotes,
    });

    if (hasOrderSpecificTokens(trimmedTemplate)) {
      const missingDetails: string[] = [];
      if (cleanOrderNumber && !interpolated.includes(cleanOrderNumber)) {
        missingDetails.push(`Pedido nº: ${cleanOrderNumber}`);
      }
      if (cleanName && !interpolated.includes(cleanName)) {
        missingDetails.push(`Nome: ${cleanName}`);
      }
      if (cleanPhone && !interpolated.includes(cleanPhone)) {
        missingDetails.push(`Telefone: ${cleanPhone}`);
      }
      if (
        cleanProvince &&
        !normalizeSearchText(interpolated).includes(normalizeSearchText(cleanProvince))
      ) {
        missingDetails.push(`Província: ${cleanProvince}`);
      }
      if (
        cleanMunicipality &&
        !normalizeSearchText(interpolated).includes(normalizeSearchText(cleanMunicipality))
      ) {
        missingDetails.push(`Município: ${cleanMunicipality}`);
      }
      if (!/\{\{?\s*(zona|zona_entrega|delivery_zone|zone)\s*\}?\}/i.test(trimmedTemplate)) {
        missingDetails.push(`Zona de entrega: ${resolvedZoneSummary}`);
      }
      if (
        !/\{\{?\s*(referencia|referencia_entrega|endereco|morada|address|delivery_address|address_reference)\s*\}?\}/i.test(
          trimmedTemplate
        )
      ) {
        missingDetails.push(`Referência de entrega: ${resolvedReferenceSummary}`);
      }
      if (!/\{\{?\s*(itens|items|produtos|products|lista_produtos)\s*\}?\}/i.test(trimmedTemplate)) {
        missingDetails.push(`PRODUTOS\n${productBlocks}`);
      }
      if (
        !/\{\{?\s*(entrega|taxa_entrega|delivery_fee|shipping_fee)\s*\}?\}/i.test(trimmedTemplate)
      ) {
        missingDetails.push(`Entrega: ${deliverySummaryText}`);
      }
      if (!/\{\{?\s*(total|valor_total|total_amount)\s*\}?\}/i.test(trimmedTemplate)) {
        missingDetails.push(`Total estimado: ${totalLine}`);
      }

      return missingDetails.length > 0
        ? `${interpolated}\n\n${missingDetails.join('\n')}`
        : interpolated;
    }

    introGreeting = interpolated;
  }

  const headerLines = [introGreeting];
  if (cleanOrderNumber && !introGreeting.includes(cleanOrderNumber)) {
    headerLines.push(`Pedido nº: ${cleanOrderNumber}`);
  }

  const customerLines = [
    'DADOS DO CLIENTE',
    `Nome: ${cleanName}`,
    `Telefone: ${cleanPhone}`,
  ];
  if (cleanEmail) {
    customerLines.push(`E-mail: ${cleanEmail}`);
  }
  if (cleanProvince) {
    customerLines.push(`Província: ${cleanProvince}`);
  }
  if (cleanMunicipality) {
    customerLines.push(`Município: ${cleanMunicipality}`);
  }
  if (cleanNeighborhood) {
    customerLines.push(`Bairro: ${cleanNeighborhood}`);
  }
  customerLines.push(`Zona de entrega: ${resolvedZoneSummary}`);
  customerLines.push(`Endereço/referência: ${resolvedReferenceSummary}`);

  return [
    ...headerLines,
    '',
    ...customerLines,
    '',
    'PRODUTOS',
    '',
    productBlocks,
    '',
    'RESUMO',
    `Subtotal dos produtos: ${formatKz(summary.productsSubtotalKz)}`,
    `Entrega: ${deliverySummaryText}`,
    `Total estimado: ${totalLine}`,
    '',
    `Observações: ${cleanNotes}`,
    '',
    'Aguardo a confirmação da disponibilidade, do valor final e da entrega. Obrigado!',
  ].join('\n');
}

export function buildWhatsAppUrl(numero: string, mensagem: string): string {
  if (typeof numero !== 'string') {
    return '';
  }
  const trimmed = numero.trim();
  if (!trimmed || trimmed === 'SUBSTITUIR_PELO_NUMERO_OFICIAL') {
    return '';
  }

  let digitos = trimmed.replace(/\D/g, '');
  if (!digitos || /^0+$/.test(digitos)) {
    return '';
  }
  if (digitos.startsWith('00')) {
    digitos = digitos.slice(2);
  }
  if (digitos.length === 9 && digitos.startsWith('9')) {
    digitos = `244${digitos}`;
  }
  if (!/^\d{8,15}$/.test(digitos) || /^0+$/.test(digitos)) {
    return '';
  }

  return `XXXX)}`;
}

export const LAST_CONFIRMED_ORDER_SESSION_KEY = 'bercali_last_confirmed_order_v1';

export interface StoredConfirmedOrderSession {
  orderNumber: string;
  whatsappUrl: string;
}

function getDefaultSessionStorage(): Storage | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

export function saveConfirmedOrderToSession(
  data: StoredConfirmedOrderSession,
  storage: Storage | null = getDefaultSessionStorage()
): void {
  if (!storage) return;
  const orderNumber = data.orderNumber.trim();
  if (!orderNumber) return;
  try {
    storage.setItem(
      LAST_CONFIRMED_ORDER_SESSION_KEY,
      JSON.stringify({
        orderNumber,
        whatsappUrl: data.whatsappUrl.trim(),
      })
    );
  } catch {
    // Ignorar restrições de escrita em modo privado estrito
  }
}

export function readConfirmedOrderFromSession(
  storage: Storage | null = getDefaultSessionStorage()
): StoredConfirmedOrderSession | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(LAST_CONFIRMED_ORDER_SESSION_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return null;
    const rec = parsed as Record<string, unknown>;
    const orderNumber = typeof rec.orderNumber === 'string' ? rec.orderNumber.trim() : '';
    const whatsappUrl = typeof rec.whatsappUrl === 'string' ? rec.whatsappUrl.trim() : '';
    if (!orderNumber) return null;
    return { orderNumber, whatsappUrl };
  } catch {
    return null;
  }
}

export function clearConfirmedOrderFromSession(
  storage: Storage | null = getDefaultSessionStorage()
): void {
  if (!storage) return;
  try {
    storage.removeItem(LAST_CONFIRMED_ORDER_SESSION_KEY);
  } catch {
    // Ignorar restrições de armazenamento
  }
}
```

## src/utils/format.ts

```ts
import type { AvailabilityStatus, Product } from '../types/store';

/**
 * Formata um valor numérico em Kwanzas angolanos (Kz) seguindo o manual de marca (ex.: "12.500 Kz").
 */
export function formatKz(value: number): string {
  if (!Number.isFinite(value) || value < 0) {
    return '0 Kz';
  }
  const rounded = Math.round(value);
  const formattedDigits = rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${formattedDigits} Kz`;
}

/**
 * Normaliza texto para pesquisa insensível a maiúsculas/minúsculas e acentuação.
 */
export function normalizeSearchText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

/**
 * Calcula a percentagem real de desconto apenas quando oldPrice > price > 0.
 */
export function calculateDiscountPercent(price: number, oldPrice?: number): number | null {
  if (typeof oldPrice !== 'number' || !Number.isFinite(oldPrice) || oldPrice <= price || price <= 0) {
    return null;
  }
  const pct = Math.round(((oldPrice - price) / oldPrice) * 100);
  return pct > 0 ? pct : null;
}

/**
 * Determina o estado efetivo de disponibilidade de um produto.
 */
export function getProductAvailability(product: Product): AvailabilityStatus {
  const stockExhausted =
    product.manageStock !== false && typeof product.stock === 'number' && product.stock <= 0;

  if (product.availabilityStatus) {
    if (product.availabilityStatus === 'available') {
      if (!product.available || stockExhausted) {
        return 'out_of_stock';
      }
      return 'available';
    }
    return product.availabilityStatus;
  }

  if (!product.available || stockExhausted) {
    return 'out_of_stock';
  }

  return 'available';
}

export function isProductPurchasable(product: Product): boolean {
  return getProductAvailability(product) === 'available';
}

export function getAvailabilityLabel(status: AvailabilityStatus): string {
  switch (status) {
    case 'available':
      return 'Disponível';
    case 'temporarily_unavailable':
      return 'Temporariamente indisponível';
    case 'out_of_stock':
    default:
      return 'Esgotado';
  }
}

export function slugifyCategory(category: string): string {
  return normalizeSearchText(category)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
```

## src/utils/metaPixel.ts

```ts
import type {
  AllowedMetaPixelEvent,
  MetaPixelEventsConfig,
  OrderSummaryCalculation,
  Product,
  PublicMarketingSettings,
} from '../types/store';

export const COOKIE_CONSENT_STORAGE_KEY = 'bercali_cookie_consent_v1';
export const META_PIXEL_CURRENCY = 'AOA';

export type CookieConsentStatus = 'undecided' | 'accepted' | 'declined';

const ALLOWED_EVENTS: readonly AllowedMetaPixelEvent[] = [
  'PageView',
  'ViewContent',
  'Search',
  'AddToCart',
  'InitiateCheckout',
  'Contact',
];

function createAllEventsConfig(enabled: boolean): MetaPixelEventsConfig {
  return {
    PageView: enabled,
    ViewContent: enabled,
    Search: enabled,
    AddToCart: enabled,
    InitiateCheckout: enabled,
    Contact: enabled,
  };
}

export function createDefaultMarketingSettings(): PublicMarketingSettings {
  return {
    pixelId: null,
    isEnabled: false,
    consentRequired: false,
    events: createAllEventsConfig(false),
  };
}

export function normalizeMetaPixelId(raw: unknown): string | null {
  if (typeof raw === 'number' && Number.isFinite(raw) && raw > 0) {
    return normalizeMetaPixelId(String(Math.trunc(raw)));
  }
  if (typeof raw !== 'string') return null;
  const cleaned = raw.trim().replace(/\s+/g, '');
  if (!cleaned || /^0+$/.test(cleaned)) {
    return null;
  }
  return /^\d{6,25}$/.test(cleaned) ? cleaned : null;
}

function parseBooleanSetting(raw: unknown): boolean | null {
  if (typeof raw === 'boolean') return raw;
  if (typeof raw === 'number') {
    if (raw === 1) return true;
    if (raw === 0) return false;
  }
  if (typeof raw === 'string') {
    const lower = raw.trim().toLowerCase();
    if (lower === 'true' || lower === '1' || lower === 'yes' || lower === 'sim' || lower === 'active' || lower === 'enabled') {
      return true;
    }
    if (lower === 'false' || lower === '0' || lower === 'no' || lower === 'nao' || lower === 'não' || lower === 'inactive' || lower === 'disabled') {
      return false;
    }
  }
  if (typeof raw === 'object' && raw !== null && !Array.isArray(raw)) {
    const rec = raw as Record<string, unknown>;
    return parseBooleanSetting(rec.enabled ?? rec.is_enabled ?? rec.active ?? rec.is_active ?? rec.value);
  }
  return null;
}

function parseMaybeJsonObject(raw: unknown): unknown {
  if (typeof raw !== 'string') return raw;
  const trimmed = raw.trim();
  if (
    (trimmed.startsWith('{') && trimmed.endsWith('}')) ||
    (trimmed.startsWith('[') && trimmed.endsWith(']'))
  ) {
    try {
      return JSON.parse(trimmed);
    } catch {
      return raw;
    }
  }
  return raw;
}

function mapCanonicalEventName(rawKey: string): AllowedMetaPixelEvent | 'BLOCKED_PURCHASE' | null {
  const norm = rawKey.trim().toLowerCase().replace(/[\s_-]+/g, '');
  if (!norm) return null;
  if (norm === 'purchase' || norm === 'compra') {
    return 'BLOCKED_PURCHASE';
  }
  switch (norm) {
    case 'pageview':
      return 'PageView';
    case 'viewcontent':
    case 'productview':
      return 'ViewContent';
    case 'search':
    case 'pesquisa':
      return 'Search';
    case 'addtocart':
      return 'AddToCart';
    case 'initiatecheckout':
    case 'begincheckout':
    case 'checkout':
      return 'InitiateCheckout';
    case 'contact':
    case 'whatsapp':
    case 'whatsappclick':
    case 'lead':
      return 'Contact';
    default:
      return null;
  }
}

export function parseMetaEventsConfig(rawConfig: unknown): MetaPixelEventsConfig {
  const parsed = parseMaybeJsonObject(rawConfig);

  if (parsed === null || parsed === undefined) {
    return createAllEventsConfig(true);
  }

  if (Array.isArray(parsed)) {
    const result = createAllEventsConfig(false);
    for (const entry of parsed) {
      if (typeof entry === 'string') {
        const mapped = mapCanonicalEventName(entry);
        if (mapped && mapped !== 'BLOCKED_PURCHASE') {
          result[mapped] = true;
        }
      } else if (typeof entry === 'object' && entry !== null) {
        const rec = entry as Record<string, unknown>;
        const name = typeof rec.name === 'string' ? rec.name : typeof rec.event === 'string' ? rec.event : '';
        const mapped = mapCanonicalEventName(name);
        const flag = parseBooleanSetting(rec.enabled ?? rec.active ?? rec.is_enabled ?? true);
        if (mapped && mapped !== 'BLOCKED_PURCHASE' && flag === true) {
          result[mapped] = true;
        }
      }
    }
    return result;
  }

  if (typeof parsed === 'object') {
    const rec = parsed as Record<string, unknown>;
    const keys = Object.keys(rec);
    if (keys.length === 0) {
      return createAllEventsConfig(false);
    }

    const result = createAllEventsConfig(false);
    for (const [k, v] of Object.entries(rec)) {
      const mapped = mapCanonicalEventName(k);
      if (!mapped || mapped === 'BLOCKED_PURCHASE') {
        continue;
      }
      const flag = parseBooleanSetting(v);
      if (flag === true) {
        result[mapped] = true;
      }
    }
    return result;
  }

  return createAllEventsConfig(false);
}

function isSupportedMetaProvider(providerRaw: unknown): boolean {
  if (typeof providerRaw !== 'string' || !providerRaw.trim()) {
    return true;
  }
  const lower = providerRaw.trim().toLowerCase();
  return (
    lower === 'meta' ||
    lower === 'facebook' ||
    lower === 'meta_pixel' ||
    lower === 'facebook_pixel' ||
    lower === 'fb' ||
    lower === 'fb_pixel'
  );
}

/**
 * Extrai de forma resiliente as configurações de `public.marketing_settings`
 * suportando tanto colunas diretas (`pixel_id`, `is_enabled`, `consent_required`, `events_config`)
 * como aliases (`meta_pixel_id`, `is_active`, `require_consent`) ou pares `setting_key`/`setting_value`.
 */
export function extractMarketingSettings(rows: readonly Record<string, unknown>[]): PublicMarketingSettings {
  if (!Array.isArray(rows) || rows.length === 0) {
    return createDefaultMarketingSettings();
  }

  // Suporte caso a tabela use formato chave/valor (`setting_key` / `setting_value`)
  const looksLikeKeyValue = rows.every(
    (r) => typeof r === 'object' && r !== null && typeof r.setting_key === 'string'
  );

  if (looksLikeKeyValue) {
    const aggregated: Record<string, unknown> = {};
    for (const row of rows) {
      const key = String(row.setting_key ?? '').trim();
      if (!key) continue;
      const val = parseMaybeJsonObject(row.setting_value);
      if (
        (key === 'meta_pixel' || key === 'marketing' || key === 'pixel') &&
        typeof val === 'object' &&
        val !== null &&
        !Array.isArray(val)
      ) {
        Object.assign(aggregated, val as Record<string, unknown>);
      } else {
        aggregated[key] = val;
      }
    }
    return extractMarketingSettings([aggregated]);
  }

  // Selecionar a linha correspondente ao Meta Pixel (preferindo linhas com provider='meta' ou com pixel_id preenchido)
  const metaRows = rows.filter(
    (r) => typeof r === 'object' && r !== null && isSupportedMetaProvider(r.provider)
  );
  if (metaRows.length === 0) {
    return createDefaultMarketingSettings();
  }

  const chosenRow =
    metaRows.find(
      (r) =>
        normalizeMetaPixelId(r.pixel_id ?? r.meta_pixel_id ?? r.facebook_pixel_id ?? r.pixelId) !==
          null &&
        parseBooleanSetting(r.is_enabled ?? r.is_active ?? r.enabled ?? r.active) === true
    ) ??
    metaRows.find(
      (r) =>
        normalizeMetaPixelId(r.pixel_id ?? r.meta_pixel_id ?? r.facebook_pixel_id ?? r.pixelId) !==
        null
    ) ??
    metaRows[0];

  const pixelId = normalizeMetaPixelId(
    chosenRow.pixel_id ??
      chosenRow.meta_pixel_id ??
      chosenRow.facebook_pixel_id ??
      chosenRow.pixelId ??
      chosenRow.metaPixelId
  );

  const rawEnabled = parseBooleanSetting(
    chosenRow.is_enabled ?? chosenRow.is_active ?? chosenRow.enabled ?? chosenRow.active ?? chosenRow.isEnabled
  );
  const isEnabled = Boolean(pixelId) && rawEnabled === true;

  const rawConsent = parseBooleanSetting(
    chosenRow.consent_required ??
      chosenRow.require_consent ??
      chosenRow.requires_consent ??
      chosenRow.cookie_consent_required ??
      chosenRow.consentRequired
  );
  const consentRequired = rawConsent === true;

  const events = isEnabled
    ? parseMetaEventsConfig(chosenRow.events_config ?? chosenRow.events ?? chosenRow.eventsConfig)
    : createAllEventsConfig(false);

  return {
    pixelId,
    isEnabled,
    consentRequired,
    events,
  };
}

export function shouldLoadMetaPixel(
  settings: PublicMarketingSettings,
  consentStatus: CookieConsentStatus
): boolean {
  if (!settings.isEnabled || !normalizeMetaPixelId(settings.pixelId)) {
    return false;
  }
  if (settings.consentRequired && consentStatus !== 'accepted') {
    return false;
  }
  return true;
}

export function shouldShowCookieConsentBanner(
  settings: PublicMarketingSettings,
  consentStatus: CookieConsentStatus
): boolean {
  if (!settings.isEnabled || !normalizeMetaPixelId(settings.pixelId)) {
    return false;
  }
  return settings.consentRequired && consentStatus === 'undecided';
}

export function canFireMetaPixelEvent(
  settings: PublicMarketingSettings,
  consentStatus: CookieConsentStatus,
  eventName: string
): eventName is AllowedMetaPixelEvent {
  // REGRA ABSOLUTA: NUNCA disparar Purchase no navegador
  if (eventName.trim().toLowerCase() === 'purchase') {
    return false;
  }
  if (!shouldLoadMetaPixel(settings, consentStatus)) {
    return false;
  }
  if (!ALLOWED_EVENTS.includes(eventName as AllowedMetaPixelEvent)) {
    return false;
  }
  return settings.events[eventName as AllowedMetaPixelEvent] === true;
}

export function readStoredCookieConsent(storage?: Pick<Storage, 'getItem'> | null): CookieConsentStatus {
  const targetStorage =
    storage !== undefined
      ? storage
      : typeof window !== 'undefined'
      ? window.localStorage
      : null;

  if (!targetStorage) return 'undecided';
  try {
    const raw = targetStorage.getItem(COOKIE_CONSENT_STORAGE_KEY);
    if (raw === 'accepted' || raw === 'declined') {
      return raw;
    }
    return 'undecided';
  } catch {
    return 'undecided';
  }
}

export function writeStoredCookieConsent(
  choice: 'accepted' | 'declined',
  storage?: Pick<Storage, 'setItem'> | null
): void {
  const targetStorage =
    storage !== undefined
      ? storage
      : typeof window !== 'undefined'
      ? window.localStorage
      : null;

  if (!targetStorage) return;
  try {
    targetStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, choice);
  } catch {
    // Continua em memória mesmo quando o navegador bloqueia armazenamento local
  }
}

// =============================================================================
// RUNTIME SEGURO NO NAVEGADOR (FBEVENTS.JS)
// =============================================================================

type FbqFunction = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue?: unknown[][];
  loaded?: boolean;
  version?: string;
  push?: (...args: unknown[]) => void;
};

declare global {
  interface Window {
    fbq?: FbqFunction;
    _fbq?: FbqFunction;
  }
}

let activeSettings: PublicMarketingSettings = createDefaultMarketingSettings();
let activeConsent: CookieConsentStatus = 'undecided';
const initializedPixelIds = new Set<string>();
let scriptInjected = false;

function ensureFbqBootstrap(pixelId: string): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return;
  }

  const safeId = normalizeMetaPixelId(pixelId);
  if (!safeId) return;

  if (!window.fbq) {
    const n: FbqFunction = function (...args: unknown[]) {
      if (n.callMethod) {
        n.callMethod(...args);
      } else {
        n.queue?.push(args);
      }
    };
    n.queue = [];
    n.loaded = true;
    n.version = '2.0';
    n.push = (...args: unknown[]) => {
      n.queue?.push(args);
    };
    window.fbq = n;
    if (!window._fbq) {
      window._fbq = n;
    }
  }

  if (!scriptInjected) {
    const existingScript = document.getElementById('bercali-meta-pixel-script');
    if (!existingScript) {
      const script = document.createElement('script');
      script.id = 'bercali-meta-pixel-script';
      script.async = true;
      script.src = 'XXXX';
      const firstScript = document.getElementsByTagName('script')[0];
      if (firstScript?.parentNode) {
        firstScript.parentNode.insertBefore(script, firstScript);
      } else {
        document.head.appendChild(script);
      }
    }
    scriptInjected = true;
  }

  if (!initializedPixelIds.has(safeId)) {
    window.fbq('init', safeId);
    initializedPixelIds.add(safeId);
  }
}

export const META_PIXEL_READY_EVENT = 'bercali:meta-pixel-ready';

export function syncMetaPixelRuntime(
  settings: PublicMarketingSettings,
  consentStatus: CookieConsentStatus
): boolean {
  const wasReady = shouldLoadMetaPixel(activeSettings, activeConsent);
  activeSettings = settings;
  activeConsent = consentStatus;

  if (!shouldLoadMetaPixel(settings, consentStatus) || !settings.pixelId) {
    return false;
  }

  ensureFbqBootstrap(settings.pixelId);

  if (!wasReady && typeof window !== 'undefined') {
    window.dispatchEvent(new Event(META_PIXEL_READY_EVENT));
  }

  return true;
}

export function buildViewContentPayload(product: Pick<Product, 'id' | 'sku' | 'name' | 'category' | 'price'>) {
  return {
    content_ids: [product.sku?.trim() || product.id],
    content_name: product.name,
    content_category: product.category,
    content_type: 'product',
    value: Math.max(0, product.price),
    currency: META_PIXEL_CURRENCY,
  };
}

export function buildSearchPayload(query: string) {
  return {
    search_string: query.trim(),
    currency: META_PIXEL_CURRENCY,
  };
}

export function buildAddToCartPayload(
  product: Pick<Product, 'id' | 'sku' | 'name' | 'price'>,
  quantity: number
) {
  const safeQty = Math.max(1, Math.floor(quantity || 1));
  return {
    content_ids: [product.sku?.trim() || product.id],
    content_name: product.name,
    content_type: 'product',
    num_items: safeQty,
    value: Math.max(0, product.price * safeQty),
    currency: META_PIXEL_CURRENCY,
  };
}

export function buildInitiateCheckoutPayload(summary: OrderSummaryCalculation) {
  const totalValue = summary.estimatedTotalKz ?? summary.productsSubtotalKz;
  return {
    content_ids: summary.lines.map((line) => line.product.sku?.trim() || line.product.id),
    num_items: summary.totalItemsCount,
    value: Math.max(0, totalValue),
    currency: META_PIXEL_CURRENCY,
  };
}

export function buildContactPayload(sourceLabel?: string) {
  return {
    content_name: sourceLabel?.trim() || 'WhatsApp',
    currency: META_PIXEL_CURRENCY,
  };
}

export function dispatchMetaPixelEvent(
  eventName: string,
  payload?: Record<string, unknown>
): boolean {
  // Bloqueio incondicional de Purchase no navegador
  if (eventName.trim().toLowerCase() === 'purchase') {
    return false;
  }

  if (!canFireMetaPixelEvent(activeSettings, activeConsent, eventName)) {
    return false;
  }

  if (typeof window === 'undefined' || !activeSettings.pixelId) {
    return false;
  }

  ensureFbqBootstrap(activeSettings.pixelId);
  if (typeof window.fbq !== 'function') {
    return false;
  }

  try {
    if (payload && Object.keys(payload).length > 0) {
      window.fbq('track', eventName, payload);
    } else {
      window.fbq('track', eventName);
    }
    return true;
  } catch {
    return false;
  }
}

export function trackMetaPageView(): boolean {
  return dispatchMetaPixelEvent('PageView');
}

export function trackMetaViewContent(
  product: Pick<Product, 'id' | 'sku' | 'name' | 'category' | 'price'>
): boolean {
  return dispatchMetaPixelEvent('ViewContent', buildViewContentPayload(product));
}

export function trackMetaSearch(query: string): boolean {
  const trimmed = query.trim();
  if (!trimmed) return false;
  return dispatchMetaPixelEvent('Search', buildSearchPayload(trimmed));
}

export function trackMetaAddToCart(
  product: Pick<Product, 'id' | 'sku' | 'name' | 'price'>,
  quantity = 1
): boolean {
  return dispatchMetaPixelEvent('AddToCart', buildAddToCartPayload(product, quantity));
}

export function trackMetaInitiateCheckout(summary: OrderSummaryCalculation): boolean {
  if (summary.lines.length === 0) return false;
  return dispatchMetaPixelEvent('InitiateCheckout', buildInitiateCheckoutPayload(summary));
}

export function trackMetaContact(sourceLabel = 'WhatsApp'): boolean {
  return dispatchMetaPixelEvent('Contact', buildContactPayload(sourceLabel));
}
```

## src/utils/publicMessages.ts

```ts
export type CatalogErrorKind = 'none' | 'network' | 'unavailable' | 'unconfigured';

export type CatalogLoadStatus =
  | 'loading'
  | 'loaded_with_products'
  | 'loaded_empty'
  | 'error_connection_or_permission'
  | 'error_unconfigured';

export function resolveCatalogLoadStatus(params: {
  loading: boolean;
  errorKind: CatalogErrorKind;
  productCount: number;
}): CatalogLoadStatus {
  if (params.loading) {
    return 'loading';
  }
  if (params.errorKind === 'unconfigured') {
    return 'error_unconfigured';
  }
  if (params.errorKind !== 'none') {
    return 'error_connection_or_permission';
  }
  return params.productCount > 0 ? 'loaded_with_products' : 'loaded_empty';
}

/**
 * Mensagens públicas da loja em português de Angola, claras e profissionais,
 * sem expor detalhes técnicos, nomes de variáveis, políticas RLS ou estrutura interna.
 */
export const PUBLIC_MESSAGES = {
  catalogTemporaryError:
    'Estamos com uma dificuldade temporária ao carregar os produtos. Por favor, tenta novamente dentro de alguns instantes.',
  catalogNetworkError:
    'Não foi possível carregar os produtos neste momento. Verifica a tua ligação à internet e tenta novamente.',
  emptyCategory:
    'De momento, não existem produtos disponíveis nesta categoria. Explora outras categorias ou volta mais tarde.',
  emptyCatalog:
    'De momento, não existem produtos disponíveis no catálogo. Volta mais tarde ou fala connosco pelo WhatsApp.',
  emptySearch:
    'Não encontrámos produtos para esta pesquisa. Tenta usar outras palavras ou limpa os filtros.',
  emptyPromotions:
    'De momento, não existem produtos em promoção. Explora o catálogo completo ou volta mais tarde.',
  emptyCategoriesList:
    'De momento, não existem categorias disponíveis para consulta. Volta mais tarde.',
  productNotFound:
    'O artigo que procuras não se encontra disponível de momento ou o endereço não está correto.',
  orderRegistrationTemporaryError:
    'Não foi possível registar a tua encomenda neste momento. Por favor, verifica os dados e tenta novamente dentro de alguns instantes.',
  orderRegistrationNetworkError:
    'Não foi possível registar a tua encomenda devido a uma falha de ligação. Verifica a tua internet e tenta novamente.',
  whatsappUnavailableNotice:
    'O atendimento direto pelo WhatsApp não se encontra disponível neste momento. Por favor, tenta novamente mais tarde.',
} as const;

export type CatalogDiagnosticCategory =
  | 'CONFIGURATION'
  | 'AUTH_INVALID_KEY'
  | 'RLS_PERMISSION'
  | 'SQL_QUERY_SCHEMA'
  | 'NETWORK_OR_CORS'
  | 'DATA_STRUCTURE';

export interface PostgrestLikeError {
  code?: string;
  message?: string;
  details?: string | null;
  hint?: string | null;
  status?: number;
}

export interface ClassifyCatalogErrorInput {
  configured: boolean;
  isOffline?: boolean;
  postgrestError?: PostgrestLikeError | null;
  thrownError?: unknown;
  dataStructureIssue?: string;
}

export interface CatalogTechnicalDiagnosticInput extends ClassifyCatalogErrorInput {
  table?: string;
  supabaseHost?: string | null;
  urlSource?: string | null;
  keySource?: string | null;
  keyKind?: string;
  keyLength?: number;
}

export interface CatalogTechnicalDiagnostic {
  category: CatalogDiagnosticCategory;
  table: string;
  supabaseHost: string | null;
  code: string | null;
  summary: string;
  rawErrorMessage: string | null;
  actionHint: string;
}

const NETWORK_ERROR_PATTERNS = [
  'failed to fetch',
  'fetch failed',
  'networkerror',
  'network request failed',
  'load failed',
  'net::err_',
  'err_internet_disconnected',
  'err_name_not_resolved',
  'err_connection',
  'cors',
  'aborterror',
  'timed out',
  'timeout',
];

export function isLikelyNetworkFailure(rawMessage: string, isOffline = false): boolean {
  if (isOffline) {
    return true;
  }
  const normalized = rawMessage.trim().toLowerCase();
  if (!normalized) {
    return false;
  }
  return NETWORK_ERROR_PATTERNS.some((fragment) => normalized.includes(fragment));
}

export function isMissingColumnOrSchemaCacheError(error?: PostgrestLikeError | null): boolean {
  if (!error) return false;
  const code = (error.code ?? '').trim().toUpperCase();
  if (code === '42703' || code === 'PGRST204') {
    return true;
  }
  const msg = `${error.message ?? ''} ${error.details ?? ''}`.toLowerCase();
  return (
    (msg.includes('column') && msg.includes('does not exist')) ||
    (msg.includes('could not find the') && msg.includes('column'))
  );
}

/**
 * Classifica tecnicamente qualquer falha do Supabase para o console do programador
 * sem nunca incluir valores de chaves ou credenciais.
 */
export function buildCatalogTechnicalDiagnostic(
  input: CatalogTechnicalDiagnosticInput
): CatalogTechnicalDiagnostic {
  const table = input.table ?? 'public.products';
  const host = input.supabaseHost ?? null;

  if (!input.configured) {
    return {
      category: 'CONFIGURATION',
      table,
      supabaseHost: host,
      code: input.keyKind === 'forbidden_secret_key' ? 'FORBIDDEN_SECRET_KEY' : 'ENV_NOT_CONFIGURED',
      summary:
        input.keyKind === 'forbidden_secret_key'
          ? `Chave secreta bloqueada em ${input.keySource ?? 'XXXX'} (nunca uses service_role ou XXXX_ no frontend).`
          : `Variáveis públicas do Supabase ausentes ou inválidas no build atual (urlSource=${input.urlSource ?? 'ausente'}, keySource=${input.keySource ?? 'ausente'}, keyKind=${input.keyKind ?? 'missing'}, keyLength=${input.keyLength ?? 0}).`,
      rawErrorMessage: null,
      actionHint:
        'Confirma XXXX e XXXX em Vercel -> Settings -> Environment Variables (ambientes Production e Preview marcados) e executa Redeploy sem "Use existing Build Cache".',
    };
  }

  if (input.dataStructureIssue) {
    return {
      category: 'DATA_STRUCTURE',
      table,
      supabaseHost: host,
      code: 'INVALID_DATA_SHAPE',
      summary: `Estrutura de dados inesperada ao processar ${table}: ${input.dataStructureIssue}`,
      rawErrorMessage: input.dataStructureIssue,
      actionHint:
        'Verifica os tipos de dados devolvidos pela tabela (ex.: id, name, price, status) no Table Editor do Supabase.',
    };
  }

  const pgErr = input.postgrestError;
  const code = pgErr?.code ? String(pgErr.code).trim() : null;
  const status = typeof pgErr?.status === 'number' ? pgErr.status : null;
  const rawErrorMessage =
    [
      pgErr?.message ?? '',
      pgErr?.details ?? '',
      pgErr?.hint ?? '',
      input.thrownError instanceof Error
        ? input.thrownError.message
        : typeof input.thrownError === 'string'
        ? input.thrownError
        : '',
    ]
      .filter(Boolean)
      .join(' | ') || null;

  const lowerMsg = (rawErrorMessage ?? '').toLowerCase();
  const upperCode = (code ?? '').toUpperCase();

  if (input.isOffline || (input.thrownError && !pgErr) || isLikelyNetworkFailure(lowerMsg)) {
    return {
      category: 'NETWORK_OR_CORS',
      table,
      supabaseHost: host,
      code: code ?? 'NETWORK_FETCH_FAILED',
      summary: `Falha de rede ou bloqueio CORS ao contactar ${host ?? 'o servidor Supabase'} para consultar ${table}.`,
      rawErrorMessage,
      actionHint:
        'Verifica a ligação à internet, confirma que o URL em XXXX corresponde a um projeto Supabase ativo (não pausado) e sem bloqueio de rede/extensões.',
    };
  }

  if (
    status === 401 ||
    upperCode === 'PGRST301' ||
    upperCode === 'PGRST302' ||
    lowerMsg.includes('invalid api key') ||
    lowerMsg.includes('jwt expired') ||
    lowerMsg.includes('invalid jwt') ||
    lowerMsg.includes('no api key found') ||
    lowerMsg.includes('apikey')
  ) {
    return {
      category: 'AUTH_INVALID_KEY',
      table,
      supabaseHost: host,
      code: code ?? 'HTTP_401',
      summary: `Autenticação recusada pelo Supabase (${host ?? 'host desconhecido'}): a chave pública XXXX é inválida, expirou ou pertence a outro projeto.`,
      rawErrorMessage,
      actionHint:
        'Copia novamente a chave pública "anon public" (ou Publishable key) em Supabase -> Project Settings -> API do mesmo projeto de XXXX, atualiza na Vercel e faz Redeploy.',
    };
  }

  if (
    status === 403 ||
    upperCode === '42501' ||
    lowerMsg.includes('permission denied') ||
    lowerMsg.includes('row-level security') ||
    lowerMsg.includes('violates row-level security')
  ) {
    return {
      category: 'RLS_PERMISSION',
      table,
      supabaseHost: host,
      code: code ?? '42501',
      summary: `Permissão recusada por RLS ou privilégios PostgreSQL ao ler ${table} com o papel público anon.`,
      rawErrorMessage,
      actionHint: `No Supabase -> Authentication -> Policies, confirma que ${table} tem política SELECT para o papel anon (ex.: status = 'active') e GRANT SELECT ON ${table} TO anon.`,
    };
  }

  if (
    upperCode === '42P01' ||
    upperCode === '42703' ||
    upperCode === 'PGRST200' ||
    upperCode === 'PGRST204' ||
    upperCode === 'PGRST205' ||
    lowerMsg.includes('does not exist') ||
    lowerMsg.includes('schema cache') ||
    lowerMsg.includes('relationship')
  ) {
    return {
      category: 'SQL_QUERY_SCHEMA',
      table,
      supabaseHost: host,
      code: code ?? 'SCHEMA_MISMATCH',
      summary: `Incompatibilidade de tabela ou coluna na consulta a ${table} no projeto ${host ?? 'atual'}.`,
      rawErrorMessage,
      actionHint:
        'Confirma que XXXX aponta exatamente para o mesmo projeto Supabase do Painel Administrativo e que a tabela/colunas existem no esquema public.',
    };
  }

  if (upperCode === '22P02' || lowerMsg.includes('invalid input syntax') || lowerMsg.includes('json')) {
    return {
      category: 'DATA_STRUCTURE',
      table,
      supabaseHost: host,
      code: code ?? 'DATA_PARSE_ERROR',
      summary: `Erro de formato ou conversão de dados ao consultar ${table}.`,
      rawErrorMessage,
      actionHint:
        'Verifica se os campos numéricos, booleanos ou JSON da tabela têm valores válidos no Supabase.',
    };
  }

  return {
    category: 'SQL_QUERY_SCHEMA',
    table,
    supabaseHost: host,
    code,
    summary: `Erro devolvido pelo Supabase ao consultar ${table} em ${host ?? 'host desconhecido'}.`,
    rawErrorMessage,
    actionHint:
      'Consulta code e rawErrorMessage acima para confirmar variáveis na Vercel, estado do projeto Supabase e políticas RLS.',
  };
}

export function classifyCatalogError(input: ClassifyCatalogErrorInput): {
  kind: Exclude<CatalogErrorKind, 'none'>;
  userMessage: string;
} {
  if (input.isOffline) {
    return {
      kind: 'network',
      userMessage: PUBLIC_MESSAGES.catalogNetworkError,
    };
  }

  if (!input.configured) {
    return {
      kind: 'unconfigured',
      userMessage: PUBLIC_MESSAGES.catalogTemporaryError,
    };
  }

  const combinedMessage = [
    input.postgrestError?.message ?? '',
    input.postgrestError?.details ?? '',
    input.thrownError instanceof Error
      ? input.thrownError.message
      : typeof input.thrownError === 'string'
      ? input.thrownError
      : '',
  ]
    .filter(Boolean)
    .join(' ');

  if (input.thrownError && !input.postgrestError) {
    return {
      kind: 'network',
      userMessage: PUBLIC_MESSAGES.catalogNetworkError,
    };
  }

  if (isLikelyNetworkFailure(combinedMessage)) {
    return {
      kind: 'network',
      userMessage: PUBLIC_MESSAGES.catalogNetworkError,
    };
  }

  return {
    kind: 'unavailable',
    userMessage: PUBLIC_MESSAGES.catalogTemporaryError,
  };
}

const TECHNICAL_JARGON_PATTERNS: readonly RegExp[] = [
  /\bsupabase\b/i,
  /\bvite_[a-z0-9_]+/i,
  /\bnext_public_[a-z0-9_]+/i,
  /\bservice_role\b/i,
  /\bXXXX_/i,
  /\bXXXX_/i,
  /\brls\b/i,
  /\bsql\b/i,
  /\bpostgrest\b/i,
  /\bpgrst\d*/i,
  /\bpapel\s+anon\b/i,
  /\bbase\s+de\s+dados\b/i,
  /\bpainel\s+administrativo\b/i,
  /\bfunç[aã]o\s+rpc\b/i,
  /\bcreate_storefront_order\b/i,
  /\bconfiguraç[aã]o\s+de\s+acesso\b/i,
  /\baviso\s+de\s+ligaç[aã]o\b/i,
];

export function containsTechnicalJargon(message: string): boolean {
  return TECHNICAL_JARGON_PATTERNS.some((regex) => regex.test(message));
}
```

## src/utils/pwa.ts

```ts
export interface BeforeInstallPromptEvent extends Event {
  readonly platforms?: string[];
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export type InstallPromptOutcome = 'accepted' | 'dismissed' | 'unavailable' | 'failed';

export type DetectedOS = 'ios' | 'android' | 'macos' | 'windows' | 'linux' | 'other';

export type DetectedBrowser =
  | 'safari'
  | 'chrome'
  | 'edge'
  | 'samsung'
  | 'firefox'
  | 'opera'
  | 'in-app'
  | 'other';

export interface InstallEnvironmentInput {
  userAgent: string;
  platform?: string;
  maxTouchPoints?: number;
  isSecureContext?: boolean;
  isInIframe?: boolean;
}

export interface InstallEnvironmentInfo {
  os: DetectedOS;
  browser: DetectedBrowser;
  isIOS: boolean;
  isAndroid: boolean;
  isMobile: boolean;
  isInAppBrowser: boolean;
  inAppName: string | null;
  isSecureContext: boolean;
  isInIframe: boolean;
}

export interface StandaloneDetectionInput {
  standaloneMediaMatches: boolean;
  fullscreenMediaMatches?: boolean;
  windowControlsOverlayMediaMatches?: boolean;
  minimalUiMediaMatches?: boolean;
  navigatorStandalone?: boolean;
  referrer?: string;
}

export const UNAVAILABLE_INSTALL_MESSAGE =
  'Neste momento, a instalação não está disponível neste dispositivo.';

export const IOS_UNAVAILABLE_INSTALL_MESSAGE =
  'A instalação direta não está disponível neste dispositivo.';

export function isPWADebugQueryEnabled(search: string | null | undefined): boolean {
  if (!search) return false;
  try {
    const normalized = search.startsWith('?') ? search : `?${search}`;
    return new URLSearchParams(normalized).get('debug') === 'pwa';
  } catch {
    return false;
  }
}

export function isStandaloneDisplayMode(input: StandaloneDetectionInput): boolean {
  if (input.standaloneMediaMatches) return true;
  if (input.fullscreenMediaMatches) return true;
  if (input.windowControlsOverlayMediaMatches) return true;
  if (input.navigatorStandalone === true) return true;
  if (typeof input.referrer === 'string' && input.referrer.startsWith('XXXX://')) {
    return true;
  }
  return false;
}

export function detectInstallEnvironment(input: InstallEnvironmentInput): InstallEnvironmentInfo {
  const ua = (input.userAgent || '').trim();
  const uaLower = ua.toLowerCase();
  const platform = (input.platform || '').toLowerCase();
  const touchPoints = input.maxTouchPoints ?? 0;

  // Deteta iPhone, iPod, iPad clássico e iPadOS em modo desktop (MacIntel com ecrã tátil)
  const isIPadOSDesktopUA = platform === 'macintel' && touchPoints > 1;
  const isIOS = /iphone|ipad|ipod/i.test(ua) || isIPadOSDesktopUA;
  const isAndroid = !isIOS && /android/i.test(ua);

  let os: DetectedOS = 'other';
  if (isIOS) {
    os = 'ios';
  } else if (isAndroid) {
    os = 'android';
  } else if (/macintosh|mac os x/i.test(ua)) {
    os = 'macos';
  } else if (/windows/i.test(ua)) {
    os = 'windows';
  } else if (/linux/i.test(ua)) {
    os = 'linux';
  }

  let inAppName: string | null = null;
  if (/whatsapp|waios/i.test(ua)) {
    inAppName = 'WhatsApp';
  } else if (/\bmessenger\b|fban\/messenger|fb_iab\/messenger|orca-android/i.test(ua)) {
    inAppName = 'Messenger';
  } else if (/instagram/i.test(ua)) {
    inAppName = 'Instagram';
  } else if (/fban|fbav|fb_iab|fb4a|fbsv/i.test(ua)) {
    inAppName = 'Facebook';
  } else if (/bytedancewebview|musical_ly|tiktok|trill/i.test(ua)) {
    inAppName = 'TikTok';
  } else if (/telegram/i.test(ua)) {
    inAppName = 'Telegram';
  } else if (/linkedinapp/i.test(ua)) {
    inAppName = 'LinkedIn';
  }

  const isInAppBrowser = inAppName !== null;

  let browser: DetectedBrowser = 'other';
  if (isInAppBrowser) {
    browser = 'in-app';
  } else if (/samsungbrowser/i.test(uaLower)) {
    browser = 'samsung';
  } else if (/edg\/|edga\/|edgios\//i.test(uaLower) || /\bedg\b/i.test(uaLower)) {
    browser = 'edge';
  } else if (/opr\/|opera|opios/i.test(uaLower)) {
    browser = 'opera';
  } else if (/firefox|fxios/i.test(uaLower)) {
    browser = 'firefox';
  } else if (/crios|chrome|chromium/i.test(uaLower)) {
    browser = 'chrome';
  } else if (
    isIOS &&
    /gsa\/|duckduckgo|yabrowser|alohabrowser|brave|focus/i.test(uaLower)
  ) {
    browser = 'other';
  } else if (/safari/i.test(uaLower)) {
    browser = 'safari';
  }

  return {
    os,
    browser,
    isIOS,
    isAndroid,
    isMobile: isIOS || isAndroid,
    isInAppBrowser,
    inAppName,
    isSecureContext: input.isSecureContext ?? true,
    isInIframe: input.isInIframe ?? false,
  };
}

export function getUnavailableInstallMessage(
  env: Pick<InstallEnvironmentInfo, 'isIOS'>
): string {
  if (env.isIOS) {
    return IOS_UNAVAILABLE_INSTALL_MESSAGE;
  }
  return UNAVAILABLE_INSTALL_MESSAGE;
}

export function formatInstallOutcomeFeedback(
  outcome: InstallPromptOutcome,
  env: Pick<InstallEnvironmentInfo, 'isIOS'> = { isIOS: false }
): { tone: 'success' | 'neutral'; message: string } | null {
  switch (outcome) {
    case 'accepted':
      return {
        tone: 'success',
        message: 'Aplicação instalada neste dispositivo.',
      };
    case 'dismissed':
      return null;
    case 'failed':
    case 'unavailable':
      return {
        tone: 'neutral',
        message: getUnavailableInstallMessage(env),
      };
    default:
      return null;
  }
}
```

## src/utils/supabaseMapper.ts

```ts
import { DELIVERY_FEE_RULES, STORE_CONFIG, WHATSAPP_NUMBER } from '../config/store';
import type {
  AvailabilityStatus,
  CartItem,
  CustomerCheckoutData,
  DeliveryFeeRule,
  OrderSummaryCalculation,
  Product,
  ProductVideo,
  PublicStoreSettings,
  StoreCategory,
  StoreHeroConfig,
  StorePromoBanner,
  StoreSocialLinks,
  ValidatedCartLine,
} from '../types/store';
import {
  calculateOrderSummary,
  findMatchingDeliveryZone,
  isValidEmailAddress,
  isValidWhatsAppNumber,
  normalizeWhatsAppNumber,
  resolveOfficialWhatsAppFromCompanyProfile,
} from './checkout';
import { isProductPurchasable, slugifyCategory } from './format';

export const PRODUCT_MEDIA_BUCKET = 'product-media';

export const DEFAULT_CLOSED_STORE_MESSAGE =
  'A loja encontra-se temporariamente encerrada para novas encomendas. Voltaremos em breve.';

/**
 * Interfaces alinhadas exatamente com as tabelas e colunas reais existentes no Supabase:
 * - categories: id, name, slug, description, is_active, created_at, updated_at
 * - products: id, name, slug, sku, description, category_id, price, sale_price,
 *             stock_quantity, low_stock_threshold, manage_stock, is_available, status, visual_preset, created_at, updated_at
 * - product_media: id, product_id, media_url, storage_path, media_type, alt_text, sort_order, created_at
 * - store_settings: id, setting_key, setting_value, updated_by, updated_at
 * - customers: id, full_name, phone, email, city, notes, status, source, created_at, updated_at
 * - orders: id, order_number, customer_id, delivery_address, internal_notes, status,
 *           payment_status, source, subtotal, delivery_fee, discount_amount, total_amount, currency
 * - order_items: id, order_id, product_id, product_name, product_sku, quantity, unit_price, line_total
 */

export interface SupabaseCategoryRow {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  is_active?: boolean | null;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface SupabaseProductMediaRow {
  id: string;
  product_id: string;
  media_url?: string | null;
  storage_path?: string | null;
  media_type?: string | null;
  alt_text?: string | null;
  sort_order?: number | null;
  created_at?: string | null;
}

export interface SupabaseProductRow {
  id: string;
  name: string;
  slug?: string | null;
  sku?: string | null;
  description?: string | null;
  category_id?: string | null;
  price: number | string | null;
  sale_price?: number | string | null;
  stock_quantity?: number | null;
  low_stock_threshold?: number | null;
  manage_stock?: boolean | null;
  status?: string | null;
  is_available?: boolean | null;
  visual_preset?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
  categories?: SupabaseCategoryRow | SupabaseCategoryRow[] | null;
  product_media?: SupabaseProductMediaRow[] | null;
}

export interface SupabaseStoreSettingRow {
  setting_key?: string;
  setting_value?: unknown;
  [key: string]: unknown;
}

export interface SupabaseCustomerInsert {
  id: string;
  full_name: string;
  phone: string;
  email: string | null;
  city: string;
  notes: string | null;
  source: string;
}

export interface SupabaseOrderInsert {
  id: string;
  order_number: string;
  customer_id: string | null;
  delivery_address: string;
  internal_notes: string;
  status: string;
  payment_status: string;
  source: string;
  subtotal: number;
  delivery_fee: number;
  discount_amount: number;
  total_amount: number;
  currency: string;
}

export interface SupabaseOrderItemInsert {
  order_id: string;
  product_id: string;
  product_name: string;
  product_sku: string | null;
  quantity: number;
  unit_price: number;
  line_total: number;
}

const UNPUBLISHED_STATUSES = new Set([
  'draft',
  'rascunho',
  'archived',
  'arquivado',
  'inactive',
  'inativo',
  'unpublished',
  'nao_publicado',
  'não_publicado',
  'hidden',
  'oculto',
  'deleted',
  'eliminado',
]);

const OUT_OF_STOCK_STATUSES = new Set([
  'out_of_stock',
  'out-of-stock',
  'esgotado',
  'sem_stock',
  'sem-stock',
]);

const TEMP_UNAVAILABLE_STATUSES = new Set([
  'unavailable',
  'temporarily_unavailable',
  'indisponivel',
  'indisponível',
  'paused',
  'pausado',
]);

const STORE_CLOSED_STATUS_WORDS = new Set([
  'inactive',
  'inativa',
  'inativo',
  'closed',
  'encerrada',
  'encerrado',
  'fechada',
  'fechado',
  'paused',
  'pausada',
  'pausado',
  'maintenance',
  'manutencao',
  'manutenção',
  'offline',
  'disabled',
  'desativada',
  'desativado',
]);

const STORE_OPEN_STATUS_WORDS = new Set([
  'active',
  'ativa',
  'ativo',
  'open',
  'aberta',
  'aberto',
  'online',
  'enabled',
]);

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

export function createDefaultPublicStoreSettings(): PublicStoreSettings {
  return {
    brandName: STORE_CONFIG.brandName,
    slogan: STORE_CONFIG.slogan,
    description: null,
    logoUrl: null,
    isStoreActive: true,
    closedMessage: DEFAULT_CLOSED_STORE_MESSAGE,
    whatsappNumber: WHATSAPP_NUMBER,
    whatsappSource: null,
    whatsappInvalidReason:
      'Nenhum número de WhatsApp configurado em store_settings > company_profile (officialWhatsAppNormalized / officialWhatsApp).',
    whatsappMessageTemplate: null,
    whatsappOrderTemplate: null,
    phone: null,
    email: null,
    address: null,
    socialLinks: {},
    deliveryInfo: STORE_CONFIG.deliveryInfo,
    paymentInfo: STORE_CONFIG.paymentInfo,
    orderDisclaimer: STORE_CONFIG.orderDisclaimer,
    freeDeliveryThresholdKz: null,
    defaultDeliveryFeeKz: null,
    deliveryFeeRules: [...DELIVERY_FEE_RULES],
    promoBanner: null,
    heroConfig: null,
  };
}

export function isPublishedProductRow(row: Pick<SupabaseProductRow, 'status'>): boolean {
  if (typeof row.status !== 'string' || !row.status.trim()) {
    return true;
  }
  const normalized = row.status.trim().toLowerCase();
  return !UNPUBLISHED_STATUSES.has(normalized);
}

export function attachRelationsToProducts(
  productRows: readonly SupabaseProductRow[],
  categoryRows: readonly SupabaseCategoryRow[],
  mediaRows: readonly SupabaseProductMediaRow[]
): SupabaseProductRow[] {
  const categoryById = new Map<string, SupabaseCategoryRow>();
  for (const cat of categoryRows) {
    if (cat.id) {
      categoryById.set(cat.id, cat);
    }
  }

  const mediaByProductId = new Map<string, SupabaseProductMediaRow[]>();
  for (const media of mediaRows) {
    if (!media.product_id) continue;
    const list = mediaByProductId.get(media.product_id);
    if (list) {
      list.push(media);
    } else {
      mediaByProductId.set(media.product_id, [media]);
    }
  }

  return productRows.map((row) => {
    const existingCategory = Array.isArray(row.categories) ? row.categories[0] : row.categories;
    const resolvedCategory =
      existingCategory ?? (row.category_id ? categoryById.get(row.category_id) ?? null : null);

    const existingMedia =
      Array.isArray(row.product_media) && row.product_media.length > 0
        ? row.product_media
        : mediaByProductId.get(row.id) ?? [];

    return {
      ...row,
      categories: resolvedCategory,
      product_media: existingMedia,
    };
  });
}

function toFiniteNumber(raw: unknown): number | null {
  if (typeof raw === 'number') {
    return Number.isFinite(raw) ? raw : null;
  }
  if (typeof raw === 'string' && raw.trim() !== '') {
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

function toCleanString(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function parseMaybeJson(raw: unknown): unknown {
  if (typeof raw !== 'string') return raw;
  const trimmed = raw.trim();
  if (
    (trimmed.startsWith('{') && trimmed.endsWith('}')) ||
    (trimmed.startsWith('[') && trimmed.endsWith(']'))
  ) {
    try {
      return JSON.parse(trimmed);
    } catch {
      return raw;
    }
  }
  return raw;
}

export function resolveProductMediaUrl(
  media: Pick<SupabaseProductMediaRow, 'media_url' | 'storage_path'>,
  supabaseUrl?: string
): string | null {
  const directUrl = typeof media.media_url === 'string' ? media.media_url.trim() : '';
  if (/^https?:\/\//i.test(directUrl) || directUrl.startsWith('/')) {
    return directUrl;
  }

  const rawStoragePath = (media.storage_path ?? directUrl).trim().replace(/^\/+/, '');
  if (!rawStoragePath || !supabaseUrl) {
    return null;
  }

  const cleanBase = supabaseUrl.trim().replace(/\/+$/, '');
  const withoutBucketPrefix = rawStoragePath.startsWith(`${PRODUCT_MEDIA_BUCKET}/`)
    ? rawStoragePath.slice(PRODUCT_MEDIA_BUCKET.length + 1)
    : rawStoragePath;

  if (!withoutBucketPrefix) {
    return null;
  }

  const encodedPath = withoutBucketPrefix
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');

  return `${cleanBase}/storage/v1/object/public/${PRODUCT_MEDIA_BUCKET}/${encodedPath}`;
}

function resolvePublicAssetUrl(raw: unknown, supabaseUrl?: string): string | null {
  const str = toCleanString(raw);
  if (!str) return null;
  if (/^https?:\/\//i.test(str) || str.startsWith('/')) {
    return str;
  }
  return resolveProductMediaUrl({ storage_path: str, media_url: null }, supabaseUrl);
}

function isVideoMedia(media: SupabaseProductMediaRow, resolvedUrl: string): boolean {
  const type = (media.media_type ?? '').trim().toLowerCase();
  if (type.startsWith('video')) {
    return true;
  }
  const cleanPathname = resolvedUrl.split('?')[0].toLowerCase();
  return cleanPathname.endsWith('.mp4') || cleanPathname.endsWith('.webm') || cleanPathname.endsWith('.mov');
}

export function mapSupabaseProductToStoreProduct(
  row: SupabaseProductRow,
  supabaseUrl?: string,
  nowMs = Date.now()
): Product | null {
  if (!row.id || !row.name || !row.name.trim() || !isPublishedProductRow(row)) {
    return null;
  }

  const rawCategory = Array.isArray(row.categories) ? row.categories[0] : row.categories;
  const activeCategory =
    rawCategory && rawCategory.is_active !== false && rawCategory.name?.trim()
      ? rawCategory
      : null;

  const categoryName = activeCategory ? activeCategory.name.trim() : 'Geral';
  const categorySlug = activeCategory?.slug?.trim()
    ? activeCategory.slug.trim()
    : slugifyCategory(categoryName) || 'geral';

  const basePrice = toFiniteNumber(row.price) ?? 0;
  const salePrice = toFiniteNumber(row.sale_price);

  let effectivePrice = Math.max(0, basePrice);
  let oldPrice: number | undefined;

  if (salePrice !== null && salePrice > 0) {
    if (basePrice <= 0) {
      effectivePrice = salePrice;
    } else if (salePrice < basePrice) {
      effectivePrice = salePrice;
      oldPrice = basePrice;
    }
  }

  const sortedMedia = [...(row.product_media ?? [])].sort((a, b) => {
    const orderA = typeof a.sort_order === 'number' ? a.sort_order : 9999;
    const orderB = typeof b.sort_order === 'number' ? b.sort_order : 9999;
    if (orderA !== orderB) return orderA - orderB;
    return (a.created_at ?? '').localeCompare(b.created_at ?? '');
  });

  const images: string[] = [];
  const seenImages = new Set<string>();
  let video: ProductVideo | undefined;

  for (const media of sortedMedia) {
    const url = resolveProductMediaUrl(media, supabaseUrl);
    if (!url) continue;

    if (isVideoMedia(media, url)) {
      if (!video) {
        video = {};
      }
      const lowerPath = url.split('?')[0].toLowerCase();
      if (lowerPath.endsWith('.webm') && !video.webm) {
        video.webm = url;
      } else if (!video.mp4) {
        video.mp4 = url;
      }
      if (!video.caption && media.alt_text?.trim()) {
        video.caption = media.alt_text.trim();
      }
    } else if (!seenImages.has(url)) {
      seenImages.add(url);
      images.push(url);
    }
  }

  if (video && images.length > 0 && !video.poster) {
    video.poster = images[0];
  }

  const manageStock = row.manage_stock !== false;
  const rawStock =
    typeof row.stock_quantity === 'number' && Number.isFinite(row.stock_quantity)
      ? Math.max(0, Math.floor(row.stock_quantity))
      : undefined;
  const stock = manageStock ? rawStock : undefined;

  const lowStockThreshold =
    manageStock &&
    typeof row.low_stock_threshold === 'number' &&
    Number.isFinite(row.low_stock_threshold) &&
    row.low_stock_threshold > 0
      ? Math.floor(row.low_stock_threshold)
      : undefined;

  const normalizedStatus = (row.status ?? '').trim().toLowerCase();
  const isAvailableFlag = row.is_available !== false;
  let availabilityStatus: AvailabilityStatus = 'available';
  let available = true;

  if (OUT_OF_STOCK_STATUSES.has(normalizedStatus)) {
    availabilityStatus = 'out_of_stock';
    available = false;
  } else if (TEMP_UNAVAILABLE_STATUSES.has(normalizedStatus) || !isAvailableFlag) {
    availabilityStatus =
      manageStock && rawStock === 0 ? 'out_of_stock' : 'temporarily_unavailable';
    available = false;
  } else if (manageStock && typeof stock === 'number' && stock <= 0) {
    availabilityStatus = 'out_of_stock';
    available = false;
  }

  let isNew = false;
  if (row.created_at) {
    const createdMs = Date.parse(row.created_at);
    if (Number.isFinite(createdMs) && nowMs - createdMs <= THIRTY_DAYS_MS && nowMs >= createdMs - 60000) {
      isNew = true;
    }
  }

  const cleanSlug = row.slug?.trim() || slugifyCategory(row.name) || row.id;

  return {
    id: row.id,
    name: row.name.trim(),
    slug: cleanSlug,
    sku: row.sku?.trim() || undefined,
    description: row.description?.trim() || 'Artigo disponível na Bercali Store.',
    category: categoryName,
    categoryId: activeCategory?.id ?? row.category_id ?? undefined,
    categorySlug,
    price: effectivePrice,
    oldPrice,
    images,
    video,
    features: [],
    stock,
    manageStock,
    lowStockThreshold,
    featured: false,
    isNew,
    available,
    availabilityStatus,
  };
}

export function applyFeaturedSelection(products: readonly Product[]): Product[] {
  if (products.length <= 4) {
    return products.map((p) => ({ ...p, featured: false }));
  }

  const purchasableCandidates = products.filter(isProductPurchasable);
  const promos = purchasableCandidates.filter((p) => typeof p.oldPrice === 'number' && p.oldPrice > p.price);
  const nonPromos = purchasableCandidates.filter((p) => !(typeof p.oldPrice === 'number' && p.oldPrice > p.price));
  const featuredIds = new Set(
    [...promos, ...nonPromos].slice(0, 4).map((p) => p.id)
  );

  return products.map((p) => ({
    ...p,
    featured: featuredIds.has(p.id),
  }));
}

export function buildStoreCategories(
  categoryRows: readonly SupabaseCategoryRow[],
  products: readonly Product[]
): StoreCategory[] {
  const bySlug = new Map<string, StoreCategory>();

  for (const row of categoryRows) {
    if (row.is_active === false) continue;
    const name = row.name?.trim();
    if (!name) continue;
    const slug = row.slug?.trim() || slugifyCategory(name);
    if (!slug) continue;

    bySlug.set(slug, {
      id: row.id,
      name,
      slug,
      description: row.description?.trim() || undefined,
      count: 0,
      availableCount: 0,
    });
  }

  for (const product of products) {
    const slug = product.categorySlug || slugifyCategory(product.category);
    if (!slug) continue;

    let entry = bySlug.get(slug);
    if (!entry) {
      entry = {
        id: product.categoryId ?? slug,
        name: product.category,
        slug,
        count: 0,
        availableCount: 0,
      };
      bySlug.set(slug, entry);
    }

    entry.count += 1;
    if (isProductPurchasable(product)) {
      entry.availableCount += 1;
    }
  }

  return Array.from(bySlug.values());
}

function normalizePhoneCandidate(raw: unknown): string | null {
  const normalized = normalizeWhatsAppNumber(raw);
  return normalized.length > 0 ? normalized : null;
}

function normalizeDisplayPhone(raw: unknown): string | null {
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    return normalizeDisplayPhone(String(Math.trunc(raw)));
  }
  const str = toCleanString(raw);
  if (!str) return null;
  const digits = str.replace(/\D/g, '');
  if (digits.length < 8 || digits.length > 15) return null;
  return str;
}

function normalizeSocialUrl(
  raw: unknown,
  platform: keyof StoreSocialLinks
): string | null {
  const str = toCleanString(raw);
  if (!str || str === '#') return null;

  if (/^https?:\/\//i.test(str)) {
    return str;
  }

  if (str.startsWith('www.')) {
    return `XXXX`;
  }

  const handle = str.replace(/^@+/, '').replace(/^\/+/, '');
  if (!handle || /\s/.test(handle)) return null;

  if (handle.includes('.')) {
    return `XXXX`;
  }

  switch (platform) {
    case 'instagram':
      return `XXXX`;
    case 'facebook':
      return `XXXX`;
    case 'tiktok':
      return `XXXX`;
    case 'youtube':
      return `XXXX`;
    case 'linkedin':
      return `XXXX`;
    case 'website':
    default:
      return null;
  }
}

function parseBooleanFlag(raw: unknown): boolean | null {
  if (typeof raw === 'boolean') return raw;
  if (typeof raw === 'number') {
    if (raw === 1) return true;
    if (raw === 0) return false;
  }
  if (typeof raw === 'string') {
    const lower = raw.trim().toLowerCase();
    if (lower === 'true' || lower === '1' || lower === 'yes' || lower === 'sim') return true;
    if (lower === 'false' || lower === '0' || lower === 'no' || lower === 'nao' || lower === 'não') {
      return false;
    }
    if (STORE_OPEN_STATUS_WORDS.has(lower)) return true;
    if (STORE_CLOSED_STATUS_WORDS.has(lower)) return false;
  }
  return null;
}

function parseDeliveryRulesArray(rawList: unknown): DeliveryFeeRule[] {
  if (!Array.isArray(rawList)) return [];
  const parsedRules: DeliveryFeeRule[] = [];

  for (const item of rawList) {
    if (typeof item !== 'object' || item === null) continue;
    const rec = item as Record<string, unknown>;
    if (
      rec.is_active === false ||
      rec.isActive === false ||
      rec.active === false ||
      rec.enabled === false ||
      parseBooleanFlag(rec.is_active) === false ||
      parseBooleanFlag(rec.isActive) === false ||
      parseBooleanFlag(rec.active) === false ||
      parseBooleanFlag(rec.enabled) === false ||
      parseBooleanFlag(rec.status) === false
    ) {
      continue;
    }

    const rawProvince =
      toCleanString(rec.province) ??
      toCleanString(rec.provincia) ??
      toCleanString(rec.region) ??
      '';
    const rawMunicipality =
      toCleanString(rec.municipality) ??
      toCleanString(rec.municipio) ??
      toCleanString(rec.city) ??
      undefined;
    const rawNeighborhood =
      toCleanString(rec.neighborhood) ?? toCleanString(rec.bairro) ?? undefined;
    const rawZoneName =
      toCleanString(rec.zoneName) ??
      toCleanString(rec.zone_name) ??
      toCleanString(rec.zone) ??
      toCleanString(rec.name) ??
      toCleanString(rec.zona) ??
      toCleanString(rec.label) ??
      toCleanString(rec.title) ??
      undefined;
    const estimatedTime =
      toCleanString(rec.estimatedTime) ??
      toCleanString(rec.estimated_time) ??
      toCleanString(rec.estimatedDelivery) ??
      toCleanString(rec.estimated_delivery) ??
      toCleanString(rec.deliveryTime) ??
      toCleanString(rec.delivery_time) ??
      toCleanString(rec.eta) ??
      toCleanString(rec.prazo) ??
      toCleanString(rec.prazo_entrega) ??
      toCleanString(rec.prazoEntrega) ??
      toCleanString(rec.timeframe) ??
      toCleanString(rec.leadTime) ??
      toCleanString(rec.lead_time) ??
      undefined;

    const fee = toFiniteNumber(
      rec.feeKz ??
        rec.fee_kz ??
        rec.deliveryFee ??
        rec.delivery_fee ??
        rec.fee ??
        rec.price ??
        rec.rate ??
        rec.amount ??
        rec.cost ??
        rec.taxa ??
        rec.valor
    );

    const rawRuleId =
      toCleanString(rec.id) ??
      toCleanString(rec.zone_id) ??
      toCleanString(rec.zoneId) ??
      undefined;

    const effectiveProvince = rawProvince || rawZoneName || '';
    if (effectiveProvince && fee !== null && fee >= 0) {
      parsedRules.push({
        ...(rawRuleId ? { id: rawRuleId } : {}),
        province: effectiveProvince,
        municipality: rawMunicipality,
        neighborhood: rawNeighborhood,
        zoneName: rawZoneName,
        estimatedTime,
        feeKz: fee,
      });
    }
  }

  return parsedRules;
}

export function extractWhatsAppFromSettings(
  rows: readonly SupabaseStoreSettingRow[],
  fallbackNumber: string
): string {
  const settings = extractPublicStoreSettings(rows);
  return isValidWhatsAppNumber(settings.whatsappNumber)
    ? settings.whatsappNumber
    : fallbackNumber;
}

export function extractDeliveryRulesFromSettings(
  rows: readonly SupabaseStoreSettingRow[],
  fallbackRules: readonly DeliveryFeeRule[]
): DeliveryFeeRule[] {
  const settings = extractPublicStoreSettings(rows);
  return settings.deliveryFeeRules.length > 0 ? settings.deliveryFeeRules : [...fallbackRules];
}

/**
 * Extrai de forma segura e tolerante todas as definições públicas da loja guardadas em `store_settings`
 * pelo Painel Administrativo (contactos, estado ativo/inativo, entregas, redes sociais, banners e textos).
 * Nunca inventa contactos nem links quando não existem na base de dados.
 */
export function extractPublicStoreSettings(
  rows: readonly SupabaseStoreSettingRow[],
  supabaseUrl?: string
): PublicStoreSettings {
  const result = createDefaultPublicStoreSettings();
  let explicitWhatsappState: 'unset' | 'set' | 'cleared' = 'unset';
  let lockedByOfficialCompanyProfile = false;

  const applySocialRecord = (obj: Record<string, unknown>) => {
    const ig = normalizeSocialUrl(
      obj.instagram ?? obj.instagram_url ?? obj.instagramUrl,
      'instagram'
    );
    if (ig) result.socialLinks.instagram = ig;

    const fb = normalizeSocialUrl(
      obj.facebook ?? obj.facebook_url ?? obj.facebookUrl,
      'facebook'
    );
    if (fb) result.socialLinks.facebook = fb;

    const tt = normalizeSocialUrl(obj.tiktok ?? obj.tiktok_url ?? obj.tiktokUrl, 'tiktok');
    if (tt) result.socialLinks.tiktok = tt;

    const yt = normalizeSocialUrl(obj.youtube ?? obj.youtube_url ?? obj.youtubeUrl, 'youtube');
    if (yt) result.socialLinks.youtube = yt;

    const li = normalizeSocialUrl(
      obj.linkedin ?? obj.linkedin_url ?? obj.linkedinUrl,
      'linkedin'
    );
    if (li) result.socialLinks.linkedin = li;

    const web = normalizeSocialUrl(obj.website ?? obj.website_url ?? obj.site_url, 'website');
    if (web) result.socialLinks.website = web;
  };

  const applyObjectSettings = (
    obj: Record<string, unknown>,
    groupKey: string,
    depth = 0
  ) => {
    // Suporte para perfis aninhados (ex.: `company_profile`, `whatsapp_settings`, `checkout_settings`)
    if (depth < 2) {
      const nestedGroupEntries: Array<[string, unknown]> = [
        ['company_profile', obj.company_profile ?? obj.companyProfile ?? obj.store_profile ?? obj.storeProfile],
        ['general', obj.general ?? obj.general_settings ?? obj.generalSettings],
        ['whatsapp_settings', obj.whatsapp_settings ?? obj.whatsappSettings],
        ['checkout', obj.checkout_settings ?? obj.checkoutSettings ?? obj.order_settings ?? obj.orderSettings],
        ['delivery_settings', obj.delivery_settings ?? obj.deliverySettings],
      ];
      for (const [nestedKey, nestedRaw] of nestedGroupEntries) {
        const parsedNested = parseMaybeJson(nestedRaw);
        if (
          typeof parsedNested === 'object' &&
          parsedNested !== null &&
          !Array.isArray(parsedNested)
        ) {
          applyObjectSettings(parsedNested as Record<string, unknown>, nestedKey, depth + 1);
        }
      }
    }

    // Identidade comercial e logótipo
    const nameCandidate =
      toCleanString(obj.store_name) ??
      toCleanString(obj.storeName) ??
      toCleanString(obj.company_name) ??
      toCleanString(obj.companyName) ??
      toCleanString(obj.business_name) ??
      toCleanString(obj.businessName) ??
      toCleanString(obj.brand_name) ??
      toCleanString(obj.brandName) ??
      toCleanString(obj.commercial_name) ??
      toCleanString(obj.commercialName) ??
      toCleanString(obj.trade_name) ??
      toCleanString(obj.tradeName) ??
      (groupKey === 'company_profile' ||
      groupKey === 'company' ||
      groupKey === 'general' ||
      groupKey === 'store' ||
      groupKey === 'store_info' ||
      groupKey === 'branding'
        ? toCleanString(obj.name)
        : null);
    if (nameCandidate) {
      result.brandName = nameCandidate;
    }

    const sloganCandidate =
      toCleanString(obj.slogan) ?? toCleanString(obj.tagline) ?? toCleanString(obj.motto);
    if (sloganCandidate) {
      result.slogan = sloganCandidate;
    }

    const descCandidate =
      toCleanString(obj.store_description) ??
      toCleanString(obj.commercial_description) ??
      (groupKey === 'company_profile' ||
      groupKey === 'company' ||
      groupKey === 'general' ||
      groupKey === 'store' ||
      groupKey === 'store_info'
        ? toCleanString(obj.description)
        : null);
    if (descCandidate) {
      result.description = descCandidate;
    }

    const logoCandidate = resolvePublicAssetUrl(
      obj.logo_url ?? obj.logoUrl ?? obj.store_logo ?? obj.storeLogo ?? obj.logo,
      supabaseUrl
    );
    if (logoCandidate) {
      result.logoUrl = logoCandidate;
    }

    // Estado ativo / inativo da loja
    const maintenanceFlag = parseBooleanFlag(
      obj.maintenance_mode ?? obj.maintenanceMode ?? obj.is_maintenance
    );
    if (maintenanceFlag === true) {
      result.isStoreActive = false;
    }

    const activeFlag =
      parseBooleanFlag(obj.is_store_active) ??
      parseBooleanFlag(obj.store_active) ??
      parseBooleanFlag(obj.storeActive) ??
      parseBooleanFlag(obj.is_open) ??
      parseBooleanFlag(obj.store_open) ??
      parseBooleanFlag(obj.store_status) ??
      (groupKey === 'general' ||
      groupKey === 'store' ||
      groupKey === 'store_info' ||
      groupKey === 'store_status' ||
      groupKey === 'status' ||
      groupKey === 'availability'
        ? parseBooleanFlag(obj.is_active ?? obj.active ?? obj.status ?? obj.enabled)
        : null);

    if (activeFlag !== null && maintenanceFlag !== true) {
      result.isStoreActive = activeFlag;
    }

    const closedMsg =
      toCleanString(obj.closed_message) ??
      toCleanString(obj.closedMessage) ??
      toCleanString(obj.inactive_message) ??
      toCleanString(obj.closure_message) ??
      toCleanString(obj.maintenance_message) ??
      (groupKey === 'store_status' ? toCleanString(obj.message ?? obj.reason) : null);
    if (closedMsg) {
      result.closedMessage = closedMsg;
    }

    // Contactos: ler primeiro de `store_settings > company_profile` os campos `officialWhatsAppNormalized` e `officialWhatsApp`
    const nestedWaObj =
      typeof obj.whatsapp === 'object' && obj.whatsapp !== null && !Array.isArray(obj.whatsapp)
        ? (obj.whatsapp as Record<string, unknown>)
        : typeof obj.whatsApp === 'object' && obj.whatsApp !== null && !Array.isArray(obj.whatsApp)
        ? (obj.whatsApp as Record<string, unknown>)
        : null;

    const officialWa = resolveOfficialWhatsAppFromCompanyProfile(obj);
    if (officialWa.hasOfficialFields) {
      lockedByOfficialCompanyProfile = true;
      if (officialWa.digits) {
        result.whatsappNumber = officialWa.digits;
        result.whatsappSource = `store_settings.company_profile.${officialWa.source}`;
        result.whatsappInvalidReason = null;
        explicitWhatsappState = 'set';
      } else {
        result.whatsappNumber = '';
        result.whatsappSource = null;
        result.whatsappInvalidReason = officialWa.invalidReason;
        explicitWhatsappState = 'cleared';
      }
    } else if (!lockedByOfficialCompanyProfile) {

      const whatsappFields = [
        nestedWaObj ? nestedWaObj.number ?? nestedWaObj.phone ?? nestedWaObj.value : obj.whatsapp,
        nestedWaObj ? undefined : obj.whatsApp,
        obj.whatsapp_number,
        obj.whatsappNumber,
        obj.whatsAppNumber,
        obj.whatsapp_phone,
        obj.whatsappPhone,
        obj.whatsAppPhone,
        obj.phone_whatsapp,
        obj.phoneWhatsapp,
        obj.store_whatsapp,
        obj.storeWhatsapp,
        obj.support_whatsapp,
        obj.supportWhatsapp,
        obj.contact_whatsapp,
        obj.contactWhatsapp,
        obj.whatsapp_contact,
        obj.whatsappContact,
      ];
      const hasExplicitWaField = whatsappFields.some((v) => v !== undefined);
      let waCandidate: string | null = null;
      for (const candidateVal of whatsappFields) {
        const normalized = normalizePhoneCandidate(candidateVal);
        if (normalized) {
          waCandidate = normalized;
          break;
        }
      }

      if (waCandidate) {
        result.whatsappNumber = waCandidate;
        result.whatsappSource = `store_settings.${groupKey}`;
        result.whatsappInvalidReason = null;
        explicitWhatsappState = 'set';
      } else if (hasExplicitWaField && explicitWhatsappState !== 'set') {
        result.whatsappNumber = '';
        result.whatsappSource = null;
        result.whatsappInvalidReason = `Número de WhatsApp vazio ou inválido em store_settings > ${groupKey}.`;
        explicitWhatsappState = 'cleared';
      } else if (groupKey === 'company_profile' && explicitWhatsappState === 'unset') {
        result.whatsappInvalidReason = officialWa.invalidReason;
      }
    }

    const msgTemplateCandidate =
      toCleanString(obj.whatsapp_message_template) ??
      toCleanString(obj.whatsappMessageTemplate) ??
      toCleanString(obj.whatsAppMessageTemplate) ??
      toCleanString(obj.whatsapp_template) ??
      toCleanString(obj.whatsappTemplate) ??
      toCleanString(obj.whatsAppTemplate) ??
      toCleanString(obj.whatsapp_message) ??
      toCleanString(obj.whatsappMessage) ??
      toCleanString(obj.whatsAppMessage) ??
      toCleanString(obj.default_whatsapp_message) ??
      toCleanString(obj.defaultWhatsappMessage) ??
      toCleanString(obj.whatsapp_greeting) ??
      toCleanString(obj.whatsappGreeting) ??
      toCleanString(obj.message_template) ??
      toCleanString(obj.messageTemplate) ??
      (nestedWaObj ? toCleanString(nestedWaObj.message_template ?? nestedWaObj.messageTemplate ?? nestedWaObj.template ?? nestedWaObj.message) : null) ??
      (groupKey === 'whatsapp' || groupKey === 'whatsapp_settings'
        ? toCleanString(obj.message ?? obj.template ?? obj.greeting)
        : null);
    if (msgTemplateCandidate) {
      result.whatsappMessageTemplate = msgTemplateCandidate;
    }

    const orderTemplateCandidate =
      toCleanString(obj.whatsapp_order_template) ??
      toCleanString(obj.whatsappOrderTemplate) ??
      toCleanString(obj.whatsAppOrderTemplate) ??
      toCleanString(obj.order_whatsapp_template) ??
      toCleanString(obj.orderWhatsappTemplate) ??
      toCleanString(obj.checkout_whatsapp_template) ??
      toCleanString(obj.checkoutWhatsappTemplate) ??
      toCleanString(obj.order_message_template) ??
      toCleanString(obj.orderMessageTemplate) ??
      toCleanString(obj.checkout_message_template) ??
      toCleanString(obj.checkoutMessageTemplate) ??
      toCleanString(obj.whatsapp_checkout_message) ??
      toCleanString(obj.whatsappCheckoutMessage) ??
      (nestedWaObj ? toCleanString(nestedWaObj.order_template ?? nestedWaObj.orderTemplate ?? nestedWaObj.checkout_template ?? nestedWaObj.checkoutTemplate) : null) ??
      (groupKey === 'whatsapp' || groupKey === 'whatsapp_settings' || groupKey === 'checkout'
        ? toCleanString(obj.order_template ?? obj.orderTemplate ?? obj.checkout_template ?? obj.checkoutTemplate)
        : null);
    if (orderTemplateCandidate) {
      result.whatsappOrderTemplate = orderTemplateCandidate;
    }

    const phoneDisplay =
      normalizeDisplayPhone(obj.phone) ??
      normalizeDisplayPhone(obj.phone_number) ??
      normalizeDisplayPhone(obj.phoneNumber) ??
      normalizeDisplayPhone(obj.contact_phone) ??
      normalizeDisplayPhone(obj.contactPhone) ??
      normalizeDisplayPhone(obj.telephone) ??
      normalizeDisplayPhone(obj.store_phone) ??
      normalizeDisplayPhone(obj.storePhone);
    if (phoneDisplay) {
      result.phone = phoneDisplay;
    }

    const emailCandidate =
      toCleanString(obj.email) ??
      toCleanString(obj.contact_email) ??
      toCleanString(obj.contactEmail) ??
      toCleanString(obj.store_email) ??
      toCleanString(obj.storeEmail) ??
      toCleanString(obj.support_email) ??
      toCleanString(obj.supportEmail);
    if (emailCandidate && isValidEmailAddress(emailCandidate)) {
      result.email = emailCandidate;
    }

    const addressCandidate =
      toCleanString(obj.address) ??
      toCleanString(obj.store_address) ??
      toCleanString(obj.storeAddress) ??
      toCleanString(obj.location);
    if (addressCandidate) {
      result.address = addressCandidate;
    }

    // Redes sociais (diretas ou aninhadas em `social` / `social_links`)
    applySocialRecord(obj);
    const nestedSocial = obj.social ?? obj.socials ?? obj.social_links ?? obj.socialLinks;
    if (typeof nestedSocial === 'object' && nestedSocial !== null && !Array.isArray(nestedSocial)) {
      applySocialRecord(nestedSocial as Record<string, unknown>);
    }

    // Entregas, zonas, taxas e condições
    const deliveryText =
      toCleanString(obj.delivery_info) ??
      toCleanString(obj.deliveryInfo) ??
      toCleanString(obj.delivery_conditions) ??
      toCleanString(obj.shipping_info) ??
      (groupKey === 'delivery' || groupKey === 'shipping' || groupKey === 'delivery_settings'
        ? toCleanString(obj.conditions ?? obj.description ?? obj.notes)
        : null);
    if (deliveryText) {
      result.deliveryInfo = deliveryText;
    }

    const freeThreshold = toFiniteNumber(
      obj.free_delivery_threshold ??
        obj.freeDeliveryThreshold ??
        obj.free_shipping_threshold ??
        obj.free_shipping_min
    );
    if (freeThreshold !== null && freeThreshold > 0) {
      result.freeDeliveryThresholdKz = freeThreshold;
    }

    const defaultFee = toFiniteNumber(
      obj.default_delivery_fee ??
        obj.defaultDeliveryFee ??
        obj.base_delivery_fee ??
        (groupKey === 'delivery' || groupKey === 'shipping' ? obj.default_fee ?? obj.base_fee : null)
    );
    if (defaultFee !== null && defaultFee >= 0) {
      result.defaultDeliveryFeeKz = defaultFee;
    }

    const rulesArrayCandidate =
      obj.delivery_zones ??
      obj.deliveryZones ??
      obj.delivery_fee_rules ??
      obj.deliveryFeeRules ??
      obj.delivery_rules ??
      obj.deliveryRules ??
      obj.shipping_zones ??
      obj.shippingZones ??
      (groupKey === 'delivery' ||
      groupKey === 'shipping' ||
      groupKey === 'delivery_settings' ||
      groupKey === 'delivery_zones' ||
      groupKey === 'shipping_zones' ||
      groupKey === 'delivery_rules' ||
      groupKey === 'delivery_fee_rules'
        ? obj.zones ?? obj.rules ?? obj.rates ?? obj.items ?? obj.list
        : undefined);
    if (rulesArrayCandidate !== undefined) {
      const maybeRulesArray = parseMaybeJson(rulesArrayCandidate);
      if (Array.isArray(maybeRulesArray)) {
        result.deliveryFeeRules = parseDeliveryRulesArray(maybeRulesArray);
      }
    } else if (groupKey === 'delivery_zones' || groupKey === 'shipping_zones') {
      const mapEntries = Object.entries(obj).filter(
        ([, v]) => typeof v === 'object' && v !== null && !Array.isArray(v)
      );
      if (mapEntries.length > 0) {
        const synthesized = mapEntries.map(([k, v]) => {
          const itemObj = v as Record<string, unknown>;
          return {
            id: itemObj.id ?? k,
            zoneName: itemObj.zoneName ?? itemObj.zone_name ?? itemObj.name ?? k,
            ...itemObj,
          };
        });
        result.deliveryFeeRules = parseDeliveryRulesArray(synthesized);
      }
    }

    // Textos comerciais, pagamentos, promoções e hero
    const paymentText =
      toCleanString(obj.payment_info) ??
      toCleanString(obj.paymentInfo) ??
      toCleanString(obj.payment_conditions);
    if (paymentText) {
      result.paymentInfo = paymentText;
    }

    const disclaimerText =
      toCleanString(obj.order_disclaimer) ?? toCleanString(obj.orderDisclaimer);
    if (disclaimerText) {
      result.orderDisclaimer = disclaimerText;
    }

    const promoText =
      toCleanString(obj.promo_text) ??
      toCleanString(obj.announcement) ??
      toCleanString(obj.announcement_text) ??
      toCleanString(obj.promo_banner_text) ??
      (groupKey === 'promo_banner' || groupKey === 'announcement' || groupKey === 'promotions'
        ? obj.is_active === false || obj.enabled === false
          ? null
          : toCleanString(obj.text ?? obj.title ?? obj.message)
        : null);
    if (promoText) {
      const promoBanner: StorePromoBanner = {
        text: promoText,
        linkUrl: toCleanString(obj.link_url ?? obj.cta_link ?? obj.url) ?? undefined,
        linkLabel: toCleanString(obj.link_label ?? obj.cta_text) ?? undefined,
      };
      result.promoBanner = promoBanner;
    }

    const heroTitle =
      toCleanString(obj.hero_title) ??
      toCleanString(obj.heroTitle) ??
      (groupKey === 'hero' || groupKey === 'banner' ? toCleanString(obj.title) : null);
    const heroHighlight =
      toCleanString(obj.hero_highlight) ??
      (groupKey === 'hero' || groupKey === 'banner' ? toCleanString(obj.highlight) : null);
    const heroSubtitle =
      toCleanString(obj.hero_subtitle) ??
      toCleanString(obj.heroSubtitle) ??
      (groupKey === 'hero' || groupKey === 'banner' ? toCleanString(obj.subtitle) : null);
    const heroCta =
      toCleanString(obj.hero_cta_text) ??
      (groupKey === 'hero' || groupKey === 'banner' ? toCleanString(obj.cta_text) : null);
    const heroImage = resolvePublicAssetUrl(
      obj.hero_image ??
        obj.hero_banner_url ??
        obj.banner_image_url ??
        (groupKey === 'hero' || groupKey === 'banner' ? obj.image_url ?? obj.image : null),
      supabaseUrl
    );

    if (heroTitle || heroHighlight || heroSubtitle || heroCta || heroImage) {
      const mergedHero: StoreHeroConfig = {
        ...(result.heroConfig ?? {}),
        ...(heroTitle ? { title: heroTitle } : {}),
        ...(heroHighlight ? { highlight: heroHighlight } : {}),
        ...(heroSubtitle ? { subtitle: heroSubtitle } : {}),
        ...(heroCta ? { ctaText: heroCta } : {}),
        ...(heroImage ? { bannerImageUrl: heroImage } : {}),
      };
      result.heroConfig = mergedHero;
    }
  };

  for (const row of rows) {
    if (typeof row !== 'object' || row === null) continue;

    const rawRowKey =
      typeof row.setting_key === 'string'
        ? row.setting_key
        : typeof row.key === 'string'
        ? row.key
        : typeof row.config_key === 'string'
        ? row.config_key
        : null;

    // Suporte para tabelas `store_settings` com colunas diretas (ex.: coluna JSONB `company_profile`)
    if (rawRowKey === null) {
      const sanitizedFlatRow: Record<string, unknown> = {};
      for (const [colKey, colVal] of Object.entries(row)) {
        const lk = colKey.toLowerCase();
        if (lk.includes('pixel') || lk.includes('secret') || lk.includes('token')) {
          continue;
        }
        sanitizedFlatRow[colKey] = colVal;
      }
      applyObjectSettings(sanitizedFlatRow, 'general');
      continue;
    }

    const key = rawRowKey.trim().toLowerCase();
    if (!key) continue;

    // Ignorar explicitamente chaves internas/marketing privadas
    if (key.includes('pixel') || key.includes('secret') || key.includes('token')) {
      continue;
    }

    const rawSettingVal =
      row.setting_value !== undefined
        ? row.setting_value
        : row.value !== undefined
        ? row.value
        : row.config_value;
    const val = parseMaybeJson(rawSettingVal);

    if (typeof val === 'object' && val !== null && !Array.isArray(val)) {
      const obj = val as Record<string, unknown>;

      // Chaves individuais cujo valor vem embrulhado em `{ value: ... }`
      if (
        (key === 'whatsapp' ||
          key === 'whatsapp_number' ||
          key === 'store_whatsapp' ||
          key === 'support_whatsapp' ||
          key === 'contact_whatsapp' ||
          key === 'whatsapp_phone') &&
        (obj.value !== undefined || obj.number !== undefined || obj.phone !== undefined)
      ) {
        const wa =
          normalizePhoneCandidate(obj.number) ??
          normalizePhoneCandidate(obj.whatsapp) ??
          normalizePhoneCandidate(obj.phone) ??
          normalizePhoneCandidate(obj.value);
        if (!lockedByOfficialCompanyProfile) {
          if (wa) {
            result.whatsappNumber = wa;
            result.whatsappSource = `store_settings.${key}`;
            result.whatsappInvalidReason = null;
            explicitWhatsappState = 'set';
          } else if (explicitWhatsappState !== 'set') {
            result.whatsappNumber = '';
            result.whatsappSource = null;
            result.whatsappInvalidReason = `Número de WhatsApp vazio ou inválido em store_settings (${key}).`;
            explicitWhatsappState = 'cleared';
          }
        }
        if (obj.message !== undefined || obj.template !== undefined) {
          const tpl = toCleanString(obj.template ?? obj.message);
          if (tpl) result.whatsappMessageTemplate = tpl;
        }
        continue;
      }

      if (
        (key === 'whatsapp_message' ||
          key === 'whatsapp_message_template' ||
          key === 'whatsapp_template' ||
          key === 'default_whatsapp_message' ||
          key === 'whatsapp_greeting') &&
        (obj.value !== undefined || obj.template !== undefined || obj.message !== undefined)
      ) {
        const tpl = toCleanString(obj.template ?? obj.message ?? obj.value);
        if (tpl) {
          result.whatsappMessageTemplate = tpl;
        }
        continue;
      }

      if (
        (key === 'whatsapp_order_template' ||
          key === 'order_whatsapp_template' ||
          key === 'checkout_whatsapp_template' ||
          key === 'order_message_template') &&
        (obj.value !== undefined || obj.template !== undefined || obj.message !== undefined)
      ) {
        const tpl = toCleanString(obj.template ?? obj.message ?? obj.value);
        if (tpl) {
          result.whatsappOrderTemplate = tpl;
        }
        continue;
      }

      if ((key === 'email' || key === 'contact_email' || key === 'store_email') && obj.value) {
        const em = toCleanString(obj.value);
        if (em && isValidEmailAddress(em)) {
          result.email = em;
        }
        continue;
      }

      applyObjectSettings(obj, key);
      continue;
    }

    if (Array.isArray(val)) {
      if (
        key === 'delivery_fee_rules' ||
        key === 'delivery_rules' ||
        key === 'delivery_zones' ||
        key === 'shipping_zones'
      ) {
        result.deliveryFeeRules = parseDeliveryRulesArray(val);
      } else if (key === 'banners' || key === 'hero_banners') {
        const firstActive = val.find(
          (b) =>
            typeof b === 'object' &&
            b !== null &&
            (b as Record<string, unknown>).is_active !== false &&
            (b as Record<string, unknown>).active !== false
        ) as Record<string, unknown> | undefined;
        if (firstActive) {
          applyObjectSettings(firstActive, 'banner');
        }
      }
      continue;
    }

    // Chaves escalares diretas (string, boolean, number)
    switch (key) {
      case 'store_name':
      case 'brand_name':
      case 'commercial_name': {
        const s = toCleanString(val);
        if (s) result.brandName = s;
        break;
      }
      case 'slogan':
      case 'tagline': {
        const s = toCleanString(val);
        if (s) result.slogan = s;
        break;
      }
      case 'store_description':
      case 'commercial_description': {
        const s = toCleanString(val);
        if (s) result.description = s;
        break;
      }
      case 'logo_url':
      case 'store_logo':
      case 'logo': {
        const u = resolvePublicAssetUrl(val, supabaseUrl);
        if (u) result.logoUrl = u;
        break;
      }
      case 'is_active':
      case 'store_active':
      case 'is_store_active':
      case 'is_open':
      case 'store_open':
      case 'store_status': {
        const b = parseBooleanFlag(val);
        if (b !== null) result.isStoreActive = b;
        break;
      }
      case 'maintenance_mode': {
        const b = parseBooleanFlag(val);
        if (b === true) result.isStoreActive = false;
        break;
      }
      case 'closed_message':
      case 'inactive_message':
      case 'closure_message':
      case 'maintenance_message': {
        const s = toCleanString(val);
        if (s) result.closedMessage = s;
        break;
      }
      case 'whatsapp':
      case 'whatsapp_number':
      case 'store_whatsapp':
      case 'support_whatsapp':
      case 'contact_whatsapp':
      case 'whatsapp_phone': {
        if (!lockedByOfficialCompanyProfile) {
          const wa = normalizePhoneCandidate(val);
          if (wa) {
            result.whatsappNumber = wa;
            result.whatsappSource = `store_settings.${key}`;
            result.whatsappInvalidReason = null;
            explicitWhatsappState = 'set';
          } else if (explicitWhatsappState !== 'set') {
            result.whatsappNumber = '';
            result.whatsappSource = null;
            result.whatsappInvalidReason = `Número de WhatsApp vazio ou inválido em store_settings (${key}).`;
            explicitWhatsappState = 'cleared';
          }
        }
        break;
      }
      case 'whatsapp_message':
      case 'whatsapp_message_template':
      case 'whatsapp_template':
      case 'default_whatsapp_message':
      case 'whatsapp_greeting':
      case 'message_template': {
        const s = toCleanString(val);
        if (s) result.whatsappMessageTemplate = s;
        break;
      }
      case 'whatsapp_order_template':
      case 'order_whatsapp_template':
      case 'checkout_whatsapp_template':
      case 'order_message_template':
      case 'whatsapp_checkout_message': {
        const s = toCleanString(val);
        if (s) result.whatsappOrderTemplate = s;
        break;
      }
      case 'phone':
      case 'contact_phone':
      case 'store_phone': {
        const ph = normalizeDisplayPhone(val);
        if (ph) {
          result.phone = ph;
          if (explicitWhatsappState === 'unset') {
            const wa = normalizePhoneCandidate(ph);
            if (wa) result.whatsappNumber = wa;
          }
        }
        break;
      }
      case 'email':
      case 'contact_email':
      case 'store_email':
      case 'support_email': {
        const em = toCleanString(val);
        if (em && isValidEmailAddress(em)) {
          result.email = em;
        }
        break;
      }
      case 'address':
      case 'store_address':
      case 'location': {
        const addr = toCleanString(val);
        if (addr) result.address = addr;
        break;
      }
      case 'instagram':
      case 'instagram_url': {
        const u = normalizeSocialUrl(val, 'instagram');
        if (u) result.socialLinks.instagram = u;
        break;
      }
      case 'facebook':
      case 'facebook_url': {
        const u = normalizeSocialUrl(val, 'facebook');
        if (u) result.socialLinks.facebook = u;
        break;
      }
      case 'tiktok':
      case 'tiktok_url': {
        const u = normalizeSocialUrl(val, 'tiktok');
        if (u) result.socialLinks.tiktok = u;
        break;
      }
      case 'youtube':
      case 'youtube_url': {
        const u = normalizeSocialUrl(val, 'youtube');
        if (u) result.socialLinks.youtube = u;
        break;
      }
      case 'linkedin':
      case 'linkedin_url': {
        const u = normalizeSocialUrl(val, 'linkedin');
        if (u) result.socialLinks.linkedin = u;
        break;
      }
      case 'website':
      case 'website_url': {
        const u = normalizeSocialUrl(val, 'website');
        if (u) result.socialLinks.website = u;
        break;
      }
      case 'delivery_info':
      case 'delivery_conditions':
      case 'shipping_info': {
        const s = toCleanString(val);
        if (s) result.deliveryInfo = s;
        break;
      }
      case 'free_delivery_threshold':
      case 'free_shipping_threshold': {
        const n = toFiniteNumber(val);
        if (n !== null && n > 0) result.freeDeliveryThresholdKz = n;
        break;
      }
      case 'default_delivery_fee':
      case 'base_delivery_fee': {
        const n = toFiniteNumber(val);
        if (n !== null && n >= 0) result.defaultDeliveryFeeKz = n;
        break;
      }
      case 'payment_info':
      case 'payment_conditions': {
        const s = toCleanString(val);
        if (s) result.paymentInfo = s;
        break;
      }
      case 'order_disclaimer': {
        const s = toCleanString(val);
        if (s) result.orderDisclaimer = s;
        break;
      }
      case 'promo_banner':
      case 'promo_text':
      case 'announcement':
      case 'announcement_bar': {
        const s = toCleanString(val);
        if (s) result.promoBanner = { text: s };
        break;
      }
      default:
        break;
    }
  }

  return result;
}

export type OrderVerificationResult =
  | {
      ok: true;
      storeSettings: PublicStoreSettings;
      verifiedSummary: OrderSummaryCalculation;
    }
  | {
      ok: false;
      reason: 'store_closed' | 'stock_conflict';
      message: string;
      storeSettings: PublicStoreSettings;
    };

/**
 * Revalida o estado real da loja, a disponibilidade, o stock e os preços oficiais diretamente
 * a partir das linhas atuais da base de dados, impedindo encomendas quando a loja está encerrada
 * e recusando preços ou totais manipulados no navegador.
 */
export function verifyAndRecalculateOrder(params: {
  requestedItems: readonly CartItem[];
  customer: CustomerCheckoutData;
  liveProductRows: readonly SupabaseProductRow[];
  liveSettingsRows: readonly SupabaseStoreSettingRow[];
  supabaseUrl?: string;
}): OrderVerificationResult {
  const { requestedItems, customer, liveProductRows, liveSettingsRows, supabaseUrl } = params;
  const storeSettings = extractPublicStoreSettings(liveSettingsRows, supabaseUrl);

  if (!storeSettings.isStoreActive) {
    return {
      ok: false,
      reason: 'store_closed',
      message: storeSettings.closedMessage,
      storeSettings,
    };
  }

  if (requestedItems.length === 0) {
    return {
      ok: false,
      reason: 'stock_conflict',
      message: 'O carrinho não contém artigos válidos para encomendar.',
      storeSettings,
    };
  }

  const liveProductMap = new Map<string, Product>();
  for (const row of liveProductRows) {
    const mapped = mapSupabaseProductToStoreProduct(row, supabaseUrl);
    if (mapped) {
      liveProductMap.set(mapped.id, mapped);
    }
  }

  const verifiedLines: ValidatedCartLine[] = [];

  for (const reqItem of requestedItems) {
    const qty = Math.floor(reqItem.quantity);
    if (!Number.isFinite(qty) || qty < 1) {
      continue;
    }

    const liveProduct = liveProductMap.get(reqItem.productId);
    if (!liveProduct || !isProductPurchasable(liveProduct)) {
      return {
        ok: false,
        reason: 'stock_conflict',
        message: liveProduct
          ? `O artigo "${liveProduct.name}" deixou de estar disponível para encomenda.`
          : 'Um dos artigos do carrinho já não se encontra publicado ou disponível no catálogo.',
        storeSettings,
      };
    }

    if (
      liveProduct.manageStock !== false &&
      typeof liveProduct.stock === 'number' &&
      qty > liveProduct.stock
    ) {
      return {
        ok: false,
        reason: 'stock_conflict',
        message: `Stock insuficiente para "${liveProduct.name}" (disponível: ${liveProduct.stock} un.). Ajusta a quantidade no carrinho.`,
        storeSettings,
      };
    }

    verifiedLines.push({
      product: liveProduct,
      quantity: qty,
      lineSubtotal: liveProduct.price * qty,
    });
  }

  if (verifiedLines.length === 0) {
    return {
      ok: false,
      reason: 'stock_conflict',
      message: 'Nenhum artigo selecionado permanece disponível para encomenda.',
      storeSettings,
    };
  }

  const verifiedSummary = calculateOrderSummary(
    verifiedLines,
    customer.province,
    customer.municipality,
    storeSettings.deliveryFeeRules,
    {
      freeDeliveryThresholdKz: storeSettings.freeDeliveryThresholdKz,
      defaultDeliveryFeeKz: storeSettings.defaultDeliveryFeeKz,
      neighborhood: customer.neighborhood,
      deliveryZone: customer.deliveryZone,
      deliveryZoneId: customer.deliveryZoneId,
    }
  );

  return {
    ok: true,
    storeSettings,
    verifiedSummary,
  };
}

export function generateUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function generateOrderNumber(now = new Date()): string {
  const yyyy = now.getUTCFullYear();
  const mm = String(now.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(now.getUTCDate()).padStart(2, '0');
  const randomSuffix = String(Math.floor(1000 + Math.random() * 9000));
  return `BRC-${yyyy}${mm}${dd}-${randomSuffix}`;
}

export function formatOrderDeliveryAddress(customer: CustomerCheckoutData): string {
  const cleanZone = (customer.deliveryZone ?? '').trim();
  const cleanProv = customer.province.trim();
  const cleanMun = customer.municipality.trim();
  const cleanNeigh = customer.neighborhood.trim();
  const cleanRef = customer.addressReference.trim();

  const parts: string[] = [];
  if (cleanZone && cleanZone !== cleanProv && cleanZone !== cleanMun) {
    parts.push(`Zona: ${cleanZone}`);
  }
  if (cleanProv) {
    parts.push(`Província: ${cleanProv}`);
  }
  if (cleanMun) {
    parts.push(`Município: ${cleanMun}`);
  }
  if (cleanNeigh) {
    parts.push(`Bairro: ${cleanNeigh}`);
  }
  if (cleanRef) {
    parts.push(`Endereço/Referência: ${cleanRef}`);
  }
  return parts.length > 0 ? parts.join(' | ') : 'A confirmar pelo WhatsApp';
}

export function formatOrderInternalNotes(
  customer: CustomerCheckoutData,
  summary: OrderSummaryCalculation
): string {
  const parts = [
    `Cliente: ${customer.fullName.trim()} (${customer.phone.trim()})`,
    `Entrega: ${summary.delivery.label}`,
  ];
  const emailClean = (customer.email ?? '').trim();
  if (emailClean) {
    parts.push(`E-mail: ${emailClean}`);
  }
  if (customer.notes.trim()) {
    parts.push(`Observações do cliente: ${customer.notes.trim()}`);
  }
  return parts.join(' | ');
}

export function buildSupabaseOrderPayloads(params: {
  customerId: string;
  orderId: string;
  orderNumber: string;
  customer: CustomerCheckoutData;
  summary: OrderSummaryCalculation;
}): {
  customerRow: SupabaseCustomerInsert;
  orderRow: SupabaseOrderInsert;
  orderItemRows: SupabaseOrderItemInsert[];
} {
  const { customerId, orderId, orderNumber, customer, summary } = params;
  const cleanEmail = (customer.email ?? '').trim();
  const cityStr =
    [customer.municipality.trim(), customer.province.trim()].filter(Boolean).join(', ') ||
    (customer.deliveryZone ?? '').trim() ||
    'Angola';

  const customerRow: SupabaseCustomerInsert = {
    id: customerId,
    full_name: customer.fullName.trim(),
    phone: customer.phone.trim(),
    email: cleanEmail && isValidEmailAddress(cleanEmail) ? cleanEmail : null,
    city: cityStr,
    notes: customer.notes.trim() ? customer.notes.trim() : null,
    source: 'online_store',
  };

  const deliveryFeeAmount = summary.delivery.known ? summary.delivery.amountKz : 0;
  const totalAmount = summary.estimatedTotalKz ?? summary.productsSubtotalKz;

  const orderRow: SupabaseOrderInsert = {
    id: orderId,
    order_number: orderNumber,
    customer_id: customerId,
    delivery_address: formatOrderDeliveryAddress(customer),
    internal_notes: formatOrderInternalNotes(customer, summary),
    status: 'pending',
    payment_status: 'pending',
    source: 'online_store',
    subtotal: summary.productsSubtotalKz,
    delivery_fee: deliveryFeeAmount,
    discount_amount: 0,
    total_amount: totalAmount,
    currency: 'AOA',
  };

  const orderItemRows: SupabaseOrderItemInsert[] = summary.lines.map((line) => ({
    order_id: orderId,
    product_id: line.product.id,
    product_name: line.product.name,
    product_sku: line.product.sku ?? null,
    quantity: line.quantity,
    unit_price: line.product.price,
    line_total: line.lineSubtotal,
  }));

  return { customerRow, orderRow, orderItemRows };
}

export interface CreateStorefrontOrderRpcItem {
  productId: string;
  quantity: number;
}

export interface CreateStorefrontOrderRpcArgs {
  p_customer_name: string;
  p_customer_phone: string;
  p_customer_email: string | null;
  p_customer_city: string;
  p_delivery_address: string;
  p_delivery_zone_id: string | null;
  p_delivery_fee: number;
  p_customer_notes: string;
  p_source: 'whatsapp_store';
  p_idempotency_key: string;
  p_items: CreateStorefrontOrderRpcItem[];
}

export function resolveCheckoutDeliveryZoneId(
  customer: CustomerCheckoutData,
  deliveryZones: readonly DeliveryFeeRule[] = []
): string | null {
  const directId = toCleanString(customer.deliveryZoneId);
  if (directId) {
    if (deliveryZones.length === 0) {
      return directId;
    }
    const activeById = deliveryZones.find((z) => toCleanString(z.id) === directId);
    if (activeById) {
      return directId;
    }
  }

  if (deliveryZones.length === 0) {
    return null;
  }

  const matched = findMatchingDeliveryZone(deliveryZones, {
    deliveryZoneId: customer.deliveryZoneId,
    deliveryZone: customer.deliveryZone,
    province: customer.province,
  });

  return matched?.id ? toCleanString(matched.id) : null;
}

/**
 * Constrói os parâmetros EXATOS esperados pela função RPC `create_storefront_order` no Supabase.
 */
export function buildCreateStorefrontOrderRpcArgs(params: {
  customer: CustomerCheckoutData;
  summary: OrderSummaryCalculation;
  idempotencyKey: string;
  deliveryZones?: readonly DeliveryFeeRule[];
}): CreateStorefrontOrderRpcArgs {
  const { customer, summary, idempotencyKey, deliveryZones = [] } = params;

  const cleanEmail = (customer.email ?? '').trim();
  const resolvedEmail = cleanEmail && isValidEmailAddress(cleanEmail) ? cleanEmail : null;

  const resolvedCity =
    [customer.municipality.trim(), customer.province.trim()].filter(Boolean).join(', ') ||
    (customer.deliveryZone ?? '').trim() ||
    'Angola';

  const formattedAddress = formatOrderDeliveryAddress(customer).trim();
  const resolvedAddress =
    formattedAddress.length >= 3 ? formattedAddress : 'A confirmar pelo WhatsApp';

  const rawDeliveryFee = summary.delivery.known ? summary.delivery.amountKz : 0;
  const resolvedDeliveryFee =
    typeof rawDeliveryFee === 'number' && Number.isFinite(rawDeliveryFee) && rawDeliveryFee >= 0
      ? rawDeliveryFee
      : 0;

  const resolvedZoneId = resolveCheckoutDeliveryZoneId(customer, deliveryZones);
  const resolvedKey = idempotencyKey.trim() || generateUuid();

  const items: CreateStorefrontOrderRpcItem[] = summary.lines.map((line) => ({
    productId: String(line.product.id).trim(),
    quantity: Math.max(1, Math.trunc(line.quantity)),
  }));

  return {
    p_customer_name: customer.fullName.trim(),
    p_customer_phone: customer.phone.trim(),
    p_customer_email: resolvedEmail,
    p_customer_city: resolvedCity,
    p_delivery_address: resolvedAddress,
    p_delivery_zone_id: resolvedZoneId,
    p_delivery_fee: resolvedDeliveryFee,
    p_customer_notes: (customer.notes ?? '').trim(),
    p_source: 'whatsapp_store',
    p_idempotency_key: resolvedKey,
    p_items: items,
  };
}

const INTERNAL_INFRA_ERROR_CODES = new Set([
  '42501',
  '42883',
  '42P01',
  '42703',
  '42601',
  'XX000',
  'PGRST200',
  'PGRST202',
  'PGRST204',
  'PGRST205',
  'PGRST301',
  'PGRST302',
]);

const INTERNAL_INFRA_MESSAGE_PATTERNS: readonly RegExp[] = [
  /\bpermission\s+denied\b/i,
  /\brow-level\s+security\b/i,
  /\bviolates\s+row-level\s+security\b/i,
  /\bcould\s+not\s+find\s+the\s+function\b/i,
  /\bschema\s+cache\b/i,
  /\brelation\s+["']?[\w.]+["']?\s+does\s+not\s+exist\b/i,
  /\bcolumn\s+["']?[\w.]+["']?\s+does\s+not\s+exist\b/i,
  /\bfunction\s+[\w.]+\(.*\)\s+does\s+not\s+exist\b/i,
  /\bsyntax\s+error\s+at\s+or\s+near\b/i,
  /\binvalid\s+input\s+syntax\s+for\s+type\b/i,
  /\bnull\s+value\s+in\s+column\b/i,
  /\bviolates\s+(foreign\s+key|not-null|unique)\s+constraint\b/i,
  /\binvalid\s+api\s+key\b/i,
  /\bjwt\s+expired\b/i,
  /\bservice_role\b/i,
  /\bcreate_storefront_order\b/i,
];

const STORE_CLOSED_PATTERNS: readonly RegExp[] = [
  /^LOJA_ENCERRADA\b/i,
  /^STORE_CLOSED\b/i,
  /\bloja\s+(est[aá]\s+|encontra-se\s+|temporariamente\s+)?(encerrad[oa]|fechad[oa]|inativ[oa]|indispon[ií]vel)\b/i,
  /\bencomendas?\s+(suspensas?|encerradas?|fechadas?|indispon[ií]veis|desativadas?)\b/i,
  /\bstore\s+(is\s+)?(currently\s+|temporarily\s+)?closed\b/i,
];

const STOCK_OR_UNAVAILABLE_PATTERNS: readonly RegExp[] = [
  /^(STOCK_INSUFICIENTE|OUT_OF_STOCK|PRODUTO_INDISPONIVEL|PRODUCT_UNAVAILABLE|PRODUCT_NOT_FOUND)\b/i,
  /\bstock\b/i,
  /\besgotad[oa]s?\b/i,
  /\binsuficientes?\b/i,
  /\bindispon[ií]ve(l|is)\b/i,
  /\b(produto|artigo|item)s?\s+(n[aã]o\s+encontrad[oa]s?|inativ[oa]s?|arquivad[oa]s?|sem\s+stock|ocult[oa]s?)\b/i,
  /\bn[aã]o\s+encontrad[oa]s?\b/i,
  /\bout\s+of\s+stock\b/i,
  /\binsufficient\s+stock\b/i,
  /\bproduct\s+(not\s+found|is\s+unavailable|unavailable|inactive)\b/i,
];

const INVALID_DATA_PATTERNS: readonly RegExp[] = [
  /^(DADOS_INVALIDOS|VALIDATION_ERROR|INVALID_INPUT|ZONA_INVALIDA|INVALID_DATA)\b/i,
  /\binv[aá]lid[oa]s?\b/i,
  /\bobrigat[oó]ri[oa]s?\b/i,
  /\bm[ií]nimo\b/i,
  /\bm[aá]ximo\b/i,
  /\bcaracter(es)?\b/i,
  /\b(preench[ae]|inform[ae]|indic[ae]|selecion[ae]|introduz[ae]?)\b/i,
  /\b(nome|telefone|telem[oó]vel|contacto|e-?mail|endere[cç]o|morada|cidade|zona|entrega|quantidade|itens|carrinho)\b/i,
  /\b(invalid|required|must\s+have|must\s+be|at\s+least|cannot\s+be\s+empty)\b/i,
];

function stripBusinessErrorCodePrefix(rawMessage: string): string {
  return rawMessage.replace(/^[A-Z][A-Z0-9_]{2,}:\s*/, '').trim();
}

export interface ClassifiedCheckoutRpcError {
  status: 'store_closed' | 'stock_conflict' | 'rls_blocked' | 'error';
  isBusinessRule: boolean;
  serverMessage: string | null;
}

/**
 * Classifica erros devolvidos por `create_storefront_order`:
 * - Expõe no ecrã a mensagem do servidor sempre que se tratar de regra de negócio
 *   (stock, produto indisponível, loja encerrada, dados inválidos).
 * - Oculta erros internos de SQL/permissões/esquema para nunca expor detalhes técnicos ao cliente.
 */
export function classifyCheckoutRpcError(
  error: { code?: string | null; message?: string | null; details?: string | null },
  fallbackClosedMessage?: string
): ClassifiedCheckoutRpcError {
  const code = (error.code ?? '').trim().toUpperCase();
  const rawMessage = (error.message ?? '').trim();
  const rawDetails = (error.details ?? '').trim();
  const combinedRaw = [rawMessage, rawDetails].filter(Boolean).join(' ');

  if (
    code === '42501' ||
    /\bpermission\s+denied\b|\brow-level\s+security\b|\bviolates\s+row-level\s+security\b/i.test(
      combinedRaw
    )
  ) {
    return {
      status: 'rls_blocked',
      isBusinessRule: false,
      serverMessage: null,
    };
  }

  if (
    INTERNAL_INFRA_ERROR_CODES.has(code) ||
    INTERNAL_INFRA_MESSAGE_PATTERNS.some((regex) => regex.test(combinedRaw))
  ) {
    return {
      status: 'error',
      isBusinessRule: false,
      serverMessage: null,
    };
  }

  const cleanedMessage = stripBusinessErrorCodePrefix(rawMessage);

  if (STORE_CLOSED_PATTERNS.some((regex) => regex.test(rawMessage))) {
    return {
      status: 'store_closed',
      isBusinessRule: true,
      serverMessage: cleanedMessage || fallbackClosedMessage || 'A loja encontra-se encerrada de momento.',
    };
  }

  if (STOCK_OR_UNAVAILABLE_PATTERNS.some((regex) => regex.test(rawMessage))) {
    return {
      status: 'stock_conflict',
      isBusinessRule: true,
      serverMessage:
        cleanedMessage || 'Um ou mais produtos selecionados não têm stock ou disponibilidade suficiente.',
    };
  }

  const isExplicitBusinessCode =
    code === 'P0001' || code === 'P0002' || code === '22023' || code === '23514';

  if (
    cleanedMessage &&
    (isExplicitBusinessCode || INVALID_DATA_PATTERNS.some((regex) => regex.test(rawMessage)))
  ) {
    return {
      status: 'error',
      isBusinessRule: true,
      serverMessage: cleanedMessage,
    };
  }

  return {
    status: 'error',
    isBusinessRule: false,
    serverMessage: null,
  };
}
```

## src/utils/metaPixel.test.ts

```ts
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAddToCartPayload,
  buildContactPayload,
  buildInitiateCheckoutPayload,
  buildSearchPayload,
  buildViewContentPayload,
  canFireMetaPixelEvent,
  COOKIE_CONSENT_STORAGE_KEY,
  extractMarketingSettings,
  META_PIXEL_CURRENCY,
  normalizeMetaPixelId,
  readStoredCookieConsent,
  shouldLoadMetaPixel,
  shouldShowCookieConsentBanner,
  writeStoredCookieConsent,
} from './metaPixel';
import { calculateOrderSummary } from './checkout';

test('normalizeMetaPixelId accepts valid numeric IDs and rejects invalid values', () => {
  assert.equal(normalizeMetaPixelId('123456789012345'), '123456789012345');
  assert.equal(normalizeMetaPixelId(' 9876543210 '), '9876543210');
  assert.equal(normalizeMetaPixelId(123456789012), '123456789012');
  assert.equal(normalizeMetaPixelId(''), null);
  assert.equal(normalizeMetaPixelId('00000000'), null);
  assert.equal(normalizeMetaPixelId('abc-invalid-pixel'), null);
  assert.equal(normalizeMetaPixelId(null), null);
});

test('extractMarketingSettings returns safe inactive defaults when empty or invalid', () => {
  const empty = extractMarketingSettings([]);
  assert.equal(empty.pixelId, null);
  assert.equal(empty.isEnabled, false);
  assert.equal(empty.consentRequired, false);
  assert.equal(shouldLoadMetaPixel(empty, 'accepted'), false);
  assert.equal(shouldShowCookieConsentBanner(empty, 'undecided'), false);

  const invalidId = extractMarketingSettings([
    {
      pixel_id: 'PIXEL_TESTE',
      is_enabled: true,
      consent_required: true,
      events_config: { PageView: true },
    },
  ]);
  assert.equal(invalidId.pixelId, null);
  assert.equal(invalidId.isEnabled, false);
  assert.equal(shouldLoadMetaPixel(invalidId, 'accepted'), false);
});

test('extractMarketingSettings parses live marketing_settings columns and respects events_config', () => {
  const settings = extractMarketingSettings([
    {
      id: 'row-1',
      provider: 'meta',
      pixel_id: '155443322110099',
      is_enabled: true,
      consent_required: true,
      events_config: {
        PageView: true,
        ViewContent: true,
        Search: false,
        AddToCart: true,
        InitiateCheckout: true,
        Contact: false,
        Purchase: true, // Deve ser sempre ignorado/bloqueado no navegador
      },
    },
  ]);

  assert.equal(settings.pixelId, '155443322110099');
  assert.equal(settings.isEnabled, true);
  assert.equal(settings.consentRequired, true);
  assert.equal(settings.events.PageView, true);
  assert.equal(settings.events.ViewContent, true);
  assert.equal(settings.events.Search, false);
  assert.equal(settings.events.AddToCart, true);
  assert.equal(settings.events.InitiateCheckout, true);
  assert.equal(settings.events.Contact, false);

  // Antes de aceitar consentimento, não carrega Pixel e mostra banner discreto
  assert.equal(shouldShowCookieConsentBanner(settings, 'undecided'), true);
  assert.equal(shouldLoadMetaPixel(settings, 'undecided'), false);
  assert.equal(canFireMetaPixelEvent(settings, 'undecided', 'PageView'), false);

  // Se recusar, oculta banner e continua sem carregar Pixel
  assert.equal(shouldShowCookieConsentBanner(settings, 'declined'), false);
  assert.equal(shouldLoadMetaPixel(settings, 'declined'), false);

  // Após aceitar, carrega Pixel e dispara apenas eventos ativos em events_config
  assert.equal(shouldShowCookieConsentBanner(settings, 'accepted'), false);
  assert.equal(shouldLoadMetaPixel(settings, 'accepted'), true);
  assert.equal(canFireMetaPixelEvent(settings, 'accepted', 'PageView'), true);
  assert.equal(canFireMetaPixelEvent(settings, 'accepted', 'ViewContent'), true);
  assert.equal(canFireMetaPixelEvent(settings, 'accepted', 'Search'), false);
  assert.equal(canFireMetaPixelEvent(settings, 'accepted', 'Contact'), false);

  // Regra absoluta: NUNCA dispara Purchase no navegador
  assert.equal(canFireMetaPixelEvent(settings, 'accepted', 'Purchase'), false);
  assert.equal(canFireMetaPixelEvent(settings, 'accepted', 'purchase'), false);
});

test('cookie consent choice persists in storage', () => {
  const store = new Map<string, string>();
  const mockStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => {
      store.set(k, v);
    },
  };

  assert.equal(readStoredCookieConsent(mockStorage), 'undecided');
  writeStoredCookieConsent('accepted', mockStorage);
  assert.equal(store.get(COOKIE_CONSENT_STORAGE_KEY), 'accepted');
  assert.equal(readStoredCookieConsent(mockStorage), 'accepted');

  writeStoredCookieConsent('declined', mockStorage);
  assert.equal(readStoredCookieConsent(mockStorage), 'declined');
});

test('Meta Pixel payloads always use AOA currency and include SKU and price in Kz', () => {
  const sampleProduct = {
    id: 'prod-1',
    name: 'Smartwatch Bercali Pro',
    slug: 'smartwatch-bercali-pro',
    sku: 'BRC-SW-01',
    description: 'Relógio inteligente',
    category: 'Eletrónica',
    price: 35000,
    images: [],
    features: [],
    featured: false,
    available: true,
  };

  const viewPayload = buildViewContentPayload(sampleProduct);
  assert.equal(viewPayload.currency, META_PIXEL_CURRENCY);
  assert.equal(viewPayload.currency, 'AOA');
  assert.deepEqual(viewPayload.content_ids, ['BRC-SW-01']);
  assert.equal(viewPayload.value, 35000);

  const cartPayload = buildAddToCartPayload(sampleProduct, 2);
  assert.equal(cartPayload.currency, 'AOA');
  assert.deepEqual(cartPayload.content_ids, ['BRC-SW-01']);
  assert.equal(cartPayload.num_items, 2);
  assert.equal(cartPayload.value, 70000);

  const searchPayload = buildSearchPayload('  auscultadores  ');
  assert.equal(searchPayload.currency, 'AOA');
  assert.equal(searchPayload.search_string, 'auscultadores');

  const contactPayload = buildContactPayload('Rodapé WhatsApp');
  assert.equal(contactPayload.currency, 'AOA');
  assert.equal(contactPayload.content_name, 'Rodapé WhatsApp');

  const summary = calculateOrderSummary(
    [{ product: sampleProduct, quantity: 2, lineSubtotal: 70000 }],
    'Luanda',
    'Belas',
    [{ province: 'Luanda', municipality: 'Belas', feeKz: 2500 }]
  );
  const checkoutPayload = buildInitiateCheckoutPayload(summary);
  assert.equal(checkoutPayload.currency, 'AOA');
  assert.deepEqual(checkoutPayload.content_ids, ['BRC-SW-01']);
  assert.equal(checkoutPayload.num_items, 2);
  assert.equal(checkoutPayload.value, 72500);
});
```

## src/utils/publicMessages.test.ts

```ts
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  PUBLIC_MESSAGES,
  buildCatalogTechnicalDiagnostic,
  classifyCatalogError,
  containsTechnicalJargon,
  isLikelyNetworkFailure,
  isMissingColumnOrSchemaCacheError,
  resolveCatalogLoadStatus,
} from './publicMessages';
import {
  normalizeSupabaseUrl,
  resolveSupabasePublicEnv,
  sanitizeEnvValue,
  sanitizeSupabaseKey,
} from '../lib/supabase';

function createFakeJwt(payload: Record<string, unknown>): string {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  return `${header}.${body}.signature_placeholder`;
}

test('all PUBLIC_MESSAGES are clean Angolan Portuguese without any technical jargon', () => {
  for (const [key, message] of Object.entries(PUBLIC_MESSAGES)) {
    assert.ok(message.length > 15, `Message ${key} should not be empty`);
    assert.equal(
      containsTechnicalJargon(message),
      false,
      `Message "${key}" leaked technical jargon: ${message}`
    );
  }
});

test('containsTechnicalJargon detects forbidden internal terms', () => {
  assert.equal(
    containsTechnicalJargon('A configuração de acesso público à base de dados da loja está incompleta.'),
    true
  );
  assert.equal(containsTechnicalJargon('Aviso de ligação: erro no Supabase'), true);
  assert.equal(containsTechnicalJargon('Política RLS bloqueou papel anon no SQL Editor'), true);
  assert.equal(containsTechnicalJargon('Configura XXXX'), true);
  assert.equal(containsTechnicalJargon('Verifica no Painel Administrativo'), true);
  assert.equal(
    containsTechnicalJargon(PUBLIC_MESSAGES.catalogNetworkError),
    false
  );
  assert.equal(
    containsTechnicalJargon(PUBLIC_MESSAGES.catalogTemporaryError),
    false
  );
});

test('classifyCatalogError and resolveCatalogLoadStatus clearly separate all 4 Passo 4 states without leaking details', () => {
  const unconfigured = classifyCatalogError({
    configured: false,
  });
  assert.equal(unconfigured.kind, 'unconfigured');
  assert.equal(unconfigured.userMessage, PUBLIC_MESSAGES.catalogTemporaryError);
  assert.equal(containsTechnicalJargon(unconfigured.userMessage), false);

  const rlsError = classifyCatalogError({
    configured: true,
    postgrestError: {
      code: '42501',
      message: 'permission denied for table products',
      details: 'RLS policy violation on public.products for role anon',
    },
  });
  assert.equal(rlsError.kind, 'unavailable');
  assert.equal(rlsError.userMessage, PUBLIC_MESSAGES.catalogTemporaryError);
  assert.equal(containsTechnicalJargon(rlsError.userMessage), false);

  const networkFetchError = classifyCatalogError({
    configured: true,
    thrownError: new TypeError('Failed to fetch'),
  });
  assert.equal(networkFetchError.kind, 'network');
  assert.equal(networkFetchError.userMessage, PUBLIC_MESSAGES.catalogNetworkError);

  const offlineError = classifyCatalogError({
    configured: true,
    isOffline: true,
  });
  assert.equal(offlineError.kind, 'network');
  assert.equal(offlineError.userMessage, PUBLIC_MESSAGES.catalogNetworkError);

  assert.equal(isLikelyNetworkFailure('TypeError: NetworkError when attempting to fetch resource.'), true);
  assert.equal(isLikelyNetworkFailure('permission denied for schema public'), false);

  // Passo 4: Distingue claramente consulta com produtos, consulta vazia, erro de ligação/permissões e falta de configuração
  assert.equal(
    resolveCatalogLoadStatus({ loading: true, errorKind: 'none', productCount: 0 }),
    'loading'
  );
  assert.equal(
    resolveCatalogLoadStatus({ loading: false, errorKind: 'none', productCount: 2 }),
    'loaded_with_products'
  );
  assert.equal(
    resolveCatalogLoadStatus({ loading: false, errorKind: 'none', productCount: 0 }),
    'loaded_empty'
  );
  assert.equal(
    resolveCatalogLoadStatus({ loading: false, errorKind: 'network', productCount: 0 }),
    'error_connection_or_permission'
  );
  assert.equal(
    resolveCatalogLoadStatus({ loading: false, errorKind: 'unavailable', productCount: 0 }),
    'error_connection_or_permission'
  );
  assert.equal(
    resolveCatalogLoadStatus({ loading: false, errorKind: 'unconfigured', productCount: 0 }),
    'error_unconfigured'
  );
});

test('sanitizeEnvValue, normalizeSupabaseUrl, and sanitizeSupabaseKey handle Vercel copy-paste artifacts cleanly', () => {
  assert.equal(
    sanitizeEnvValue('  "XXXX"  '),
    'XXXX'
  );
  assert.equal(
    sanitizeEnvValue(" 'XXXX' "),
    'XXXX'
  );
  assert.equal(
    sanitizeEnvValue(' `XXXX` '),
    'XXXX'
  );
  assert.equal(sanitizeEnvValue('   '), undefined);
  assert.equal(sanitizeEnvValue('undefined'), undefined);
  assert.equal(
    normalizeSupabaseUrl('"XXXX"'),
    'XXXX'
  );
  assert.equal(
    normalizeSupabaseUrl('XXXX=XXXX'),
    'XXXX'
  );
  assert.equal(
    normalizeSupabaseUrl('XXXX'),
    'XXXX'
  );
  assert.equal(
    normalizeSupabaseUrl('XXXX'),
    'XXXX'
  );

  const anonJwt = createFakeJwt({ role: 'anon', iss: 'supabase' });
  const wrappedMultilineJwt = `XXXX="Bearer ${anonJwt.slice(0, 20)}\n  ${anonJwt.slice(20)}"`;
  assert.equal(sanitizeSupabaseKey(wrappedMultilineJwt), anonJwt);
});

test('resolveSupabasePublicEnv supports XXXX primary vars, XXXX fallbacks, and blocks secret keys', () => {
  const anonJwt = createFakeJwt({ role: 'anon', iss: 'supabase' });
  const serviceRoleJwt = createFakeJwt({ role: 'service_role', iss: 'supabase' });

  const standardVite = resolveSupabasePublicEnv({
    XXXX: '"XXXX"',
    XXXX: `"${anonJwt.slice(0, 15)}\n${anonJwt.slice(15)}"`,
  });
  assert.equal(standardVite.configured, true);
  assert.equal(standardVite.url, 'XXXX');
  assert.equal(standardVite.urlHost, 'XXXX');
  assert.equal(standardVite.urlSource, 'XXXX');
  assert.equal(standardVite.keySource, 'XXXX');
  assert.equal(standardVite.keyKind, 'jwt_anon');

  const vercelIntegrationFallback = resolveSupabasePublicEnv({
    XXXX: 'XXXX',
    XXXX: 'XXXX',
  });
  assert.equal(vercelIntegrationFallback.configured, true);
  assert.equal(vercelIntegrationFallback.urlSource, 'XXXX');
  assert.equal(vercelIntegrationFallback.keySource, 'XXXX');
  assert.equal(vercelIntegrationFallback.keyKind, 'sb_publishable');

  const unprefixedVercelFallback = resolveSupabasePublicEnv({
    XXXX: 'XXXX',
    XXXX: anonJwt,
  });
  assert.equal(unprefixedVercelFallback.configured, true);
  assert.equal(unprefixedVercelFallback.urlSource, 'XXXX');
  assert.equal(unprefixedVercelFallback.keySource, 'XXXX');

  const forbiddenServiceRole = resolveSupabasePublicEnv({
    XXXX: 'XXXX',
    XXXX: serviceRoleJwt,
  });
  assert.equal(forbiddenServiceRole.configured, false);
  assert.equal(forbiddenServiceRole.anonKey, undefined);
  assert.deepEqual(forbiddenServiceRole.keyValidation, {
    valid: false,
    reason: 'forbidden_secret_key',
  });
  assert.equal(forbiddenServiceRole.keyKind, 'forbidden_secret_key');

  const forbiddenSecretKey = resolveSupabasePublicEnv({
    XXXX: 'XXXX',
    XXXX: 'XXXX',
  });
  assert.equal(forbiddenSecretKey.configured, false);
  assert.equal(forbiddenSecretKey.anonKey, undefined);
});

test('buildCatalogTechnicalDiagnostic distinguishes CONFIGURATION, AUTH_INVALID_KEY, RLS_PERMISSION, SQL_QUERY_SCHEMA, NETWORK_OR_CORS, and DATA_STRUCTURE without exposing keys', () => {
  const configDiag = buildCatalogTechnicalDiagnostic({
    configured: false,
    supabaseHost: null,
    urlSource: null,
    keySource: null,
    keyKind: 'missing',
    keyLength: 0,
  });
  assert.equal(configDiag.category, 'CONFIGURATION');

  const authDiag = buildCatalogTechnicalDiagnostic({
    configured: true,
    supabaseHost: 'XXXX',
    postgrestError: { status: 401, message: 'Invalid API key' },
  });
  assert.equal(authDiag.category, 'AUTH_INVALID_KEY');

  const rlsDiag = buildCatalogTechnicalDiagnostic({
    configured: true,
    supabaseHost: 'XXXX',
    postgrestError: { code: '42501', status: 403, message: 'permission denied for table products' },
  });
  assert.equal(rlsDiag.category, 'RLS_PERMISSION');

  const schemaDiag = buildCatalogTechnicalDiagnostic({
    configured: true,
    supabaseHost: 'XXXX',
    postgrestError: { code: '42703', message: 'column products.unknown_col does not exist' },
  });
  assert.equal(schemaDiag.category, 'SQL_QUERY_SCHEMA');
  assert.equal(isMissingColumnOrSchemaCacheError({ code: '42703' }), true);
  assert.equal(isMissingColumnOrSchemaCacheError({ code: 'PGRST204' }), true);

  const networkDiag = buildCatalogTechnicalDiagnostic({
    configured: true,
    supabaseHost: 'XXXX',
    thrownError: new TypeError('Failed to fetch'),
  });
  assert.equal(networkDiag.category, 'NETWORK_OR_CORS');

  const dataDiag = buildCatalogTechnicalDiagnostic({
    configured: true,
    supabaseHost: 'XXXX',
    dataStructureIssue: 'Resposta não é uma lista.',
  });
  assert.equal(dataDiag.category, 'DATA_STRUCTURE');
});

test('public pages and components contain no exposed database configuration warnings', () => {
  const dirsToCheck = ['src/pages', 'src/components'];
  const forbiddenUiPhrases = [
    'A configuração de acesso público à base de dados',
    'Aviso de ligação:',
    'SQL Editor',
    'papel anon',
    'create_storefront_order',
    'XXXX',
    'service_role',
  ];

  for (const relDir of dirsToCheck) {
    const absDir = path.resolve(process.cwd(), relDir);
    for (const entry of fs.readdirSync(absDir)) {
      if (!entry.endsWith('.tsx') && !entry.endsWith('.ts')) continue;
      const content = fs.readFileSync(path.join(absDir, entry), 'utf-8');
      for (const phrase of forbiddenUiPhrases) {
        assert.equal(
          content.includes(phrase),
          false,
          `File ${relDir}/${entry} still contains forbidden technical UI phrase: "${phrase}"`
        );
      }
    }
  }
});
```

## src/utils/pwa.test.ts

```ts
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  detectInstallEnvironment,
  formatInstallOutcomeFeedback,
  getUnavailableInstallMessage,
  IOS_UNAVAILABLE_INSTALL_MESSAGE,
  isPWADebugQueryEnabled,
  isStandaloneDisplayMode,
  UNAVAILABLE_INSTALL_MESSAGE,
} from './pwa';

test('isStandaloneDisplayMode detects installed standalone mode without false positives on minimal-ui', () => {
  assert.equal(
    isStandaloneDisplayMode({
      standaloneMediaMatches: false,
      minimalUiMediaMatches: true,
      navigatorStandalone: false,
      referrer: 'XXXX',
    }),
    false
  );

  assert.equal(
    isStandaloneDisplayMode({
      standaloneMediaMatches: true,
      navigatorStandalone: false,
    }),
    true
  );

  assert.equal(
    isStandaloneDisplayMode({
      standaloneMediaMatches: false,
      windowControlsOverlayMediaMatches: true,
      navigatorStandalone: false,
    }),
    true
  );

  assert.equal(
    isStandaloneDisplayMode({
      standaloneMediaMatches: false,
      navigatorStandalone: true,
    }),
    true
  );

  assert.equal(
    isStandaloneDisplayMode({
      standaloneMediaMatches: false,
      referrer: 'XXXX://ao.bercalistore.app',
    }),
    true
  );
});

test('detectInstallEnvironment accurately detects iPhone, iPad, iPadOS desktop-mode, Android, and desktop browsers', () => {
  const iphoneSafari = detectInstallEnvironment({
    userAgent:
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1',
  });
  assert.equal(iphoneSafari.isIOS, true);
  assert.equal(iphoneSafari.os, 'ios');
  assert.equal(iphoneSafari.browser, 'safari');

  const ipadClassic = detectInstallEnvironment({
    userAgent:
      'Mozilla/5.0 (iPad; CPU OS 16_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.6 Mobile/15E148 Safari/604.1',
  });
  assert.equal(ipadClassic.isIOS, true);
  assert.equal(ipadClassic.os, 'ios');

  const ipadDesktopUA = detectInstallEnvironment({
    userAgent:
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15',
    platform: 'MacIntel',
    maxTouchPoints: 5,
  });
  assert.equal(ipadDesktopUA.isIOS, true);
  assert.equal(ipadDesktopUA.isMobile, true);
  assert.equal(ipadDesktopUA.os, 'ios');

  const macSafari = detectInstallEnvironment({
    userAgent:
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15',
    platform: 'MacIntel',
    maxTouchPoints: 0,
  });
  assert.equal(macSafari.isIOS, false);
  assert.equal(macSafari.isMobile, false);
  assert.equal(macSafari.os, 'macos');

  const androidChrome = detectInstallEnvironment({
    userAgent:
      'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Mobile Safari/537.36',
  });
  assert.equal(androidChrome.isAndroid, true);
  assert.equal(androidChrome.isIOS, false);
  assert.equal(androidChrome.browser, 'chrome');

  const winEdge = detectInstallEnvironment({
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36 Edg/128.0.0.0',
    platform: 'Win32',
    maxTouchPoints: 0,
  });
  assert.equal(winEdge.isMobile, false);
  assert.equal(winEdge.os, 'windows');
  assert.equal(winEdge.browser, 'edge');
});

test('getUnavailableInstallMessage returns exact discrete messages without browser menu instructions', () => {
  const iosEnv = detectInstallEnvironment({
    userAgent:
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 Version/17.5 Mobile/15E148 Safari/604.1',
  });
  assert.equal(
    getUnavailableInstallMessage(iosEnv),
    'A instalação direta não está disponível neste dispositivo.'
  );
  assert.equal(getUnavailableInstallMessage(iosEnv), IOS_UNAVAILABLE_INSTALL_MESSAGE);

  const androidEnv = detectInstallEnvironment({
    userAgent:
      'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/128.0.0.0 Mobile Safari/537.36',
  });
  assert.equal(
    getUnavailableInstallMessage(androidEnv),
    'Neste momento, a instalação não está disponível neste dispositivo.'
  );
  assert.equal(getUnavailableInstallMessage(androidEnv), UNAVAILABLE_INSTALL_MESSAGE);

  const desktopEnv = detectInstallEnvironment({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:129.0) Gecko/20100101 Firefox/129.0',
  });
  assert.equal(
    getUnavailableInstallMessage(desktopEnv),
    'Neste momento, a instalação não está disponível neste dispositivo.'
  );

  // Garante ausência total de instruções manuais de menu do navegador
  for (const msg of [IOS_UNAVAILABLE_INSTALL_MESSAGE, UNAVAILABLE_INSTALL_MESSAGE]) {
    assert.ok(!/menu|chrome|partilhar|ecrã inicial|ferramentas|opções/i.test(msg));
  }
});

test('formatInstallOutcomeFeedback handles accepted, dismissed, failed, and unavailable states cleanly', () => {
  const accepted = formatInstallOutcomeFeedback('accepted', { isIOS: false });
  assert.equal(accepted?.tone, 'success');
  assert.equal(accepted?.message, 'Aplicação instalada neste dispositivo.');

  assert.equal(formatInstallOutcomeFeedback('dismissed', { isIOS: false }), null);

  const failedAndroid = formatInstallOutcomeFeedback('failed', { isIOS: false });
  assert.equal(failedAndroid?.message, UNAVAILABLE_INSTALL_MESSAGE);

  const unavailableIOS = formatInstallOutcomeFeedback('unavailable', { isIOS: true });
  assert.equal(unavailableIOS?.message, IOS_UNAVAILABLE_INSTALL_MESSAGE);
});

test('isPWADebugQueryEnabled works deterministically', () => {
  assert.equal(isPWADebugQueryEnabled(''), false);
  assert.equal(isPWADebugQueryEnabled('?promocoes=1'), false);
  assert.equal(isPWADebugQueryEnabled('?debug=1'), false);
  assert.equal(isPWADebugQueryEnabled('?debug=pwa'), true);
  assert.equal(isPWADebugQueryEnabled('?cat=roupas&debug=pwa'), true);
});
```

## src/utils/store.test.ts

```ts
import test from 'node:test';
import assert from 'node:assert/strict';
import { PRODUCTS } from '../data/products';
import type { Product } from '../types/store';
import {
  calculateDiscountPercent,
  formatKz,
  getAvailabilityLabel,
  getProductAvailability,
  isProductPurchasable,
} from './format';
import { filterProducts, getDynamicCategories, getPromotionalProducts } from './catalog';
import {
  addOrIncrementCartItem,
  resolveValidatedCartLines,
  sanitizeStoredCart,
  updateCartItemQuantity,
} from './cart';
import { STORE_CONFIG, WHATSAPP_NUMBER } from '../config/store';
import {
  buildWhatsAppContactMessage,
  buildWhatsAppOrderMessage,
  buildWhatsAppProductInquiryMessage,
  buildWhatsAppUrl,
  calculateOrderSummary,
  clearConfirmedOrderFromSession,
  findMatchingDeliveryZone,
  formatInternationalWhatsApp,
  getMunicipalityPlaceholder,
  hasConfiguredWhatsApp,
  hasValidationErrors,
  isValidWhatsAppNumber,
  NO_ACTIVE_DELIVERY_ZONES_MESSAGE,
  normalizeWhatsAppNumber,
  readConfirmedOrderFromSession,
  resolveOfficialWhatsAppFromCompanyProfile,
  saveConfirmedOrderToSession,
  validateCheckoutForm,
} from './checkout';
import {
  applyFeaturedSelection,
  attachRelationsToProducts,
  buildCreateStorefrontOrderRpcArgs,
  buildStoreCategories,
  buildSupabaseOrderPayloads,
  classifyCheckoutRpcError,
  extractPublicStoreSettings,
  extractWhatsAppFromSettings,
  isPublishedProductRow,
  mapSupabaseProductToStoreProduct,
  resolveProductMediaUrl,
} from './supabaseMapper';

const TEST_CATALOG: Product[] = [
  {
    id: '11111111-1111-4111-8111-111111111111',
    name: 'Carregador Portátil Solar 20.000 mAh',
    slug: 'carregador-portatil-solar-20000-mah',
    sku: 'BRC-001',
    description: 'Bateria externa de alta capacidade com USB-C.',
    category: 'Energia e acessórios',
    categorySlug: 'energia-e-acessorios',
    price: 24500,
    oldPrice: 29000,
    images: ['XXXX'],
    features: [],
    stock: 8,
    featured: true,
    isNew: true,
    available: true,
    availabilityStatus: 'available',
  },
  {
    id: '22222222-2222-4222-8222-222222222222',
    name: 'Auscultadores Bluetooth Dobráveis',
    slug: 'auscultadores-bluetooth-dobraveis',
    sku: 'BRC-002',
    description: 'Auscultadores sem fios com estrutura dobrável.',
    category: 'Eletrónica',
    categorySlug: 'eletronica',
    price: 32000,
    oldPrice: 36500,
    images: [],
    features: [],
    stock: 5,
    featured: true,
    isNew: false,
    available: true,
    availabilityStatus: 'available',
  },
  {
    id: '33333333-3333-4333-8333-333333333333',
    name: 'Candeeiro de Secretária LED',
    slug: 'candeeiro-secretaria-led',
    sku: 'BRC-003',
    description: 'Iluminação recarregável por USB-C.',
    category: 'Casa',
    categorySlug: 'casa',
    price: 12500,
    images: [],
    features: [],
    stock: 10,
    featured: false,
    isNew: true,
    available: true,
    availabilityStatus: 'available',
  },
  {
    id: '44444444-4444-4444-8444-444444444444',
    name: 'Suporte Articulado para Portátil',
    slug: 'suporte-articulado-portatil',
    sku: 'BRC-004',
    description: 'Suporte dobrável em liga de alumínio.',
    category: 'Tecnologia',
    categorySlug: 'tecnologia',
    price: 15000,
    images: [],
    features: [],
    stock: 0,
    featured: false,
    isNew: false,
    available: false,
    availabilityStatus: 'out_of_stock',
  },
  {
    id: '55555555-5555-5555-8555-555555555555',
    name: 'Mochila Urbana Impermeável',
    slug: 'mochila-urbana-impermeavel',
    sku: 'BRC-005',
    description: 'Mochila resistente a salpicos de água.',
    category: 'Acessórios',
    categorySlug: 'acessorios',
    price: 19800,
    images: [],
    features: [],
    stock: 4,
    featured: false,
    isNew: false,
    available: false,
    availabilityStatus: 'temporarily_unavailable',
  },
];

test('production data file contains zero hardcoded demo products', () => {
  assert.equal(PRODUCTS.length, 0);
});

test('formatKz formats Angolan Kwanza amounts according to Bercali brand manual', () => {
  assert.equal(formatKz(12500), '12.500 Kz');
  assert.equal(formatKz(24500), '24.500 Kz');
  assert.equal(formatKz(1350000), '1.350.000 Kz');
  assert.equal(formatKz(0), '0 Kz');
  assert.equal(formatKz(-50), '0 Kz');
});

test('calculateDiscountPercent returns real discount only when oldPrice > price', () => {
  assert.equal(calculateDiscountPercent(24500, 29000), 16);
  assert.equal(calculateDiscountPercent(20000, 20000), null);
  assert.equal(calculateDiscountPercent(25000, 20000), null);
  assert.equal(calculateDiscountPercent(25000, undefined), null);
});

test('product availability prevents purchasing out_of_stock and temporarily_unavailable items', () => {
  const availableItem = TEST_CATALOG[0];
  const outOfStockItem = TEST_CATALOG.find((p) => p.availabilityStatus === 'out_of_stock')!;
  const tempUnavailableItem = TEST_CATALOG.find(
    (p) => p.availabilityStatus === 'temporarily_unavailable'
  )!;

  assert.equal(isProductPurchasable(availableItem), true);
  assert.equal(isProductPurchasable(outOfStockItem), false);
  assert.equal(isProductPurchasable(tempUnavailableItem), false);
  assert.equal(getAvailabilityLabel(getProductAvailability(outOfStockItem)), 'Esgotado');
  assert.equal(
    getAvailabilityLabel(getProductAvailability(tempUnavailableItem)),
    'Temporariamente indisponível'
  );
});

test('filterProducts handles accent/case-insensitive search, SKU search, and dynamic categories', () => {
  const categories = getDynamicCategories(TEST_CATALOG);
  assert.equal(categories.length, 5);

  const searchResult = filterProducts(TEST_CATALOG, { query: 'ELETRONICA' });
  assert.equal(searchResult.length, 1);
  assert.equal(searchResult[0].category, 'Eletrónica');

  const skuSearch = filterProducts(TEST_CATALOG, { query: 'brc-003' });
  assert.equal(skuSearch.length, 1);
  assert.equal(skuSearch[0].slug, 'candeeiro-secretaria-led');

  const emptySearch = filterProducts(TEST_CATALOG, { query: 'produto-que-nao-existe-xyz' });
  assert.equal(emptySearch.length, 0);

  const promos = getPromotionalProducts(TEST_CATALOG);
  assert.equal(promos.length, 2);
});

test('cart clamps quantities to stock, blocks unavailable products, and sanitizes localStorage', () => {
  const solar = TEST_CATALOG[0]; // stock: 8
  const soldOut = TEST_CATALOG.find((p) => p.availabilityStatus === 'out_of_stock')!;

  let cart = addOrIncrementCartItem([], solar, 3);
  assert.equal(cart.length, 1);
  assert.equal(cart[0].quantity, 3);

  cart = addOrIncrementCartItem(cart, solar, 20);
  assert.equal(cart[0].quantity, 8);

  cart = updateCartItemQuantity(cart, solar, 0);
  assert.equal(cart[0].quantity, 8);

  cart = addOrIncrementCartItem(cart, soldOut, 1);
  assert.equal(cart.length, 1);

  const tampered = [
    { productId: solar.id, quantity: 999 },
    { productId: soldOut.id, quantity: 2 },
    { productId: 'fake-id', quantity: 1 },
    null,
    'invalid',
  ];
  const sanitized = sanitizeStoredCart(tampered, TEST_CATALOG);
  assert.deepEqual(sanitized, [{ productId: solar.id, quantity: 8 }]);
});

test('checkout validation, delivery fee fallback, order number, and WhatsApp URL encoding work accurately', () => {
  const invalidErrors = validateCheckoutForm({
    fullName: '',
    phone: '123',
    province: '',
    municipality: '',
    neighborhood: '',
    addressReference: '',
    notes: '',
  });
  assert.equal(hasValidationErrors(invalidErrors), true);
  assert.ok(invalidErrors.fullName);
  assert.ok(invalidErrors.phone);
  assert.ok(invalidErrors.province);

  const validCustomer = {
    fullName: 'Mateus Manuel',
    phone: '923 456 789',
    province: 'Luanda',
    municipality: 'Belas',
    neighborhood: 'Talatona',
    addressReference: 'Próximo à rotunda principal, edifício 4',
    notes: 'Ligar antes da entrega',
  };
  assert.equal(hasValidationErrors(validateCheckoutForm(validCustomer)), false);

  const lines = resolveValidatedCartLines(
    [{ productId: TEST_CATALOG[0].id, quantity: 2 }],
    TEST_CATALOG
  );
  const summaryPending = calculateOrderSummary(lines, 'Luanda', 'Belas', []);
  assert.equal(summaryPending.productsSubtotalKz, 49000);
  assert.equal(summaryPending.delivery.label, 'A confirmar pela loja');
  assert.equal(summaryPending.estimatedTotalKz, null);

  const summaryWithRule = calculateOrderSummary(lines, 'Luanda', 'Belas', [
    { province: 'Luanda', municipality: 'Belas', feeKz: 2000 },
  ]);
  assert.equal(summaryWithRule.estimatedTotalKz, 51000);

  const message = buildWhatsAppOrderMessage(validCustomer, summaryPending, 'BRC-20261025-1234');
  assert.ok(message.includes('Olá, Bercali Store! Quero fazer uma encomenda.'));
  assert.ok(message.includes('Pedido nº: BRC-20261025-1234'));
  assert.ok(message.includes('(SKU: BRC-001)'));
  assert.ok(message.includes('Nome: Mateus Manuel'));
  assert.ok(message.includes('Subtotal dos produtos: 49.000 Kz'));
  assert.ok(message.includes('Entrega: A confirmar pela loja'));

  assert.equal(isValidWhatsAppNumber('SUBSTITUIR_PELO_NUMERO_OFICIAL'), false);
  assert.equal(isValidWhatsAppNumber('244923000000'), true);
  assert.equal(isValidWhatsAppNumber('+244 923 000 000'), false);

  const urlWithNumber = buildWhatsAppUrl('244923000000', message);
  assert.ok(urlWithNumber.startsWith('XXXX'));
  assert.equal(decodeURIComponent(urlWithNumber.split('?text=')[1]), message);
});

test('Supabase client validator accepts anon/publishable keys and blocks service_role/secret keys', async () => {
  const { isValidSupabaseUrl, validatePublicSupabaseKey } = await import('../lib/supabase');

  assert.equal(isValidSupabaseUrl('XXXX'), true);
  assert.equal(isValidSupabaseUrl(''), false);
  assert.equal(isValidSupabaseUrl('ftp://XXXX'), false);

  const makeJwt = (role: string) => {
    const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
    const payload = Buffer.from(JSON.stringify({ role, iss: 'supabase' })).toString('base64url');
    return `${header}.${payload}.signature`;
  };

  assert.deepEqual(validatePublicSupabaseKey(makeJwt('anon')), { valid: true });
  assert.deepEqual(validatePublicSupabaseKey('XXXX'), { valid: true });

  assert.deepEqual(validatePublicSupabaseKey(makeJwt('service_role')), {
    valid: false,
    reason: 'forbidden_secret_key',
  });
  assert.deepEqual(validatePublicSupabaseKey('XXXX'), {
    valid: false,
    reason: 'forbidden_secret_key',
  });
});

test('supabaseMapper maps published products, media URLs, sale prices, categories, settings, and order payloads', () => {
  const baseUrl = 'XXXX';

  // Draft/archived products are strictly excluded from the storefront
  assert.equal(isPublishedProductRow({ status: 'draft' }), false);
  assert.equal(isPublishedProductRow({ status: 'archived' }), false);
  assert.equal(isPublishedProductRow({ status: 'published' }), true);
  assert.equal(isPublishedProductRow({ status: 'active' }), true);

  // Storage path resolution handles relative bucket paths and full URLs
  assert.equal(
    resolveProductMediaUrl(
      { storage_path: 'products/cst-00011/1792903973657-ws4yn.jpg', media_url: null },
      baseUrl
    ),
    'XXXX'
  );

  const draftMapped = mapSupabaseProductToStoreProduct(
    {
      id: 'prod-draft',
      name: 'Rascunho',
      slug: 'rascunho',
      price: 10000,
      status: 'draft',
      is_available: true,
    },
    baseUrl
  );
  assert.equal(draftMapped, null);

  const publishedMapped = mapSupabaseProductToStoreProduct(
    {
      id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
      name: 'Smartwatch Bercali Pro',
      slug: 'smartwatch-bercali-pro',
      sku: 'CST-00011',
      description: 'Relógio inteligente resistente à água.',
      category_id: 'cat-1',
      price: '35000',
      sale_price: '29500',
      stock_quantity: 12,
      status: 'published',
      is_available: true,
      created_at: new Date().toISOString(),
      categories: {
        id: 'cat-1',
        name: 'Relógios e Smartwatches',
        slug: 'relogios-smartwatches',
        is_active: true,
      },
      product_media: [
        {
          id: 'm2',
          product_id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
          storage_path: 'products/cst-00011/1792903974924-xwn5e.jpg',
          media_type: 'image/jpeg',
          sort_order: 2,
        },
        {
          id: 'm1',
          product_id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
          storage_path: 'products/cst-00011/1792903973657-ws4yn.jpg',
          media_type: 'image/jpeg',
          sort_order: 1,
        },
        {
          id: 'm3',
          product_id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
          storage_path: 'products/cst-00011/demo.mp4',
          media_type: 'video/mp4',
          alt_text: 'Demonstração real',
          sort_order: 3,
        },
      ],
    },
    baseUrl
  );

  assert.ok(publishedMapped);
  assert.equal(publishedMapped.price, 29500);
  assert.equal(publishedMapped.oldPrice, 35000);
  assert.equal(publishedMapped.sku, 'CST-00011');
  assert.equal(publishedMapped.category, 'Relógios e Smartwatches');
  assert.equal(publishedMapped.categorySlug, 'relogios-smartwatches');
  assert.equal(publishedMapped.images.length, 2);
  assert.ok(publishedMapped.images[0].endsWith('1792903973657-ws4yn.jpg'));
  assert.ok(publishedMapped.video?.mp4?.endsWith('demo.mp4'));
  assert.equal(publishedMapped.video?.caption, 'Demonstração real');
  assert.equal(publishedMapped.isNew, true);
  assert.equal(publishedMapped.available, true);

  // Categories include active Supabase categories even with 0 products, and exclude inactive ones
  const mergedCategories = buildStoreCategories(
    [
      { id: 'cat-1', name: 'Relógios e Smartwatches', slug: 'relogios-smartwatches', is_active: true },
      { id: 'cat-2', name: 'Áudio', slug: 'audio', is_active: true },
      { id: 'cat-3', name: 'Inativa', slug: 'inativa', is_active: false },
    ],
    [publishedMapped]
  );
  assert.equal(mergedCategories.length, 2);
  assert.equal(mergedCategories[0].count, 1);
  assert.equal(mergedCategories[0].availableCount, 1);
  assert.equal(mergedCategories[1].count, 0);

  // Featured selection avoids duplicate home grids when <= 4 products, and picks up to 4 when > 4
  assert.equal(applyFeaturedSelection([publishedMapped])[0].featured, false);
  const featuredFive = applyFeaturedSelection(TEST_CATALOG);
  assert.equal(featuredFive.filter((p) => p.featured).length, 3); // 3 purchasable items in TEST_CATALOG

  // Store settings WhatsApp extraction normalizes 9-digit Angolan numbers to 244 prefix
  assert.equal(
    extractWhatsAppFromSettings(
      [{ setting_key: 'whatsapp_number', setting_value: '+244 923 111 222' }],
      'SUBSTITUIR_PELO_NUMERO_OFICIAL'
    ),
    '244923111222'
  );
  assert.equal(
    extractWhatsAppFromSettings(
      [{ setting_key: 'general', setting_value: { whatsapp: '924000111' } }],
      'SUBSTITUIR_PELO_NUMERO_OFICIAL'
    ),
    '244924000111'
  );

  // Order payload matches exact customers, orders, and order_items columns
  const lines = resolveValidatedCartLines(
    [{ productId: publishedMapped.id, quantity: 2 }],
    [publishedMapped]
  );
  const summary = calculateOrderSummary(lines, 'Luanda', 'Talatona', []);
  const payloads = buildSupabaseOrderPayloads({
    customerId: 'cust-uuid-1',
    orderId: 'order-uuid-1',
    orderNumber: 'BRC-20261025-9999',
    customer: {
      fullName: 'Ana Paula',
      phone: '923 999 888',
      province: 'Luanda',
      municipality: 'Talatona',
      neighborhood: 'Benfica',
      addressReference: 'Rua 5, Casa 12',
      notes: 'Entregar de tarde',
    },
    summary,
  });

  assert.deepEqual(payloads.customerRow, {
    id: 'cust-uuid-1',
    full_name: 'Ana Paula',
    phone: '923 999 888',
    email: null,
    city: 'Talatona, Luanda',
    notes: 'Entregar de tarde',
    source: 'online_store',
  });
  assert.equal(payloads.orderRow.order_number, 'BRC-20261025-9999');
  assert.equal(payloads.orderRow.customer_id, 'cust-uuid-1');
  assert.equal(payloads.orderRow.status, 'pending');
  assert.equal(payloads.orderRow.payment_status, 'pending');
  assert.equal(payloads.orderRow.source, 'online_store');
  assert.equal(payloads.orderRow.subtotal, 59000);
  assert.equal(payloads.orderRow.total_amount, 59000);
  assert.equal(payloads.orderRow.currency, 'AOA');
  assert.ok(payloads.orderRow.delivery_address.includes('Província: Luanda'));
  assert.equal(payloads.orderItemRows.length, 1);
  assert.deepEqual(payloads.orderItemRows[0], {
    order_id: 'order-uuid-1',
    product_id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    product_name: 'Smartwatch Bercali Pro',
    product_sku: 'CST-00011',
    quantity: 2,
    unit_price: 29500,
    line_total: 59000,
  });
});

test('non-draft Admin Panel status variants, decoupled joins, missing categories, and zero-price sale_price never drop valid products', () => {
  const baseUrl = 'XXXX';

  for (const visibleStatus of [
    'published',
    'active',
    'available',
    'in_stock',
    'low_stock',
    'out_of_stock',
    'disponivel',
    'disponível',
    'esgotado',
    null,
    '',
  ]) {
    assert.equal(
      isPublishedProductRow({ status: visibleStatus }),
      true,
      `Expected status "${String(visibleStatus)}" to remain visible`
    );
  }

  for (const hiddenStatus of [
    'draft',
    'rascunho',
    'archived',
    'arquivado',
    'inactive',
    'inativo',
    'hidden',
    'oculto',
  ]) {
    assert.equal(
      isPublishedProductRow({ status: hiddenStatus }),
      false,
      `Expected status "${hiddenStatus}" to be hidden`
    );
  }

  // Decoupled flat table join keeps products even when categories or product_media are empty
  const joined = attachRelationsToProducts(
    [
      {
        id: 'prod-1',
        name: 'Artigo CST-00011',
        sku: 'CST-00011',
        category_id: 'missing-cat',
        price: 0,
        sale_price: 18500,
        stock_quantity: 0,
        status: 'out_of_stock',
        is_available: true,
      },
    ],
    [],
    [
      {
        id: 'med-1',
        product_id: 'prod-1',
        storage_path: 'products/cst-00011/1792903973657-ws4yn.jpg',
        media_type: 'image/jpeg',
        sort_order: 1,
      },
    ]
  );

  const mapped = mapSupabaseProductToStoreProduct(joined[0], baseUrl);
  assert.ok(mapped);
  assert.equal(mapped.price, 18500);
  assert.equal(mapped.category, 'Geral');
  assert.equal(mapped.availabilityStatus, 'out_of_stock');
  assert.equal(mapped.available, false);
  assert.equal(mapped.images.length, 1);
});

test('manage_stock=false keeps zero-quantity custom products purchasable while manage_stock=true enforces stock', () => {
  const baseUrl = 'XXXX';

  const unmanagedProduct = mapSupabaseProductToStoreProduct(
    {
      id: 'prod-custom-closet',
      name: 'Closet Sob Medida',
      slug: 'closet-sob-medida',
      sku: 'CLS-010',
      price: 150000,
      stock_quantity: 0,
      manage_stock: false,
      status: 'active',
      is_available: true,
    },
    baseUrl
  );

  assert.ok(unmanagedProduct);
  assert.equal(unmanagedProduct.manageStock, false);
  assert.equal(unmanagedProduct.availabilityStatus, 'available');
  assert.equal(isProductPurchasable(unmanagedProduct), true);

  const cartWithCustom = addOrIncrementCartItem([], unmanagedProduct, 3);
  assert.equal(cartWithCustom.length, 1);
  assert.equal(cartWithCustom[0].quantity, 3);
});

test('extractPublicStoreSettings syncs commercial info, contacts, socials, delivery rules, banners, and store status without inventing missing links or exposing secrets', async () => {
  const { extractPublicStoreSettings } = await import('./supabaseMapper');
  const { buildWhatsAppProductInquiryMessage } = await import('./checkout');

  // Empty settings never invent contacts, emails, or social links
  const defaults = extractPublicStoreSettings([]);
  assert.equal(defaults.brandName, 'Bercali Store');
  assert.equal(defaults.isStoreActive, true);
  assert.equal(defaults.email, null);
  assert.equal(defaults.phone, null);
  assert.deepEqual(defaults.socialLinks, {});

  // Rich Admin Panel settings (both grouped JSON and flat rows) + ignored secret/pixel rows
  const synced = extractPublicStoreSettings(
    [
      {
        setting_key: 'general',
        setting_value: {
          store_name: 'Bercali Store Angola',
          slogan: 'Qualidade e rapidez em Luanda',
          whatsapp: '+244 923 555 777',
          phone: '+244 923 555 777',
          email: 'contacto@bercalistore.ao',
          address: 'Talatona, Luanda',
          instagram: '@bercalistore',
          facebook: 'XXXX',
          is_store_active: false,
          closed_message: 'Estamos em inventário até às 14h.',
        },
      },
      {
        setting_key: 'delivery',
        setting_value: {
          free_delivery_threshold: 100000,
          default_delivery_fee: 3500,
          zones: [
            { province: 'Luanda', municipality: 'Belas', feeKz: 2500, estimatedTime: '2h a 4h' },
          ],
        },
      },
      {
        setting_key: 'promo_banner',
        setting_value: { text: 'Entrega grátis acima de 100.000 Kz em Luanda!' },
      },
      {
        setting_key: 'meta_pixel_secret_token',
        setting_value: 'SHOULD_NEVER_BE_READ',
      },
    ],
    'XXXX'
  );

  assert.equal(synced.brandName, 'Bercali Store Angola');
  assert.equal(synced.whatsappNumber, '244923555777');
  assert.equal(synced.phone, '+244 923 555 777');
  assert.equal(synced.email, 'contacto@bercalistore.ao');
  assert.equal(synced.address, 'Talatona, Luanda');
  assert.equal(synced.socialLinks.instagram, 'XXXX');
  assert.equal(synced.socialLinks.facebook, 'XXXX');
  assert.equal(synced.socialLinks.tiktok, undefined);
  assert.equal(synced.isStoreActive, false);
  assert.equal(synced.closedMessage, 'Estamos em inventário até às 14h.');
  assert.equal(synced.freeDeliveryThresholdKz, 100000);
  assert.equal(synced.defaultDeliveryFeeKz, 3500);
  assert.equal(synced.deliveryFeeRules.length, 1);
  assert.equal(synced.deliveryFeeRules[0].feeKz, 2500);
  assert.equal(synced.promoBanner?.text, 'Entrega grátis acima de 100.000 Kz em Luanda!');

  // Product inquiry WhatsApp message includes selected product name, SKU, price, and quantity
  const inquiryMsg = buildWhatsAppProductInquiryMessage(
    TEST_CATALOG[0],
    2,
    synced.brandName
  );
  assert.ok(inquiryMsg.includes('Bercali Store Angola'));
  assert.ok(inquiryMsg.includes('Carregador Portátil Solar 20.000 mAh'));
  assert.ok(inquiryMsg.includes('Ref./SKU: BRC-001'));
  assert.ok(inquiryMsg.includes('24.500 Kz'));
  assert.ok(inquiryMsg.includes('Quantidade pretendida: 2'));
});

test('verifyAndRecalculateOrder enforces store closure, stock availability, and live server prices over stale client prices', async () => {
  const { verifyAndRecalculateOrder } = await import('./supabaseMapper');

  const customer = {
    fullName: 'Carlos Neto',
    phone: '923 888 777',
    email: 'carlos@exemplo.ao',
    province: 'Luanda',
    municipality: 'Belas',
    neighborhood: 'Talatona',
    addressReference: 'Rua Direita, Casa 10',
    notes: '',
  };

  // 1. Blocks order registration when store is inactive in store_settings
  const closedCheck = verifyAndRecalculateOrder({
    requestedItems: [{ productId: '6cfa42de-1bf6-4595-9f2e-73d682bfeecf', quantity: 1 }],
    customer,
    liveProductRows: [
      {
        id: '6cfa42de-1bf6-4595-9f2e-73d682bfeecf',
        name: 'Closets',
        slug: 'closets-001',
        sku: '001',
        price: 80,
        sale_price: 65,
        stock_quantity: 80,
        manage_stock: true,
        is_available: true,
        status: 'active',
      },
    ],
    liveSettingsRows: [
      { setting_key: 'is_active', setting_value: false },
      { setting_key: 'closed_message', setting_value: 'Loja encerrada temporariamente.' },
    ],
  });

  assert.equal(closedCheck.ok, false);
  if (!closedCheck.ok) {
    assert.equal(closedCheck.reason, 'store_closed');
    assert.equal(closedCheck.message, 'Loja encerrada temporariamente.');
  }

  // 2. Blocks order registration when requested quantity exceeds live stock
  const stockConflictCheck = verifyAndRecalculateOrder({
    requestedItems: [{ productId: '6cfa42de-1bf6-4595-9f2e-73d682bfeecf', quantity: 5 }],
    customer,
    liveProductRows: [
      {
        id: '6cfa42de-1bf6-4595-9f2e-73d682bfeecf',
        name: 'Closets',
        slug: 'closets-001',
        sku: '001',
        price: 150000,
        sale_price: 130000,
        stock_quantity: 2,
        manage_stock: true,
        is_available: true,
        status: 'active',
      },
    ],
    liveSettingsRows: [{ setting_key: 'is_active', setting_value: true }],
  });

  assert.equal(stockConflictCheck.ok, false);
  if (!stockConflictCheck.ok) {
    assert.equal(stockConflictCheck.reason, 'stock_conflict');
  }

  // 3. Recalculates authoritative prices & delivery fee from live DB rows (ignoring any tampered browser price)
  const validCheck = verifyAndRecalculateOrder({
    requestedItems: [{ productId: '6cfa42de-1bf6-4595-9f2e-73d682bfeecf', quantity: 2 }],
    customer,
    liveProductRows: [
      {
        id: '6cfa42de-1bf6-4595-9f2e-73d682bfeecf',
        name: 'Closets',
        slug: 'closets-001',
        sku: '001',
        price: 150000,
        sale_price: 130000,
        stock_quantity: 10,
        manage_stock: true,
        is_available: true,
        status: 'active',
      },
    ],
    liveSettingsRows: [
      { setting_key: 'is_active', setting_value: true },
      {
        setting_key: 'delivery_fee_rules',
        setting_value: [{ province: 'Luanda', municipality: 'Belas', feeKz: 2500 }],
      },
    ],
  });

  assert.equal(validCheck.ok, true);
  if (validCheck.ok) {
    assert.equal(validCheck.verifiedSummary.productsSubtotalKz, 260000);
    assert.equal(validCheck.verifiedSummary.delivery.amountKz, 2500);
    assert.equal(validCheck.verifiedSummary.estimatedTotalKz, 262500);
  }
});

test('WhatsApp configuration has no hardcoded phone number and normalizes +244 links cleanly', () => {
  assert.equal(WHATSAPP_NUMBER, '');
  assert.equal(hasConfiguredWhatsApp(''), false);
  assert.equal(buildWhatsAppUrl('', 'Olá'), '');
  assert.equal(buildWhatsAppUrl('   ', 'Olá'), '');

  assert.equal(normalizeWhatsAppNumber('+244 923 111 222'), '244923111222');
  assert.equal(normalizeWhatsAppNumber('923 111 222'), '244923111222');
  assert.equal(normalizeWhatsAppNumber('00244923111222'), '244923111222');
  assert.equal(formatInternationalWhatsApp('923111222'), '+244923111222');

  const link = buildWhatsAppUrl('+244 923 111 222', 'Olá Bercali');
  assert.equal(link, 'XXXX');
});

test('extractPublicStoreSettings reads WhatsApp number and message templates from store_settings', () => {
  const emptySettings = extractPublicStoreSettings([]);
  assert.equal(emptySettings.whatsappNumber, '');
  assert.equal(emptySettings.whatsappMessageTemplate, null);

  const configured = extractPublicStoreSettings([
    { setting_key: 'whatsapp_number', setting_value: '923 444 555' },
    {
      setting_key: 'whatsapp_message_template',
      setting_value: 'Olá equipa {{loja}}, preciso de apoio!',
    },
    {
      setting_key: 'whatsapp_order_template',
      setting_value: 'Novo pedido {{codigo}} para {{loja}}:\n{{itens}}\nTotal: {{total}}',
    },
  ]);

  assert.equal(configured.whatsappNumber, '244923444555');
  assert.equal(
    buildWhatsAppContactMessage('Bercali Store', configured.whatsappMessageTemplate),
    'Olá equipa Bercali Store, preciso de apoio!'
  );

  const productMsg = buildWhatsAppProductInquiryMessage(
    TEST_CATALOG[0],
    1,
    'Bercali Store',
    'Olá {{loja}}, quero encomendar {{produto}} ({{preco}}).'
  );
  assert.ok(productMsg.includes('Carregador Portátil Solar 20.000 mAh'));

  const summary = calculateOrderSummary(
    [{ product: TEST_CATALOG[0], quantity: 2, lineSubtotal: 49000 }],
    '',
    '',
    []
  );
  const orderMsg = buildWhatsAppOrderMessage(
    {
      fullName: 'Ana Silva',
      phone: '923000111',
      province: '',
      municipality: '',
      neighborhood: '',
      addressReference: '',
      notes: '',
    },
    summary,
    'BRC-20261028-9999',
    'Bercali Store',
    configured.whatsappOrderTemplate
  );
  assert.ok(orderMsg.includes('BRC-20261028-9999'));
  assert.ok(orderMsg.includes('Carregador Portátil Solar 20.000 mAh'));
  assert.ok(orderMsg.includes('49.000 Kz'));
});

test('validateCheckoutForm in storefront mode blocks when no active zones exist and requires an active province (Luanda or Bengo)', () => {
  const baseCustomer = {
    fullName: 'Carlos Mateus',
    phone: '923 123 456',
    deliveryZone: '',
    deliveryZoneId: '',
    province: '',
    municipality: '',
    neighborhood: '',
    addressReference: '',
    notes: '',
  };

  // Sem zonas ativas: mostra "De momento não estamos a aceitar entregas" e impede concluir
  const noZonesErrors = validateCheckoutForm(baseCustomer, {
    mode: 'storefront',
    deliveryZones: [],
  });
  assert.equal(hasValidationErrors(noZonesErrors), true);
  assert.equal(noZonesErrors.province, NO_ACTIVE_DELIVERY_ZONES_MESSAGE);

  // Com Luanda e Bengo ativas: exige escolha de uma província ativa (sem pré-seleção)
  const zones = [
    { id: 'zone-luanda', zoneName: 'Luanda', province: 'Luanda', feeKz: 2000, estimatedTime: '24h' },
    { id: 'zone-bengo', zoneName: 'Bengo', province: 'Bengo', feeKz: 4500, estimatedTime: '24h a 48h' },
  ];
  const missingProvinceErrors = validateCheckoutForm(baseCustomer, {
    mode: 'storefront',
    deliveryZones: zones,
  });
  assert.equal(Boolean(missingProvinceErrors.province), true);

  // Província fora das zonas ativas é rejeitada
  const inactiveProvinceErrors = validateCheckoutForm(
    { ...baseCustomer, province: 'Huíla', deliveryZone: 'Huíla' },
    { mode: 'storefront', deliveryZones: zones }
  );
  assert.equal(Boolean(inactiveProvinceErrors.province), true);

  const validLuandaErrors = validateCheckoutForm(
    { ...baseCustomer, province: 'Luanda', deliveryZone: 'Luanda', deliveryZoneId: 'zone-luanda' },
    { mode: 'storefront', deliveryZones: zones }
  );
  assert.equal(hasValidationErrors(validLuandaErrors), false);

  const validBengoErrors = validateCheckoutForm(
    { ...baseCustomer, province: 'Bengo', deliveryZone: 'Bengo', deliveryZoneId: 'zone-bengo' },
    { mode: 'storefront', deliveryZones: zones }
  );
  assert.equal(hasValidationErrors(validBengoErrors), false);
});

test('delivery_zones from store_settings filters inactive zones, resolves placeholders, sums fee + timeframe, and populates RPC + WhatsApp', () => {
  assert.ok(STORE_CONFIG.deliveryInfo.includes('Entregamos em Luanda e Bengo'));
  assert.equal(getMunicipalityPlaceholder('Luanda'), 'Ex.: Belas, Viana, Cazenga...');
  assert.equal(getMunicipalityPlaceholder('Bengo'), 'Ex.: Caxito, Dande, Dembos...');

  const settingsWithActiveAndInactive = extractPublicStoreSettings([
    {
      setting_key: 'delivery_zones',
      setting_value: [
        {
          id: 'uuid-luanda',
          name: 'Luanda',
          province: 'Luanda',
          fee: 2000,
          estimated_time: 'Mesmo dia / 24h',
          is_active: true,
        },
        {
          id: 'uuid-bengo',
          name: 'Bengo',
          province: 'Bengo',
          deliveryFee: 4000,
          prazo: '24h a 48h',
          active: true,
        },
        {
          id: 'uuid-benguela',
          name: 'Benguela',
          province: 'Benguela',
          fee: 6500,
          is_active: false,
        },
      ],
    },
  ]);

  assert.equal(settingsWithActiveAndInactive.deliveryFeeRules.length, 2);
  assert.deepEqual(
    settingsWithActiveAndInactive.deliveryFeeRules.map((z) => z.zoneName),
    ['Luanda', 'Bengo']
  );

  // Se todas as zonas forem desativadas no painel, deliveryFeeRules fica vazio
  const settingsAllDisabled = extractPublicStoreSettings([
    {
      setting_key: 'delivery_zones',
      setting_value: [
        { id: 'uuid-luanda', name: 'Luanda', fee: 2000, is_active: false },
        { id: 'uuid-bengo', name: 'Bengo', fee: 4000, status: 'inactive' },
      ],
    },
  ]);
  assert.equal(settingsAllDisabled.deliveryFeeRules.length, 0);

  const bengoZone = findMatchingDeliveryZone(settingsWithActiveAndInactive.deliveryFeeRules, {
    deliveryZoneId: 'uuid-bengo',
    province: 'Bengo',
  });
  assert.ok(bengoZone);
  assert.equal(bengoZone.feeKz, 4000);
  assert.equal(bengoZone.estimatedTime, '24h a 48h');

  const lines = resolveValidatedCartLines(
    [{ productId: TEST_CATALOG[0].id, quantity: 1 }],
    TEST_CATALOG
  );
  const summaryBengo = calculateOrderSummary(
    lines,
    'Bengo',
    'Dande',
    settingsWithActiveAndInactive.deliveryFeeRules,
    { deliveryZone: 'Bengo', deliveryZoneId: 'uuid-bengo' }
  );

  assert.equal(summaryBengo.productsSubtotalKz, 24500);
  assert.equal(summaryBengo.delivery.known, true);
  assert.equal(summaryBengo.delivery.amountKz, 4000);
  assert.equal(summaryBengo.delivery.estimatedTime, '24h a 48h');
  assert.equal(summaryBengo.estimatedTotalKz, 28500);

  const customerBengo = {
    fullName: 'Helena Costa',
    phone: '923 400 500',
    deliveryZoneId: 'uuid-bengo',
    deliveryZone: 'Bengo',
    province: 'Bengo',
    municipality: 'Dande',
    neighborhood: 'Caxito Centro',
    addressReference: 'Junto ao mercado municipal',
    notes: '',
  };

  const rpcArgs = buildCreateStorefrontOrderRpcArgs({
    customer: customerBengo,
    summary: summaryBengo,
    idempotencyKey: 'ORD-BENGO-01',
    deliveryZones: settingsWithActiveAndInactive.deliveryFeeRules,
  });
  assert.equal(rpcArgs.p_delivery_zone_id, 'uuid-bengo');
  assert.equal(rpcArgs.p_delivery_fee, 4000);
  assert.equal(rpcArgs.p_customer_city, 'Dande, Bengo');

  const waMsg = buildWhatsAppOrderMessage(
    customerBengo,
    summaryBengo,
    'BRC-20261029-7777',
    'Bercali Store'
  );
  assert.ok(waMsg.includes('Bengo'));
  assert.ok(waMsg.includes('Dande'));
  assert.ok(waMsg.includes('4.000 Kz'));
  assert.ok(waMsg.includes('28.500 Kz'));
});

test('buildCreateStorefrontOrderRpcArgs builds exact parameter names, UUID productId, integer quantity, and min-3-char address', () => {
  const lines = resolveValidatedCartLines(
    [{ productId: TEST_CATALOG[0].id, quantity: 3 }],
    TEST_CATALOG
  );
  const zones = [
    {
      id: 'zone-uuid-talatona',
      zoneName: 'Talatona',
      province: 'Luanda',
      feeKz: 2500,
    },
  ];
  const summaryWithZone = calculateOrderSummary(lines, 'Luanda', '', zones, {
    deliveryZone: 'Talatona',
  });

  const rpcArgs = buildCreateStorefrontOrderRpcArgs({
    customer: {
      fullName: '  João Baptista  ',
      phone: ' 923 111 222 ',
      email: '  joao@exemplo.ao ',
      deliveryZone: 'Talatona',
      province: 'Luanda',
      municipality: 'Belas',
      neighborhood: 'Talatona',
      addressReference: 'Rua 10, Casa 4',
      notes: '  Entregar de manhã ',
    },
    summary: summaryWithZone,
    idempotencyKey: 'BRC-20261029-1234-uniq1',
    deliveryZones: zones,
  });

  assert.deepEqual(Object.keys(rpcArgs).sort(), [
    'p_customer_city',
    'p_customer_email',
    'p_customer_name',
    'p_customer_notes',
    'p_customer_phone',
    'p_delivery_address',
    'p_delivery_fee',
    'p_delivery_zone_id',
    'p_idempotency_key',
    'p_items',
    'p_source',
  ]);

  assert.equal(rpcArgs.p_customer_name, 'João Baptista');
  assert.equal(rpcArgs.p_customer_phone, '923 111 222');
  assert.equal(rpcArgs.p_customer_email, 'joao@exemplo.ao');
  assert.equal(rpcArgs.p_customer_city, 'Belas, Luanda');
  assert.ok(rpcArgs.p_delivery_address.length >= 3);
  assert.equal(rpcArgs.p_delivery_zone_id, 'zone-uuid-talatona');
  assert.equal(typeof rpcArgs.p_delivery_fee, 'number');
  assert.equal(rpcArgs.p_delivery_fee, 2500);
  assert.equal(rpcArgs.p_customer_notes, 'Entregar de manhã');
  assert.equal(rpcArgs.p_source, 'whatsapp_store');
  assert.equal(rpcArgs.p_idempotency_key, 'BRC-20261029-1234-uniq1');

  assert.equal(rpcArgs.p_items.length, 1);
  assert.deepEqual(Object.keys(rpcArgs.p_items[0]), ['productId', 'quantity']);
  assert.equal(rpcArgs.p_items[0].productId, '11111111-1111-4111-8111-111111111111');
  assert.notEqual(rpcArgs.p_items[0].productId, TEST_CATALOG[0].sku);
  assert.equal(rpcArgs.p_items[0].quantity, 3);
  assert.equal(Number.isInteger(rpcArgs.p_items[0].quantity), true);

  // Sem campos opcionais nem zona: email e zone_id são null, e morada mantém mínimo de 3 caracteres
  const minimalSummary = calculateOrderSummary(lines, '', '', []);
  const minimalArgs = buildCreateStorefrontOrderRpcArgs({
    customer: {
      fullName: 'Maria Silva',
      phone: '924000999',
      email: '',
      deliveryZone: '',
      province: '',
      municipality: '',
      neighborhood: '',
      addressReference: '',
      notes: '',
    },
    summary: minimalSummary,
    idempotencyKey: 'BRC-20261029-5678-uniq2',
    deliveryZones: [],
  });

  assert.equal(minimalArgs.p_customer_email, null);
  assert.equal(minimalArgs.p_delivery_zone_id, null);
  assert.equal(minimalArgs.p_delivery_fee, 0);
  assert.equal(minimalArgs.p_customer_notes, '');
  assert.equal(minimalArgs.p_source, 'whatsapp_store');
  assert.ok(minimalArgs.p_delivery_address.length >= 3);
});

test('classifyCheckoutRpcError surfaces server business-rule messages and hides internal SQL/RLS errors', () => {
  const stockErr = classifyCheckoutRpcError({
    code: 'P0001',
    message: 'Stock insuficiente para Carregador Solar (disponível: 1).',
    details: null,
  });
  assert.equal(stockErr.isBusinessRule, true);
  assert.equal(stockErr.status, 'stock_conflict');
  assert.equal(stockErr.serverMessage, 'Stock insuficiente para Carregador Solar (disponível: 1).');

  const unavailErr = classifyCheckoutRpcError({
    code: 'P0001',
    message: 'PRODUTO_INDISPONIVEL: O artigo selecionado já não está disponível.',
    details: null,
  });
  assert.equal(unavailErr.isBusinessRule, true);
  assert.equal(unavailErr.status, 'stock_conflict');
  assert.equal(unavailErr.serverMessage, 'O artigo selecionado já não está disponível.');

  const closedErr = classifyCheckoutRpcError({
    code: 'P0001',
    message: 'A loja encontra-se encerrada neste momento.',
    details: null,
  });
  assert.equal(closedErr.isBusinessRule, true);
  assert.equal(closedErr.status, 'store_closed');
  assert.equal(closedErr.serverMessage, 'A loja encontra-se encerrada neste momento.');

  const invalidDataErr = classifyCheckoutRpcError({
    code: '22023',
    message: 'O endereço de entrega deve ter pelo menos 3 caracteres.',
    details: null,
  });
  assert.equal(invalidDataErr.isBusinessRule, true);
  assert.equal(invalidDataErr.status, 'error');
  assert.equal(
    invalidDataErr.serverMessage,
    'O endereço de entrega deve ter pelo menos 3 caracteres.'
  );

  // Erros técnicos de esquema ou permissões RLS não expõem detalhes internos no ecrã
  const rlsErr = classifyCheckoutRpcError({
    code: '42501',
    message: 'permission denied for function create_storefront_order',
    details: null,
  });
  assert.equal(rlsErr.isBusinessRule, false);
  assert.equal(rlsErr.status, 'rls_blocked');
  assert.equal(rlsErr.serverMessage, null);

  const missingFnErr = classifyCheckoutRpcError({
    code: 'PGRST202',
    message: 'Could not find the function public.create_storefront_order in the schema cache',
    details: null,
  });
  assert.equal(missingFnErr.isBusinessRule, false);
  assert.equal(missingFnErr.serverMessage, null);
});

test('company_profile in store_settings normalizes +244 WhatsApp link, applies template with all order fields, and stays blank when WhatsApp is empty', () => {
  // 1. Key-value row `company_profile` com número local de 9 dígitos e modelo de mensagem
  const kvCompanyProfile = extractPublicStoreSettings([
    {
      setting_key: 'company_profile',
      setting_value: {
        name: 'Bercali Store Oficial',
        whatsapp: '923 777 888',
        whatsappMessageTemplate: 'Olá {{loja}}! Segue o meu pedido confirmado:',
      },
    },
  ]);
  assert.equal(kvCompanyProfile.brandName, 'Bercali Store Oficial');
  assert.equal(kvCompanyProfile.whatsappNumber, '244923777888');
  assert.equal(
    kvCompanyProfile.whatsappMessageTemplate,
    'Olá Bercali Store Oficial! Segue o meu pedido confirmado:'.replace(
      'Bercali Store Oficial',
      '{{loja}}'
    )
  );

  // 2. Linha colunar com JSONB `company_profile` e campos camelCase
  const columnarCompanyProfile = extractPublicStoreSettings([
    {
      id: 'settings-1',
      company_profile: {
        companyName: 'Bercali Angola',
        whatsappPhone: '+244 924 111 222',
        orderMessageTemplate: 'Encomenda {{codigo}} — Cliente {{nome}} ({{telefone}})',
      },
    },
  ]);
  assert.equal(columnarCompanyProfile.brandName, 'Bercali Angola');
  assert.equal(columnarCompanyProfile.whatsappNumber, '244924111222');

  // 3. Quando WhatsApp está em branco em company_profile (mesmo que exista telefone geral), whatsappNumber fica vazio
  const blankWaProfile = extractPublicStoreSettings([
    {
      setting_key: 'company_profile',
      setting_value: {
        name: 'Bercali Store',
        whatsapp: '   ',
        phone: '+244 222 000 111',
      },
    },
  ]);
  assert.equal(blankWaProfile.whatsappNumber, '');
  assert.equal(buildWhatsAppUrl(blankWaProfile.whatsappNumber, 'Teste'), '');

  // 4. Mensagem final contém obrigatoriamente: código, nome, telefone, zona e referência, produtos com quantidades e Kz, taxa de entrega e total
  const lines = resolveValidatedCartLines(
    [{ productId: TEST_CATALOG[0].id, quantity: 2 }],
    TEST_CATALOG
  );
  const rules = [{ zoneName: 'Talatona', province: 'Luanda', feeKz: 2500 }];
  const summary = calculateOrderSummary(lines, 'Luanda', 'Belas', rules, {
    deliveryZone: 'Talatona',
  });

  const fullMsg = buildWhatsAppOrderMessage(
    {
      fullName: 'João Manuel',
      phone: '923 555 444',
      deliveryZone: 'Talatona',
      province: 'Luanda',
      municipality: 'Belas',
      neighborhood: 'Talatona',
      addressReference: 'Junto ao Belas Shopping',
      notes: 'Ligar à chegada',
    },
    summary,
    'ORD-2026-0099',
    kvCompanyProfile.brandName,
    kvCompanyProfile.whatsappMessageTemplate
  );

  assert.ok(fullMsg.includes('Olá Bercali Store Oficial! Segue o meu pedido confirmado:'));
  assert.ok(fullMsg.includes('ORD-2026-0099'));
  assert.ok(fullMsg.includes('João Manuel'));
  assert.ok(fullMsg.includes('923 555 444'));
  assert.ok(fullMsg.includes('Talatona'));
  assert.ok(fullMsg.includes('Junto ao Belas Shopping'));
  assert.ok(fullMsg.includes('Carregador Portátil Solar 20.000 mAh'));
  assert.ok(fullMsg.includes('Quantidade: 2'));
  assert.ok(fullMsg.includes('24.500 Kz'));
  assert.ok(fullMsg.includes('2.500 Kz'));
  assert.ok(fullMsg.includes('51.500 Kz'));

  const waLink = buildWhatsAppUrl(kvCompanyProfile.whatsappNumber, fullMsg);
  assert.ok(waLink.startsWith('XXXX'));
});

test('officialWhatsAppNormalized, officialWhatsApp fallback, buildWhatsAppUrl, and sessionStorage order state follow exact rules', () => {
  assert.equal(WHATSAPP_NUMBER, '');

  // 1. Prioriza officialWhatsAppNormalized em store_settings > company_profile
  const withNormalized = extractPublicStoreSettings([
    {
      setting_key: 'company_profile',
      setting_value: {
        name: 'Bercali Store',
        officialWhatsAppNormalized: '+244923888777',
        officialWhatsApp: '923000111',
      },
    },
  ]);
  assert.equal(withNormalized.whatsappNumber, '244923888777');
  assert.equal(
    withNormalized.whatsappSource,
    'store_settings.company_profile.officialWhatsAppNormalized'
  );
  assert.equal(withNormalized.whatsappInvalidReason, null);

  // 2. Quando officialWhatsAppNormalized está vazio, usa officialWhatsApp (só dígitos; 9 dígitos começados por 9 -> junta 244)
  const withOfficialFallback = extractPublicStoreSettings([
    {
      setting_key: 'company_profile',
      setting_value: {
        name: 'Bercali Store',
        officialWhatsAppNormalized: '   ',
        officialWhatsApp: '923 888 777',
      },
    },
  ]);
  assert.equal(withOfficialFallback.whatsappNumber, '244923888777');
  assert.equal(
    withOfficialFallback.whatsappSource,
    'store_settings.company_profile.officialWhatsApp'
  );
  assert.equal(withOfficialFallback.whatsappInvalidReason, null);

  // 3. Quando ambos estão vazios ou inválidos, whatsappNumber fica vazio e regista o motivo explícito
  const invalidOfficial = extractPublicStoreSettings([
    {
      setting_key: 'company_profile',
      setting_value: {
        name: 'Bercali Store',
        officialWhatsAppNormalized: '',
        officialWhatsApp: '123',
        phone: '+244 222 111 000',
      },
    },
  ]);
  assert.equal(invalidOfficial.whatsappNumber, '');
  assert.ok(invalidOfficial.whatsappInvalidReason?.includes('officialWhatsApp'));

  const directResolution = resolveOfficialWhatsAppFromCompanyProfile({
    officialWhatsAppNormalized: '',
    officialWhatsApp: '924123456',
  });
  assert.equal(directResolution.digits, '244924123456');
  assert.equal(directResolution.source, 'officialWhatsApp');

  // 4. buildWhatsAppUrl(numero, mensagem) mantém só os dígitos e codifica a mensagem
  const builtUrl = buildWhatsAppUrl('+244 923 888 777', 'Pedido ORD-1: 25.000 Kz');
  assert.equal(
    builtUrl,
    'XXXX'
  );
  assert.equal(buildWhatsAppUrl('123', 'Teste'), '');
  assert.equal(buildWhatsAppUrl('', 'Teste'), '');

  // 5. sessionStorage guarda, lê e limpa o código e o URL do WhatsApp
  const mem = new Map<string, string>();
  const fakeStorage = {
    get length() {
      return mem.size;
    },
    clear: () => mem.clear(),
    getItem: (k: string) => mem.get(k) ?? null,
    key: (i: number) => Array.from(mem.keys())[i] ?? null,
    removeItem: (k: string) => {
      mem.delete(k);
    },
    setItem: (k: string, v: string) => {
      mem.set(k, v);
    },
  } as Storage;

  saveConfirmedOrderToSession(
    { orderNumber: 'ORD-2026-5001', whatsappUrl: builtUrl },
    fakeStorage
  );
  assert.deepEqual(readConfirmedOrderFromSession(fakeStorage), {
    orderNumber: 'ORD-2026-5001',
    whatsappUrl: builtUrl,
  });
  clearConfirmedOrderFromSession(fakeStorage);
  assert.equal(readConfirmedOrderFromSession(fakeStorage), null);
});
```
