import React from 'react';
import { RefreshCw } from 'lucide-react';

interface AppErrorBoundaryProps {
  children: React.ReactNode;
}

interface AppErrorBoundaryState {
  hasError: boolean;
  errorMessage: string | null;
}

export async function clearStaleCachesAndReload(): Promise<void> {
  if (typeof window === 'undefined') return;
  try {
    if ('serviceWorker' in navigator) {
      const registrations = await navigator.serviceWorker.getRegistrations();
      await Promise.all(
        registrations.map((registration) => registration.unregister().catch(() => false))
      );
    }
  } catch {
    // Ignora se o navegador restringir acesso ao Service Worker
  }

  try {
    if ('caches' in window) {
      const keys = await caches.keys();
      await Promise.all(keys.map((key) => caches.delete(key).catch(() => false)));
    }
  } catch {
    // Ignora restrições de Cache API
  }

  try {
    window.sessionStorage.removeItem('bercali_chunk_reload_at');
  } catch {
    // Ignora em modo restrito de sessionStorage
  }

  window.location.reload();
}

export class AppErrorBoundary extends React.Component<
  AppErrorBoundaryProps,
  AppErrorBoundaryState
> {
  public state: AppErrorBoundaryState = {
    hasError: false,
    errorMessage: null,
  };

  public static getDerivedStateFromError(error: Error): AppErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || null,
    };
  }

  public componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('[Bercali Store] Erro ao renderizar aplicação:', error, info.componentStack);
  }

  private handleReload = (): void => {
    void clearStaleCachesAndReload();
  };

  public render(): React.ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div
        role="alert"
        className="flex min-h-dvh w-full items-center justify-center bg-[#FAFAF8] px-4 py-8 text-[#171717]"
      >
        <div className="w-full max-w-md rounded-2xl bg-white border border-[#E7E5E0] p-6 text-center shadow-sm space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF7ED] text-[#C2410C]">
            <RefreshCw className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="space-y-1.5">
            <h1 className="font-display text-lg font-extrabold text-[#171717]">
              Não foi possível abrir a loja
            </h1>
            <p className="text-sm leading-relaxed text-[#5B5B57]">
              Ocorreu uma falha temporária ou uma atualização em curso. Toca em Recarregar para
              abrir a versão mais recente.
            </p>
          </div>
          <button
            type="button"
            onClick={this.handleReload}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#FF8A00] to-[#FFC400] px-5 font-display text-sm font-extrabold text-[#0A0A0A] shadow-sm hover:brightness-105 active:scale-[0.99] transition-all cursor-pointer"
          >
            <RefreshCw className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Recarregar</span>
          </button>
        </div>
      </div>
    );
  }
}
