import { readdirSync, readFileSync } from 'node:fs';
import { basename, extname, join, resolve } from 'node:path';
import Handlebars from 'handlebars';
import type { Plugin } from 'vite';
import type { PageContent } from '../src/content/types.ts';

interface Options {
  /** JSON file standing in for the CMS response. */
  content: string;
  /** Directory scanned (recursively) for `.hbs` partials. */
  partials: string;
}

/**
 * Renders `index.html` as a Handlebars template at build time.
 *
 * Why build-time rendering instead of rendering in the browser:
 * - The shipped HTML already contains all the content, which is what search
 *   engines and social previews read (SEO requirement).
 * - No client-side framework is needed (the brief rules out SPA frameworks).
 * - It mirrors how a CMS like AEM works: a component template (HTL there,
 *   Handlebars here) receives a content model and outputs markup.
 *
 * Handlebars escapes `{{value}}` output by default, so content coming from
 * the CMS cannot inject markup.
 */
export function cmsTemplates({ content, partials }: Options): Plugin {
  const contentPath = resolve(content);
  const partialsDir = resolve(partials);

  return {
    name: 'cms-templates',

    transformIndexHtml: {
      // Run before Vite processes the HTML so asset URLs in the rendered
      // markup are still resolved and fingerprinted by Vite.
      order: 'pre',
      handler(html) {
        const hbs = createEnvironment(partialsDir);
        const data = JSON.parse(readFileSync(contentPath, 'utf8')) as PageContent;
        return hbs.compile(html, { strict: true })(data);
      },
    },

    // Content and templates are not part of Vite's module graph, so changes
    // to them would not be picked up. Watch them and reload the page.
    configureServer(server) {
      server.watcher.add([contentPath, partialsDir]);
      server.watcher.on('change', (file) => {
        if (file === contentPath || (file.startsWith(partialsDir) && file.endsWith('.hbs'))) {
          server.ws.send({ type: 'full-reload' });
        }
      });
    },
  };
}

function createEnvironment(partialsDir: string): typeof Handlebars {
  // A fresh environment per render avoids stale partials during development.
  const hbs = Handlebars.create();

  for (const file of findTemplates(partialsDir)) {
    hbs.registerPartial(basename(file, '.hbs'), readFileSync(file, 'utf8'));
  }

  /**
   * Resolves a block's partial from its `type`. Unknown types render nothing
   * and log a warning instead of failing the whole page: a CMS can publish a
   * new block type before the front end supports it.
   */
  hbs.registerHelper('block', function (this: unknown, block: { type: string }) {
    const partial = hbs.partials[block.type] as Handlebars.Template | undefined;
    if (!partial) {
      console.warn(`[cms-templates] No template for block type "${block.type}", skipping.`);
      return '';
    }
    const template = typeof partial === 'function' ? partial : hbs.compile(partial);
    return new hbs.SafeString(template(block));
  });

  /**
   * Renders a partial by name, e.g. `{{include "lightbox"}}`. Used instead of
   * the native `{{> partial}}` syntax, which Prettier cannot format.
   */
  hbs.registerHelper('include', function (this: unknown, name: string) {
    const partial = hbs.partials[name] as Handlebars.Template | undefined;
    if (!partial) throw new Error(`[cms-templates] Unknown partial "${name}"`);
    const template = typeof partial === 'function' ? partial : hbs.compile(partial);
    return new hbs.SafeString(template(this));
  });

  return hbs;
}

function findTemplates(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return findTemplates(path);
    return extname(entry.name) === '.hbs' ? [path] : [];
  });
}
