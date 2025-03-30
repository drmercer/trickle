import type { APIContext, APIRoute } from 'astro';

export interface ApiHandlerParams<T> extends APIContext {
  url: URL;
  body: T;
  apiKey: string;
}

export interface ApiHandlerResponse<T> {
  /** Defaults to 200 */
  status?: number;
  /** Defaults to empty body */
  data?: T;
}

/**
 * Defines an API handler that consumes and produces JSON
 */
export function apiHandler<REQ, RES = unknown>(
  f: (params: ApiHandlerParams<REQ>) => Promise<ApiHandlerResponse<RES>>,
): APIRoute {
  return async function handler(context: APIContext) {
    function jsonResponse(status?: number, data?: unknown) {
      const responseStatus: number = status ?? 200;
      const responseBody: string =
        data !== undefined ? JSON.stringify(data) : '';
      return new Response(responseBody, {
        status: responseStatus,
        headers: responseBody
          ? {
              'Content-Type': 'application/json',
            }
          : {},
      });
    }

    const url = context.url;
    const apiKey =
      context.request.headers
        .get('Authorization')
        ?.match(/bearer (.*)/i)?.[1]
        ?.trim() ??
      url.searchParams.get('api_key') ??
      url.searchParams.get('ak'); // so that Bangle can use more compact URLs

    try {
      if (!apiKey) {
        return jsonResponse(401, 'No access key provided');
      }
      const hasBody =
        context.request.headers.get('Content-Type') === 'application/json';
      const body: REQ = hasBody ? await context.request.json() : undefined;
      const result = await f({ ...context, url, apiKey, body });
      return jsonResponse(result.status, result.data);
    } catch (err) {
      console.error('Caught error in ' + url.pathname, err);
      return jsonResponse(500, 'Internal server error');
    }
  };
}
