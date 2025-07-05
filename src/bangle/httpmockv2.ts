// desktop: "9c:30:5b:49:f2:82 public"
// phone: "6c:97:6d:2f:27:7b public"

// The "Android integration" Bangle app adds Bangle.http() for making HTTP requests via Gadgetbridge
// eslint-disable-next-line @typescript-eslint/no-namespace
declare namespace Bangle {
  interface HttpOpts {
    timeout?: number;
    id?: string;
  }
  interface HttpResult {
    t: 'http';
    resp: string;
    id: string;
  }
  function http(url: string, opts?: HttpOpts): Promise<HttpResult>;
}

// actual module code:

let mock_addr: string | undefined = undefined;
const mocks: Record<string, string> = Object.create(null);

/**
 * A wrapper around Bangle.http() that supports mocking
 */
export function http(url: string, opts?: Bangle.HttpOpts) {
  if (!Bangle.http) {
    console.log(
      'WARNING: android integration is not installed! Mocking all http requests.',
    );
  }
  if (isMocking()) {
    const res = mocks[url] || 'mocked';
    return Promise.resolve({
      t: 'http',
      resp: res,
      id: (opts && opts.id) || 'mocked',
    });
  } else {
    return Bangle.http(url, opts);
  }
}

export function isMocking(): boolean {
  const addr = NRF.getSecurityStatus().connected_addr || '';
  return !Bangle.http || (mock_addr && addr.includes(mock_addr));
}

export function setMock(url: string, response: string): void {
  mocks[url] = response;
}

export function setMockAddr(addr: string | undefined): void {
  mock_addr = addr;
}
