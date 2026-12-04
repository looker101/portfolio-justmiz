import { defineConfig } from 'astro/config';

// Netlify espone l'indirizzo del sito in `URL`: serve a canonical, Open Graph e sitemap.
export default defineConfig({ site: process.env.URL || undefined });
