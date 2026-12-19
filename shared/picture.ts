/** A drawing inlined into the page (so it can use the theme's colors), or an image file. */
export type Picture = { alt: string } & ({ svg: string } | { src: string })
