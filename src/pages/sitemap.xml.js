import { getCollection } from 'astro:content';
import data from '../data/site.json';

// Every public page: home, about, gallery, one page per artwork and per commission
export const GET = async ({ site }) => {
  const paths = [
    '/',
    '/about/',
    '/art/',
    '/request/',
    '/privacy/',
    ...data.commissions.filter((c) => c.slug).map((c) => `/commissions/${c.slug}/`),
    ...(await getCollection('art')).map((a) => `/art/${a.id}/`),
  ];
  const urls = site ? paths.map((p) => `<url><loc>${new URL(p, site)}</loc></url>`).join('') : '';
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
};
