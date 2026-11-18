import { defineConfig } from 'vite';
import { resolve } from 'node:path';

// GitHub Pages: strona serwowana spod /<nazwa-repozytorium>/
// Dwie strony: główna i podstrona perfum (/perfumy/).
export default defineConfig({
  base: '/casanova-barbershop/',
  build: {
    target: 'es2020',
    cssCodeSplit: true,
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        perfumy: resolve(import.meta.dirname, 'perfumy/index.html'),
      },
    },
  },
});
