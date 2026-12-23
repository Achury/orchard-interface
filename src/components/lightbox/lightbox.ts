export interface Slide {
  src: string;
  alt: string;
}

export interface Lightbox {
  /** Opens the dialog at `index`. `trigger` receives focus again on close. */
  open(index: number, trigger?: HTMLElement): void;
  close(): void;
}

/**
 * Generic image lightbox built on a native <dialog>. It knows nothing about
 * galleries, so any component that can produce a list of slides can reuse it.
 */
export function createLightbox(dialog: HTMLDialogElement, slides: Slide[]): Lightbox {
  const image = query(dialog, '[data-lightbox-image]', HTMLImageElement);
  const counter = query(dialog, '[data-lightbox-counter]', HTMLElement);
  const status = query(dialog, '[data-lightbox-status]', HTMLElement);
  const prevButton = query(dialog, '[data-lightbox-prev]', HTMLButtonElement);
  const nextButton = query(dialog, '[data-lightbox-next]', HTMLButtonElement);
  const closeButton = query(dialog, '[data-lightbox-close]', HTMLButtonElement);

  const hasMultiple = slides.length > 1;
  prevButton.hidden = !hasMultiple;
  nextButton.hidden = !hasMultiple;

  let current = 0;
  let trigger: HTMLElement | null = null;

  function show(index: number): void {
    // Wrap around so "next" on the last image goes back to the first.
    current = (index + slides.length) % slides.length;
    const slide = slides[current];
    if (!slide) return;

    image.src = slide.src;
    image.alt = slide.alt;

    const position = `${String(current + 1)} of ${String(slides.length)}`;
    counter.textContent = `${String(current + 1)} / ${String(slides.length)}`;
    status.textContent = `Image ${position}: ${slide.alt}`;
  }

  function open(index: number, from?: HTMLElement): void {
    trigger = from ?? null;
    show(index);
    dialog.showModal();
  }

  function close(): void {
    dialog.close();
  }

  prevButton.addEventListener('click', () => {
    show(current - 1);
  });
  nextButton.addEventListener('click', () => {
    show(current + 1);
  });
  closeButton.addEventListener('click', close);

  dialog.addEventListener('keydown', (event) => {
    if (!hasMultiple) return;
    if (event.key === 'ArrowLeft') show(current - 1);
    if (event.key === 'ArrowRight') show(current + 1);
  });

  // The dialog fills the viewport and its content is centred, so a click
  // whose target is the <dialog> itself landed outside the image and
  // controls: treat it as a backdrop click. (The `closedby="any"` attribute
  // would do this natively, but Safari does not support it yet.)
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) close();
  });

  // Browsers are inconsistent about restoring focus when a dialog closes
  // (Safari does not focus links on mouse click), so return it explicitly.
  // Listening to `close` also covers the Escape key.
  dialog.addEventListener('close', () => {
    trigger?.focus();
    trigger = null;
    status.textContent = '';
  });

  return { open, close };
}

/**
 * querySelector that checks the element's type at runtime and fails loudly
 * if the template and script drift apart, instead of failing silently later.
 */
function query<T extends Element>(
  root: ParentNode,
  selector: string,
  type: abstract new () => T,
): T {
  const element = root.querySelector(selector);
  if (!(element instanceof type)) {
    throw new Error(`[lightbox] Missing or invalid element: ${selector}`);
  }
  return element;
}
