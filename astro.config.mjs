import { defineConfig } from 'astro/config';
import netlify from '@astrojs/netlify';

// Netlify espone l'indirizzo del sito in `URL`: serve a canonical, Open Graph e sitemap.
export default defineConfig({ site: process.env.URL || undefined, adapter: netlify() });
