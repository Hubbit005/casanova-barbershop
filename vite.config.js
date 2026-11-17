import { defineConfig } from 'vite';

// GitHub Pages: strona serwowana spod /<nazwa-repozytorium>/
export default defineConfig({
  base: '/casanova-barbershop/',
  build: {
    target: 'es2020',
    cssCodeSplit: true,
  },
});
