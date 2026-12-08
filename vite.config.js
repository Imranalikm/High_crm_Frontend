import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwind from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Unique per build. The bundle embeds it, and version.json (written next to index.html)
// lets running tabs notice that a newer build has been deployed.
const BUILD_ID = new Date().toISOString();
const versionFile = () => ({
  name: 'emit-version-json',
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify({ build: BUILD_ID }) });
  },
});

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwind(),
    versionFile(),
    VitePWA({
      // The app registers the worker itself (src/shared/features/pwa/pwa.js) so it can offer a "Refresh" prompt.
      registerType: 'prompt',
      injectRegister: false,
      manifest: {
        name: 'Smatams',
        short_name: 'Smatams',
        description: 'Smatams client portal: trading accounts, funds and support.',
        start_url: '/client',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#f7f6ff',
        theme_color: '#f7f6ff',
        icons: [
          { src: '/pwa/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: '/pwa/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: '/pwa/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // App shell only. Balances, orders and every other API response must always come from the network.
        globPatterns: ['**/*.{js,css,html,svg,woff2}', 'pwa/*.png'],
        globIgnores: ['version.json'],
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/api\//, /^\/socket\.io\//, /^\/uploads\//, /^\/version\.json/],
        cleanupOutdatedCaches: true,
        runtimeCaching: [],
      },
      devOptions: { enabled: false },
    }),
  ],
  define: { __APP_BUILD_ID__: JSON.stringify(BUILD_ID) },
  resolve: {
    alias: {
      '@/shared': path.resolve(__dirname, 'src/shared'),
      '@/admin': path.resolve(__dirname, 'src/admin'),
      '@/client': path.resolve(__dirname, 'src/client'),
      '@/components': path.resolve(__dirname, 'src/shared/components'),
      '@/hooks': path.resolve(__dirname, 'src/shared/hooks'),
      '@/utils': path.resolve(__dirname, 'src/shared/utils'),
      '@/styles': path.resolve(__dirname, 'src/shared/styles'),
      '@/api': path.resolve(__dirname, 'src/shared/api'),
      '@/auth': path.resolve(__dirname, 'src/shared/features/auth'),
      '@/config': path.resolve(__dirname, 'src/shared/config'),
      // Feature aliases fallback
      '@/features/auth': path.resolve(__dirname, 'src/shared/features/auth'),
      '@/features/account-center': path.resolve(__dirname, 'src/shared/features/account-center'),
      '@/features/client-dashboard': path.resolve(__dirname, 'src/client/features/client-dashboard'),
      '@/features/client-finance': path.resolve(__dirname, 'src/client/features/client-finance'),
      '@/features/client-support': path.resolve(__dirname, 'src/client/features/client-support'),
      '@/features/dashboard': path.resolve(__dirname, 'src/admin/features/dashboard'),
      '@/features/users': path.resolve(__dirname, 'src/admin/features/users'),
      '@/features/finance': path.resolve(__dirname, 'src/admin/features/finance'),
      '@/features/trading': path.resolve(__dirname, 'src/admin/features/trading'),
      '@/features/copy-trading': path.resolve(__dirname, 'src/admin/features/copy-trading'),
      '@/features/ib-system': path.resolve(__dirname, 'src/admin/features/ib-system'),
      '@/features/prop-trading': path.resolve(__dirname, 'src/admin/features/prop-trading'),
      '@/features/reports': path.resolve(__dirname, 'src/admin/features/reports'),
      '@/features/support': path.resolve(__dirname, 'src/admin/features/support'),
      '@/features/settings': path.resolve(__dirname, 'src/admin/features/settings'),
      '@/features/roles-permissions': path.resolve(__dirname, 'src/admin/features/roles-permissions'),
      '@/features/group-management': path.resolve(__dirname, 'src/admin/features/group-management'),
      // Base alias at the end to prevent greedy matching
      '@': path.resolve(__dirname, 'src'),
    },
  },
  base: '/',
});
