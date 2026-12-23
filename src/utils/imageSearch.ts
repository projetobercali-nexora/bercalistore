import type { Product } from '../types/store';

export const MAX_IMAGE_EDGE_PX = 1024;
export const MAX_IMAGE_BYTES = 2.5 * 1024 * 1024; // 2.5 MB decoded limit
export const MAX_MATCHED_PRODUCTS = 6;
export const MAX_CATALOG_PRODUCTS_FOR_SEARCH = 200;
export const MAX_PRODUCT_NAME_CHARS = 120;
export const MAX_PRODUCT_CATEGORY_CHARS = 80;
export const MAX_PRODUCT_DESCRIPTION_CHARS = 240;

export const IMAGE_SEARCH_RATE_LIMIT_MAX_REQUESTS = 10;
export const IMAGE_SEARCH_RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
export const CLIENT_IMAGE_SEARCH_COOLDOWN_MS = 2000;

export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;

export type AllowedImageMimeType = (typeof ALLOWED_IMAGE_MIME_TYPES)[number];

export interface ImageSearchCatalogItem {
  id: string;
  name: string;
  category: string;
  description: string;
}

export interface ImageSearchRequestPayload {
  imageBase64: string;
  mimeType: AllowedImageMimeType;
  products: ImageSearchCatalogItem[];
}

export interface ImageSearchValidationSuccess {
  ok: true;
  data: ImageSearchRequestPayload;
}

export interface ImageSearchValidationFailure {
  ok: false;
  error: string;
}

export type ImageSearchValidationResult =
  | ImageSearchValidationSuccess
  | ImageSearchValidationFailure;

export interface ImageSearchApiResponse {
  matchedIds: string[];
  error?: string;
  retryAfterSeconds?: number;
}

export interface PreparedSearchImage {
  imageBase64: string;
  mimeType: AllowedImageMimeType;
  previewBlob: Blob;
  width: number;
  height: number;
}

/**
 * Calculates resized dimensions keeping aspect ratio so the longest side
 * never exceeds maxEdgePx. Never upscales smaller images.
 */
export function calculateResizedDimensions(
  width: number,
  height: number,
  maxEdgePx: number = MAX_IMAGE_EDGE_PX
): { width: number; height: number } {
  const safeW = Number.isFinite(width) && width > 0 ? Math.round(width) : 1;
  const safeH = Number.isFinite(height) && height > 0 ? Math.round(height) : 1;
  const safeMax = Number.isFinite(maxEdgePx) && maxEdgePx > 0 ? Math.round(maxEdgePx) : MAX_IMAGE_EDGE_PX;

  const longest = Math.max(safeW, safeH);
  if (longest <= safeMax) {
    return { width: safeW, height: safeH };
  }

  const scale = safeMax / longest;
  return {
    width: Math.max(1, Math.round(safeW * scale)),
    height: Math.max(1, Math.round(safeH * scale)),
  };
}

function normalizeSingleLine(value: unknown, maxChars: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/\s+/g, ' ').trim().slice(0, maxChars);
}

/**
 * Builds a minimal, sanitized catalog payload for the server vision search.
 * Only active/available products (or those listed as active in catalog) are included,
 * carrying strictly id, name, category, and truncated description.
 */
export function buildImageSearchProductPayload(
  products: Product[],
  maxItems: number = MAX_CATALOG_PRODUCTS_FOR_SEARCH
): ImageSearchCatalogItem[] {
  const seen = new Set<string>();
  const result: ImageSearchCatalogItem[] = [];

  for (const product of products) {
    if (!product || typeof product.id !== 'string') continue;
    const id = product.id.trim();
    if (!id || seen.has(id)) continue;

    // Exclude explicitly unavailable / out-of-stock products from matching
    if (!product.available) continue;
    if (product.availabilityStatus && product.availabilityStatus !== 'available') continue;

    const name = normalizeSingleLine(product.name, MAX_PRODUCT_NAME_CHARS);
    if (!name) continue;

    seen.add(id);
    result.push({
      id,
      name,
      category: normalizeSingleLine(product.category, MAX_PRODUCT_CATEGORY_CHARS),
      description: normalizeSingleLine(product.description, MAX_PRODUCT_DESCRIPTION_CHARS),
    });

    if (result.length >= maxItems) break;
  }

  return result;
}

