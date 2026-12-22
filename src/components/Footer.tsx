import React from 'react';
import { useLocation } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import { STORE_CONFIG } from '../config/store';
import { useCatalog } from '../context/CatalogContext';
import { buildWhatsAppContactMessage, buildWhatsAppUrl } from '../utils/checkout';
import { trackMetaContact } from '../utils/metaPixel';

export const Footer: React.FC = () => {
  const location = useLocation();
  const { whatsappNumber, hasWhatsApp, storeSettings } = useCatalog();
  const isHomePage = location.pathname === '/';
  const isProductDetail = location.pathname.startsWith('/produto/');

  const brandName = storeSettings.brandName || STORE_CONFIG.brandName;
  const whatsappDirectUrl = hasWhatsApp
    ? buildWhatsAppUrl(
        whatsappNumber,
        buildWhatsAppContactMessage(brandName, storeSettings.whatsappMessageTemplate)
      )
    : '';

  return (
    <footer
      className={`mt-10 border-t border-[var(--border-subtle)] bg-[var(--bg-page)] ${
        isProductDetail
          ? 'pb-[calc(132px+env(safe-area-inset-bottom,0px))] md:pb-20'
          : 'pb-[calc(76px+env(safe-area-inset-bottom,0px))] md:pb-6'
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-5 text-center sm:text-left">
        {isHomePage && (
          <div className="mb-4 flex flex-col sm:flex-row items-center sm:justify-between gap-3 pb-4 border-b border-[var(--border-subtle)]">
            <p className="text-sm font-medium text-[var(--text-primary)]">
              Entregas em Luanda e Bengo
            </p>
            {whatsappDirectUrl && (
              <a
                href={whatsappDirectUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  trackMetaContact('Rodapé Início WhatsApp');
                }}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#F0FDF4] border border-[var(--status-available)]/30 px-4 py-2 font-display text-xs sm:text-sm font-bold text-[var(--status-available)] hover:bg-[var(--status-available)] hover:text-white transition-colors whitespace-nowrap"
              >
                <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>WhatsApp</span>
              </a>
            )}
          </div>
        )}
        <p className="text-xs text-[var(--text-secondary)]">© 2026 Bercali Store.</p>
      </div>
    </footer>
  );
};
