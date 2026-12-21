import { defineConfig } from 'vite';

export default defineConfig({
  // Relative base so the static build works from any sub-path
  // (e.g. GitHub Pages serves this repo under /orchard-interface/).
  base: './',
  build: {
    target: 'es2022',
  },
});
