import assert from 'node:assert/strict';
import test from 'node:test';
import type { DeliveryFeeRule, Product } from '../types/store';
import {
  ACCOUNT_ORDERS_STORAGE_KEY,
  ACCOUNT_PROFILE_STORAGE_KEY,
  appendStoredOrder,
  applyRemoteOrderStatuses,
  buildPrefilledCheckoutFromProfile,
  buildReorderCartPlan,
  buildWhatsAppQuoteMessage,
  clearAllCustomerDeviceData,
  createStoredOrderRecord,
  formatOrderStatusLabel,
  generateOrderTrackingToken,
  isValidTrackingToken,
  parseAnnouncementsSettingValue,
  readRecentlyViewedProductIds,
  readSavedCustomerProfile,
  readStoredOrders,
  RECENTLY_VIEWED_STORAGE_KEY,
  recordRecentlyViewedProduct,
  saveCustomerProfile,
} from './account';
import { calculateOrderSummary } from './checkout';
import { extractPublicStoreSettings } from './supabaseMapper';

function createMemoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear() {
      map.clear();
    },
    getItem(key: string) {
      return map.has(key) ? map.get(key)! : null;
    },
    key(index: number) {
      return Array.from(map.keys())[index] ?? null;
    },
    removeItem(key: string) {
      map.delete(key);
    },
    setItem(key: string, value: string) {
      map.set(key, String(value));
    },
  };
}

const SAMPLE_PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    name: 'Powerbank 20.000mAh',
    slug: 'powerbank-20000',
    sku: 'PB-20',
    description: 'Carregador rápido',
    category: 'Energia',
    price: 29000,
    oldPrice: 35000,
    images: ['https://example.com/pb.jpg'],
    features: [],
    stock: 2,
    manageStock: true,
    featured: true,
    available: true,
    availabilityStatus: 'available',
  },
  {
    id: 'prod-2',
    name: 'Auscultadores Wireless',
    slug: 'auscultadores-wireless',
    sku: 'AW-10',
    description: 'Som limpo',
    category: 'Áudio',
    price: 18500,
    images: ['https://example.com/aw.jpg'],
    features: [],
    stock: 0,
    manageStock: true,
    featured: false,
    available: false,
    availabilityStatus: 'out_of_stock',
  },
];

const SAMPLE_ZONES: DeliveryFeeRule[] = [
  { id: 'zone-luanda', province: 'Luanda', zoneName: 'Luanda', feeKz: 2000, estimatedTime: '24h' },
];

test('generateOrderTrackingToken produces strong unique random hex tokens', () => {
  const t1 = generateOrderTrackingToken();
  const t2 = generateOrderTrackingToken();
  assert.equal(t1.length, 64);
  assert.equal(isValidTrackingToken(t1), true);
  assert.notEqual(t1, t2);
  assert.equal(isValidTrackingToken('923000000'), false);
  assert.equal(isValidTrackingToken('short'), false);
});

test('saved customer profile persists locally and prefills checkout only with active delivery zone', () => {
  const storage = createMemoryStorage();
  const saved = saveCustomerProfile(
    {
      fullName: 'João Mendes',
      phone: '923 111 222',
      deliveryZone: 'Luanda',
      deliveryZoneId: 'zone-luanda',
      province: 'Luanda',
      municipality: 'Belas',
      neighborhood: 'Talatona',
      addressReference: 'Junto ao shopping',
    },
    storage
  );

  assert.equal(saved.fullName, 'João Mendes');
  const readBack = readSavedCustomerProfile(storage);
  assert.ok(readBack);

  const prefilled = buildPrefilledCheckoutFromProfile(
    {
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
    },
    readBack,
    SAMPLE_ZONES
  );
  assert.equal(prefilled.fullName, 'João Mendes');
  assert.equal(prefilled.phone, '923 111 222');
  assert.equal(prefilled.province, 'Luanda');
  assert.equal(prefilled.deliveryZoneId, 'zone-luanda');
  assert.equal(prefilled.municipality, 'Belas');
  assert.equal(prefilled.neighborhood, 'Talatona');
  assert.equal(prefilled.addressReference, 'Junto ao shopping');

  // If previously saved province is no longer active, zone fields stay cleared
  const prefilledNoZone = buildPrefilledCheckoutFromProfile(
    {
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
    },
    readBack,
    []
  );
  assert.equal(prefilledNoZone.province, '');
  assert.equal(prefilledNoZone.deliveryZoneId, null);
});

