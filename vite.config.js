import 'dotenv/config';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

function localApiPlugin() {
  return {
    name: 'local-api-plugin',
    configureServer(server) {
      server.middlewares.use('/api/analyze-pet', async (req, res, next) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: 'Method Not Allowed' }));
          return;
        }

        try {
          const chunks = [];
          for await (const chunk of req) {
            chunks.push(chunk);
          }
          const body = Buffer.concat(chunks);

          const webRequest = new Request(`http://${req.headers.host}${req.originalUrl}`, {
            method: 'POST',
            headers: {
              'content-type': req.headers['content-type'] || 'application/json',
            },
            body,
          });

          const { POST } = await import('./api/analyze-pet.js');
          const webResponse = await POST(webRequest);

          res.statusCode = webResponse.status;
          webResponse.headers.forEach((value, key) => {
            res.setHeader(key, value);
          });
          res.end(await webResponse.text());
        } catch (err) {
          next(err);
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), localApiPlugin()],
});