/**
 * Strictly intersects model-returned IDs against the allowed active catalog IDs,
 * deduplicates while preserving relevance order, and caps at maxMatches (6).
 */
export function filterValidMatchedIds(
  rawIds: unknown,
  allowedIds: Iterable<string>,
  maxMatches: number = MAX_MATCHED_PRODUCTS
): string[] {
  if (!Array.isArray(rawIds)) return [];

  const allowSet = new Set<string>();
  for (const id of allowedIds) {
    if (typeof id === 'string' && id.trim()) {
      allowSet.add(id.trim());
    }
  }

  const seen = new Set<string>();
  const filtered: string[] = [];

  for (const entry of rawIds) {
    if (typeof entry !== 'string') continue;
    const id = entry.trim();
    if (!id || seen.has(id) || !allowSet.has(id)) continue;
    seen.add(id);
    filtered.push(id);
    if (filtered.length >= maxMatches) break;
  }

  return filtered;
}

/**
 * Strips any optional data URL prefix and validates base64 characters.
 */
export function normalizeBase64Image(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  let cleaned = raw.trim();
  if (!cleaned) return null;

  const dataUrlPrefix = cleaned.match(/^data:image\/(?:jpeg|jpg|png|webp);base64,/i);
  if (dataUrlPrefix) {
    cleaned = cleaned.slice(dataUrlPrefix[0].length);
  }

  const compact = cleaned.replace(/\s+/g, '');
  if (!compact || compact.length % 4 === 1) return null;
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(compact)) return null;

  return compact;
}

/**
 * Computes approximate decoded byte length of a validated base64 string.
 */
export function estimateDecodedBase64Bytes(base64: string): number {
  const padding = base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0;
  return Math.max(0, Math.floor((base64.length * 3) / 4) - padding);
}

export function isAllowedImageMimeType(mime: unknown): mime is AllowedImageMimeType {
  return (
    typeof mime === 'string' &&
    (ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(mime.toLowerCase())
  );
}

/**
 * Validates and sanitizes an incoming POST /api/image-search body.
 */
export function validateImageSearchRequest(body: unknown): ImageSearchValidationResult {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return {
      ok: false,
      error: 'Pedido inválido. Envia uma imagem válida para pesquisar.',
    };
  }

  const record = body as Record<string, unknown>;
  const rawMime = typeof record.mimeType === 'string' ? record.mimeType.trim().toLowerCase() : '';
  const normalizedMime = rawMime === 'image/jpg' ? 'image/jpeg' : rawMime;

  if (!isAllowedImageMimeType(normalizedMime)) {
    return {
      ok: false,
      error: 'Formato de imagem não suportado. Usa JPEG, PNG ou WebP.',
    };
  }

  const imageBase64 = normalizeBase64Image(record.imageBase64);
  if (!imageBase64) {
    return {
      ok: false,
      error: 'Imagem inválida ou danificada. Tenta escolher outra foto.',
    };
  }

  const decodedBytes = estimateDecodedBase64Bytes(imageBase64);
  if (decodedBytes <= 0) {
    return {
      ok: false,
      error: 'A imagem enviada está vazia.',
    };
  }
  if (decodedBytes > MAX_IMAGE_BYTES) {
    return {
      ok: false,
      error: 'A imagem é demasiado grande. Tenta uma foto mais leve.',
    };
  }

  if (!Array.isArray(record.products)) {
    return {
      ok: false,
      error: 'Lista de produtos em falta para comparar a imagem.',
    };
  }

  const seenIds = new Set<string>();
  const products: ImageSearchCatalogItem[] = [];

  for (const item of record.products) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
    const prod = item as Record<string, unknown>;
    const id = typeof prod.id === 'string' ? prod.id.trim().slice(0, 128) : '';
    const name = normalizeSingleLine(prod.name, MAX_PRODUCT_NAME_CHARS);
    if (!id || !name || seenIds.has(id)) continue;

    seenIds.add(id);
    products.push({
      id,
      name,
      category: normalizeSingleLine(prod.category, MAX_PRODUCT_CATEGORY_CHARS),
      description: normalizeSingleLine(prod.description, MAX_PRODUCT_DESCRIPTION_CHARS),
    });

    if (products.length >= MAX_CATALOG_PRODUCTS_FOR_SEARCH) break;
  }

  if (products.length === 0) {
    return {
      ok: false,
      error: 'Não existem produtos ativos no catálogo para comparar neste momento.',
    };
  }

  return {
    ok: true,
    data: {
      imageBase64,
      mimeType: normalizedMime,
      products,
    },
  };
}

