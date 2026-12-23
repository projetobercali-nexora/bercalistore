import { GoogleGenAI } from '@google/genai';
import {
  IMAGE_SEARCH_RATE_LIMIT_MAX_REQUESTS,
  IMAGE_SEARCH_RATE_LIMIT_WINDOW_MS,
  MAX_MATCHED_PRODUCTS,
  createSlidingWindowRateLimiter,
  parseMatchedIdsFromModelText,
  validateImageSearchRequest,
} from '../../src/utils/imageSearch.ts';

export const IMAGE_SEARCH_MODEL = 'gemini-helium';

const ipRateLimiter = createSlidingWindowRateLimiter({
  maxRequests: IMAGE_SEARCH_RATE_LIMIT_MAX_REQUESTS,
  windowMs: IMAGE_SEARCH_RATE_LIMIT_WINDOW_MS,
});

export interface ServerRequestLike {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  body?: unknown;
  socket?: { remoteAddress?: string | undefined };
}

export interface ServerResponseLike {
  status: (code: number) => ServerResponseLike;
  setHeader: (name: string, value: string) => unknown;
  json: (payload: Record<string, unknown>) => unknown;
}

function getHeaderString(
  headers: Record<string, string | string[] | undefined>,
  name: string
): string {
  const direct = headers[name] ?? headers[name.toLowerCase()];
  if (typeof direct === 'string') return direct;
  if (Array.isArray(direct) && typeof direct[0] === 'string') return direct[0];
  return '';
}

function getClientIp(req: ServerRequestLike): string {
  const forwarded = getHeaderString(req.headers, 'x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first.slice(0, 64);
  }
  const realIp = getHeaderString(req.headers, 'x-real-ip').trim();
  if (realIp) return realIp.slice(0, 64);
  return (req.socket?.remoteAddress || 'anonymous').slice(0, 64);
}

function isTransientUpstreamError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const record = err as { status?: unknown; code?: unknown; message?: unknown };
  const status = typeof record.status === 'number' ? record.status : 0;
  if (status === 429 || status === 500 || status === 502 || status === 503 || status === 504) {
    return true;
  }
  const message = typeof record.message === 'string' ? record.message.toLowerCase() : '';
  return (
    message.includes('timeout') ||
    message.includes('timed out') ||
    message.includes('network') ||
    message.includes('econnreset') ||
    message.includes('fetch failed') ||
    message.includes('unavailable')
  );
}

function getGeminiErrorStatus(err: unknown): number {
  if (!err || typeof err !== 'object') return 0;
  const record = err as { status?: unknown };
  return typeof record.status === 'number' ? record.status : 0;
}

async function runImageMatchWithRetry(params: {
  apiKey: string;
  imageBase64: string;
  mimeType: string;
  products: Array<{ id: string; name: string; category: string; description: string }>;
}): Promise<string[]> {
  const ai = new GoogleGenAI({
    apiKey: params.apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  const allowedIds = params.products.map((p) => p.id);
  const catalogJson = JSON.stringify(params.products);

  const systemPrompt = [
    'És o motor de pesquisa visual de uma loja online.',
    'Analisa a imagem enviada pelo cliente e compara APENAS com a lista JSON de produtos ativos fornecida.',
    `Devolve no máximo ${MAX_MATCHED_PRODUCTS} IDs de produtos que correspondam claramente ou sejam muito parecidos ao objeto principal na imagem, ordenados do mais parecido para o menos parecido.`,
    'Se nenhum produto da lista corresponder de forma razoável à imagem, devolve {"matchedIds": []}.',
    'NUNCA inventes IDs, produtos ou categorias fora da lista.',
    'Responde exclusivamente em JSON válido com a chave "matchedIds".',
  ].join(' ');

  const userPrompt = [
    'Identifica até 6 produtos parecidos com a imagem abaixo usando APENAS os IDs presentes nesta lista de produtos ativos:',
    catalogJson,
  ].join('\n');

  const callModel = async () =>
    ai.interactions.create({
      model: IMAGE_SEARCH_MODEL,
      system_instruction: systemPrompt,
      store: false,
      generation_config: {
        thinking_level: 'low',
      },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            matchedIds: {
              type: 'array',
              items: { type: 'string' },
            },
          },
          required: ['matchedIds'],
        },
      },
      input: [
        {
          type: 'text',
          text: userPrompt,
        },
        {
          type: 'image',
          data: params.imageBase64,
          mime_type: params.mimeType,
        },
      ],
    });

  let interaction;
  try {
    interaction = await callModel();
  } catch (firstError) {
    if (!isTransientUpstreamError(firstError)) {
      throw firstError;
    }
    await new Promise((resolve) => setTimeout(resolve, 450));
    interaction = await callModel();
  }

  return parseMatchedIdsFromModelText(interaction.output_text, allowedIds, MAX_MATCHED_PRODUCTS);
}

