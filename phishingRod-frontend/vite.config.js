import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// The front-end talks to the Laravel API described in docs/backend_docs.
// In dev we proxy /api → the Laravel dev server so the browser never makes a
// cross-origin request (no CORS setup needed on the backend, and the app can
// keep using a relative "/api" base exactly like the reference script.js).
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const target = env.VITE_API_PROXY_TARGET || 'http://127.0.0.1:8000';

  return {
    plugins: [react()],
    server: {
      port: 5173,
      proxy: {
        '/api': {
          target,
          changeOrigin: true,
        },
      },
    },
  };
});
