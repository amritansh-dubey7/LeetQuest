import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Three builds: extension pages (ES modules), then the content script and
// service worker, each as one self-contained file. Chrome cannot load
// `import` statements in a content script.
export default defineConfig(({ mode }) => {
  if (mode === 'content' || mode === 'background') {
    const entry = mode === 'content' ? 'src/content/index.tsx' : 'src/background/index.ts';
    return {
      plugins: [react()],
      define: { 'process.env.NODE_ENV': '"production"' },
      publicDir: false,
      build: {
        emptyOutDir: false,
        lib: { entry, formats: ['iife'], name: 'LeetQuest', fileName: () => `${mode}.js` },
      },
    };
  }
  return {
    plugins: [react()],
    base: './',
    build: {
      modulePreload: false,
      rollupOptions: { input: { popup: 'popup.html', dashboard: 'dashboard.html' } },
    },
  };
});
