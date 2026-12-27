import type { APIRoute } from 'astro';

export const GET: APIRoute = ({site}) => new Response(
  __INDEX_SITE__ && site ? `User-agent: *\nAllow: /\nSitemap: ${new URL('/sitemap.xml', site)}\n` : 'User-agent: *\nDisallow: /\n'
);
