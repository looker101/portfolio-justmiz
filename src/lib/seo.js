// Shared helpers for absolute URLs, JSON-LD ids and content ordering.

/** Build absolute URLs from the site address Netlify gives at build time (env `URL`). */
export function urls(astroSite) {
  const abs = (path) => (astroSite ? new URL(path, astroSite).href : path);
  return {
    abs,
    personId: abs('/#person'),
    websiteId: abs('/#website'),
  };
}

/** Split a text written in the panel into paragraphs (blank line = new paragraph). */
export const paragraphs = (text = '') =>
  String(text)
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

/** Artworks: lower `order` first, then alphabetical. */
export const byOrder = (a, b) =>
  (a.data.order ?? 100) - (b.data.order ?? 100) || a.data.title.localeCompare(b.data.title);

/** Display width of a gallery tile for each "Gallery image size" of the panel. */
export const tileSizes = (size) =>
  size === 'large' ? '(max-width: 620px) 100vw, 500px' : size === 'small' ? '(max-width: 620px) 50vw, 250px' : '(max-width: 620px) 50vw, 340px';

/** Lowest number found in a price label such as "from $6". */
export const minPrice = (label = '') => {
  const n = Number(String(label).replace(/[^0-9.]/g, ''));
  return Number.isFinite(n) && n > 0 ? n : undefined;
};
