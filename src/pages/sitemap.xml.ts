import type { APIRoute } from 'astro';
import { projects, pagePath } from '../data/work';

export const GET: APIRoute = async ({site}) => {
  const studies = (await projects()).filter(entry => entry.data.study);
  const routes = ['/', '/work/', '/resume/', ...studies.map(pagePath)];
  const urls = __INDEX_SITE__ && site ? routes.map(path =>
    `<url><loc>${new URL(path,site).href.replaceAll('&','&amp;')}</loc></url>`).join('\n') : '';
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`,
  { headers: { 'Content-Type': 'application/xml' } });
};
