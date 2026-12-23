import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { Product } from '../types/store';
import {
  MAX_IMAGE_EDGE_PX,
  MAX_MATCHED_PRODUCTS,
  buildImageSearchProductPayload,
  buildWhatsAppImageSearchFallbackMessage,
  calculateResizedDimensions,
  createSlidingWindowRateLimiter,
  estimateDecodedBase64Bytes,
  filterValidMatchedIds,
  normalizeBase64Image,
  parseMatchedIdsFromModelText,
  resolveMatchedProducts,
  validateImageSearchRequest,
} from './imageSearch';

function makeProduct(overrides: Partial<Product> = {}): Product {
  return {
    id: 'p-1',
    name: 'Auscultadores Bluetooth Pro',
    slug: 'auscultadores-bluetooth-pro',
    description: 'Som estéreo com cancelamento de ruído e bateria de 30 horas.',
    category: 'Áudio',
    price: 45000,
    images: ['https://example.com/img.jpg'],
    features: [],
    featured: false,
    available: true,
    availabilityStatus: 'available',
    ...overrides,
  };
}

describe('imageSearch utils', () => {
  it('resizes landscape and portrait images down to 1024px max without upscaling', () => {
    assert.deepEqual(calculateResizedDimensions(4000, 2000, MAX_IMAGE_EDGE_PX), {
      width: 1024,
      height: 512,
    });
    assert.deepEqual(calculateResizedDimensions(1500, 3000, MAX_IMAGE_EDGE_PX), {
      width: 512,
      height: 1024,
    });
    assert.deepEqual(calculateResizedDimensions(800, 600, MAX_IMAGE_EDGE_PX), {
      width: 800,
      height: 600,
    });
    assert.deepEqual(calculateResizedDimensions(1024, 1024, MAX_IMAGE_EDGE_PX), {
      width: 1024,
      height: 1024,
    });
  });

  it('builds sanitized active-only product payload with only id, name, category, description', () => {
    const longDescription = 'A'.repeat(350);
    const payload = buildImageSearchProductPayload([
      makeProduct({ id: 'active-1', description: longDescription }),
      makeProduct({ id: 'inactive-1', available: false }),
      makeProduct({ id: 'oos-1', available: true, availabilityStatus: 'out_of_stock' }),
      makeProduct({ id: 'active-1', name: 'Duplicado' }),
      makeProduct({ id: 'active-2', name: '  Relógio   Inteligente  ', category: '  Wearables ' }),
    ]);

    assert.equal(payload.length, 2);
    assert.deepEqual(Object.keys(payload[0]).sort(), ['category', 'description', 'id', 'name']);
    assert.equal(payload[0].id, 'active-1');
    assert.equal(payload[0].description.length, 240);
    assert.equal(payload[1].name, 'Relógio Inteligente');
    assert.equal(payload[1].category, 'Wearables');
  });

  it('filters unknown IDs, deduplicates, preserves order, and caps at 6 results', () => {
    const allowed = ['id-1', 'id-2', 'id-3', 'id-4', 'id-5', 'id-6', 'id-7'];
    const raw = ['invented', 'id-3', 'id-1', 'id-3', 'id-2', 'id-4', 'id-5', 'id-6', 'id-7'];
    const filtered = filterValidMatchedIds(raw, allowed, MAX_MATCHED_PRODUCTS);

    assert.deepEqual(filtered, ['id-3', 'id-1', 'id-2', 'id-4', 'id-5', 'id-6']);
    assert.equal(filtered.length, 6);
  });

  it('parses JSON and fenced JSON model outputs strictly against allowlist', () => {
    const allowed = ['a', 'b', 'c'];
    assert.deepEqual(parseMatchedIdsFromModelText('{"matchedIds":["b","ghost","a"]}', allowed), [
      'b',
      'a',
    ]);
    assert.deepEqual(
      parseMatchedIdsFromModelText('```json\n{"matchedIds":["c","c","x"]}\n```', allowed),
      ['c']
    );
    assert.deepEqual(parseMatchedIdsFromModelText('resposta inválida', allowed), []);
  });

  it('normalizes and estimates base64 image payloads', () => {
    const raw = 'data:image/jpeg;base64,/9j/4AAQSkZJRg==';
    const normalized = normalizeBase64Image(raw);
    assert.equal(normalized, '/9j/4AAQSkZJRg==');
    assert.ok(estimateDecodedBase64Bytes(normalized!) > 0);
    assert.equal(normalizeBase64Image('not!valid!base64'), null);
  });

  it('validates image search request body and rejects invalid payloads', () => {
    const validBase64 = Buffer.from('fake-jpeg-bytes').toString('base64');
    const ok = validateImageSearchRequest({
      imageBase64: validBase64,
      mimeType: 'image/jpeg',
      products: [{ id: 'p-1', name: 'Telemóvel X', category: 'Telemóveis', description: '5G' }],
    });
    assert.equal(ok.ok, true);
    if (ok.ok) {
      assert.equal(ok.data.mimeType, 'image/jpeg');
      assert.equal(ok.data.products.length, 1);
    }

    const badMime = validateImageSearchRequest({
      imageBase64: validBase64,
      mimeType: 'image/svg+xml',
      products: [{ id: 'p-1', name: 'Item' }],
    });
    assert.equal(badMime.ok, false);

    const emptyProducts = validateImageSearchRequest({
      imageBase64: validBase64,
      mimeType: 'image/png',
      products: [],
    });
    assert.equal(emptyProducts.ok, false);

    const tooBigBase64 = Buffer.alloc(2.6 * 1024 * 1024, 1).toString('base64');
    const tooBig = validateImageSearchRequest({
      imageBase64: tooBigBase64,
      mimeType: 'image/jpeg',
      products: [{ id: 'p-1', name: 'Item' }],
    });
    assert.equal(tooBig.ok, false);
  });

  it('enforces sliding-window rate limits per client key', () => {
    const limiter = createSlidingWindowRateLimiter({ maxRequests: 2, windowMs: 1000 });
    assert.equal(limiter.check('1.2.3.4', 100).allowed, true);
    assert.equal(limiter.check('1.2.3.4', 200).allowed, true);
    const blocked = limiter.check('1.2.3.4', 300);
    assert.equal(blocked.allowed, false);
    assert.ok(blocked.retryAfterSeconds >= 1);

    // Different user is not blocked
    assert.equal(limiter.check('5.6.7.8', 300).allowed, true);

    // Window expires
    assert.equal(limiter.check('1.2.3.4', 1201).allowed, true);
  });

  it('resolves matched products in relevance order and builds WhatsApp fallback text', () => {
    const products = [
      makeProduct({ id: 'p-1', name: 'Um' }),
      makeProduct({ id: 'p-2', name: 'Dois' }),
      makeProduct({ id: 'p-3', name: 'Três' }),
    ];
    const resolved = resolveMatchedProducts(products, ['p-3', 'inexistente', 'p-1']);
    assert.deepEqual(
      resolved.map((p) => p.id),
      ['p-3', 'p-1']
    );

    const msg = buildWhatsAppImageSearchFallbackMessage('Bercali Store');
    assert.match(msg, /Bercali Store/);
    assert.match(msg, /foto/i);
  });
});
