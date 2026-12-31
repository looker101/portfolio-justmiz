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

// Links in panel texts: [words](/page/) or [words](https://...)
const LINK = /\[([^\]]+)\]\((\/[^\s)]*|https:\/\/[^\s)]+)\)/g;

/** Panel text as safe HTML, with its links. */
export const linkify = (text = '') =>
  String(text)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
    .replace(LINK, '<a href="$2">$1</a>');

/** Panel text without link syntax, for structured data. */
export const plainText = (text = '') => String(text).replace(LINK, '$1');

/** The artworks closest to `entry`: shared tags count more when they are rare. */
export const similarArt = (entry, all, max = 3) => {
  const uses = (tag) => all.filter((a) => a.data.tags?.includes(tag)).length;
  const score = (a) =>
    (a.data.tags ?? []).filter((t) => entry.data.tags?.includes(t)).reduce((sum, t) => sum + 1 / uses(t), 0);
  return all
    .filter((a) => a.id !== entry.id)
    .sort((a, b) => score(b) - score(a) || byOrder(a, b))
    .slice(0, max);
};