test('order history stores secret tracking token, applies remote panel status, and reorder uses live prices and stock', () => {
  const storage = createMemoryStorage();
  const token = generateOrderTrackingToken();

  const historicalProduct: Product = {
    ...SAMPLE_PRODUCTS[0],
    price: 25000, // historical lower price
  };
  const summary = calculateOrderSummary(
    [
      { product: historicalProduct, quantity: 4, lineSubtotal: 100000 },
      { product: { ...SAMPLE_PRODUCTS[1], available: true, availabilityStatus: 'available', stock: 1 }, quantity: 1, lineSubtotal: 18500 },
    ],
    'Luanda',
    'Belas',
    SAMPLE_ZONES,
    { deliveryZone: 'Luanda', deliveryZoneId: 'zone-luanda' }
  );

  const record = createStoredOrderRecord({
    orderNumber: 'BRC-20261223-0001',
    orderId: '11111111-1111-4111-8111-111111111111',
    trackingToken: token,
    summary,
    province: 'Luanda',
    createdAt: '2026-12-23T10:00:00.000Z',
  });
  appendStoredOrder(record, storage);

  const stored = readStoredOrders(storage);
  assert.equal(stored.length, 1);
  assert.equal(stored[0].trackingToken, token);

  const updated = applyRemoteOrderStatuses(stored, [
    {
      orderNumber: 'BRC-20261223-0001',
      status: 'shipped',
      paymentStatus: 'paid',
      updatedAt: '2026-12-23T12:00:00.000Z',
    },
  ]);
  assert.equal(updated[0].status, 'shipped');
  assert.equal(formatOrderStatusLabel(updated[0].status).label, 'Em entrega');

  const reorderPlan = buildReorderCartPlan(updated[0].items, SAMPLE_PRODUCTS);
  assert.equal(reorderPlan.toAdd.length, 1);
  assert.equal(reorderPlan.toAdd[0].product.price, 29000);
  assert.equal(reorderPlan.toAdd[0].priceChanged, true);
  assert.equal(reorderPlan.toAdd[0].quantity, 2); // clamped to current stock = 2
  assert.equal(reorderPlan.toAdd[0].adjustedFrom, 4);
  assert.deepEqual(reorderPlan.unavailableNames, ['Auscultadores Wireless']);
});

test('recently viewed records unique order and clearAllCustomerDeviceData removes all local keys', () => {
  const local = createMemoryStorage();
  const session = createMemoryStorage();

  saveCustomerProfile(
    {
      fullName: 'Maria',
      phone: '923000111',
      deliveryZone: 'Luanda',
      deliveryZoneId: 'zone-luanda',
      province: 'Luanda',
      municipality: '',
      neighborhood: '',
      addressReference: '',
    },
    local
  );
  recordRecentlyViewedProduct('prod-1', local);
  recordRecentlyViewedProduct('prod-2', local);
  recordRecentlyViewedProduct('prod-1', local);
  assert.deepEqual(readRecentlyViewedProductIds(local), ['prod-1', 'prod-2']);

  session.setItem('bercali_last_confirmed_order_v1', '{"orderNumber":"BRC-1"}');
  clearAllCustomerDeviceData(local, session);

  assert.equal(local.getItem(ACCOUNT_PROFILE_STORAGE_KEY), null);
  assert.equal(local.getItem(ACCOUNT_ORDERS_STORAGE_KEY), null);
  assert.equal(local.getItem(RECENTLY_VIEWED_STORAGE_KEY), null);
  assert.equal(session.getItem('bercali_last_confirmed_order_v1'), null);
});

test('announcements from store_settings filters strictly to active non-expired entries', () => {
  const nowMs = Date.parse('2026-12-23T12:00:00.000Z');
  const parsed = parseAnnouncementsSettingValue(
    {
      items: [
        {
          id: 'a1',
          title: 'Entregas de Natal',
          message: 'Entregamos até dia 24 em Luanda.',
          active: true,
          date: '2026-12-20T09:00:00.000Z',
          expiresAt: '2026-12-25T23:59:59.000Z',
        },
        {
          id: 'a2',
          title: 'Comunicado antigo',
          message: 'Expirado.',
          active: true,
          expiresAt: '2026-12-01T00:00:00.000Z',
        },
        {
          id: 'a3',
          title: 'Rascunho',
          message: 'Não mostrar.',
          active: false,
        },
      ],
    },
    nowMs
  );
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0].title, 'Entregas de Natal');

  const extracted = extractPublicStoreSettings([
    {
      setting_key: 'announcements',
      setting_value: {
        items: [
          { id: 'live-1', title: 'Horário especial', message: 'Aberto das 8h às 20h.', active: true },
          { id: 'off-1', title: 'Oculto', message: 'Inativo.', active: false },
        ],
      },
    },
  ]);
  assert.equal(extracted.announcements.length, 1);
  assert.equal(extracted.announcements[0].title, 'Horário especial');
  assert.ok(buildWhatsAppQuoteMessage('Bercali Store').includes('cotação'));
});
