import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Product } from '../types/store';
import {
  CLIENT_IMAGE_SEARCH_COOLDOWN_MS,
  IMAGE_SEARCH_RATE_LIMIT_MAX_REQUESTS,
  IMAGE_SEARCH_RATE_LIMIT_WINDOW_MS,
  MAX_MATCHED_PRODUCTS,
  buildImageSearchProductPayload,
  createSlidingWindowRateLimiter,
  filterValidMatchedIds,
  resizeImageFileForSearch,
  resolveMatchedProducts,
  type ImageSearchApiResponse,
} from '../utils/imageSearch';

export type ImageSearchStatus = 'idle' | 'preparing' | 'searching' | 'done' | 'error';

export interface UseImageSearchResult {
  status: ImageSearchStatus;
  isActive: boolean;
  isBusy: boolean;
  previewUrl: string | null;
  matchedIds: string[];
  matchedProducts: Product[];
  errorMessage: string | null;
  retryAfterSeconds: number | null;
  searchByFile: (file: File) => Promise<void>;
  clearImageSearch: () => void;
}

const clientRateLimiter = createSlidingWindowRateLimiter({
  maxRequests: IMAGE_SEARCH_RATE_LIMIT_MAX_REQUESTS,
  windowMs: IMAGE_SEARCH_RATE_LIMIT_WINDOW_MS,
});

export function useImageSearch(products: Product[]): UseImageSearchResult {
  const [status, setStatus] = useState<ImageSearchStatus>('idle');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [retryAfterSeconds, setRetryAfterSeconds] = useState<number | null>(null);

  const previewUrlRef = useRef<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const lastSearchAtRef = useRef<number>(0);

  const revokePreview = useCallback(() => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }
    setPreviewUrl(null);
  }, []);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
        previewUrlRef.current = null;
      }
    };
  }, []);

  const clearImageSearch = useCallback(() => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    revokePreview();
    setMatchedIds([]);
    setErrorMessage(null);
    setRetryAfterSeconds(null);
    setStatus('idle');
  }, [revokePreview]);

  const searchByFile = useCallback(
    async (file: File) => {
      const now = Date.now();
      if (now - lastSearchAtRef.current < CLIENT_IMAGE_SEARCH_COOLDOWN_MS) {
        setStatus('error');
        setErrorMessage('Aguarda um instante antes de fazer outra pesquisa por imagem.');
        return;
      }

      const activeCatalog = buildImageSearchProductPayload(products);
      if (activeCatalog.length === 0) {
        setStatus('error');
        setMatchedIds([]);
        setErrorMessage('Não existem produtos ativos no catálogo para comparar neste momento.');
        return;
      }

      const clientLimit = clientRateLimiter.check('browser-session', now);
      if (!clientLimit.allowed) {
        setStatus('error');
        setMatchedIds([]);
        setRetryAfterSeconds(clientLimit.retryAfterSeconds);
        setErrorMessage(
          `Atingiste o limite de pesquisas por imagem. Tenta novamente dentro de ${Math.ceil(
            clientLimit.retryAfterSeconds / 60
          )} min.`
        );
        return;
      }

      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;
      lastSearchAtRef.current = now;

      setStatus('preparing');
      setMatchedIds([]);
      setErrorMessage(null);
      setRetryAfterSeconds(null);

      try {
        const prepared = await resizeImageFileForSearch(file);
        if (controller.signal.aborted) return;

        revokePreview();
        const objectUrl = URL.createObjectURL(prepared.previewBlob);
        previewUrlRef.current = objectUrl;
        setPreviewUrl(objectUrl);

        setStatus('searching');

        const response = await fetch('/api/image-search', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            imageBase64: prepared.imageBase64,
            mimeType: prepared.mimeType,
            products: activeCatalog,
          }),
          signal: controller.signal,
        });

        let payload: ImageSearchApiResponse | null = null;
        try {
          payload = (await response.json()) as ImageSearchApiResponse;
        } catch {
          payload = null;
        }

        if (controller.signal.aborted) return;

        if (!response.ok) {
          const fallbackError =
            response.status === 429
              ? 'Atingiste o limite de pesquisas por imagem. Tenta novamente mais tarde.'
              : response.status === 503
              ? 'A pesquisa por imagem ainda não está configurada no servidor.'
              : 'Não foi possível analisar a imagem neste momento.';
          setRetryAfterSeconds(
            typeof payload?.retryAfterSeconds === 'number' ? payload.retryAfterSeconds : null
          );
          setErrorMessage(payload?.error || fallbackError);
          setMatchedIds([]);
          setStatus('error');
          return;
        }

        const allowedIds = activeCatalog.map((item) => item.id);
        const validIds = filterValidMatchedIds(
          payload?.matchedIds,
          allowedIds,
          MAX_MATCHED_PRODUCTS
        );

        setMatchedIds(validIds);
        setStatus('done');
      } catch (err) {
        if (controller.signal.aborted) return;
        const message =
          err instanceof Error && err.message
            ? err.message
            : 'Erro ao pesquisar por imagem. Verifica a tua ligação e tenta novamente.';
        setMatchedIds([]);
        setErrorMessage(message);
        setStatus('error');
      } finally {
        if (abortControllerRef.current === controller) {
          abortControllerRef.current = null;
        }
      }
    },
    [products, revokePreview]
  );

  const matchedProducts = useMemo(
    () => resolveMatchedProducts(products, matchedIds, MAX_MATCHED_PRODUCTS),
    [products, matchedIds]
  );

  return {
    status,
    isActive: status !== 'idle',
    isBusy: status === 'preparing' || status === 'searching',
    previewUrl,
    matchedIds,
    matchedProducts,
    errorMessage,
    retryAfterSeconds,
    searchByFile,
    clearImageSearch,
  };
}
