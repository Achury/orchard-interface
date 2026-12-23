import { createLightbox, type Slide } from '../lightbox/lightbox.ts';

/**
 * Upgrades the gallery's image links to open in a lightbox dialog.
 * Without this script the links still open the full-size image.
 */
export default function initGallery(root: HTMLElement): void {
  const links = Array.from(root.querySelectorAll<HTMLAnchorElement>('[data-gallery-item]'));
  const dialog = root.querySelector<HTMLDialogElement>('[data-lightbox]');
  if (!dialog || links.length === 0) return;

  const slides: Slide[] = links.map((link) => ({
    src: link.href,
    alt: link.querySelector('img')?.alt ?? '',
  }));
  const lightbox = createLightbox(dialog, slides);

  // Tell assistive technology the link now opens a dialog, not a new page.
  for (const link of links) link.setAttribute('aria-haspopup', 'dialog');

  // One delegated listener for all images instead of one per link.
  root.addEventListener('click', (event) => {
    if (isModifiedClick(event) || !(event.target instanceof Element)) return;

    const link = event.target.closest<HTMLAnchorElement>('[data-gallery-item]');
    if (!link) return;

    event.preventDefault();
    lightbox.open(links.indexOf(link), link);
  });
}

/** Keep Ctrl/Cmd/Shift/middle-click behaving natively (e.g. open in new tab). */
function isModifiedClick(event: MouseEvent): boolean {
  return event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
}
