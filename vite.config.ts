import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { TanStackRouterVite } from '@tanstack/router-plugin/vite';

export default defineConfig({
  plugins: [
    TanStackRouterVite(),
    react(),
    {
      // Vercel runs api/tug.ts when the site is live. This runs the same file on localhost.
      name: 'tug-on-localhost',
      configureServer(server) {
        server.middlewares.use('/api/tug', async (req, res) => {
          const { default: handler } = await server.ssrLoadModule('/api/tug.ts');
          handler(req, res);
        });
      },
    },
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 3000,
  },
});
