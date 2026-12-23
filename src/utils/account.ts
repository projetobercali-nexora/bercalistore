import type {
  CustomerCheckoutData,
  DeliveryFeeRule,
  OrderSummaryCalculation,
  Product,
  PurchasedOrderItemSnapshot,
  RemoteOrderStatusEntry,
  SavedCustomerProfile,
  StoreAnnouncement,
  StoredOrderRecord,
} from '../types/store';
import { getMaxAllowedQuantity } from './cart';
import { findMatchingDeliveryZone, getDeliveryRuleLabel } from './checkout';
import { isProductPurchasable } from './format';

export const ACCOUNT_PROFILE_STORAGE_KEY = 'bercali_customer_profile_v1';
export const ACCOUNT_ORDERS_STORAGE_KEY = 'bercali_order_history_v1';
export const RECENTLY_VIEWED_STORAGE_KEY = 'bercali_recently_viewed_v1';

const MAX_RECENTLY_VIEWED = 12;
const MAX_STORED_ORDERS = 40;
const MIN_TRACKING_TOKEN_LENGTH = 32;

function getDefaultLocalStorage(): Storage | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function createEmptySavedProfile(): SavedCustomerProfile {
  return {
    fullName: '',
    phone: '',
    deliveryZone: '',
    deliveryZoneId: null,
    province: '',
    municipality: '',
    neighborhood: '',
    addressReference: '',
    updatedAt: '',
  };
}

/**
 * Gera um código secreto aleatório forte (64 hex chars / 256 bits) exclusivamente
 * no dispositivo do cliente para consultar o estado das suas próprias encomendas.
 * Nunca deriva do telefone nem do número da encomenda.
 */
export function generateOrderTrackingToken(): string {
  const bytes = new Uint8Array(32);
  if (typeof globalThis !== 'undefined' && globalThis.crypto?.getRandomValues) {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    throw new Error('Ambiente sem gerador aleatório seguro disponível.');
  }
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export function isValidTrackingToken(token: unknown): token is string {
  if (typeof token !== 'string') return false;
  const trimmed = token.trim();
  return trimmed.length >= MIN_TRACKING_TOKEN_LENGTH && /^[a-f0-9-]+$/i.test(trimmed);
}

function cleanText(value: unknown, maxLength = 200): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

export function readSavedCustomerProfile(
  storage: Storage | null = getDefaultLocalStorage()
): SavedCustomerProfile | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(ACCOUNT_PROFILE_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return null;
    const rec = parsed as Record<string, unknown>;
    const profile: SavedCustomerProfile = {
      fullName: cleanText(rec.fullName, 120),
      phone: cleanText(rec.phone, 40),
      deliveryZone: cleanText(rec.deliveryZone, 120),
      deliveryZoneId: cleanText(rec.deliveryZoneId, 120) || null,
      province: cleanText(rec.province, 120),
      municipality: cleanText(rec.municipality, 120),
      neighborhood: cleanText(rec.neighborhood, 120),
      addressReference: cleanText(rec.addressReference, 240),
      updatedAt: cleanText(rec.updatedAt, 64),
    };
    const hasAnyField = Boolean(
      profile.fullName ||
        profile.phone ||
        profile.province ||
        profile.municipality ||
        profile.neighborhood ||
        profile.addressReference
    );
    return hasAnyField ? profile : null;
  } catch {
    return null;
  }
}

export function saveCustomerProfile(
  input: Omit<SavedCustomerProfile, 'updatedAt'> & { updatedAt?: string },
  storage: Storage | null = getDefaultLocalStorage()
): SavedCustomerProfile {
  const sanitized: SavedCustomerProfile = {
    fullName: cleanText(input.fullName, 120),
    phone: cleanText(input.phone, 40),
    deliveryZone: cleanText(input.deliveryZone, 120),
    deliveryZoneId: cleanText(input.deliveryZoneId, 120) || null,
    province: cleanText(input.province, 120),
    municipality: cleanText(input.municipality, 120),
    neighborhood: cleanText(input.neighborhood, 120),
    addressReference: cleanText(input.addressReference, 240),
    updatedAt: input.updatedAt ?? new Date().toISOString(),
  };

  if (storage) {
    try {
      storage.setItem(ACCOUNT_PROFILE_STORAGE_KEY, JSON.stringify(sanitized));
    } catch {
      // Ignora limitações de armazenamento privado
    }
  }
  return sanitized;
}

