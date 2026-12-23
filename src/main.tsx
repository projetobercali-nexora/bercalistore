import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import { clearStaleCachesAndReload } from './components/AppErrorBoundary';
import {
  ensurePWAStoreInitialized,
  notifyServiceWorkerStatus,
  notifyServiceWorkerUpdateAvailable,
} from './hooks/usePWAInstall';
import './index.css';

declare global {
  interface Window {
    __bercaliBooted?: boolean;
    __bercaliShowBootError?: (detail?: string) => void;
  }
}

function showRecoveryScreen(detail?: string) {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (typeof window.__bercaliShowBootError === 'function') {
    window.__bercaliShowBootError(detail);
    return;
  }
  const root = document.getElementById('root');
  if (!root || root.hasChildNodes()) return;

  const wrapper = document.createElement('div');
  wrapper.setAttribute('role', 'alert');
  wrapper.style.cssText =
    'min-height:100vh;min-height:100dvh;display:flex;align-items:center;justify-content:center;padding:24px;background:#FAFAF8;color:#171717;font-family:Poppins,system-ui,-apple-system,sans-serif;';

  const card = document.createElement('div');
  card.style.cssText =
    'width:100%;max-width:420px;background:#FFFFFF;border:1px solid #E7E5E0;border-radius:16px;padding:24px;text-align:center;box-shadow:0 2px 10px rgba(0,0,0,0.04);';

  const heading = document.createElement('h1');
  heading.textContent = 'Não foi possível abrir a loja';
  heading.style.cssText = 'margin:0;font-size:18px;font-weight:800;color:#171717;';

  const desc = document.createElement('p');
  desc.textContent =
    'Ocorreu uma falha temporária ou uma atualização em curso. Toca em Recarregar para abrir a versão mais recente.';
  desc.style.cssText = 'margin:10px 0 18px;font-size:14px;line-height:1.5;color:#5B5B57;';

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.textContent = 'Recarregar';
  btn.style.cssText =
    'width:100%;min-height:44px;border:0;border-radius:12px;background:linear-gradient(90deg,#FF8A00,#FFC400);color:#0A0A0A;font-size:14px;font-weight:800;cursor:pointer;';
  btn.addEventListener('click', () => {
    void clearStaleCachesAndReload();
  });

  card.appendChild(heading);
  card.appendChild(desc);
  card.appendChild(btn);
  wrapper.appendChild(card);
  root.appendChild(wrapper);
}

ensurePWAStoreInitialized();

if (typeof window !== 'undefined') {
  window.addEventListener('vite:preloadError', (event) => {
    event.preventDefault();
    if (window.location.pathname.startsWith('/finalizar')) {
      showRecoveryScreen('preload');
      return;
    }
    try {
      const reloadKey = 'bercali_chunk_reload_at';
      const lastReload = Number(window.sessionStorage.getItem(reloadKey) || '0');
      if (Date.now() - lastReload < 15_000) {
        // Evita loop infinito: mostra ecrã de recuperação com botão Recarregar
        showRecoveryScreen('preload');
        return;
      }
      window.sessionStorage.setItem(reloadKey, String(Date.now()));
      void clearStaleCachesAndReload();
    } catch {
      showRecoveryScreen('preload');
    }
  });
}

if (import.meta.env.PROD && typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  let hadControllerOnStart = Boolean(navigator.serviceWorker.controller);
  let hasReloadedForUpdate = false;
  let lastUpdateCheckAt = 0;
  const SW_UPDATE_CHECK_THROTTLE_MS = 30_000;

  // Quando uma nova versão do SW assume controlo após um deploy, recarrega automaticamente uma vez
  // (fora do checkout para não perder dados preenchidos pelo cliente).
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadControllerOnStart || hasReloadedForUpdate) {
      hadControllerOnStart = true;
      return;
    }
    if (window.location.pathname.startsWith('/finalizar')) {
      return;
    }
    hasReloadedForUpdate = true;
    window.location.reload();
  });

  try {
    const updateSW = registerSW({
      immediate: true,
      onNeedRefresh() {
        notifyServiceWorkerUpdateAvailable(async () => {
          if (window.location.pathname.startsWith('/finalizar')) return;
          hasReloadedForUpdate = true;
          await updateSW(true);
          window.location.reload();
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
      onRegisterError(err) {
        console.error('[Bercali Store] Falha ao registar Service Worker:', err);
        notifyServiceWorkerStatus(false);
      },
    });
  } catch (err) {
    console.error('[Bercali Store] Erro ao inicializar Service Worker:', err);
    notifyServiceWorkerStatus(false);
  }
} else if (!import.meta.env.PROD && typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  // No ambiente de pré-visualização/desenvolvimento nunca mantém Service Worker ativo
  void navigator.serviceWorker
    .getRegistrations()
    .then((registrations) => Promise.all(registrations.map((reg) => reg.unregister())))
    .catch(() => undefined);
}

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Elemento #root não encontrado no HTML.');
}

try {
  createRoot(rootElement).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
  window.__bercaliBooted = true;
} catch (err) {
  console.error('[Bercali Store] Erro no arranque da aplicação:', err);
  showRecoveryScreen('boot');
}
