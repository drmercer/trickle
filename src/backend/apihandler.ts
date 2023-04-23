import { NextApiRequest, NextApiResponse } from "next";

export interface ApiHandlerParams<T> {
  req: NextApiRequest
  url: URL
  body: T
  apiKey: string
}

export interface ApiHandlerResponse<T> {
  /** Defaults to 200 */
  status?: number
  /** Defaults to empty body */
  data?: T
}

/**
 * Defines an API handler that consumes and produces JSON
 */
export function apiHandler<REQ, RES = unknown>(f: (params: ApiHandlerParams<REQ>) => Promise<ApiHandlerResponse<RES>>) {
  return async function handler(
    req: NextApiRequest,
    res: NextApiResponse,
  ) {
    function jsonResponse(status?: number, data?: unknown) {
      const responseStatus: number = status ?? 200;
      const responseBody: string = data !== undefined ? JSON.stringify(data) : '';
      return res
        .status(responseStatus)
        .setHeader('content-type', 'application/json')
        .send(responseBody);
    }

    const urlWithoutHost = req.url;
    const url = new URL(urlWithoutHost || '', process.env.NEXT_PUBLIC_ORIGIN);
    const apiKey = req.headers.authorization?.match(/bearer (.*)/i)?.[1]?.trim()
      ?? url.searchParams.get('api_key')
      ?? url.searchParams.get('ak') // so that Bangle can use more compact URLs

    try {
      if (urlWithoutHost === undefined) {
        throw new Error('req.url is undefined!');
      }
      if (!apiKey) {
        return jsonResponse(401, 'No access key provided');
      }
      const body = req.body as REQ;
      const result = await f({ req, url, apiKey, body });
      return jsonResponse(result.status, result.data);
    } catch (err) {
      console.error('Caught error in ' + url.pathname, err)
      return jsonResponse(500, 'Internal server error');
    }
  }
}
