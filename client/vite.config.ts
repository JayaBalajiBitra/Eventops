import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vitest/config';
import type { Plugin } from 'vite';

const root = fileURLToPath(new URL('.', import.meta.url));
const dependencies = fileURLToPath(new URL('../node_modules', import.meta.url));
const port = Number(process.env.VITE_PORT ?? '5173');
const target = process.env.VITE_API_TARGET ?? 'http://127.0.0.1:3000';
const targetMatch = /^http:\/\/127\.0\.0\.1:([1-9]\d{0,4})$/.exec(target);
const targetPort = targetMatch ? Number(targetMatch[1]) : 0;
if (
  !Number.isInteger(port) ||
  port < 1024 ||
  port > 65535 ||
  !targetMatch ||
  targetPort < 1 ||
  targetPort > 65535
) {
  throw new Error('EventOps requires loopback proxy configuration.');
}
const proxy = { '/api': { target, changeOrigin: true } };

function loopbackHost(): Plugin {
  const enforce = (
    req: { headers: { host?: string } },
    res: { statusCode: number; end: (body: string) => void },
    next: () => void,
  ) => {
    if (req.headers.host !== `127.0.0.1:${port}`) {
      res.statusCode = 403;
      res.end('Forbidden host');
      return;
    }
    next();
  };
  return {
    name: 'eventops-loopback-host',
    configureServer(server) {
      server.middlewares.use(enforce);
    },
    configurePreviewServer(server) {
      server.middlewares.use(enforce);
    },
  };
}

export default defineConfig({
  root,
  plugins: [loopbackHost(), react(), tailwindcss()],
  server: {
    host: '127.0.0.1',
    port,
    strictPort: true,
    cors: false,
    proxy,
    fs: {
      strict: true,
      allow: [root, dependencies],
      deny: [
        '.env',
        '.env.*',
        '*.{crt,pem,key,p12,pfx,cer,der}',
        '.npmrc',
        '.yarnrc.yml',
        '**/.git/**',
        '**/.tools/**',
        '**/.local/**',
        '**/server/**',
        '**/docs/**',
        '**/.agents/**',
        '**/vite.config.*',
      ],
    },
  },
  preview: { host: '127.0.0.1', port, strictPort: true, cors: false, proxy },
  test: { environment: 'jsdom', setupFiles: ['./src/test-setup.ts'] },
});
