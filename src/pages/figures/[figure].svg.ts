import type { APIRoute } from 'astro';
import { lattice } from '../../art/lattice';
import { covers } from '../../art/studies';

export function getStaticPaths() {
  return [...covers, {id: 'lattice', svg: lattice}].map(({id, svg}) => ({
    params: {figure: id}, props: {svg}
  }));
}

export const GET: APIRoute = ({ props }) => new Response(props.svg, {
  headers: { 'Content-Type': 'image/svg+xml' }
});
