import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { proxyRules } from './devProxy.mjs';

export default defineConfig({
  plugins: [react()],
  // переменные сборки остались с прежними именами REACT_APP_*
  envPrefix: ['VITE_', 'REACT_APP_'],
  server: { port: 3000, proxy: proxyRules(process.env.BACKEND_URL || 'http://localhost:3100') },
  preview: { port: 3000, proxy: proxyRules(process.env.BACKEND_URL || 'http://localhost:3100') },
  build: { outDir: 'build' },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/setupTests.js',
    css: { modules: { classNameStrategy: 'non-scoped' } },
    passWithNoTests: false,
  },
});
