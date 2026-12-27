import type { APIRoute } from 'astro';
import { covers } from '../../art/studies';

export function getStaticPaths() {
  return covers.map(({id, svg}) => ({
    params: {figure: id}, props: {svg}
  }));
}

export const GET: APIRoute = ({ props }) => new Response(props.svg, {
  headers: { 'Content-Type': 'image/svg+xml' }
});
