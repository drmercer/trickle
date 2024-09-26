import { useCallback, useEffect, useRef } from 'react';
import { makeCallFromTrickleToWebext } from '../webext/shared';

export function useOpenUrl() {
  const webextCanOpenUrls = useRef(false);

  useEffect(() => {
    makeCallFromTrickleToWebext('Init', {}).then((about) => {
      console.log('heard from webext!', about);
      webextCanOpenUrls.current = about?.canOpenUrls ?? false;
    });
  }, []);

  return useCallback(async (url: string) => {
    if (webextCanOpenUrls.current) {
      await makeCallFromTrickleToWebext('OpenUrls', {
        urls: [url],
        ifNotExists: true,
      });
    } else {
      window.open(url, '_blank');
    }
  }, []);
}
