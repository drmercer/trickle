import { LoadingPage } from './pages/LoadingPage';
import { useRouter } from 'next/router';
import { useEffect } from 'react';

export function Index() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/app');
  }, [router])

  return <LoadingPage why='Redirecting to /app' />
}
