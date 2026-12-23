import React, { useEffect, useRef, useState } from 'react';
import { Camera, ImagePlus, Loader2, X } from 'lucide-react';

interface ImageSearchControlProps {
  onSelectFile: (file: File) => void;
  disabled?: boolean;
  isBusy?: boolean;
  openTriggerRef?: React.MutableRefObject<(() => void) | null>;
}

export const ImageSearchControl: React.FC<ImageSearchControlProps> = ({
  onSelectFile,
  disabled = false,
  isBusy = false,
  openTriggerRef,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (openTriggerRef) {
      openTriggerRef.current = () => {
        if (!disabled && !isBusy) {
          setModalOpen(true);
        }
      };
      return () => {
        openTriggerRef.current = null;
      };
    }
    return undefined;
  }, [disabled, isBusy, openTriggerRef]);

  useEffect(() => {
    if (!modalOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [modalOpen]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Reset so selecting the exact same photo again still fires onChange
    event.target.value = '';
    setModalOpen(false);
    if (file) {
      onSelectFile(file);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setModalOpen(true)}
        disabled={disabled || isBusy}
        aria-label="Pesquisar por imagem"
        title="Pesquisar por imagem"
        className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl text-[var(--brand-orange-text)] hover:bg-[var(--bg-subtle)] active:scale-95 transition-colors disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
      >
        {isBusy ? (
          <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
        ) : (
          <Camera className="h-5 w-5" aria-hidden="true" />
        )}
      </button>

      {/* Hidden inputs: one with capture for camera, one without for gallery/desktop */}
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileChange}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
      />
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
      />

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-3 sm:p-4 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))]"
          onClick={() => setModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="image-search-dialog-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 shadow-xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="image-search-dialog-title"
                  className="font-display text-base font-extrabold text-[var(--text-primary)]"
                >
                  Pesquisar por imagem
                </h2>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  Tira uma foto ou escolhe da galeria para encontrar produtos parecidos na loja.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Fechar"
                className="inline-flex min-h-[44px] min-w-[44px] -mt-1.5 -mr-1.5 shrink-0 items-center justify-center rounded-xl text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              <button
                type="button"
                onClick={() => cameraInputRef.current?.click()}
                className="flex min-h-[52px] w-full items-center gap-3 rounded-xl bg-bercali-gradient px-4 font-display text-sm font-extrabold text-[var(--text-on-accent)] shadow-sm hover:brightness-105 active:scale-[0.99] transition-all cursor-pointer"
              >
                <Camera className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>Tirar foto</span>
              </button>

              <button
                type="button"
                onClick={() => galleryInputRef.current?.click()}
                className="flex min-h-[52px] w-full items-center gap-3 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-input)] px-4 font-display text-sm font-bold text-[var(--text-primary)] hover:border-[var(--brand-orange)] active:scale-[0.99] transition-all cursor-pointer"
              >
                <ImagePlus className="h-5 w-5 shrink-0 text-[var(--brand-orange-text)]" aria-hidden="true" />
                <span>Escolher da galeria</span>
              </button>
            </div>

            <p className="text-[11px] leading-relaxed text-[var(--text-secondary)] text-center">
              A imagem é reduzida no teu dispositivo antes do envio e não fica guardada.
            </p>
          </div>
        </div>
      )}
    </>
  );
};
