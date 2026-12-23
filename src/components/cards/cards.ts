/**
 * Logs every link click inside the Cards block.
 *
 * - One delegated listener on the block covers every link, including cards
 *   the CMS adds later, instead of binding a listener per link.
 * - It listens in the capture phase so the click is still logged if another
 *   script on the wider site stops the event from bubbling.
 * - Navigation is never prevented: tracking must not break links. In
 *   production this is where an analytics event would be sent (e.g. with
 *   navigator.sendBeacon, which survives the page unloading).
 *
 * Tip: enable "Preserve log" in DevTools to keep the entry after navigating.
 */
export default function initCards(root: HTMLElement): void {
  root.addEventListener(
    'click',
    (event) => {
      if (!(event.target instanceof Element)) return;

      const anchor = event.target.closest('a');
      if (!anchor || !root.contains(anchor)) return;

      console.log(anchor);
    },
    { capture: true },
  );
}
