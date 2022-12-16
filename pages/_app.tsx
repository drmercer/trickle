import '../src/globals.css'
import type { AppProps } from 'next/app'

import Head from 'next/head';
import { AppProviders } from '../src/components/AppProviders';
import { useEffect } from 'react';
import { Alerts } from '../src/components/Alerts';
import { useAlerts } from '../src/hooks/alerts';

function MyApp({ Component, pageProps }: AppProps) {
  const title = 'Trickle';
  const description = 'Trickle: focus management ☔';
  const color = '09819f';
  const svg = `https://danmercer.net/api/favicon?bg=${color}&text=fff`;
  const image = '';
  const webUrl = 'https://trickle.danmercer.net/'

  const [alerts, showAlert] = useAlerts();

  useEffect(() => {
    const listener = (e: ErrorEvent | PromiseRejectionEvent) => {
      console.error('Uncaught error!', e);
      showAlert('Oops, an error occurred, see the browser logs');
    };
    window.addEventListener('error', listener);
    window.addEventListener('unhandledrejection', listener);
    return () => {
      window.removeEventListener('error', listener);
      window.removeEventListener('unhandledrejection', listener);
    }
  }, [showAlert])

  return (
    <AppProviders>
      <Head>
        <title>☔ Trickle</title>
        <meta
          name='viewport'
          content='minimum-scale=1, initial-scale=1, width=device-width, shrink-to-fit=no, viewport-fit=cover'
        />
        <meta name="description" content={description} />
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:url" content="https://yourdomain.com" />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={description} />
        {image && <meta name="twitter:image" content={image} />}
        <meta name="twitter:creator" content="@DanTheMercer" />
        <meta property="og:type" content="website" />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:site_name" content={title} />
        <meta property="og:url" content={webUrl} />
        {image && <meta property="og:image" content={image} />}
        {/* PWA tags: */}
        <link rel="manifest" href="/manifest.json" />
        <meta name="application-name" content={title} />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content={title} />
        <meta name="format-detection" content="telephone=no" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="msapplication-TileColor" content={"#" + color} />
        <meta name="msapplication-tap-highlight" content="no" />
        <meta name="theme-color" content={"#" + color} />
        {/* Icons: */}
        <link rel="icon" href={svg} />
        <link rel="shortcut icon" href={svg} />
        {/* <link rel="apple-touch-icon" href="/icons/touch-icon-iphone.png" />
        <link rel="apple-touch-icon" sizes="152x152" href="/icons/touch-icon-ipad.png" />
        <link rel="apple-touch-icon" sizes="180x180" href="/icons/touch-icon-iphone-retina.png" />
        <link rel="apple-touch-icon" sizes="167x167" href="/icons/touch-icon-ipad-retina.png" /> */}
      </Head>
      <Component {...pageProps} />
      <Alerts alerts={alerts} />
    </AppProviders>
  )
}

export default MyApp;