export function buildPrefilledCheckoutFromProfile(
  base: CustomerCheckoutData,
  profile: SavedCustomerProfile | null,
  activeDeliveryZones: readonly DeliveryFeeRule[]
): CustomerCheckoutData {
  if (!profile) return base;

  const matchedZone =
    activeDeliveryZones.length > 0 && (profile.province || profile.deliveryZone || profile.deliveryZoneId)
      ? findMatchingDeliveryZone(activeDeliveryZones, {
          deliveryZoneId: profile.deliveryZoneId,
          deliveryZone: profile.deliveryZone,
          province: profile.province,
        })
      : undefined;

  return {
    ...base,
    fullName: profile.fullName || base.fullName,
    phone: profile.phone || base.phone,
    deliveryZone: matchedZone ? getDeliveryRuleLabel(matchedZone) : '',
    deliveryZoneId: matchedZone?.id ?? null,
    province: matchedZone ? matchedZone.province : '',
    municipality: profile.municipality || base.municipality,
    neighborhood: profile.neighborhood || base.neighborhood,
    addressReference: profile.addressReference || base.addressReference,
  };
}

export function readStoredOrders(
  storage: Storage | null = getDefaultLocalStorage()
): StoredOrderRecord[] {
  if (!storage) return [];
  try {
    const raw = storage.getItem(ACCOUNT_ORDERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const valid: StoredOrderRecord[] = [];
    for (const entry of parsed) {
      if (typeof entry !== 'object' || entry === null) continue;
      const rec = entry as Record<string, unknown>;
      const orderNumber = cleanText(rec.orderNumber, 80);
      const trackingToken = cleanText(rec.trackingToken, 128);
      if (!orderNumber || !isValidTrackingToken(trackingToken)) continue;

      const rawItems = Array.isArray(rec.items) ? rec.items : [];
      const items: PurchasedOrderItemSnapshot[] = [];
      for (const it of rawItems) {
        if (typeof it !== 'object' || it === null) continue;
        const itemRec = it as Record<string, unknown>;
        const productId = cleanText(itemRec.productId, 120);
        const name = cleanText(itemRec.name, 200);
        if (!productId || !name) continue;
        const quantity = Math.max(1, Math.min(999, Math.trunc(Number(itemRec.quantity) || 1)));
        const unitPriceKz = Math.max(0, Number(itemRec.unitPriceKz) || 0);
        const lineTotalKz = Math.max(0, Number(itemRec.lineTotalKz) || unitPriceKz * quantity);
        const imageRaw = typeof itemRec.image === 'string' ? itemRec.image.trim() : '';
        const safeImage =
          imageRaw && (/^https?:\/\//i.test(imageRaw) || imageRaw.startsWith('/'))
            ? imageRaw
            : null;
        items.push({
          productId,
          name,
          slug: cleanText(itemRec.slug, 200),
          sku: cleanText(itemRec.sku, 80) || undefined,
          image: safeImage,
          unitPriceKz,
          quantity,
          lineTotalKz,
        });
      }

      valid.push({
        orderNumber,
        orderId: cleanText(rec.orderId, 120) || undefined,
        trackingToken,
        createdAt: cleanText(rec.createdAt, 64) || new Date().toISOString(),
        items,
        productsSubtotalKz: Math.max(0, Number(rec.productsSubtotalKz) || 0),
        deliveryFeeKz:
          typeof rec.deliveryFeeKz === 'number' && Number.isFinite(rec.deliveryFeeKz)
            ? Math.max(0, rec.deliveryFeeKz)
            : null,
        deliveryLabel: cleanText(rec.deliveryLabel, 120) || 'A confirmar',
        estimatedTotalKz:
          typeof rec.estimatedTotalKz === 'number' && Number.isFinite(rec.estimatedTotalKz)
            ? Math.max(0, rec.estimatedTotalKz)
            : null,
        province: cleanText(rec.province, 120),
        status: cleanText(rec.status, 60) || null,
        paymentStatus: cleanText(rec.paymentStatus, 60) || null,
        statusUpdatedAt: cleanText(rec.statusUpdatedAt, 64) || null,
      });
    }
    return valid.slice(0, MAX_STORED_ORDERS);
  } catch {
    return [];
  }
}

export function createStoredOrderRecord(params: {
  orderNumber: string;
  orderId?: string;
  trackingToken: string;
  summary: OrderSummaryCalculation;
  province: string;
  createdAt?: string;
}): StoredOrderRecord {
  const items: PurchasedOrderItemSnapshot[] = params.summary.lines.map((line) => ({
    productId: line.product.id,
    name: line.product.name,
    slug: line.product.slug,
    sku: line.product.sku,
    image: line.product.images[0] ?? null,
    unitPriceKz: line.product.price,
    quantity: line.quantity,
    lineTotalKz: line.lineSubtotal,
  }));

  return {
    orderNumber: params.orderNumber.trim(),
    orderId: params.orderId?.trim() || undefined,
    trackingToken: params.trackingToken.trim(),
    createdAt: params.createdAt ?? new Date().toISOString(),
    items,
    productsSubtotalKz: params.summary.productsSubtotalKz,
    deliveryFeeKz: params.summary.delivery.known ? params.summary.delivery.amountKz : null,
    deliveryLabel: params.summary.delivery.label,
    estimatedTotalKz: params.summary.estimatedTotalKz,
    province: params.province.trim(),
    status: null,
    paymentStatus: null,
    statusUpdatedAt: null,
  };
}

export function appendStoredOrder(
  record: StoredOrderRecord,
  storage: Storage | null = getDefaultLocalStorage()
): StoredOrderRecord[] {
  const current = readStoredOrders(storage).filter(
    (item) => item.orderNumber !== record.orderNumber
  );
  const next = [record, ...current].slice(0, MAX_STORED_ORDERS);
  if (storage) {
    try {
      storage.setItem(ACCOUNT_ORDERS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignora limitações de armazenamento privado
    }
  }
  return next;
}

export function applyRemoteOrderStatuses(
  orders: readonly StoredOrderRecord[],
  remoteStatuses: readonly RemoteOrderStatusEntry[]
): StoredOrderRecord[] {
  if (remoteStatuses.length === 0) return [...orders];
  const byOrderNumber = new Map<string, RemoteOrderStatusEntry>();
  for (const entry of remoteStatuses) {
    if (entry.orderNumber) {
      byOrderNumber.set(entry.orderNumber.trim(), entry);
    }
  }

  return orders.map((order) => {
    const match = byOrderNumber.get(order.orderNumber.trim());
    if (!match) return order;
    return {
      ...order,
      status: match.status || order.status || null,
      paymentStatus: match.paymentStatus ?? order.paymentStatus ?? null,
      statusUpdatedAt: match.updatedAt ?? order.statusUpdatedAt ?? null,
    };
  });
}

export function saveStoredOrders(
  orders: readonly StoredOrderRecord[],
  storage: Storage | null = getDefaultLocalStorage()
): void {
  if (!storage) return;
  try {
    storage.setItem(ACCOUNT_ORDERS_STORAGE_KEY, JSON.stringify(orders.slice(0, MAX_STORED_ORDERS)));
  } catch {
    // Ignora limitações de armazenamento privado
  }
}

export function readRecentlyViewedProductIds(
  storage: Storage | null = getDefaultLocalStorage()
): string[] {
  if (!storage) return [];
  try {
    const raw = storage.getItem(RECENTLY_VIEWED_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    const ids: string[] = [];
    for (const item of parsed) {
      if (typeof item !== 'string') continue;
      const trimmed = item.trim();
      if (!trimmed || seen.has(trimmed)) continue;
      seen.add(trimmed);
      ids.push(trimmed);
    }
    return ids.slice(0, MAX_RECENTLY_VIEWED);
  } catch {
    return [];
  }
}

export function recordRecentlyViewedProduct(
  productId: string,
  storage: Storage | null = getDefaultLocalStorage()
): string[] {
  const cleanId = productId.trim();
  if (!cleanId) return readRecentlyViewedProductIds(storage);
  const current = readRecentlyViewedProductIds(storage).filter((id) => id !== cleanId);
  const next = [cleanId, ...current].slice(0, MAX_RECENTLY_VIEWED);
  if (storage) {
    try {
      storage.setItem(RECENTLY_VIEWED_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignora limitações de armazenamento privado
    }
  }
  return next;
}

export function resolveRecentlyViewedProducts(
  productIds: readonly string[],
  catalogProducts: readonly Product[]
): Product[] {
  const byId = new Map<string, Product>();
  for (const product of catalogProducts) {
    byId.set(product.id, product);
  }
  const resolved: Product[] = [];
  for (const id of productIds) {
    const product = byId.get(id);
    if (product) resolved.push(product);
  }
  return resolved;
}

export interface ReorderCartPlan {
  toAdd: Array<{ product: Product; quantity: number; adjustedFrom: number | null; priceChanged: boolean }>;
  unavailableNames: string[];
}

/**
 * Planeia "Comprar outra vez" usando sempre os preços e o stock atuais do catálogo ao vivo.
 */
export function buildReorderCartPlan(
  orderItems: readonly PurchasedOrderItemSnapshot[],
  catalogProducts: readonly Product[]
): ReorderCartPlan {
  const byId = new Map<string, Product>();
  for (const product of catalogProducts) {
    byId.set(product.id, product);
  }

  const toAdd: ReorderCartPlan['toAdd'] = [];
  const unavailableNames: string[] = [];

  for (const item of orderItems) {
    const liveProduct = byId.get(item.productId);
    if (!liveProduct || !isProductPurchasable(liveProduct)) {
      unavailableNames.push(item.name);
      continue;
    }

    const maxAllowed = getMaxAllowedQuantity(liveProduct);
    if (maxAllowed <= 0) {
      unavailableNames.push(liveProduct.name);
      continue;
    }

    const clampedQty = Math.min(Math.max(1, Math.trunc(item.quantity)), maxAllowed);
    toAdd.push({
      product: liveProduct,
      quantity: clampedQty,
      adjustedFrom: clampedQty < item.quantity ? item.quantity : null,
      priceChanged: liveProduct.price !== item.unitPriceKz,
    });
  }

  return { toAdd, unavailableNames };
}

export function clearAllCustomerDeviceData(
  storage: Storage | null = getDefaultLocalStorage(),
  sessionStorageOverride?: Storage | null
): void {
  if (storage) {
    try {
      storage.removeItem(ACCOUNT_PROFILE_STORAGE_KEY);
      storage.removeItem(ACCOUNT_ORDERS_STORAGE_KEY);
      storage.removeItem(RECENTLY_VIEWED_STORAGE_KEY);
    } catch {
      // Ignora erros de modo privado
    }
  }
  const sess =
    sessionStorageOverride !== undefined
      ? sessionStorageOverride
      : typeof window !== 'undefined'
      ? (() => {
          try {
            return window.sessionStorage;
          } catch {
            return null;
          }
        })()
      : null;
  if (sess) {
    try {
      sess.removeItem('bercali_last_confirmed_order_v1');
    } catch {
      // Ignora erros de modo privado
    }
  }
}

export interface OrderStatusPresentation {
  label: string;
  tone: 'pending' | 'progress' | 'done' | 'cancelled';
}

export function formatOrderStatusLabel(rawStatus: string | null | undefined): OrderStatusPresentation {
  const normalized = (rawStatus ?? '').trim().toLowerCase();
  if (!normalized) {
    return { label: 'Registada', tone: 'pending' };
  }
  if (
    normalized === 'pending' ||
    normalized === 'pendente' ||
    normalized === 'awaiting_confirmation' ||
    normalized === 'aguarda_confirmacao' ||
    normalized === 'new' ||
    normalized === 'nova'
  ) {
    return { label: 'Pendente', tone: 'pending' };
  }
  if (
    normalized === 'confirmed' ||
    normalized === 'confirmada' ||
    normalized === 'confirmado'
  ) {
    return { label: 'Confirmada', tone: 'progress' };
  }
  if (
    normalized === 'preparing' ||
    normalized === 'processing' ||
    normalized === 'em_preparacao' ||
    normalized === 'em preparação' ||
    normalized === 'a_preparar'
  ) {
    return { label: 'Em preparação', tone: 'progress' };
  }
  if (
    normalized === 'shipped' ||
    normalized === 'dispatched' ||
    normalized === 'in_delivery' ||
    normalized === 'out_for_delivery' ||
    normalized === 'enviada' ||
    normalized === 'em_entrega' ||
    normalized === 'em entrega'
  ) {
    return { label: 'Em entrega', tone: 'progress' };
  }
  if (
    normalized === 'delivered' ||
    normalized === 'completed' ||
    normalized === 'entregue' ||
    normalized === 'concluida' ||
    normalized === 'concluído' ||
    normalized === 'concluido'
  ) {
    return { label: 'Entregue', tone: 'done' };
  }
  if (
    normalized === 'cancelled' ||
    normalized === 'canceled' ||
    normalized === 'cancelada' ||
    normalized === 'cancelado' ||
    normalized === 'rejected'
  ) {
    return { label: 'Cancelada', tone: 'cancelled' };
  }
  // Caso o painel defina um estado personalizado legível, apresenta-o diretamente
  const readable = (rawStatus ?? '').trim().replace(/_/g, ' ');
  return {
    label: readable.charAt(0).toUpperCase() + readable.slice(1),
    tone: 'progress',
  };
}

export function buildWhatsAppQuoteMessage(brandName = 'Bercali Store'): string {
  const cleanBrand = brandName.trim() || 'Bercali Store';
  return [
    `Olá, ${cleanBrand}! Gostaria de pedir uma cotação.`,
    '• Produto(s) / serviço:',
    '• Quantidade pretendida:',
    '• Província / município de entrega:',
  ].join('\n');
}

export function formatOrderDatePt(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  try {
    return new Intl.DateTimeFormat('pt-AO', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(parsed);
  } catch {
    return parsed.toISOString().slice(0, 10);
  }
}

export function parseAnnouncementsSettingValue(
  rawValue: unknown,
  nowMs: number = Date.now()
): StoreAnnouncement[] {
  let list: unknown[] = [];
  if (Array.isArray(rawValue)) {
    list = rawValue;
  } else if (typeof rawValue === 'object' && rawValue !== null) {
    const rec = rawValue as Record<string, unknown>;
    const candidate = rec.items ?? rec.announcements ?? rec.list ?? rec.notices;
    if (Array.isArray(candidate)) {
      list = candidate;
    }
  }

  const parsed: StoreAnnouncement[] = [];
  for (let i = 0; i < list.length; i += 1) {
    const item = list[i];
    if (typeof item !== 'object' || item === null) continue;
    const rec = item as Record<string, unknown>;

    const rawActive = rec.active ?? rec.is_active ?? rec.isActive ?? rec.enabled;
    const isActive =
      rawActive === true ||
      (typeof rawActive === 'string' && rawActive.trim().toLowerCase() === 'true');
    if (!isActive) continue;

    const title = cleanText(rec.title ?? rec.titulo ?? rec.headline, 140);
    const message = cleanText(rec.message ?? rec.mensagem ?? rec.body ?? rec.text ?? rec.content, 600);
    if (!title && !message) continue;

    const expiresAtRaw = cleanText(rec.expiresAt ?? rec.expires_at ?? rec.valid_until, 64);
    if (expiresAtRaw) {
      const expMs = Date.parse(expiresAtRaw);
      if (Number.isFinite(expMs) && expMs < nowMs) {
        continue;
      }
    }

    const rawType = cleanText(rec.type ?? rec.level ?? rec.kind, 24).toLowerCase();
    const type: StoreAnnouncement['type'] =
      rawType === 'promo' || rawType === 'promotion' || rawType === 'promocao'
        ? 'promo'
        : rawType === 'alert' || rawType === 'warning' || rawType === 'aviso'
        ? 'alert'
        : 'info';

    const id =
      cleanText(rec.id, 80) ||
      (typeof rec.id === 'number' && Number.isFinite(rec.id) ? String(rec.id) : '') ||
      `ann-${i + 1}`;
    const date = cleanText(rec.date ?? rec.createdAt ?? rec.created_at ?? rec.publishedAt, 64) || undefined;

    parsed.push({
      id,
      title: title || 'Comunicado',
      message: message || title,
      date,
      expiresAt: expiresAtRaw || undefined,
      type,
    });
  }

  return parsed;
}
