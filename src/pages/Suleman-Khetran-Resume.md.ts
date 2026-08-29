import type { APIRoute } from 'astro';
import { buildResumeModel } from '../lib/resume';
import { serializeMarkdown } from '../lib/serialize-markdown';

export const GET: APIRoute = async () => {
  const model = await buildResumeModel();
  return new Response(serializeMarkdown(model), {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
};
