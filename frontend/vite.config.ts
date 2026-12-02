/// <reference types="vitest/config" />
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// Local development: Vite forwards /api/* to the backend services so the
// browser never makes cross-origin calls. The targets come from environment
// variables, so the same code can point at Docker or AKS services later.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  const ordersTarget = env.ORDERS_SERVICE_URL ?? 'http://localhost:5001';
  const usersTarget = env.USERS_SERVICE_URL ?? 'http://localhost:8081';
  const notificationsTarget = env.NOTIFICATIONS_SERVICE_URL ?? 'http://localhost:8003';

  return {
    plugins: [react()],
    server: {
      port: 5173,
      proxy: {
        '/api/orders': { target: ordersTarget, changeOrigin: true },
        '/api/users': { target: usersTarget, changeOrigin: true },
        '/api/notifications': { target: notificationsTarget, changeOrigin: true },
      },
    },
    test: {
      environment: 'jsdom',
      setupFiles: ['./src/test/setup.ts'],
      css: false,
    },
  };
});
