import { defineConfig } from 'vite';
import { cmsTemplates } from './build/vite-plugin-cms-templates.ts';

export default defineConfig({
  // Relative base so the static build works from any sub-path
  // (e.g. GitHub Pages serves this repo under /orchard-interface/).
  base: './',
  plugins: [
    cmsTemplates({
      content: 'src/content/page.json',
      partials: 'src/components',
    }),
  ],
  build: {
    target: 'es2022',
  },
});