/**
 * Shared request handler used by both Vercel Serverless Functions and Express.
 */
export async function handleImageSearchRequest(
  req: ServerRequestLike,
  res: ServerResponseLike
): Promise<void> {
  res.setHeader('Cache-Control', 'no-store, max-age=0');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({
      matchedIds: [],
      error: 'Método não permitido. Usa POST para pesquisar por imagem.',
    });
    return;
  }

  const clientIp = getClientIp(req);
  const rateResult = ipRateLimiter.check(clientIp);
  if (!rateResult.allowed) {
    res.setHeader('Retry-After', String(rateResult.retryAfterSeconds));
    res.status(429).json({
      matchedIds: [],
      retryAfterSeconds: rateResult.retryAfterSeconds,
      error: `Atingiste o limite de pesquisas por imagem. Tenta novamente dentro de ${Math.ceil(
        rateResult.retryAfterSeconds / 60
      )} min.`,
    });
    return;
  }

  let parsedBody: unknown = req.body;
  if (typeof parsedBody === 'string') {
    try {
      parsedBody = JSON.parse(parsedBody) as unknown;
    } catch {
      res.status(400).json({
        matchedIds: [],
        error: 'Corpo JSON inválido.',
      });
      return;
    }
  }

  const validation = validateImageSearchRequest(parsedBody);
  if (!validation.ok) {
    res.status(400).json({
      matchedIds: [],
      error: validation.error,
    });
    return;
  }

  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    res.status(503).json({
      matchedIds: [],
      error:
        'A pesquisa por imagem ainda não está configurada no servidor (falta GEMINI_API_KEY).',
    });
    return;
  }

  try {
    const matchedIds = await runImageMatchWithRetry({
      apiKey,
      imageBase64: validation.data.imageBase64,
      mimeType: validation.data.mimeType,
      products: validation.data.products,
    });

    res.status(200).json({ matchedIds });
  } catch (err) {
    const upstreamStatus = getGeminiErrorStatus(err);
    if (upstreamStatus === 429) {
      res.status(429).json({
        matchedIds: [],
        retryAfterSeconds: 60,
        error: 'O serviço de pesquisa visual está temporariamente ocupado. Tenta novamente em instantes.',
      });
      return;
    }

    if (upstreamStatus === 401 || upstreamStatus === 403) {
      res.status(503).json({
        matchedIds: [],
        error: 'A chave GEMINI_API_KEY configurada no servidor foi recusada pelo serviço.',
      });
      return;
    }

    console.error('[image-search] Upstream error status:', upstreamStatus || 'unknown');
    res.status(502).json({
      matchedIds: [],
      error: 'Não foi possível analisar a imagem neste momento. Tenta novamente ou pergunta no WhatsApp.',
    });
  }
}

export function __resetImageSearchRateLimitForTests(key?: string): void {
  ipRateLimiter.reset(key);
}