/**
 * Extracts matchedIds safely from the model JSON output string.
 */
export function parseMatchedIdsFromModelText(
  rawText: string | undefined | null,
  allowedIds: Iterable<string>,
  maxMatches: number = MAX_MATCHED_PRODUCTS
): string[] {
  if (!rawText || typeof rawText !== 'string') return [];

  const trimmed = rawText.trim();
  const candidates = [trimmed];

  const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fencedMatch && fencedMatch[1]) {
    candidates.unshift(fencedMatch[1].trim());
  }

  for (const candidate of candidates) {
    try {
      const parsed = JSON.parse(candidate) as unknown;
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        const obj = parsed as Record<string, unknown>;
        if (Array.isArray(obj.matchedIds)) {
          return filterValidMatchedIds(obj.matchedIds, allowedIds, maxMatches);
        }
      }
      if (Array.isArray(parsed)) {
        return filterValidMatchedIds(parsed, allowedIds, maxMatches);
      }
    } catch {
      // Try next candidate
    }
  }

  return [];
}

export interface RateLimitCheckResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export interface SlidingWindowRateLimiter {
  check: (key: string, nowMs?: number) => RateLimitCheckResult;
  reset: (key?: string) => void;
}

/**
 * Bounded in-memory sliding-window rate limiter keyed by client IP/token.
 */
export function createSlidingWindowRateLimiter(options?: {
  maxRequests?: number;
  windowMs?: number;
  maxTrackedKeys?: number;
}): SlidingWindowRateLimiter {
  const maxRequests = options?.maxRequests ?? IMAGE_SEARCH_RATE_LIMIT_MAX_REQUESTS;
  const windowMs = options?.windowMs ?? IMAGE_SEARCH_RATE_LIMIT_WINDOW_MS;
  const maxTrackedKeys = options?.maxTrackedKeys ?? 2000;
  const buckets = new Map<string, number[]>();

  const pruneStale = (nowMs: number) => {
    const cutoff = nowMs - windowMs;
    for (const [k, timestamps] of buckets) {
      const fresh = timestamps.filter((ts) => ts > cutoff);
      if (fresh.length === 0) {
        buckets.delete(k);
      } else {
        buckets.set(k, fresh);
      }
    }
  };

  return {
    check(rawKey: string, nowMs: number = Date.now()): RateLimitCheckResult {
      const key = (rawKey || 'anonymous').trim().slice(0, 128) || 'anonymous';
      const cutoff = nowMs - windowMs;

      if (buckets.size >= maxTrackedKeys && !buckets.has(key)) {
        pruneStale(nowMs);
        if (buckets.size >= maxTrackedKeys) {
          const oldestKey = buckets.keys().next().value;
          if (typeof oldestKey === 'string') {
            buckets.delete(oldestKey);
          }
        }
      }

      const existing = buckets.get(key) ?? [];
      const active = existing.filter((ts) => ts > cutoff);

      if (active.length >= maxRequests) {
        const oldestActive = active[0] ?? nowMs;
        const retryAfterMs = Math.max(1000, oldestActive + windowMs - nowMs);
        buckets.set(key, active);
        return {
          allowed: false,
          remaining: 0,
          retryAfterSeconds: Math.ceil(retryAfterMs / 1000),
        };
      }

      active.push(nowMs);
      buckets.set(key, active);
      return {
        allowed: true,
        remaining: Math.max(0, maxRequests - active.length),
        retryAfterSeconds: 0,
      };
    },
    reset(key?: string) {
      if (typeof key === 'string') {
        buckets.delete(key);
      } else {
        buckets.clear();
      }
    },
  };
}

/**
 * Builds a helpful WhatsApp message when no matching product is found or image search fails.
 */
export function buildWhatsAppImageSearchFallbackMessage(brandName: string): string {
  const safeBrand = normalizeSingleLine(brandName, 80) || 'Bercali Store';
  return `Olá, ${safeBrand}! Pesquisei por uma foto na loja mas não encontrei um produto parecido. Posso enviar a imagem aqui para me ajudarem a encontrar?`;
}

