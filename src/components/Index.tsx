import { LoadingPage } from './pages/LoadingPage';
import { useRouter } from 'next/router';
import { useEffect } from 'react';

export function Index() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/focus');
  }, [router])

  return <LoadingPage />
}
