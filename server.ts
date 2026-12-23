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
    app.use(express.static(distDir));
    app.use((req, res) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'Rota de API não encontrada.' });
        return;
      }
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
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
