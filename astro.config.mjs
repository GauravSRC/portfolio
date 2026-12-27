import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

const { CONTEXT, URL: netlifyUrl, SITE_URL } = process.env;
const production = CONTEXT === 'production';
const origin = SITE_URL || (CONTEXT ? netlifyUrl : undefined);
if (production && !origin) throw new Error('Netlify URL or SITE_URL is required for production.');
const site = origin ? new URL(origin) : undefined;
if (site && (site.protocol !== 'https:' || site.pathname !== '/' ||
  /^(localhost|127\.|0\.0\.0\.0|\[::1\])/.test(site.hostname) || site.origin !== origin.replace(/\/$/, ''))) {
  throw new Error('Use the public HTTPS origin without a path for SITE_URL.');
}

export default defineConfig({
  site: site?.origin,
  output: 'static',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  vite: {
    plugins: [tailwindcss()],
    define: { __INDEX_SITE__: JSON.stringify(Boolean(site && (production || !CONTEXT))) }
  }
});