/**
 * Maps matching product IDs back to Product objects preserving relevance order.
 */
export function resolveMatchedProducts(
  products: Product[],
  matchedIds: string[],
  maxMatches: number = MAX_MATCHED_PRODUCTS
): Product[] {
  const byId = new Map<string, Product>();
  for (const product of products) {
    byId.set(product.id, product);
  }

  const ordered: Product[] = [];
  const seen = new Set<string>();
  for (const id of matchedIds) {
    if (seen.has(id)) continue;
    const found = byId.get(id);
    if (!found) continue;
    seen.add(id);
    ordered.push(found);
    if (ordered.length >= maxMatches) break;
  }

  return ordered;
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        reject(new Error('Não foi possível ler a imagem selecionada.'));
        return;
      }
      const commaIdx = reader.result.indexOf(',');
      resolve(commaIdx >= 0 ? reader.result.slice(commaIdx + 1) : reader.result);
    };
    reader.onerror = () => reject(new Error('Erro ao ler a imagem no dispositivo.'));
    reader.readAsDataURL(blob);
  });
}

function canvasToJpegBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Não foi possível comprimir a imagem neste navegador.'));
          return;
        }
        resolve(blob);
      },
      'image/jpeg',
      quality
    );
  });
}

async function decodeImageForCanvas(
  file: File
): Promise<{ width: number; height: number; draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void; cleanup: () => void }> {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
      return {
        width: bitmap.width,
        height: bitmap.height,
        draw: (ctx, w, h) => ctx.drawImage(bitmap, 0, 0, w, h),
        cleanup: () => {
          bitmap.close();
        },
      };
    } catch {
      // Fallback to HTMLImageElement for older Safari/WebView formats
    }
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Não foi possível abrir esta fotografia.'));
      el.src = objectUrl;
    });
    return {
      width: img.naturalWidth || img.width,
      height: img.naturalHeight || img.height,
      draw: (ctx, w, h) => ctx.drawImage(img, 0, 0, w, h),
      cleanup: () => URL.revokeObjectURL(objectUrl),
    };
  } catch (err) {
    URL.revokeObjectURL(objectUrl);
    throw err;
  }
}

/**
 * Resizes an image entirely on the client (max 1024px) and compresses to JPEG.
 * Never persists the image anywhere in storage or cookies.
 */
export async function resizeImageFileForSearch(
  file: File,
  maxEdgePx: number = MAX_IMAGE_EDGE_PX
): Promise<PreparedSearchImage> {
  if (!file || !file.type.startsWith('image/')) {
    throw new Error('Seleciona um ficheiro de imagem válido (foto da câmara ou galeria).');
  }

  if (file.size > 20 * 1024 * 1024) {
    throw new Error('A imagem original é demasiado grande (máximo 20 MB).');
  }

  const decoded = await decodeImageForCanvas(file);
  try {
    const { width, height } = calculateResizedDimensions(decoded.width, decoded.height, maxEdgePx);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Não foi possível preparar a imagem para pesquisa.');
    }

    // Fill with white so transparent PNG/WebP convert cleanly to JPEG
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);
    decoded.draw(ctx, width, height);

    let blob = await canvasToJpegBlob(canvas, 0.82);
    if (blob.size > 1.8 * 1024 * 1024) {
      blob = await canvasToJpegBlob(canvas, 0.68);
    }
    if (blob.size > MAX_IMAGE_BYTES) {
      const smaller = calculateResizedDimensions(width, height, 768);
      canvas.width = smaller.width;
      canvas.height = smaller.height;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, smaller.width, smaller.height);
      decoded.draw(ctx, smaller.width, smaller.height);
      blob = await canvasToJpegBlob(canvas, 0.65);
    }
    if (blob.size > MAX_IMAGE_BYTES) {
      throw new Error('Não foi possível reduzir a imagem o suficiente para envio.');
    }

    const imageBase64 = await blobToBase64(blob);
    return {
      imageBase64,
      mimeType: 'image/jpeg',
      previewBlob: blob,
      width: canvas.width,
      height: canvas.height,
    };
  } finally {
    decoded.cleanup();
  }
}
