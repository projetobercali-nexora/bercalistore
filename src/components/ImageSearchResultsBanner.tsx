import React from 'react';
import { Camera, Loader2, MessageCircle, X } from 'lucide-react';
import type { ImageSearchStatus } from '../hooks/useImageSearch';
import { buildWhatsAppUrl } from '../utils/checkout';
import { buildWhatsAppImageSearchFallbackMessage } from '../utils/imageSearch';
import { trackMetaContact } from '../utils/metaPixel';

interface ImageSearchResultsBannerProps {
  status: ImageSearchStatus;
  previewUrl: string | null;
  matchedCount: number;
  errorMessage: string | null;
  whatsappNumber: string;
  hasWhatsApp: boolean;
  brandName: string;
  onClear: () => void;
  onRetryPick: () => void;
}

export const ImageSearchResultsBanner: React.FC<ImageSearchResultsBannerProps> = ({
  status,
  previewUrl,
  matchedCount,
  errorMessage,
  whatsappNumber,
  hasWhatsApp,
  brandName,
  onClear,
  onRetryPick,
}) => {
  if (status === 'idle') return null;

  const whatsappHref = hasWhatsApp
    ? buildWhatsAppUrl(whatsappNumber, buildWhatsAppImageSearchFallbackMessage(brandName))
    : '';

  return (
    <section
      aria-label="Estado da pesquisa por imagem"
      aria-live="polite"
      className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--brand-orange)]/50 p-3.5 sm:p-4 shadow-[var(--shadow-card)]"
    >
      <div className="flex items-start gap-3">
        {previewUrl ? (
          <img
            src={previewUrl}
            alt="Pré-visualização da imagem pesquisada"
            className="h-14 w-14 sm:h-16 sm:w-16 shrink-0 rounded-xl object-cover border border-[var(--border-subtle)] bg-[var(--bg-subtle)]"
          />
        ) : (
          <div className="flex h-14 w-14 sm:h-16 sm:w-16 shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--brand-orange-text)]">
            {status === 'preparing' || status === 'searching' ? (
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
            ) : (
              <Camera className="h-5 w-5" aria-hidden="true" />
            )}
          </div>
        )}

        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="font-display text-sm font-bold text-[var(--text-primary)]">
                {status === 'preparing'
                  ? 'A preparar a imagem...'
                  : status === 'searching'
                  ? 'A procurar produtos parecidos...'
                  : status === 'error'
                  ? 'Não foi possível concluir a pesquisa'
                  : matchedCount === 0
                  ? 'Nenhum produto parecido encontrado'
                  : matchedCount === 1
                  ? '1 produto parecido encontrado'
                  : `${matchedCount} produtos parecidos encontrados`}
              </p>

              {status === 'preparing' && (
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  A reduzir a foto no teu dispositivo antes de enviar.
                </p>
              )}

              {status === 'searching' && (
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  A comparar com os produtos ativos da loja. A foto não é guardada.
                </p>
              )}

              {status === 'done' && matchedCount === 0 && (
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  Não encontrámos nenhum artigo no catálogo suficientemente parecido com esta foto.
                </p>
              )}

              {status === 'error' && errorMessage && (
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{errorMessage}</p>
              )}
            </div>

            <button
              type="button"
              onClick={onClear}
              aria-label="Limpar pesquisa por imagem"
              className="inline-flex min-h-[44px] min-w-[44px] -mt-1.5 -mr-1.5 shrink-0 items-center justify-center rounded-xl text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {(status === 'done' || status === 'error') && (
            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              {(status === 'error' || matchedCount === 0) && whatsappHref && (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackMetaContact('Pesquisa por imagem WhatsApp')}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[var(--status-available)] px-4 font-display text-xs font-extrabold text-white hover:brightness-105 active:scale-[0.99] transition-all"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Perguntar no WhatsApp</span>
                </a>
              )}

              <button
                type="button"
                onClick={onRetryPick}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-input)] px-3.5 font-display text-xs font-bold text-[var(--text-primary)] hover:border-[var(--brand-orange)] transition-colors cursor-pointer"
              >
                <Camera className="h-4 w-4 shrink-0 text-[var(--brand-orange-text)]" aria-hidden="true" />
                <span>Outra foto</span>
              </button>

              <button
                type="button"
                onClick={onClear}
                className="inline-flex min-h-[44px] items-center justify-center px-2.5 font-display text-xs font-bold text-[var(--brand-orange-text)] hover:underline cursor-pointer"
              >
                Limpar
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
