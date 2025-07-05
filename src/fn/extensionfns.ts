export type ValidatedExtensionUrl =
  | {
      valid: true;
      url: string;
      origin: string;
      isLocalhost: boolean;
    }
  | {
      valid: false;
      errorMessage: string;
      unsafeUrl: string;
      url?: undefined;
    };

const allowedProtocols = ['http:', 'https:', 'data:', 'chrome-extension:'];

export function validateExtensionUrl(url: string): ValidatedExtensionUrl {
  try {
    const parsedUrl = new URL(url, window.location.origin);
    const isLocalhost =
      parsedUrl.hostname === 'localhost' ||
      parsedUrl.hostname.endsWith('.localhost');
    if (!allowedProtocols.includes(parsedUrl.protocol)) {
      // The URL has an unsafe protocol, like 'javascript:' or 'file:'
      return {
        valid: false,
        errorMessage: `URL protocol "${parsedUrl.protocol}" is not allowed`,
        unsafeUrl: parsedUrl.href,
      };
    } else if (
      // if the URL is http, it must be localhost
      parsedUrl.protocol === 'http:' &&
      parsedUrl.hostname !== 'localhost' &&
      !parsedUrl.hostname.endsWith('.localhost')
    ) {
      return {
        valid: false,
        errorMessage:
          'Only localhost URLs are allowed to use "http://" (must use "https://" instead)',
        unsafeUrl: parsedUrl.href,
      };
    } else if (
      parsedUrl.origin === window.location.origin &&
      !parsedUrl.pathname.startsWith('/extensions/')
    ) {
      // if the URL is same-origin, ensure it's in the `/extensions/` path
      return {
        valid: false,
        errorMessage:
          'Not an official Trickle extension (no /extensions/ prefix in the path)',
        unsafeUrl: parsedUrl.href,
      };
    }
    return {
      valid: true,
      url: parsedUrl.href,
      origin: parsedUrl.origin,
      isLocalhost,
    };
  } catch (e) {
    return {
      valid: false,
      errorMessage:
        'Malformed URL: ' + (e instanceof Error ? e.message : String(e)),
      unsafeUrl: url,
    };
  }
}
