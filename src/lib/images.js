// Images uploaded from the panel live in src/images and are saved in the content as "/images/name.webp".
// Importing them lets Astro create smaller versions and know their size at build time.
const files = import.meta.glob('/src/images/*.{webp,jpg,jpeg,png,avif,gif,svg}', { eager: true, import: 'default' });

/** Image metadata (src, width, height) for a panel path, or undefined if it is not one of our files. */
export const localImage = (path) => (path?.startsWith('/images/') ? files[`/src${decodeURI(path)}`] : undefined);

/** Public address of the full size image. */
export const imageSrc = (path) => localImage(path)?.src ?? path;
