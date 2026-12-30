import { getCollection } from 'astro:content';
import data from '../data/site.json';
import { imageSrc } from '../lib/images.js';

// Every public page: home, about, gallery, one page per artwork (with its image) and per commission
export const GET = async ({ site }) => {
  const art = await getCollection('art');
  const pages = [
    '/',
    '/about/',
    '/art/',
    ...data.commissions.filter((c) => c.slug).map((c) => `/commissions/${c.slug}/`),
  ].map((path) => ({ path }));
  pages.push(
    ...art.map((a) => ({ path: `/art/${a.id}/`, image: imageSrc(a.data.image) })),
  );
  const urls = site ? pages
        .map(({ path, image }) => {
          const img = image ? `<image:image><image:loc>${new URL(image, site)}</image:loc></image:image>` : '';
          return `<url><loc>${new URL(path, site)}</loc>${img}</url>`;
        })
        .join('') : '';
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">${urls}</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
};
