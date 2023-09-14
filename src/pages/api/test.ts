import type { APIRoute } from 'astro';

export const prerender = false;

export const get: APIRoute = async ({ params, request }) => {
  const headers = Object.fromEntries(request.headers.entries());

  return new Response(
    JSON.stringify({
      params,
      headers,
    }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
      },
    },
  );
};
