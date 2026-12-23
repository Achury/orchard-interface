/**
 * Content model for the page.
 *
 * In production this shape would be the contract with the CMS (e.g. an AEM
 * Sling Model exported as JSON, or a headless CMS response). Every block is
 * a discriminated union member keyed by `type`, so new block types can be
 * added without touching the existing ones.
 */

export interface PageContent {
  meta: PageMeta;
  blocks: Block[];
}

export interface PageMeta {
  lang: string;
  title: string;
  description: string;
  /** Absolute URL of the published page, used for canonical and Open Graph. */
  canonicalUrl: string;
  siteName: string;
}

export interface Image {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export interface GalleryBlock {
  type: 'gallery';
  id: string;
  heading: string;
  body: string;
  images: Image[];
  highlight?: {
    eyebrow: string;
    text: string;
  };
}

export interface Card {
  /** Unique id from the CMS, used to build stable element ids. */
  id: string;
  title: string;
  description: string;
  href: string;
  image: Image;
}

export interface CardsBlock {
  type: 'cards';
  id: string;
  heading: string;
  cards: Card[];
}

export type Block = GalleryBlock | CardsBlock;
