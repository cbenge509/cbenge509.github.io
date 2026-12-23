/**
 * Card pictures are partly see-through at rest and vivid on hover or keyboard
 * focus of their card (a `group`). On touch screens they are always vivid.
 */
export const CARD_ART =
  'opacity-50 transition-[opacity,filter] duration-[450ms] group-hover:opacity-100 group-hover:saturate-[1.25] group-focus-within:opacity-100 group-focus-within:saturate-[1.25] [@media(hover:none)]:opacity-100';

/** The white panel the dot figures sit on. On project pages it loses its side padding. */
export const panel = (large: boolean): string =>
  `flex flex-col justify-center bg-bg py-5 dark:bg-bg-dark ${large ? '' : 'px-[22px]'}`.trim();
