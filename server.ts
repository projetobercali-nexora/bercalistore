import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { handleImageSearchRequest } from './api/_lib/imageSearchServer.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  // Parse JSON strictly for /api/image-search with a 4 MB ceiling
  app.use(
    '/api/image-search',
    express.json({ limit: '4mb' }),
    (
      err: unknown,
      _req: express.Request,
      res: express.Response,
      next: express.NextFunction
    ) => {
      if (err && typeof err === 'object' && 'type' in err && (err as { type?: string }).type === 'entity.too.large') {
        res.status(413).json({
          matchedIds: [],
          error: 'A imagem é demasiado grande para envio. Tenta uma foto mais pequena.',
        });
        return;
      }
      if (err instanceof SyntaxError) {
        res.status(400).json({
          matchedIds: [],
          error: 'Corpo JSON inválido.',
        });
        return;
      }
      next(err);
    }
  );

  app.all('/api/image-search', async (req, res) => {
    await handleImageSearchRequest(req, res);
  });

  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    const NO_CACHE_FILES = new Set([
      'index.html',
      'offline.html',
      'sw.js',
      'sw-custom.js',
      'manifest.webmanifest',
      'registerSW.js',
    ]);
    const STATIC_ASSET_EXT_RE =
      /\.(?:js|mjs|cjs|css|png|jpg|jpeg|webp|gif|svg|ico|woff|woff2|ttf|json|webmanifest|map|pdf|mp4|webm)$/i;

    app.use(
      express.static(distDir, {
        index: false,
        setHeaders: (res, filePath) => {
          const baseName = path.basename(filePath);
          if (NO_CACHE_FILES.has(baseName)) {
            res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
            res.setHeader('Pragma', 'no-cache');
            res.setHeader('Expires', '0');
            if (baseName === 'sw.js') {
              res.setHeader('Service-Worker-Allowed', '/');
            }
          } else if (filePath.includes(`${path.sep}assets${path.sep}`)) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          }
        },
      })
    );

    app.use((req, res) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'Rota de API não encontrada.' });
        return;
      }
      // Nunca devolver index.html para assets JS/CSS/imagens em falta após um deploy
      if (
        req.path.startsWith('/assets/') ||
        req.path.startsWith('/demo-media/') ||
        STATIC_ASSET_EXT_RE.test(req.path)
      ) {
        res.status(404).send('Asset not found.');
        return;
      }
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
        res.setHeader('Pragma', 'no-cache');
        res.setHeader('Expires', '0');
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build not found.');
      }
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`Bercali Store server listening on http://${HOST}:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
