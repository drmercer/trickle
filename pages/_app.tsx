import '../styles/globals.css'
import type { AppProps } from 'next/app'

import { ConvexProvider, ConvexReactClient } from 'convex/react'
import clientConfig from '../convex/_generated/clientConfig'
import Head from 'next/head';

const convex = new ConvexReactClient(clientConfig);

function MyApp({ Component, pageProps }: AppProps) {
  return (
    <ConvexProvider client={convex}>
      <Head>
        <title>☔ Trickle</title>
        <meta name="description" content="Trickle task management ☔" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <Component {...pageProps} />
    </ConvexProvider>
  )
}

export default MyApp;
