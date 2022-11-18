import { useRouter } from 'next/router';
import { useEffect } from 'react';
import { randomWorkspaceId } from '../../src/utils/id';

export default function New() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/workspace/' + randomWorkspaceId())
  }, [router])

  return null
}
