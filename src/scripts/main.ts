import '../styles/main.scss';

type ComponentInit = (root: HTMLElement) => void;

/**
 * Components are discovered by their `data-component` attribute and their
 * script is loaded on demand. A CMS composes pages from optional blocks, so
 * each page only downloads the code for the blocks it actually contains.
 */
const registry: Record<string, () => Promise<{ default: ComponentInit }>> = {
  gallery: () => import('../components/gallery/gallery.ts'),
  cards: () => import('../components/cards/cards.ts'),
};

for (const root of document.querySelectorAll<HTMLElement>('[data-component]')) {
  const name = root.dataset.component ?? '';
  const load = registry[name];
  if (!load) continue;

  load()
    .then(({ default: init }) => {
      init(root);
    })
    .catch((error: unknown) => {
      console.error(`[components] Failed to initialise "${name}"`, error);
    });
}
